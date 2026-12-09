import { LOGIN_CODE_LENGTH, TEST_LOGIN_CODE, isTestLoginEmail, passwordErrorKey, passwordResetStartRequestSchema, PASSWORD_MAX, PASSWORD_MIN } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthFormScreen, type InputHandle, LabeledField, PasswordField, StrengthMeter, SubmitButton } from '../features/auth/FormKit';
import { passwordReset, passwordResetStart } from '../lib/api';
import { useSession } from '../lib/session';
import { CodeField } from '../ui/CodeField';
import { type, useColors } from '../ui/theme';
import { t } from '../i18n';

// «Забыли пароль?»: почта → код из письма и новый пароль (дважды) → человек сразу входит,
// а все остальные устройства выходят. На шаге с почтой ответ одинаковый, есть такой аккаунт или нет
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const colors = useColors();
  const { signIn } = useSession();
  const params = useLocalSearchParams<{ email?: string }>();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [devCode, setDevCode] = useState<string | undefined>();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const repeatRef = useRef<InputHandle>(null);

  const message = (caught: unknown) => (caught instanceof Error ? caught.message : t('common.somethingWrong'));

  const sendCode = async () => {
    const parsed = passwordResetStartRequestSchema.shape.email.safeParse(email);
    if (!parsed.success) return setError(t('auth.enterEmailExample'));
    setError(null);
    setLoading(true);
    try {
      const response = await passwordResetStart(parsed.data);
      setEmail(parsed.data);
      setDevCode(response.devCode);
      setNotice(step === 'code' ? t('auth.verify.newCodeSent') : null);
      setStep('code');
    } catch (caught) {
      setError(message(caught));
    } finally {
      setLoading(false);
    }
  };

  const isTestCode = __DEV__ && isTestLoginEmail(email) && code === TEST_LOGIN_CODE;
  const codeComplete = code.length === LOGIN_CODE_LENGTH || isTestCode;
  const passwordKey = password === '' ? null : passwordErrorKey(password);
  const passwordProblem = passwordKey ? t(`errors.password.${passwordKey}`, { min: PASSWORD_MIN, max: PASSWORD_MAX }) : undefined;
  const repeatProblem = repeat !== '' && repeat !== password ? t('auth.errors.passwordsDiffer') : undefined;

  const save = async () => {
    if (!codeComplete) return setError(t('auth.verify.enterCode', { count: LOGIN_CODE_LENGTH }));
    if (password === '' || passwordKey) return setError(passwordProblem ?? t('auth.forgot.enterPassword'));
    if (repeat !== password) return setError(repeat === '' ? t('auth.errors.repeatPassword') : t('auth.errors.passwordsDiffer'));
    setError(null);
    setLoading(true);
    try {
      await signIn(await passwordReset(email, code, password));
    } catch (caught) {
      setError(message(caught));
      setLoading(false);
    }
  };

  const back = () => {
    if (step === 'code') {
      setStep('email');
      setCode('');
      setError(null);
      setNotice(null);
    } else if (router.canGoBack()) router.back();
    else router.replace('/login');
  };

  const errorLine = error ? <Text accessibilityRole="alert" style={[type.subhead, { color: colors.danger }]}>{error}</Text> : null;

  if (step === 'email') {
    return (
      <AuthFormScreen title={t('auth.forgot.title')} onBack={back}>
        <Text style={[type.body, { color: colors.muted }]}>{t('auth.forgot.emailHint')}</Text>
        <LabeledField label={t('auth.email')} value={email} onChangeText={setEmail} keyboardType="email-address" inputMode="email" autoCapitalize="none" autoComplete="email" placeholder="name@mail.ru" returnKeyType="done" onSubmitEditing={() => void sendCode()} />
        {errorLine}
        <View style={styles.submit}>
          <SubmitButton title={t('auth.forgot.getCode')} onPress={() => void sendCode()} loading={loading} disabled={email.trim() === ''} />
        </View>
      </AuthFormScreen>
    );
  }

  return (
    <AuthFormScreen title={t('auth.forgot.newPasswordTitle')} onBack={back}>
      <Text style={[type.body, { color: colors.muted }]}>{t('auth.forgot.codeSent', { email })}</Text>
      <CodeField
        label={t('auth.verify.codeLabel')}
        length={LOGIN_CODE_LENGTH}
        value={code}
        onChange={(next) => {
          setCode(next);
          setError(null);
        }}
        hint={devCode ? t('auth.verify.devHint', { code: devCode }) : undefined}
      />
      <PasswordField label={t('auth.forgot.newPassword')} value={password} onChangeText={setPassword} error={passwordProblem} hint={<StrengthMeter password={password} />} returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => repeatRef.current?.focus()} />
      <PasswordField label={t('auth.repeatPassword')} value={repeat} onChangeText={setRepeat} error={repeatProblem} inputRef={repeatRef} returnKeyType="done" onSubmitEditing={() => void save()} />
      {notice ? <Text style={[type.subhead, { color: colors.muted }]}>{notice}</Text> : null}
      {errorLine}
      <View style={styles.submit}>
        <SubmitButton title={t('auth.forgot.saveAndLogin')} onPress={() => void save()} loading={loading} disabled={!codeComplete || password === '' || repeat === ''} />
      </View>
      <Text accessibilityRole="link" onPress={() => void sendCode()} style={[styles.link, { color: colors.muted }]}>
        {t('auth.verify.resend')}
      </Text>
    </AuthFormScreen>
  );
}

const styles = StyleSheet.create({
  submit: { marginTop: 10 },
  link: { fontSize: 14, lineHeight: 20, textAlign: 'center', paddingVertical: 12, marginVertical: -4 },
});
