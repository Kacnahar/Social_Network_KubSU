import { authPasswordLoginRequestSchema } from '@app/shared';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthFormScreen, type InputHandle, LabeledField, PasswordField, SubmitButton } from '../features/auth/FormKit';
import { authLogin, authStart } from '../lib/api';
import { useSession } from '../lib/session';
import { type, useColors } from '../ui/theme';

// Вход в существующий аккаунт: почта и пароль. Для старых аккаунтов без пароля — ссылка «Войти по коду из письма»
export default function LoginScreen() {
  const router = useRouter();
  const colors = useColors();
  const { setPendingLogin, signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<InputHandle>(null);

  const submit = async () => {
    const parsed = authPasswordLoginRequestSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError('Введите почту и пароль');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signIn(await authLogin(parsed.data.email, parsed.data.password));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Что-то пошло не так');
    } finally {
      setLoading(false);
    }
  };

  // Старый путь: код на почту (например, у аккаунтов, созданных до паролей)
  const byCode = async () => {
    const parsed = authPasswordLoginRequestSchema.shape.email.safeParse(email);
    if (!parsed.success) {
      setError('Введите почту, например name@mail.ru');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const response = await authStart({ email: parsed.data });
      setPendingLogin({ email: parsed.data, devCode: response.devCode });
      router.push('/verify');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Что-то пошло не так');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFormScreen title="С возвращением" onBack={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}>
      <LabeledField label="Почта" value={email} onChangeText={setEmail} keyboardType="email-address" inputMode="email" autoCapitalize="none" autoComplete="email" placeholder="name@mail.ru" returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => passwordRef.current?.focus()} />
      <PasswordField label="Пароль" value={password} onChangeText={setPassword} autoComplete="current-password" inputRef={passwordRef} returnKeyType="done" onSubmitEditing={() => void submit()} />
      {error ? <Text accessibilityRole="alert" style={[type.subhead, { color: colors.danger }]}>{error}</Text> : null}
      <View style={styles.submit}>
        <SubmitButton title="Войти" onPress={() => void submit()} loading={loading} disabled={email.trim() === '' || password === ''} />
      </View>
      <Text accessibilityRole="link" onPress={() => void byCode()} style={[styles.link, { color: colors.muted }]}>
        Войти по коду из письма
      </Text>
    </AuthFormScreen>
  );
}

const styles = StyleSheet.create({
  submit: { marginTop: 10 },
  link: { fontSize: 14, lineHeight: 20, textAlign: 'center', paddingVertical: 12, marginVertical: -4 },
});
