import {
  PROFILE_ABOUT_MAX,
  PROFILE_COURSE_MAX,
  PROFILE_FACULTY_MAX,
  PROFILE_NAME_MAX,
  updateProfileRequestSchema,
  type Profile,
} from '@app/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { ApiError, updateProfile } from '../lib/api';
import { useSession, useSignedIn } from '../lib/session';
import { useAvatarPhoto } from '../features/profile/useAvatarPhoto';
import { Avatar } from './Avatar';
import { roleName } from './RoleBadge';
import { Button, ErrorText, Field } from './components';
import { checkNickname, normalizeNickname, NICK_MAX, nickRules } from './nickname';
import { useNickname } from './nicknameStore';
import { rememberProfile } from '../features/profile/profileCache';
import { joinName, splitName } from './plural';
import { StepScreen } from './StepScreen';

type FieldErrors = Partial<Record<'displayName' | 'faculty' | 'course' | 'about', string>>;

const fieldText = (key: keyof FieldErrors): string => {
  if (key === 'displayName') return t('profile.form.errName', { max: PROFILE_NAME_MAX });
  if (key === 'faculty') return t('profile.form.errMax', { max: PROFILE_FACULTY_MAX });
  if (key === 'course') return t('profile.form.errCourse', { max: PROFILE_COURSE_MAX });
  return t('profile.form.errMax', { max: PROFILE_ABOUT_MAX });
};

type ProfileFormProps = {
  title: string;
  // Текущий профиль (при изменении) — из него берём начальные значения
  initial: Profile | null;
  onSaved: (profile: Profile) => void;
  // Нижняя кнопка: «Выйти» при первом заполнении, «Отмена» при изменении
  footer: { title: string; onPress: () => void };
  // Задан — сверху индикатор шагов регистрации
  step?: { current: number; total: number };
  // Круглая кнопка «назад» вверху (на экране редактирования)
  onBack?: () => void;
};

export function ProfileForm({ title, initial, onSaved, footer, step, onBack }: ProfileFormProps) {
  const { token, account } = useSignedIn();
  const { forgetSession } = useSession();
  const isStudent = account.role === 'student';
  const savedNick = useNickname(initial?.profileId);

  // Сервер хранит имя одной строкой «Имя Фамилия»; в форме это два поля
  const [firstName, setFirstName] = useState(() => splitName(initial?.displayName ?? '').firstName);
  const [lastName, setLastName] = useState(() => splitName(initial?.displayName ?? '').lastName);
  const displayName = joinName(firstName, lastName);
  const [faculty, setFaculty] = useState(initial?.faculty ?? '');
  const [course, setCourse] = useState(initial?.course ? String(initial.course) : '');
  const [about, setAbout] = useState(initial?.about ?? '');
  // Публичный никнейм; занят ли он, ответит сервер при сохранении
  const [nick, setNick] = useState(() => savedNick ?? '');
  const nickCheck = nick === '' ? null : checkNickname(nick);
  const nickError = nickCheck && !nickCheck.ok ? nickCheck.reason : null;
  // undefined — фото не трогали; null — убрать; строка — загруженное фото
  // Выбор, обрезка и загрузка фото — общий код (useAvatarPhoto)
  const photo = useAvatarPhoto();
  const { mediaId: avatarMediaId, localUri, uploading, error: photoError } = photo;
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const hasPhoto = avatarMediaId === undefined ? Boolean(initial?.avatarUrl) : avatarMediaId !== null;
  const shownRemoteUrl = avatarMediaId === undefined ? (initial?.avatarUrl ?? null) : null;

  const submit = async () => {
    setError(null);
    const result = updateProfileRequestSchema.safeParse({
      displayName,
      // Факультет и курс студента задаёт подтверждение статуса, сервер не даёт менять их самому (403): студенту их не показываем и не шлём
      ...(isStudent ? {} : { faculty }),
      about,
      ...(avatarMediaId === undefined ? {} : { avatarMediaId }),
    });
    if (!result.success) {
      const next: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (key === 'displayName' || key === 'faculty' || key === 'course' || key === 'about') next[key] = fieldText(key);
        else setError(t('profile.form.checkFields'));
      }
      setErrors(next);
      return;
    }
    if (nickCheck && !nickCheck.ok) {
      setError(t('profile.form.checkNick'));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const saved = await updateProfile(token, { ...result.data, ...(nickCheck?.ok ? { username: nickCheck.value } : {}) });
      rememberProfile(saved, null);
      onSaved(saved);
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'unauthorized') {
        await forgetSession();
        return;
      }
      setError(caught instanceof Error ? caught.message : t('common.somethingWrong'));
      setSaving(false);
    }
  };

  const fields = (
    <>
      <View style={styles.photo}>
        <Avatar avatarUrl={shownRemoteUrl} localUri={localUri} name={displayName} size={96} busy={uploading} />
        <View style={styles.photoActions}>
          <Button
            variant="secondary"
            title={hasPhoto ? t('profile.form.changePhoto') : t('profile.form.pickPhoto')}
            onPress={() => void photo.pick('library')}
            disabled={saving || uploading}
          />
          {hasPhoto ? <Button variant="plain" title={t('profile.form.removePhoto')} onPress={photo.remove} disabled={saving || uploading} /> : null}
        </View>
      </View>
      <ErrorText>{photoError}</ErrorText>

      <Field
        label={t('profile.form.firstName')}
        value={firstName}
        onChangeText={setFirstName}
        maxLength={PROFILE_NAME_MAX}
        autoCapitalize="words"
        autoComplete="given-name"
        error={errors.displayName}
      />
      <Field
        label={t('profile.form.lastName')}
        value={lastName}
        onChangeText={setLastName}
        maxLength={PROFILE_NAME_MAX}
        autoCapitalize="words"
        autoComplete="family-name"
      />
      <Field
        label={t('profile.form.nickname')}
        value={`@${nick}`}
        onChangeText={(text) => setNick(normalizeNickname(text).slice(0, NICK_MAX))}
        maxLength={NICK_MAX + 1}
        autoCapitalize="none"
        hint={nickRules()}
        error={nickError}
      />
      {/* Студенту факультет и курс не нужны: их задаёт подтверждение статуса. Преподавателю факультет можно указать */}
      {isStudent ? null : (
        <Field
          label={t('profile.form.faculty')}
          value={faculty}
          onChangeText={setFaculty}
          maxLength={PROFILE_FACULTY_MAX}
          autoCapitalize="sentences"
          error={errors.faculty}
        />
      )}
      <Field
        label={t('profile.form.about')}
        value={about}
        onChangeText={setAbout}
        maxLength={PROFILE_ABOUT_MAX}
        autoCapitalize="sentences"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        style={styles.about}
        hint={t('profile.form.charsLeft', { count: PROFILE_ABOUT_MAX - about.length })}
        error={errors.about}
      />

      <ErrorText>{error}</ErrorText>
    </>
  );

  return (
    <StepScreen
      title={title}
      subtitle={
        initial === null
          ? t('profile.form.subtitleNew', { role: roleName(account.role).toLowerCase() })
          : t('profile.form.subtitleEdit', { role: roleName(account.role).toLowerCase() })
      }
      step={step}
      onBack={onBack}
      primary={{ title: step ? t('common.done') : t('common.save'), onPress: () => void submit(), loading: saving, disabled: uploading }}
      footer={<Button variant="plain" title={footer.title} onPress={footer.onPress} disabled={saving} />}
    >
      <View style={styles.stepFields}>{fields}</View>
      {photo.cropper}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  photo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  photoActions: { flex: 1, gap: 4 },
  // numberOfLines на iOS не задаёт высоту, поэтому минимальную высоту ставим сами
  about: { minHeight: 110 },
  stepFields: { gap: 18 },
});
