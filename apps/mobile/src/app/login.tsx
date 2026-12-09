import { authPasswordLoginRequestSchema } from '@app/shared';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthFormScreen, type InputHandle, LabeledField, PasswordField, SubmitButton } from '../features/auth/FormKit';
import { authLogin, authStart } from '../lib/api';
import { useSession } from '../lib/session';
import { type, useColors } from '../ui/theme';
import { t } from '../i18n';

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
      setError(t('auth.enterEmailAndPassword'));
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signIn(await authLogin(parsed.data.email, parsed.data.password));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('common.somethingWrong'));
    } finally {
      setLoading(false);
    }
  };

  // Старый путь: код на почту (например, у аккаунтов, созданных до паролей)
  const byCode = async () => {
    const parsed = authPasswordLoginRequestSchema.shape.email.safeParse(email);
    if (!parsed.success) {
      setError(t('auth.enterEmailExample'));
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const response = await authStart({ email: parsed.data });
      setPendingLogin({ email: parsed.data, devCode: response.devCode });
      router.push('/verify');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('common.somethingWrong'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFormScreen title={t('auth.welcomeBack')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}>
      <LabeledField label={t('auth.email')} value={email} onChangeText={setEmail} keyboardType="email-address" inputMode="email" autoCapitalize="none" autoComplete="email" placeholder="name@mail.ru" returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => passwordRef.current?.focus()} />
      <PasswordField label={t('auth.password')} value={password} onChangeText={setPassword} autoComplete="current-password" inputRef={passwordRef} returnKeyType="done" onSubmitEditing={() => void submit()} />
      <Text accessibilityRole="link" onPress={() => router.push({ pathname: '/forgot-password', params: email.trim() ? { email: email.trim() } : {} })} style={[styles.forgot, { color: colors.muted }]}>
        {t('auth.forgot.link')}
      </Text>
      {error ? <Text accessibilityRole="alert" style={[type.subhead, { color: colors.danger }]}>{error}</Text> : null}
      <View style={styles.submit}>
        <SubmitButton title={t('auth.login')} onPress={() => void submit()} loading={loading} disabled={email.trim() === '' || password === ''} />
      </View>
      <Text accessibilityRole="link" onPress={() => void byCode()} style={[styles.link, { color: colors.muted }]}>
        {t('auth.loginByCode')}
      </Text>
    </AuthFormScreen>
  );
}

const styles = StyleSheet.create({
  submit: { marginTop: 10 },
  forgot: { fontSize: 14, lineHeight: 20, alignSelf: 'flex-end', paddingVertical: 6, marginTop: -6 },
  link: { fontSize: 14, lineHeight: 20, textAlign: 'center', paddingVertical: 12, marginVertical: -4 },
});
