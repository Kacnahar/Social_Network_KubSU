import { can, type EventCategory, type EventItem } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { EventCard } from '../../features/events/EventCard';
import { EventSheet } from '../../features/events/EventSheet';
import { ReminderSheet } from '../../features/events/ReminderSheet';
import { EVENT_FILTER_OPTIONS, eventTimeRange, groupEvents } from '../../features/events/eventsView';
import { canRemind, customTimeProblem, reminderLabel, reminderOptions } from '../../features/events/reminder';
import { shareEventLink } from '../../features/events/share';
import { useReminder } from '../../features/events/useReminder';
import { useEvents, useOpenedEvent } from '../../features/events/useEvents';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { BackButton } from '../../ui/BackButton';
import { Button, ErrorText, ListScreen, Title } from '../../ui/components';
import { SlidersIcon } from '../../ui/icons';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { SearchField } from '../../ui/SearchField';
import { showToast } from '../../ui/toastStore';
import { type, useColors } from '../../ui/theme';

// Афиша: события университета большими карточками по дням. «+» нет ни у кого: события добавляют только админы.
// Данные с сервера; «Посмотреть» открывает окно события снизу
export default function EventsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { account } = useSignedIn();
  const [category, setCategory] = useState<EventCategory | null>(null);
  const [query, setQuery] = useState('');
  // ?eventId= — открыть окно события сразу (ссылка «Поделиться», уведомление-напоминание, карточка из личных сообщений)
  const { eventId } = useLocalSearchParams<{ eventId?: string }>();
  const [openId, setOpenId] = useState<string | null>(eventId ?? null);
  useEffect(() => {
    if (eventId) setOpenId(eventId);
  }, [eventId]);
  const [filterAt, setFilterAt] = useState<Rect | null>(null);
  // «Напомнить»: окно события закрывается, открывается окно выбора; после выбора окно события возвращается
  const [remindFor, setRemindFor] = useState<EventItem | null>(null);
  const closeRemind = () => {
    if (remindFor) setOpenId(remindFor.eventId);
    setRemindFor(null);
  };
  const [now] = useState(() => new Date());
  const anchor = useAnchor();
  const { state, replace, retry } = useEvents(category, query);
  const events = state.status === 'ready' ? state.events : [];
  const sections = useMemo(() => groupEvents(events, now).map((group) => ({ key: group.key, title: group.label, data: group.events })), [events, now]);
  const { opened, update } = useOpenedEvent(openId, state, (message) => {
    setOpenId(null);
    showToast(message);
  });
  // После «Пойду» / «Напомнить» обновляем событие и в списке, и в копии по ссылке, и в открытом окне выбора
  const changed = (event: EventItem) => {
    replace(event);
    update(event);
    setRemindFor((current) => (current?.eventId === event.eventId ? event : current));
  };
  const reminder = useReminder(changed);
  const [remindNow, setRemindNow] = useState(() => new Date());
  const filtering = category !== null || query.trim() !== '';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/catalog'));

  const header = (
    <View style={styles.header}>
      <View style={styles.top}>
        <BackButton inline onPress={back} />
      </View>
      <Title>{t('catalog.events.title')}</Title>
      <View style={styles.searchRow}>
        <View style={styles.search}>
          <SearchField value={query} onChangeText={setQuery} placeholder={t('catalog.events.search')} />
        </View>
        <View ref={anchor.ref} collapsable={false}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={category === null ? t('catalog.events.filter') : t('catalog.events.filterValue', { value: EVENT_FILTER_OPTIONS.find((item) => item.value === category)?.label })}
            onPress={() => anchor.measure(setFilterAt)}
            style={({ pressed }) => [styles.filter, { opacity: pressed ? 0.4 : 1 }]}
          >
            <SlidersIcon color={colors.textPrimary} />
            {category !== null ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <ListScreen>
      <SectionList
        sections={sections}
        keyExtractor={(event) => event.eventId}
        ListHeaderComponent={header}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text accessibilityRole="header" style={[type.footnote, styles.groupTitle, { color: colors.muted }]}>
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <EventCard event={item} onOpen={() => setOpenId(item.eventId)} />
          </View>
        )}
        ListEmptyComponent={
          state.status === 'loading' ? (
            <ActivityIndicator accessibilityLabel={t('common.loading')} color={colors.accent} style={styles.spinner} />
          ) : state.status === 'error' ? (
            <View style={styles.empty}>
              <ErrorText>{state.message}</ErrorText>
              <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={retry} />
            </View>
          ) : (
            <Text style={[type.body, styles.emptyText, { color: colors.muted }]}>{filtering ? t('common.nothingFound') : t('catalog.events.empty')}</Text>
          )
        }
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
      <Popover visible={filterAt !== null} anchor={filterAt} onClose={() => setFilterAt(null)}>
        {EVENT_FILTER_OPTIONS.map((item, index) => (
          <PopoverItem
            key={item.label}
            first={index === 0}
            title={item.label}
            selected={category === item.value}
            onPress={() => {
              setFilterAt(null);
              setCategory(item.value);
            }}
          />
        ))}
      </Popover>
      <EventSheet
        event={opened}
        canAttend={can(account.role, 'react')}
        onClose={() => setOpenId(null)}
        onChanged={changed}
        timeText={eventTimeRange}
        remindLabel={opened?.myReminder ? reminderLabel(opened.myReminder) : undefined}
        remindActive={Boolean(opened?.myReminder)}
        onRemind={(event) => {
          if (!canRemind(event, new Date())) {
            showToast(t('catalog.events.reminder.tooLate'));
            return;
          }
          setOpenId(null);
          setRemindNow(new Date());
          setTimeout(() => setRemindFor(event), 300);
        }}
        onShareLink={(event) => {
          void shareEventLink(event).then((result) => {
            if (result === 'copied') showToast(t('catalog.events.linkCopied'));
            else if (result === 'failed') showToast(t('catalog.events.shareFailed'));
          });
        }}
      />
      {/* «Когда напомнить?»: выбор уходит на сервер; ошибка сервера (например «Это время уже прошло») — уведомлением */}
      <ReminderSheet
        visible={remindFor !== null}
        options={remindFor ? reminderOptions(remindFor, remindNow) : []}
        selected={remindFor?.myReminder?.preset ?? null}
        customValue={remindFor?.myReminder?.preset === 'custom' ? new Date(remindFor.myReminder.remindAt) : null}
        customMin={remindNow}
        customMax={remindFor ? new Date(remindFor.startsAt) : remindNow}
        busy={reminder.busy}
        onPick={(preset) => {
          if (!remindFor || preset === 'custom') return;
          void reminder.set(remindFor.eventId, { preset: preset as '30m' | '2h' | '1d' }).then((ok) => ok && closeRemind());
        }}
        onPickCustom={(at) => {
          if (!remindFor) return;
          const problem = customTimeProblem(remindFor, at, new Date());
          if (problem) {
            showToast(problem);
            return;
          }
          void reminder.set(remindFor.eventId, { preset: 'custom', remindAt: at.toISOString() }).then((ok) => ok && closeRemind());
        }}
        onRemove={() => {
          if (remindFor) void reminder.remove(remindFor.eventId).then((ok) => ok && closeRemind());
        }}
        onClose={closeRemind}
      />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingBottom: 28 },
  header: { gap: 12, marginBottom: 8 },
  top: { flexDirection: 'row', alignItems: 'center' },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  search: { flex: 1, minWidth: 0 },
  filter: { minWidth: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 8, right: 8, width: 7, height: 7, borderRadius: 4 },
  groupTitle: { fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4, paddingTop: 14, paddingBottom: 8 },
  cardWrap: { paddingBottom: 14 },
  spinner: { paddingVertical: 48 },
  empty: { alignItems: 'center', gap: 12, paddingVertical: 40 },
  emptyText: { textAlign: 'center', paddingVertical: 48 },
});
