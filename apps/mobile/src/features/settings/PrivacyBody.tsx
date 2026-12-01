import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CodeField } from '../../ui/CodeField';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Button } from '../../ui/components';
import { showToast } from '../../ui/toastStore';
import { radius, type, useColors } from '../../ui/theme';
import { NavRow, PickRow, Section, ToggleRow } from './parts';
import { usePref } from './prefs';
import { AUDIENCE_CHOICES, DEV_CODE, PRIVACY_ROWS, TEST_LOGINS, TEST_SESSIONS, TWO_FACTOR_INTRO, TWO_FACTOR_KEY, type AudienceChoice } from './settingsContent';

const useOthersEnded = () => usePref('sessionsEnded', false);

// Кнопка «Завершить другие сеансы» с подтверждением (в тестовых данных — просто убирает другие устройства из списка)
function EndOthers() {
  const [ended, setEnded] = useOthersEnded();
  const [confirming, setConfirming] = useState(false);
  if (ended) return null;
  return (
    <>
      <View style={styles.endWrap}>
        <Button variant="danger" title="Завершить другие сеансы" size="compact" square onPress={() => setConfirming(true)} />
      </View>
      <ConfirmDialog
        visible={confirming}
        title="Завершить другие сеансы?"
        message="Вы выйдете из аккаунта на всех устройствах, кроме этого"
        confirmTitle="Завершить"
        danger
        onConfirm={() => {
          setConfirming(false);
          setEnded(true);
          showToast('Другие сеансы завершены');
        }}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}

// «Конфиденциальность и безопасность»: две группы
export function PrivacyBody() {
  const router = useRouter();
  const [closed, setClosed] = usePref('privacy.closed', false);
  const [messages, setMessages] = usePref<AudienceChoice>('privacy.messages', 'all');
  const [tags, setTags] = usePref<AudienceChoice>('privacy.tags', 'all');
  const [friends, setFriends] = usePref<AudienceChoice>('privacy.friends', 'all');
  const [activity, setActivity] = usePref<AudienceChoice>('privacy.activity', 'all');
  const [twoFactor, setTwoFactor] = usePref('twoFactor', false);
  const [ended] = useOthersEnded();
  const values = { messages, tags, friends, activity };
  const setters = { messages: setMessages, tags: setTags, friends: setFriends, activity: setActivity };
  const open = (page: string) => router.push({ pathname: '/settings/more/[page]', params: { page } });
  const sessions = ended ? 1 : TEST_SESSIONS.length;

  return (
    <View>
      <Section title="Конфиденциальность">
        <ToggleRow title="Закрытый аккаунт" note="Ваши публикации увидят только друзья" value={closed} onChange={setClosed} />
        {PRIVACY_ROWS.map((row, index) => (
          <PickRow key={row.key} title={row.label} value={values[row.key]} options={AUDIENCE_CHOICES} onChange={setters[row.key]} last={index === PRIVACY_ROWS.length - 1} />
        ))}
      </Section>
      <Section title="Безопасность">
        <ToggleRow
          title="Двухфакторная аутентификация"
          value={twoFactor}
          onChange={(next) => {
            if (next) open('two-factor');
            else setTwoFactor(false);
          }}
        />
        <NavRow title="Активные сеансы" value={String(sessions)} onPress={() => open('sessions')} />
        <NavRow title="История входов" onPress={() => open('login-history')} last />
      </Section>
      <EndOthers />
    </View>
  );
}

// Активные сеансы: устройство, город, время и пометка «Это устройство»
export function SessionsPage() {
  const colors = useColors();
  const [ended] = useOthersEnded();
  const list = ended ? TEST_SESSIONS.filter((item) => item.current) : TEST_SESSIONS;
  return (
    <View>
      <Section>
        {list.map((item, index) => (
          <View key={item.id} style={[styles.item, index < list.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
            <View style={styles.itemText}>
              <Text style={[type.body, styles.bold, { color: colors.text }]}>{item.device}</Text>
              <Text style={[type.footnote, { color: colors.muted }]}>
                {item.city} · {item.when}
              </Text>
            </View>
            {item.current ? (
              <View style={[styles.badge, { backgroundColor: colors.surfaceSecondary }]}>
                <Text style={[type.caption, styles.bold, { color: colors.textPrimary }]}>Это устройство</Text>
              </View>
            ) : null}
          </View>
        ))}
      </Section>
      <EndOthers />
    </View>
  );
}

export function LoginHistoryPage() {
  const colors = useColors();
  return (
    <Section>
      {TEST_LOGINS.map((item, index) => (
        <View key={item.id} style={[styles.item, index < TEST_LOGINS.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
          <View style={styles.itemText}>
            <Text style={[type.body, { color: colors.text }]}>{item.date}</Text>
            <Text style={[type.footnote, { color: colors.muted }]}>
              {item.device} · {item.city}
            </Text>
          </View>
        </View>
      ))}
    </Section>
  );
}

// Настройка двухфакторной аутентификации. TODO: ключ и проверку кода даст сервер; пока подходит код из DEV_CODE
export function TwoFactorPage() {
  const router = useRouter();
  const colors = useColors();
  const [, setTwoFactor] = usePref('twoFactor', false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  return (
    <View style={styles.form}>
      <Text style={[type.body, { color: colors.text, lineHeight: 24 }]}>{TWO_FACTOR_INTRO}</Text>
      <View style={[styles.keyBox, { backgroundColor: colors.fill }]}>
        <Text style={[type.footnote, { color: colors.muted }]}>Секретный ключ для приложения-аутентификатора</Text>
        <Text selectable style={[type.headline, styles.key, { color: colors.text }]}>
          {TWO_FACTOR_KEY}
        </Text>
      </View>
      <CodeField
        label="Код из приложения"
        length={4}
        value={code}
        onChange={(next) => {
          setCode(next);
          setError(null);
        }}
        error={error}
        hint={__DEV__ ? `В разработке код — ${DEV_CODE}` : undefined}
      />
      <Button
        title="Включить"
        disabled={code.length < 4}
        onPress={() => {
          if (code !== DEV_CODE) return setError('Неверный код. Попробуйте ещё раз');
          setTwoFactor(true);
          showToast('Двухфакторная аутентификация включена');
          router.back();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  endWrap: { paddingTop: 24 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 20, paddingVertical: 10 },
  itemText: { flex: 1, gap: 2 },
  bold: { fontWeight: '600' },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8 },
  form: { gap: 16, paddingTop: 12 },
  keyBox: { padding: 14, gap: 4, borderRadius: radius.field, borderCurve: 'continuous' },
  key: { letterSpacing: 1 },
});
