import { LOGIN_CODE_LENGTH, PASSWORD_MAX, PASSWORD_MIN, passwordErrorKey } from '@app/shared';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { deleteAccount } from '../../lib/api';
import { disablePush } from '../../lib/push';
import { useSession, useSignedIn } from '../../lib/session';
import { CodeField } from '../../ui/CodeField';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Button, ErrorText, Field } from '../../ui/components';
import { showToast } from '../../ui/toastStore';
import { rounded, type, useColors } from '../../ui/theme';
import { NavRow, Note, Section } from './parts';
import { type OwnMail, changePassword, finishPasswordSetup, getOwnEmail, startAccountDeletion, startEmailChange, startPasswordSetup, verifyEmailChange } from './accountApi';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Своя почта и «есть ли пароль» с сервера (только владельцу). Пока грузится — null
function useOwnMail(): OwnMail | null {
  const { token } = useSignedIn();
  const [mail, setMail] = useState<OwnMail | null>(null);
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      getOwnEmail(token)
        .then((value) => alive && setMail(value))
        .catch(() => undefined);
      return () => {
        alive = false;
      };
    }, [token]),
  );
  return mail;
}

// Назад в «Аккаунт»; если экран открыли прямой ссылкой и возвращаться некуда — открыть «Аккаунт»
function useLeave(): () => void {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/settings/[item]', params: { item: 'account' } }));
}

const errorText = (caught: unknown): string => (caught instanceof Error ? caught.message : t('common.somethingWrong'));

// Правила нового пароля — те же, что при регистрации (проверку повторяет сервер)
function passwordRuleError(password: string): string | null {
  const key = passwordErrorKey(password);
  if (key === 'short') return t('errors.password.short', { min: PASSWORD_MIN });
  if (key === 'long') return t('errors.password.long', { max: PASSWORD_MAX });
  if (key === 'lettersDigits') return t('errors.password.lettersDigits');
  return null;
}

// Длина кода: у тестовых почт в разработке код короче (0000), иначе — как у кода входа
const codeLength = (devCode?: string) => devCode?.length ?? LOGIN_CODE_LENGTH;

// Поле кода из письма (код присылает сервер; в разработке он показан подсказкой)
function ServerCode({ value, onChange, devCode, error }: { value: string; onChange: (code: string) => void; devCode?: string; error: string | null }) {
  return (
    <CodeField
      label={t('settings.account.codeLabel')}
      length={codeLength(devCode)}
      value={value}
      onChange={onChange}
      error={error}
      hint={__DEV__ && devCode ? t('settings.account.devCode', { code: devCode }) : undefined}
    />
  );
}

// Раздел «Аккаунт»: почта с кнопкой «Изменить», пароль (или «Задать пароль», если его нет), удаление аккаунта
export function AccountBody() {
  const router = useRouter();
  const colors = useColors();
  const mail = useOwnMail();
  const open = (page: string) => router.push({ pathname: '/settings/more/[page]', params: { page } });
  return (
    <View>
      <Section title={t('settings.account.loginData')}>
        <View style={[styles.emailRow, { borderBottomColor: colors.border }]}>
          <View style={styles.emailText}>
            <Text style={[type.footnote, { color: colors.muted }]}>{t('settings.account.email')}</Text>
            <Text numberOfLines={1} style={[type.body, { color: colors.text }]}>
              {mail?.email ?? '—'}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('settings.account.changeLabel')} hitSlop={8} onPress={() => open('email')} style={({ pressed }) => [styles.change, { backgroundColor: colors.fill, opacity: pressed ? 0.6 : 1 }]}>
            <Text style={[type.subhead, styles.changeText, { color: colors.text }]}>{t('settings.account.change')}</Text>
          </Pressable>
        </View>
        <NavRow title={mail && !mail.hasPassword ? t('settings.account.setPassword') : t('settings.account.changePassword')} onPress={() => open('password')} last />
      </Section>
      <Section>
        <NavRow title={t('settings.account.delete')} danger onPress={() => open('delete-account')} last />
      </Section>
    </View>
  );
}

// Смена почты: новая почта и текущий пароль → код на НОВУЮ почту → почта меняется только после верного кода.
// Шаг 1 отвечает одинаково, свободна почта или занята; «занята» сервер скажет только после верного кода
export function EmailChangePage() {
  const colors = useColors();
  const leave = useLeave();
  const { token } = useSignedIn();
  const [step, setStep] = useState<'enter' | 'code'>('enter');
  const [value, setValue] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const next = value.trim().toLowerCase();

  const send = async () => {
    if (!EMAIL_RE.test(next)) return setError(t('settings.account.badEmail'));
    setError(null);
    setBusy(true);
    try {
      setDevCode(await startEmailChange(token, next, password));
      setCode('');
      setStep('code');
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    setError(null);
    setBusy(true);
    try {
      await verifyEmailChange(token, code);
      showToast(t('settings.account.emailChanged'));
      leave();
    } catch (caught) {
      setError(errorText(caught));
      setBusy(false);
    }
  };

  if (step === 'code') {
    return (
      <View style={styles.form}>
        <Text style={[type.body, styles.text, { color: colors.text }]}>{t('settings.account.codeSentIfFree', { email: next })}</Text>
        <ServerCode value={code} devCode={devCode} error={error} onChange={(entered) => { setCode(entered); setError(null); }} />
        <Button title={t('settings.account.confirm')} loading={busy} disabled={code.length < codeLength(devCode)} onPress={() => void confirm()} />
        <Button variant="plain" title={t('settings.account.otherEmail')} onPress={() => { setStep('enter'); setError(null); }} />
      </View>
    );
  }
  return (
    <View style={styles.form}>
      <Text style={[type.body, styles.text, { color: colors.text }]}>{t('settings.account.enterNewEmail')}</Text>
      <Field label={t('settings.account.newEmail')} value={value} onChangeText={(text) => { setValue(text); setError(null); }} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
      <Field label={t('settings.account.currentPassword')} value={password} onChangeText={(text) => { setPassword(text); setError(null); }} secureTextEntry autoCapitalize="none" autoCorrect={false} />
      <ErrorText>{error}</ErrorText>
      <Button title={t('settings.account.sendCode')} loading={busy} disabled={value.trim() === '' || password === ''} onPress={() => void send()} />
    </View>
  );
}

// Пароль: у кого он есть — смена (текущий + новый); у кого нет — «Задать пароль» через код на свою почту.
// «Пароль сохранён» — только после успешного ответа сервера
export function PasswordPage() {
  const mail = useOwnMail();
  if (!mail) return null;
  return mail.hasPassword ? <ChangePassword /> : <SetPassword email={mail.email} />;
}

function ChangePassword() {
  const leave = useLeave();
  const { token } = useSignedIn();
  const [current, setCurrent] = useState('');
  const [fresh, setFresh] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    const rule = passwordRuleError(fresh);
    if (rule) return setError(rule);
    if (fresh !== repeat) return setError(t('settings.account.passwordMismatch'));
    if (fresh === current) return setError(t('errors.account.samePassword'));
    setError(null);
    setBusy(true);
    try {
      await changePassword(token, current, fresh);
      showToast(t('settings.account.passwordSaved'));
      leave();
    } catch (caught) {
      setError(errorText(caught));
      setBusy(false);
    }
  };
  return (
    <View style={styles.form}>
      <Field label={t('settings.account.currentPassword')} value={current} onChangeText={(text) => { setCurrent(text); setError(null); }} secureTextEntry autoCapitalize="none" />
      <Field label={t('settings.account.newPassword')} value={fresh} onChangeText={(text) => { setFresh(text); setError(null); }} secureTextEntry autoCapitalize="none" />
      <Field label={t('settings.account.repeatPassword')} value={repeat} onChangeText={(text) => { setRepeat(text); setError(null); }} secureTextEntry autoCapitalize="none" />
      <ErrorText>{error}</ErrorText>
      <Button title={t('common.save')} loading={busy} disabled={current === '' || fresh === '' || repeat === ''} onPress={() => void save()} />
      <Note>{t('settings.account.passwordNote')}</Note>
    </View>
  );
}

function SetPassword({ email }: { email: string | null }) {
  const colors = useColors();
  const leave = useLeave();
  const { token } = useSignedIn();
  const [step, setStep] = useState<'intro' | 'form'>('intro');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState<string | undefined>();
  const [fresh, setFresh] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setError(null);
    setBusy(true);
    try {
      setDevCode(await startPasswordSetup(token));
      setCode('');
      setStep('form');
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    const rule = passwordRuleError(fresh);
    if (rule) return setError(rule);
    if (fresh !== repeat) return setError(t('settings.account.passwordMismatch'));
    setError(null);
    setBusy(true);
    try {
      await finishPasswordSetup(token, code, fresh);
      showToast(t('settings.account.passwordSaved'));
      leave();
    } catch (caught) {
      setError(errorText(caught));
      setBusy(false);
    }
  };

  if (step === 'intro') {
    return (
      <View style={styles.form}>
        <Text style={[type.body, styles.text, { color: colors.text }]}>{t('settings.account.setPasswordIntro')}</Text>
        <ErrorText>{error}</ErrorText>
        <Button title={t('settings.account.sendCode')} loading={busy} disabled={!email} onPress={() => void send()} />
      </View>
    );
  }
  return (
    <View style={styles.form}>
      <Text style={[type.body, styles.text, { color: colors.text }]}>{t('settings.account.codeSentOwn', { email: email ?? '' })}</Text>
      <ServerCode value={code} devCode={devCode} error={null} onChange={(entered) => { setCode(entered); setError(null); }} />
      <Field label={t('settings.account.newPassword')} value={fresh} onChangeText={(text) => { setFresh(text); setError(null); }} secureTextEntry autoCapitalize="none" />
      <Field label={t('settings.account.repeatPassword')} value={repeat} onChangeText={(text) => { setRepeat(text); setError(null); }} secureTextEntry autoCapitalize="none" />
      <ErrorText>{error}</ErrorText>
      <Button title={t('common.save')} loading={busy} disabled={code.length < codeLength(devCode) || fresh === '' || repeat === ''} onPress={() => void save()} />
      <Note>{t('settings.account.passwordNote')}</Note>
    </View>
  );
}

// Удаление: предупреждение → текущий пароль (если есть) → код на свою почту → подтверждение. Без верного кода сервер не удаляет.
// Гостю без почты код прислать некуда — после предупреждения сразу подтверждение
export function DeleteAccountPage() {
  const colors = useColors();
  const { forgetSession } = useSession();
  const { token } = useSignedIn();
  const mail = useOwnMail();
  const [step, setStep] = useState<'warn' | 'auth' | 'code'>('warn');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState<string | undefined>();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const proceed = () => {
    if (!mail) return;
    if (mail.email) setStep('auth');
    else setConfirming(true);
  };

  const send = async () => {
    setError(null);
    setBusy(true);
    try {
      setDevCode(await startAccountDeletion(token, mail?.hasPassword ? password : undefined));
      setCode('');
      setStep('code');
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setError(null);
    setBusy(true);
    try {
      await deleteAccount(token, mail?.email ? code : undefined);
      await disablePush(null);
      await forgetSession();
    } catch (caught) {
      setError(errorText(caught));
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <View style={styles.form}>
      {step === 'warn' ? (
        <>
          <Text style={[type.body, styles.text, { color: colors.text }]}>{t('settings.account.deleteWarn')}</Text>
          {mail?.email ? <Text style={[type.body, styles.text, { color: colors.text }]}>{t('settings.account.deleteCodeInfo')}</Text> : null}
          <Button variant="danger" title={t('common.continue')} disabled={!mail} onPress={proceed} />
        </>
      ) : step === 'auth' ? (
        <>
          <Text style={[type.body, styles.text, { color: colors.text }]}>{mail?.hasPassword ? t('settings.account.deletePasswordInfo') : t('settings.account.deleteCodeInfo')}</Text>
          {mail?.hasPassword ? (
            <Field label={t('settings.account.currentPassword')} value={password} onChangeText={(text) => { setPassword(text); setError(null); }} secureTextEntry autoCapitalize="none" autoCorrect={false} />
          ) : null}
          <Button variant="danger" title={t('settings.account.sendCode')} loading={busy} disabled={!!mail?.hasPassword && password === ''} onPress={() => void send()} />
        </>
      ) : (
        <>
          <Text style={[type.body, styles.text, { color: colors.text }]}>{t('settings.account.codeSentOwn', { email: mail?.email ?? '' })}</Text>
          <ServerCode value={code} devCode={devCode} error={null} onChange={(entered) => { setCode(entered); setError(null); }} />
          <Button variant="danger" title={t('settings.account.delete')} disabled={code.length < codeLength(devCode)} onPress={() => setConfirming(true)} />
        </>
      )}
      <ErrorText>{error}</ErrorText>
      <ConfirmDialog
        visible={confirming}
        title={t('settings.account.deleteConfirmTitle')}
        message={t('settings.account.deleteConfirmMessage')}
        confirmTitle={t('common.delete')}
        danger
        loading={busy}
        onConfirm={() => void remove()}
        onCancel={() => setConfirming(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  emailRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  emailText: { flex: 1, gap: 1 },
  change: { minHeight: 36, paddingHorizontal: 14, ...rounded('md'), alignItems: 'center', justifyContent: 'center' },
  changeText: { fontWeight: '600' },
  form: { gap: 16, paddingTop: 12 },
  text: { lineHeight: 24 },
});
