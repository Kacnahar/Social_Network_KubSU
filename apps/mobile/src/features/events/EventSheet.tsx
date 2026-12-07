import type { EventItem } from '@app/shared';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { Avatar } from '../../ui/Avatar';
import { openShare } from '../messages/sharePicker';
import { BottomSheet } from '../../ui/BottomSheet';
import { ShareIcon } from '../../ui/icons';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { showToast } from '../../ui/toastStore';
import { radius, type, useColors } from '../../ui/theme';
import { useGuestInvite } from '../forum/GuestInvite';
import { attendEvent, unattendEvent } from './api';
import { coverUri } from './EventCover';
import { EVENT_CATEGORY_LABEL, eventDay, eventTime } from './eventsView';

const LONG_TEXT = 150;

// Окно события снизу: обложка, название, дата, место, организатор, описание («Ещё»), «Идут: N» с аватарками и кнопки.
// «Пойду» → «Вы идёте» (повторное нажатие отменяет); у гостя вместо неё приглашение войти.
// «Напомнить» — onRemind (окно выбора открывает экран; когда напоминание стоит, на кнопке remindLabel и рамка).
// «Поделиться» — меню у кнопки: «Поделиться ссылкой» (onShareLink) и «Отправить в сообщении»
type Props = {
  event: EventItem | null;
  canAttend: boolean;
  onClose: () => void;
  onChanged: (event: EventItem) => void;
  remindLabel?: string;
  remindActive?: boolean;
  onRemind?: (event: EventItem) => void;
  onShareLink?: (event: EventItem) => void;
  // Время события на строке под названием (например «18:00–20:00»); без него — только время начала
  timeText?: (event: EventItem) => string;
};

export function EventSheet({ event, canAttend, onClose, onChanged, remindLabel, remindActive = false, onRemind, onShareLink, timeText }: Props) {
  const colors = useColors();
  const router = useRouter();
  const fail = useFail();
  const { token } = useSignedIn();
  const invite = useGuestInvite();
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const shareAnchor = useAnchor();
  const [shareAt, setShareAt] = useState<Rect | null>(null);
  // Последнее показанное событие: пока окно уезжает вниз, содержимое не должно пропадать
  const [shown, setShown] = useState<EventItem | null>(event);
  if (event && event !== shown) setShown(event);
  const item = event ?? shown;

  const toggle = async () => {
    if (!item || busy) return;
    setBusy(true);
    // Сразу показываем результат, а если сервер откажет — возвращаем как было
    const before = item;
    onChanged({ ...item, goingByMe: !item.goingByMe, attendeeCount: item.attendeeCount + (item.goingByMe ? -1 : 1) });
    try {
      const { event: saved } = await (before.goingByMe ? unattendEvent(token, before.eventId) : attendEvent(token, before.eventId));
      onChanged(saved);
    } catch (caught) {
      onChanged(before);
      const message = await fail(caught);
      if (message) showToast(message);
    } finally {
      setBusy(false);
    }
  };

  // «Отправить в сообщении»: окно события закрывается, открывается окно получателей (два нижних окна сразу не показываем)
  const share = async () => {
    if (!item) return;
    setShareAt(null);
    const text = t('catalog.events.shareMessage', { title: item.title, day: eventDay(item.startsAt), time: eventTime(item.startsAt), place: item.place });
    setMore(false);
    onClose();
    setTimeout(() => openShare({ type: 'event', id: item.eventId }, text), 300);
  };

  return (
    <BottomSheet visible={event !== null} onClose={() => { setMore(false); onClose(); }} height={0.72}>
      {item ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.head}>
            <Image source={{ uri: coverUri(item) }} accessibilityIgnoresInvertColors style={[styles.cover, { backgroundColor: colors.fill }]} />
            <View style={styles.headText}>
              <Text style={[type.footnote, { color: colors.muted }]}>{EVENT_CATEGORY_LABEL[item.category]}</Text>
              <Text accessibilityRole="header" style={[type.headline, { color: colors.text }]}>
                {item.title}
              </Text>
              <Text style={[type.subhead, { color: colors.text }]}>
                {eventDay(item.startsAt)} · {timeText ? timeText(item) : eventTime(item.startsAt)}
              </Text>
              <Text style={[type.subhead, { color: colors.muted }]}>{item.place}</Text>
            </View>
          </View>

          {item.organizer ? <Text style={[type.footnote, { color: colors.muted }]}>{t('catalog.events.organizer', { name: item.organizer })}</Text> : null}

          {item.description ? (
            <View style={styles.block}>
              <Text numberOfLines={more ? undefined : 4} style={[type.body, { color: colors.text, lineHeight: 23 }]}>
                {item.description}
              </Text>
              {item.description.length > LONG_TEXT && !more ? (
                <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setMore(true)} style={styles.moreLink}>
                  <Text style={[type.subhead, styles.moreText, { color: colors.textSecondary }]}>{t('catalog.events.more')}</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          <View style={styles.going}>
            <Text style={[type.subhead, styles.goingText, { color: colors.text }]}>{t('catalog.events.going', { count: item.attendeeCount })}</Text>
            <View style={styles.faces}>
              {item.attendees.map((person, index) => (
                <View key={person.profileId} style={[styles.face, { borderColor: colors.card, marginLeft: index === 0 ? 0 : -8 }]}>
                  <Avatar avatarUrl={person.avatarUrl} name={person.displayName} size={28} />
                </View>
              ))}
            </View>
          </View>

          <View style={styles.actions}>
            {canAttend ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: item.goingByMe, busy }}
                onPress={() => void toggle()}
                style={({ pressed }) => [
                  styles.main,
                  item.goingByMe ? { backgroundColor: 'transparent', borderColor: colors.primary, borderWidth: 1.5 } : { backgroundColor: colors.primary },
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Text style={[type.subhead, styles.mainText, { color: item.goingByMe ? colors.text : colors.onPrimary }]}>{item.goingByMe ? t('catalog.events.youGo') : t('catalog.events.iWillGo')}</Text>
              </Pressable>
            ) : (
              <Pressable accessibilityRole="button" onPress={invite.ask} style={({ pressed }) => [styles.main, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}>
                <Text numberOfLines={1} style={[type.subhead, styles.mainText, { color: colors.onPrimary }]}>{t('catalog.events.signIn')}</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.secondary}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onClose();
                // Сразу вид «Сверху»; номер события и метка места — чтобы карта потом показала точное место
                router.navigate({ pathname: '/map', params: { mode: 'top', eventId: item.eventId, ...(item.mapPlaceId ? { place: item.mapPlaceId } : {}), at: String(Date.now()) } });
              }}
              style={({ pressed }) => [styles.small, { backgroundColor: colors.fill, opacity: pressed ? 0.7 : 1 }]}
            >
              <Text style={[type.subhead, styles.smallText, { color: colors.text }]}>{t('catalog.events.onMap')}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: remindActive }}
              onPress={() => (canAttend ? (onRemind ? onRemind(item) : showToast(t('catalog.events.remindSoon'))) : invite.ask())}
              style={({ pressed }) => [styles.small, remindActive ? { borderColor: colors.primary, borderWidth: 1.5 } : { backgroundColor: colors.fill }, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Text numberOfLines={1} style={[type.subhead, styles.smallText, { color: colors.text }]}>{remindLabel ?? t('catalog.events.remind')}</Text>
            </Pressable>
            <View ref={shareAnchor.ref} collapsable={false}>
              <Pressable accessibilityRole="button" accessibilityLabel={t('common.share')} onPress={() => shareAnchor.measure(setShareAt)} style={({ pressed }) => [styles.icon, { backgroundColor: colors.fill, opacity: pressed ? 0.7 : 1 }]}>
                <ShareIcon color={colors.textPrimary} size={20} />
              </Pressable>
            </View>
          </View>
          <Popover visible={shareAt !== null} anchor={shareAt} onClose={() => setShareAt(null)}>
            <PopoverItem
              first
              title={t('catalog.events.shareLink')}
              onPress={() => {
                setShareAt(null);
                if (onShareLink) onShareLink(item);
                else void Share.share({ message: item.title }).catch(() => undefined);
              }}
            />
            {canAttend ? <PopoverItem title={t('catalog.events.shareInChat')} onPress={() => void share()} /> : null}
          </Popover>
          {invite.dialog}
        </ScrollView>
      ) : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24, gap: 14 },
  head: { flexDirection: 'row', gap: 14 },
  cover: { width: 84, height: 84, borderRadius: radius.field - 2, borderCurve: 'continuous' },
  headText: { flex: 1, minWidth: 0, gap: 2 },
  block: { gap: 4 },
  moreLink: { alignSelf: 'flex-start', minHeight: 28, justifyContent: 'center' },
  moreText: { fontWeight: '600' },
  going: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36 },
  goingText: { fontWeight: '600' },
  faces: { flexDirection: 'row', alignItems: 'center' },
  face: { borderWidth: 2, borderRadius: 16 },
  actions: { flexDirection: 'row' },
  main: { flex: 1, minHeight: 48, borderRadius: radius.field - 2, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  mainText: { fontWeight: '700' },
  secondary: { flexDirection: 'row', gap: 10 },
  small: { flex: 1, minHeight: 44, borderRadius: radius.control + 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  smallText: { fontWeight: '600' },
  icon: { width: 48, minHeight: 44, height: 44, borderRadius: radius.control + 1, alignItems: 'center', justifyContent: 'center' },
});
