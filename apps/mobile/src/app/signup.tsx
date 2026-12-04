import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { AuthFormScreen, type InputHandle, BirthDateField, CheckLine, GenderSegments, LabeledField, PasswordField, StrengthMeter, SubmitButton } from '../features/auth/FormKit';
import { parseSignupRole, toSignup, type SignupRole } from '../features/auth/registration';
import {
  MIN_AGE,
  TEACHER_ID_MAX,
  emptySignupValues,
  validateSignup,
  type Gender,
  type SignupField,
  type SignupValues,
} from '../features/auth/signupForm';
import { authStart } from '../lib/api';
import { useSession } from '../lib/session';
import { type, useColors } from '../ui/theme';
import { t } from '../i18n';

const GENDERS = [
  { value: 'male', get label() { return t('auth.gender.male'); } },
  { value: 'female', get label() { return t('auth.gender.female'); } },
] as const;

// Регистрация: сразу анкета студента (стиль «А»: подпись над каждым полем); внизу ссылка на анкету преподавателя
export default function SignupScreen() {
  const router = useRouter();
  const colors = useColors();
  const { setPendingLogin } = useSession();
  const [role, setRole] = useState<SignupRole>(parseSignupRole(useLocalSearchParams<{ role?: string }>().role) ?? 'student');
  const [values, setValues] = useState<SignupValues>(emptySignupValues);
  // Ошибку под полем показываем после того, как человек из него вышел; «пароли не совпадают» — сразу при вводе
  const [touched, setTouched] = useState<Partial<Record<SignupField, boolean>>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Порядок полей для кнопки «Далее» на клавиатуре; на последнем — «Готово»
  const refs = useRef<Record<string, InputHandle | null>>({});
  const order = ['lastName', 'firstName', ...(role === 'teacher' && !values.noPatronymic ? ['patronymic'] : []), 'email', ...(role === 'teacher' ? ['teacherId'] : []), 'password', 'passwordRepeat'];
  const chain = (name: string) => {
    const index = order.indexOf(name);
    const last = index === order.length - 1;
    return {
      inputRef: (element: InputHandle | null) => {
        refs.current[name] = element;
      },
      returnKeyType: last ? ('done' as const) : ('next' as const),
      blurOnSubmit: last,
      onSubmitEditing: () => (last ? Keyboard.dismiss() : refs.current[order[index + 1]!]?.focus()),
    };
  };

  const errors = validateSignup(role, values);
  const valid = Object.keys(errors).length === 0;
  const set = (patch: Partial<SignupValues>) => setValues((current) => ({ ...current, ...patch }));
  const touch = (field: SignupField) => setTouched((current) => ({ ...current, [field]: true }));
  const shown = (field: SignupField) => (touched[field] || (field === 'passwordRepeat' && values.passwordRepeat !== '') ? errors[field] : undefined);

  const switchRole = (next: SignupRole) => {
    setRole(next);
    setError(null);
  };

  const submit = async () => {
    if (!valid) return;
    const signup = toSignup(role, values);
    if (signup === null) return;
    const email = values.email.trim().toLowerCase();
    setError(null);
    setLoading(true);
    try {
      // Роль и анкета уходят на сервер вместе с почтой и паролем; аккаунт и профиль появятся после кода из письма
      const isGraduate = role === 'student' && values.isGraduate;
      const response = await authStart({ email, signup, password: values.password, isGraduate });
      setPendingLogin({ email, signup, password: values.password, isGraduate, devCode: response.devCode });
      router.push('/verify');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('common.somethingWrong'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFormScreen title={role === 'student' ? t('auth.studentForm') : t('auth.teacherForm')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}>
      <View style={styles.row}>
        <View style={styles.half}>
          <LabeledField label={t('auth.lastName')} value={values.lastName} onChangeText={(lastName) => set({ lastName })} onBlur={() => touch('lastName')} autoCapitalize="words" autoComplete="family-name" error={shown('lastName')} {...chain('lastName')} />
        </View>
        <View style={styles.half}>
          <LabeledField label={t('auth.firstName')} value={values.firstName} onChangeText={(firstName) => set({ firstName })} onBlur={() => touch('firstName')} autoCapitalize="words" autoComplete="given-name" error={shown('firstName')} {...chain('firstName')} />
        </View>
      </View>

      {role === 'teacher' ? (
        <View style={styles.group}>
          <LabeledField
            label={t('auth.patronymic')}
            value={values.noPatronymic ? '' : values.patronymic}
            onChangeText={(patronymic) => set({ patronymic })}
            onBlur={() => touch('patronymic')}
            autoCapitalize="words"
            autoComplete="additional-name"
            editable={!values.noPatronymic}
            error={values.noPatronymic ? undefined : shown('patronymic')}
            {...chain('patronymic')}
          />
          <CheckLine label={t('auth.noPatronymic')} checked={values.noPatronymic} onChange={(noPatronymic) => set({ noPatronymic })} />
        </View>
      ) : null}

      <LabeledField label={t('auth.email')} value={values.email} onChangeText={(email) => set({ email })} onBlur={() => touch('email')} keyboardType="email-address" inputMode="email" autoCapitalize="none" autoComplete="email" placeholder="name@mail.ru" error={shown('email')} {...chain('email')} />

      {role === 'teacher' ? (
        <LabeledField label={t('auth.teacherId')} value={values.teacherId} onChangeText={(teacherId) => set({ teacherId })} onBlur={() => touch('teacherId')} autoCapitalize="characters" maxLength={TEACHER_ID_MAX} error={shown('teacherId')} {...chain('teacherId')} />
      ) : null}

      <PasswordField label={t('auth.password')} value={values.password} onChangeText={(password) => set({ password })} onBlur={() => touch('password')} error={shown('password')} hint={<StrengthMeter password={values.password} />} {...chain('password')} />
      <PasswordField label={t('auth.repeatPassword')} value={values.passwordRepeat} onChangeText={(passwordRepeat) => set({ passwordRepeat })} onBlur={() => touch('passwordRepeat')} error={shown('passwordRepeat')} {...chain('passwordRepeat')} />

      {role === 'student' ? (
        <>
          <GenderSegments<Gender> label={t('auth.genderLabel')} options={GENDERS} value={values.gender} onChange={(gender) => set({ gender })} />
          <BirthDateField label={t('auth.birth.title')} value={values.birthDate} minAge={MIN_AGE} onChange={(birthDate) => { set({ birthDate }); touch('birthDate'); }} error={shown('birthDate')} />
          <CheckLine label={t('auth.graduate')} checked={values.isGraduate} onChange={(isGraduate) => set({ isGraduate })} />
        </>
      ) : null}

      {error ? <Text accessibilityRole="alert" style={[type.subhead, { color: colors.danger }]}>{error}</Text> : null}

      <View style={styles.submit}>
        <SubmitButton title={t('common.continue')} onPress={() => void submit()} loading={loading} disabled={!valid} />
      </View>
      <Text accessibilityRole="link" onPress={() => switchRole(role === 'student' ? 'teacher' : 'student')} style={[styles.link, { color: colors.muted }]}>
        {role === 'student' ? t('auth.imTeacher') : t('auth.imStudent')}
      </Text>
    </AuthFormScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1, minWidth: 0 },
  group: { gap: 8 },
  submit: { marginTop: 10 },
  link: { fontSize: 14, lineHeight: 20, textAlign: 'center', paddingVertical: 12, marginVertical: -4 },
});
