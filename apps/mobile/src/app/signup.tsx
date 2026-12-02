import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { AuthFormScreen, type InputHandle, BirthDateField, CheckLine, GenderSegments, LabeledField, PasswordField, StrengthMeter, SubmitButton } from '../features/auth/FormKit';
import { inviteCodeForRole, parseSignupRole, setSignupDraft, type SignupRole } from '../features/auth/registration';
import {
  MIN_AGE,
  TEACHER_ID_MAX,
  displayNameOf,
  emptySignupValues,
  validateSignup,
  type Gender,
  type SignupField,
  type SignupValues,
} from '../features/auth/signupForm';
import { authStart } from '../lib/api';
import { useSession } from '../lib/session';
import { type, useColors } from '../ui/theme';

const GENDERS = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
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
    const inviteCode = inviteCodeForRole(role);
    if (inviteCode === null) {
      setError('Регистрация скоро откроется');
      return;
    }
    const email = values.email.trim().toLowerCase();
    setError(null);
    setLoading(true);
    try {
      const isGraduate = role === 'student' && values.isGraduate;
      const response = await authStart({ email, inviteCode, password: values.password, isGraduate });
      setSignupDraft({ email, displayName: displayNameOf(values) });
      setPendingLogin({ email, inviteCode, password: values.password, isGraduate, devCode: response.devCode });
      router.push('/verify');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Что-то пошло не так');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFormScreen title={role === 'student' ? 'Анкета студента' : 'Анкета преподавателя'} onBack={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}>
      <View style={styles.row}>
        <View style={styles.half}>
          <LabeledField label="Фамилия" value={values.lastName} onChangeText={(lastName) => set({ lastName })} onBlur={() => touch('lastName')} autoCapitalize="words" autoComplete="family-name" error={shown('lastName')} {...chain('lastName')} />
        </View>
        <View style={styles.half}>
          <LabeledField label="Имя" value={values.firstName} onChangeText={(firstName) => set({ firstName })} onBlur={() => touch('firstName')} autoCapitalize="words" autoComplete="given-name" error={shown('firstName')} {...chain('firstName')} />
        </View>
      </View>

      {role === 'teacher' ? (
        <View style={styles.group}>
          <LabeledField
            label="Отчество"
            value={values.noPatronymic ? '' : values.patronymic}
            onChangeText={(patronymic) => set({ patronymic })}
            onBlur={() => touch('patronymic')}
            autoCapitalize="words"
            autoComplete="additional-name"
            editable={!values.noPatronymic}
            error={values.noPatronymic ? undefined : shown('patronymic')}
            {...chain('patronymic')}
          />
          <CheckLine label="Нет отчества" checked={values.noPatronymic} onChange={(noPatronymic) => set({ noPatronymic })} />
        </View>
      ) : null}

      <LabeledField label="Почта" value={values.email} onChangeText={(email) => set({ email })} onBlur={() => touch('email')} keyboardType="email-address" inputMode="email" autoCapitalize="none" autoComplete="email" placeholder="name@mail.ru" error={shown('email')} {...chain('email')} />

      {role === 'teacher' ? (
        <LabeledField label="Идентификационный номер" value={values.teacherId} onChangeText={(teacherId) => set({ teacherId })} onBlur={() => touch('teacherId')} autoCapitalize="characters" maxLength={TEACHER_ID_MAX} error={shown('teacherId')} {...chain('teacherId')} />
      ) : null}

      <PasswordField label="Пароль" value={values.password} onChangeText={(password) => set({ password })} onBlur={() => touch('password')} error={shown('password')} hint={<StrengthMeter password={values.password} />} {...chain('password')} />
      <PasswordField label="Повторите пароль" value={values.passwordRepeat} onChangeText={(passwordRepeat) => set({ passwordRepeat })} onBlur={() => touch('passwordRepeat')} error={shown('passwordRepeat')} {...chain('passwordRepeat')} />

      {role === 'student' ? (
        <>
          <GenderSegments<Gender> label="Пол" options={GENDERS} value={values.gender} onChange={(gender) => set({ gender })} />
          <BirthDateField label="Дата рождения" value={values.birthDate} minAge={MIN_AGE} onChange={(birthDate) => { set({ birthDate }); touch('birthDate'); }} error={shown('birthDate')} />
          <CheckLine label="Я выпускник" checked={values.isGraduate} onChange={(isGraduate) => set({ isGraduate })} />
        </>
      ) : null}

      {error ? <Text accessibilityRole="alert" style={[type.subhead, { color: colors.danger }]}>{error}</Text> : null}

      <View style={styles.submit}>
        <SubmitButton title="Продолжить" onPress={() => void submit()} loading={loading} disabled={!valid} />
      </View>
      <Text accessibilityRole="link" onPress={() => switchRole(role === 'student' ? 'teacher' : 'student')} style={[styles.link, { color: colors.muted }]}>
        {role === 'student' ? 'Я преподаватель →' : 'Я студент →'}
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
