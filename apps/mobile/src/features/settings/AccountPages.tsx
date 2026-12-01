import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { deleteAccount } from '../../lib/api';
import { disablePush } from '../../lib/push';
import { useSession, useSignedIn } from '../../lib/session';
import { CodeField } from '../../ui/CodeField';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Button, ErrorText, Field } from '../../ui/components';
import { showToast } from '../../ui/toastStore';
import { type, useColors } from '../../ui/theme';
import { NavRow, Note, Section } from './parts';
import { usePref } from './prefs';
import { DEV_CODE, TEST_EMAIL } from './settingsContent';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE_LENGTH = 4;

// Раздел «Аккаунт»: почта с кнопкой «Изменить», пароль, удаление аккаунта
export function AccountBody() {
  const router = useRouter();
  const colors = useColors();
  const [email] = usePref('emailOverride', TEST_EMAIL);
  const open = (page: string) => router.push({ pathname: '/settings/more/[page]', params: { page } });
  return (
    <View>
      <Section title="Данные входа">
        <View style={[styles.emailRow, { borderBottomColor: colors.border }]}>
          <View style={styles.emailText}>
            <Text style={[type.footnote, { color: colors.muted }]}>Электронная почта</Text>
            <Text numberOfLines={1} style={[type.body, { color: colors.text }]}>
              {email}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Изменить электронную почту" hitSlop={8} onPress={() => open('email')} style={({ pressed }) => [styles.change, { backgroundColor: colors.fill, opacity: pressed ? 0.6 : 1 }]}>
            <Text style={[type.subhead, styles.changeText, { color: colors.text }]}>Изменить</Text>
          </Pressable>
        </View>
        <NavRow title="Изменение пароля" onPress={() => open('password')} last />
      </Section>
      <Section>
        <NavRow title="Удалить аккаунт" danger onPress={() => open('delete-account')} last />
      </Section>
    </View>
  );
}

// Шаг «введите код с почты»: общий для смены почты и удаления аккаунта. TODO: настоящий код придёт с сервера
function CodeStep({ email, onVerified, actionTitle }: { email: string; onVerified: () => void; actionTitle: string }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const check = () => {
    if (code === DEV_CODE) onVerified();
    else setError('Неверный код. Попробуйте ещё раз');
  };
  return (
    <View style={styles.form}>
      <Text style={[type.body, styles.text]}>Мы отправили код на {email}. Введите его ниже.</Text>
      <CodeField
        label="Код из письма"
        length={CODE_LENGTH}
        value={code}
        onChange={(next) => {
          setCode(next);
          setError(null);
        }}
        error={error}
        hint={__DEV__ ? `В разработке код — ${DEV_CODE}` : undefined}
      />
      <Button title={actionTitle} disabled={code.length < CODE_LENGTH} onPress={check} />
    </View>
  );
}

export function EmailChangePage() {
  const router = useRouter();
  const [, setEmail] = usePref('emailOverride', TEST_EMAIL);
  const [step, setStep] = useState<'enter' | 'code'>('enter');
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const next = value.trim().toLowerCase();

  if (step === 'code') {
    return (
      <CodeStep
        email={next}
        actionTitle="Подтвердить"
        onVerified={() => {
          setEmail(next);
          showToast('Почта изменена');
          router.back();
        }}
      />
    );
  }
  return (
    <View style={styles.form}>
      <Text style={[type.body, styles.text]}>Введите новую почту — на неё придёт код подтверждения.</Text>
      <Field label="Новая почта" value={value} onChangeText={(text) => { setValue(text); setError(null); }} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} error={error} />
      <Button
        title="Отправить код"
        disabled={value.trim() === ''}
        onPress={() => {
          if (!EMAIL_RE.test(next)) setError('Проверьте адрес: он должен выглядеть как name@example.com');
          else setStep('code');
        }}
      />
    </View>
  );
}

export function PasswordPage() {
  const router = useRouter();
  const [current, setCurrent] = useState('');
  const [fresh, setFresh] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const save = () => {
    if (fresh.length < 8) return setError('Новый пароль — не короче 8 символов');
    if (fresh !== repeat) return setError('Пароли не совпадают');
    // TODO: у нас вход по коду из письма, пароль пока не используется — здесь ничего не отправляется на сервер
    showToast('Пароль сохранён');
    router.back();
  };
  return (
    <View style={styles.form}>
      <Field label="Текущий пароль" value={current} onChangeText={setCurrent} secureTextEntry autoCapitalize="none" />
      <Field label="Новый пароль" value={fresh} onChangeText={(text) => { setFresh(text); setError(null); }} secureTextEntry autoCapitalize="none" />
      <Field label="Повторите новый пароль" value={repeat} onChangeText={(text) => { setRepeat(text); setError(null); }} secureTextEntry autoCapitalize="none" />
      <ErrorText>{error}</ErrorText>
      <Button title="Сохранить" disabled={current === '' || fresh === '' || repeat === ''} onPress={save} />
      <Note>Сейчас вход выполняется по коду из письма, поэтому пароль пока не используется.</Note>
    </View>
  );
}

export function DeleteAccountPage() {
  const { forgetSession } = useSession();
  const { token } = useSignedIn();
  const [email] = usePref('emailOverride', TEST_EMAIL);
  const [step, setStep] = useState<'warn' | 'code'>('warn');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setError(null);
    setBusy(true);
    try {
      await deleteAccount(token);
      await disablePush(null);
      await forgetSession();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Что-то пошло не так');
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <View style={styles.form}>
      {step === 'warn' ? (
        <>
          <Text style={[type.body, styles.text]}>Если удалить аккаунт, исчезнет всё: профиль, фото, публикации, истории, комментарии, лайки и ваш ник в голосовых комнатах. Отменить это нельзя.</Text>
          <Text style={[type.body, styles.text]}>Для подтверждения мы отправим код на вашу почту.</Text>
          <Button variant="danger" title="Продолжить" onPress={() => setStep('code')} />
        </>
      ) : (
        <CodeStep email={email} actionTitle="Удалить аккаунт" onVerified={() => setConfirming(true)} />
      )}
      <ErrorText>{error}</ErrorText>
      <ConfirmDialog
        visible={confirming}
        title="Удалить аккаунт навсегда?"
        message="Профиль, фото и все данные исчезнут. Отменить это нельзя"
        confirmTitle="Удалить"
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
  change: { minHeight: 36, paddingHorizontal: 14, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  changeText: { fontWeight: '600' },
  form: { gap: 16, paddingTop: 12 },
  text: { lineHeight: 24 },
});
