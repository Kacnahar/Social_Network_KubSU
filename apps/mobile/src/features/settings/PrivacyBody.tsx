import type { AccountSession, LoginEvent, ProfilePrivacy } from '@app/shared';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { dateFormat } from '../../i18n/format';
import { getMyProfile } from '../../lib/api';
import { useSession, useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Button, ErrorText } from '../../ui/components';
import { showToast } from '../../ui/toastStore';
import { type, useColors } from '../../ui/theme';
import { NavRow, Note, PickRow, Section, ToggleRow } from './parts';
import { getBlocked } from '../blocks/api';
import { endOtherSessions, endSessionById, getLoginHistory, getSessions, savePrivacy } from './privacyApi';
import { useLatestSave } from './useLatestSave';
import { AUDIENCE_CHOICES, privacySoon } from './settingsContent';

// Строка того, что ещё не сделано: серая, с подписью «Скоро», не нажимается
function SoonRow({ title, last = false }: { title: string; last?: boolean }) {
  const colors = useColors();
  return (
    <View accessible accessibilityLabel={t('settings.privacy.soonLabel', { title })} accessibilityState={{ disabled: true }} style={[styles.soon, !last && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <Text style={[type.body, styles.soonTitle, { color: colors.muted }]}>{title}</Text>
      <Text style={[type.footnote, { color: colors.muted }]}>{t('common.soon')}</Text>
    </View>
  );
}

// Кнопка «Завершить все другие сеансы»: остальные устройства выйдут из аккаунта
function EndOthers({ onDone }: { onDone?: () => void }) {
  const { token } = useSignedIn();
  const fail = useFail();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const end = async () => {
    setBusy(true);
    try {
      const ended = await endOtherSessions(token);
      showToast(ended > 0 ? t('settings.privacy.ended') : t('settings.privacy.noOthers'));
      onDone?.();
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };
  return (
    <>
      <View style={styles.endWrap}>
        <Button variant="danger" title={t('settings.privacy.endOthers')} size="compact" square onPress={() => setConfirming(true)} />
      </View>
      <ConfirmDialog
        visible={confirming}
        title={t('settings.privacy.endOthersTitle')}
        message={t('settings.privacy.endOthersMessage')}
        confirmTitle={t('settings.privacy.endOthersConfirm')}
        danger
        loading={busy}
        onConfirm={() => void end()}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}

// «Конфиденциальность и безопасность». Настройки хранит сервер и сам их соблюдает
export function PrivacyBody() {
  const router = useRouter();
  const { token } = useSignedIn();
  const fail = useFail();
  const [privacy, setPrivacy] = useState<ProfilePrivacy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [blockedTotal, setBlockedTotal] = useState<number | null>(null);

  // Сохранение: побеждает последний выбор, устаревший ответ экран не затирает
  const saver = useLatestSave<Partial<ProfilePrivacy>, ProfilePrivacy>({
    send: (patch) => savePrivacy(token, patch),
    merge: (older, newer) => ({ ...older, ...newer }),
    onSaved: (saved) => setPrivacy(saved),
    onError: (caught, confirmed) => {
      if (confirmed) setPrivacy(confirmed);
      void fail(caught).then((message) => {
        if (message !== null) showToast(message);
      });
    },
  });

  const load = useCallback(async () => {
    setError(null);
    try {
      const loaded = (await getMyProfile(token)).privacy;
      if (loaded) saver.confirm(loaded);
      setPrivacy(loaded);
      // Число заблокированных — только подсказка у строки: не вышло, так без числа
      setBlockedTotal(await getBlocked(token).then((page) => page.total, () => null));
    } catch (caught) {
      setError(await fail(caught));
    }
  }, [token, fail, saver]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  // Переключаем сразу, а если сервер не сохранил — возвращаем как было
  const change = (patch: Partial<ProfilePrivacy>) => {
    setPrivacy((current) => (current ? { ...current, ...patch } : current));
    saver.push(patch);
  };

  if (!privacy) {
    return error ? (
      <View style={styles.center}>
        <ErrorText>{error}</ErrorText>
        <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => void load()} />
      </View>
    ) : (
      <ActivityIndicator accessibilityLabel={t('common.loading')} style={styles.center} />
    );
  }

  return (
    <View>
      <Section title={t('settings.privacy.section')}>
        <ToggleRow
          title={t('settings.privacy.private')}
          note={t('settings.privacy.privateNote')}
          value={privacy.isPrivate}
          onChange={(isPrivate) => void change({ isPrivate })}
        />
        <PickRow title={t('settings.privacy.mentions')} value={privacy.mentions} options={AUDIENCE_CHOICES} onChange={(mentions) => void change({ mentions })} />
        <PickRow title={t('settings.privacy.lastSeen')} value={privacy.lastSeen} options={AUDIENCE_CHOICES} onChange={(lastSeen) => void change({ lastSeen })} />
        <PickRow title={t('settings.privacy.messages')} value={privacy.messages} options={AUDIENCE_CHOICES} onChange={(messages) => void change({ messages })} />
        <NavRow title={t('settings.items.blocked')} value={blockedTotal === null ? undefined : String(blockedTotal)} onPress={() => router.push({ pathname: '/settings/[item]', params: { item: 'blocked' } })} last />
      </Section>
      <Note>{t('settings.privacy.lastSeenNote')}</Note>
      <Section title={t('settings.privacy.security')}>
        <SoonRow title={privacySoon()[0]} />
        <NavRow title={t('settings.privacy.sessions')} onPress={() => router.push({ pathname: '/settings/more/[page]', params: { page: 'sessions' } })} />
        <NavRow title={t('settings.privacy.loginHistory')} onPress={() => router.push({ pathname: '/settings/more/[page]', params: { page: 'login-history' } })} last />
      </Section>
      <EndOthers />
    </View>
  );
}

// «Активные сеансы»: мои устройства. У каждого, кроме этого, «Завершить» — то устройство сразу выходит из аккаунта
export function SessionsPage() {
  const colors = useColors();
  const { token } = useSignedIn();
  const fail = useFail();
  const [sessions, setSessions] = useState<AccountSession[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ending, setEnding] = useState<AccountSession | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setSessions(await getSessions(token));
    } catch (caught) {
      setError(await fail(caught));
    }
  }, [token, fail]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const end = async (session: AccountSession) => {
    setBusy(true);
    try {
      await endSessionById(token, session.id);
      setSessions((current) => current?.filter((item) => item.id !== session.id) ?? current);
      showToast(t('settings.privacy.sessionEnded'));
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    } finally {
      setBusy(false);
      setEnding(null);
    }
  };

  if (sessions === null) {
    return error ? (
      <View style={styles.center}>
        <ErrorText>{error}</ErrorText>
        <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => void load()} />
      </View>
    ) : (
      <ActivityIndicator accessibilityLabel={t('common.loading')} style={styles.center} />
    );
  }

  const when = (iso: string) => dateFormat({ day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  return (
    <View>
      <Section>
        {sessions.map((item, index) => (
          <View key={item.id} style={[styles.session, index < sessions.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
            <View style={styles.sessionText}>
              <Text numberOfLines={2} style={[type.body, { color: colors.text }]}>{item.device ?? t('settings.privacy.unknownDevice')}</Text>
              <Text numberOfLines={2} style={[type.footnote, { color: colors.muted }]}>
                {[item.place, item.current ? t('settings.privacy.thisDevice') : t('settings.privacy.lastActive', { when: when(item.lastActiveAt) })].filter(Boolean).join(' · ')}
              </Text>
            </View>
            {item.current ? null : <Button variant="secondary" size="compact" square title={t('settings.privacy.endSession')} onPress={() => setEnding(item)} />}
          </View>
        ))}
      </Section>
      <Note>{t('settings.privacy.sessionsNote')}</Note>
      {sessions.length > 1 ? <EndOthers onDone={() => void load()} /> : null}
      <ConfirmDialog
        visible={ending !== null}
        title={t('settings.privacy.endSessionTitle')}
        message={t('settings.privacy.endSessionMessage', { device: ending?.device ?? t('settings.privacy.unknownDevice') })}
        confirmTitle={t('settings.privacy.endSession')}
        danger
        loading={busy}
        onConfirm={() => (ending ? void end(ending) : undefined)}
        onCancel={() => setEnding(null)}
      />
    </View>
  );
}

// История входов: последние 50, новые сверху
export function LoginHistoryPage() {
  const colors = useColors();
  const { token } = useSignedIn();
  const { state } = useSession();
  const fail = useFail();
  const [logins, setLogins] = useState<LoginEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setLogins(await getLoginHistory(token));
    } catch (caught) {
      setError(await fail(caught));
    }
  }, [token, fail]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (state.status !== 'signedIn') return null;
  if (logins === null) {
    return error ? (
      <View style={styles.center}>
        <ErrorText>{error}</ErrorText>
        <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => void load()} />
      </View>
    ) : (
      <ActivityIndicator accessibilityLabel={t('common.loading')} style={styles.center} />
    );
  }

  return (
    <View>
      {logins.length === 0 ? (
        <Text style={[type.body, styles.empty, { color: colors.muted }]}>{t('settings.privacy.noLogins')}</Text>
      ) : (
        <Section>
          {logins.map((item, index) => (
            <View key={`${item.at}-${index}`} style={[styles.item, index < logins.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
              <Text style={[type.body, { color: colors.text }]}>{dateFormat({ day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(item.at))}</Text>
              <Text style={[type.footnote, { color: colors.muted }]}>
                {item.device} · {item.place}
              </Text>
            </View>
          ))}
        </Section>
      )}
      <Note>{t('settings.privacy.loginNote')}</Note>
    </View>
  );
}

const styles = StyleSheet.create({
  endWrap: { paddingTop: 24 },
  soon: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 20, paddingVertical: 8 },
  soonTitle: { flex: 1 },
  session: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 20, paddingVertical: 10 },
  sessionText: { flex: 1, minWidth: 0, gap: 2 },
  item: { gap: 2, minHeight: 64, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  center: { alignItems: 'center', gap: 12, paddingVertical: 32 },
  empty: { textAlign: 'center', paddingVertical: 32 },
});
