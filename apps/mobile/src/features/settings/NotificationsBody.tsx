import { NOTIFICATION_GROUPS, NOT_CONNECTED_NOTIFICATION_TYPES, type NotificationSettings, type NotificationType, type SaveNotificationSettingsRequest } from '@app/shared';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { dateFormat } from '../../i18n/format';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { Button, ErrorText } from '../../ui/components';
import { PushCard } from '../../ui/PushCard';
import { showToast } from '../../ui/toastStore';
import { type, useColors } from '../../ui/theme';
import { getNotificationSettings, saveNotificationSettings } from '../notifications/api';
import { useLatestSave } from './useLatestSave';
import { Note, PickRow, Section, ToggleRow } from './parts';

const TYPE_LABEL: Record<NotificationType, () => string> = {
  post_comment: () => t('settings.notifications.types.post_comment'),
  comment_reply: () => t('settings.notifications.types.comment_reply'),
  post_like: () => t('settings.notifications.types.post_like'),
  comment_like: () => t('settings.notifications.types.comment_like'),
  post_mention: () => t('settings.notifications.types.post_mention'),
  friend_request: () => t('settings.notifications.types.friend_request'),
  friend_accept: () => t('settings.notifications.types.friend_accept'),
  story_mention: () => t('settings.notifications.types.story_mention'),
  story_reply: () => t('settings.notifications.types.story_reply'),
  story_like: () => t('settings.notifications.types.story_like'),
  forum_reply: () => t('settings.notifications.types.forum_reply'),
  forum_like: () => t('settings.notifications.types.forum_like'),
  forum_best_answer: () => t('settings.notifications.types.forum_best_answer'),
  direct_message: () => t('settings.notifications.types.direct_message'),
  event_reminder: () => t('settings.notifications.types.event_reminder'),
};

const GROUP_LABEL = {
  posts: () => t('settings.notifications.groups.posts'),
  friends: () => t('settings.notifications.groups.friends'),
  stories: () => t('settings.notifications.groups.stories'),
  forum: () => t('settings.notifications.groups.forum'),
  other: () => t('settings.notifications.groups.other'),
} as const;

type PauseChoice = '0' | '1' | '8' | '24' | 'current';

// Серая строка того, чего ещё нет: с подписью «Скоро», не нажимается
function SoonRow({ title, last }: { title: string; last: boolean }) {
  const colors = useColors();
  return (
    <View accessible accessibilityLabel={`${title}: ${t('common.soon')}`} accessibilityState={{ disabled: true }} style={[styles.soon, !last && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <Text style={[type.body, styles.soonTitle, { color: colors.muted }]}>{title}</Text>
      <Text style={[type.footnote, { color: colors.muted }]}>{t('common.soon')}</Text>
    </View>
  );
}

// «Уведомления»: настройки хранит сервер. Выключенный тип не присылает push, но остаётся в списке уведомлений
export function NotificationsBody() {
  const { token } = useSignedIn();
  const fail = useFail();
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Сохранение: побеждает последний выбор, устаревший ответ экран не затирает
  const saver = useLatestSave<SaveNotificationSettingsRequest, NotificationSettings>({
    send: (patch) => saveNotificationSettings(token, patch),
    merge: (older, newer) => ({ ...older, ...newer, ...(older.types || newer.types ? { types: { ...older.types, ...newer.types } } : {}) }),
    onSaved: (saved) => setSettings(saved),
    onError: (caught, confirmed) => {
      if (confirmed) setSettings(confirmed);
      void fail(caught).then((message) => showToast(message ?? t('settings.notifications.saveFailed')));
    },
  });

  const load = useCallback(async () => {
    setError(null);
    try {
      const loaded = await getNotificationSettings(token);
      saver.confirm(loaded);
      setSettings(loaded);
    } catch (caught) {
      setError(await fail(caught));
    }
  }, [token, fail, saver]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  // Меняем сразу, а если сервер не сохранил — возвращаем как было и говорим об этом
  const change = (patch: SaveNotificationSettingsRequest, optimistic: Partial<NotificationSettings>) => {
    if (!settings) return;
    setSettings((current) => (current ? { ...current, ...optimistic, types: { ...current.types, ...(patch.types ?? {}) } } : current));
    saver.push(patch);
  };

  if (!settings) {
    return error ? (
      <View style={styles.center}>
        <ErrorText>{error}</ErrorText>
        <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => void load()} />
      </View>
    ) : (
      <ActivityIndicator accessibilityLabel={t('common.loading')} style={styles.center} />
    );
  }

  const pausedUntil = settings.pausedUntil && new Date(settings.pausedUntil).getTime() > Date.now() ? new Date(settings.pausedUntil) : null;
  const pauseOptions: { value: PauseChoice; label: string }[] = [
    ...(pausedUntil ? [{ value: 'current' as const, label: t('settings.notifications.pauseUntil', { time: dateFormat({ hour: '2-digit', minute: '2-digit' }).format(pausedUntil) }) }] : []),
    { value: '0', label: t('settings.notifications.pauseNone') },
    { value: '1', label: t('settings.notifications.pause1') },
    { value: '8', label: t('settings.notifications.pause8') },
    { value: '24', label: t('settings.notifications.pause24') },
  ];
  const changePause = (value: PauseChoice) => {
    if (value === 'current') return;
    const hours = Number(value) as 0 | 1 | 8 | 24;
    void change({ pauseHours: hours }, { pausedUntil: hours === 0 ? null : new Date(Date.now() + hours * 3_600_000).toISOString() });
  };

  return (
    <View>
      <Section title={t('settings.notifications.push')}>
        <ToggleRow title={t('settings.notifications.pushEnabled')} value={settings.pushEnabled} onChange={(pushEnabled) => void change({ pushEnabled }, { pushEnabled })} />
        <PickRow title={t('settings.notifications.pause')} value={pausedUntil ? 'current' : '0'} options={pauseOptions} onChange={changePause} />
        <View style={styles.card}>
          <PushCard token={token} />
        </View>
      </Section>
      {NOTIFICATION_GROUPS.map((group) => (
        <Section key={group.key} title={GROUP_LABEL[group.key]()}>
          {group.types.map((kind, index) => {
            const last = index === group.types.length - 1;
            return NOT_CONNECTED_NOTIFICATION_TYPES.includes(kind) ? (
              <SoonRow key={kind} title={TYPE_LABEL[kind]()} last={last} />
            ) : (
              <ToggleRow key={kind} title={TYPE_LABEL[kind]()} value={settings.types[kind] ?? true} onChange={(value) => void change({ types: { [kind]: value } }, {})} last={last} />
            );
          })}
        </Section>
      ))}
      <Note>{t('settings.notifications.note')}</Note>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: 20, paddingTop: 8 },
  soon: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 20, paddingVertical: 8 },
  soonTitle: { flex: 1 },
  center: { alignItems: 'center', gap: 12, paddingVertical: 32 },
});
