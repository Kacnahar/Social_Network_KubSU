import { can, type EventCategory, type EventItem } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { EventCard } from '../../features/events/EventCard';
import { EventSheet } from '../../features/events/EventSheet';
import { ReminderSheet } from '../../features/events/ReminderSheet';
import { EVENT_FILTER_OPTIONS, groupEvents } from '../../features/events/eventsView';
import { useEvents } from '../../features/events/useEvents';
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
  // ?eventId= — открыть окно события сразу (карточка события из личных сообщений)
  const { eventId } = useLocalSearchParams<{ eventId?: string }>();
  const [openId, setOpenId] = useState<string | null>(eventId ?? null);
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
  const opened = events.find((item) => item.eventId === openId) ?? null;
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
              <Button variant="secondary" title={t('common.retry')} onPress={retry} />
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
        event={opened as EventItem | null}
        canAttend={can(account.role, 'react')}
        onClose={() => setOpenId(null)}
        onChanged={replace}
        onRemind={(event) => {
          setOpenId(null);
          setTimeout(() => setRemindFor(event), 300);
        }}
      />
      {/* Макет дизайна: варианты и сохранение подключаются к серверу в ветке backend-afisha */}
      <ReminderSheet
        visible={remindFor !== null}
        options={(['30m', '2h', '1d', 'custom'] as const).map((preset) => ({ preset, label: t(`catalog.events.reminder.options.${preset}`), passed: false }))}
        selected={null}
        customValue={null}
        customMin={now}
        customMax={remindFor ? new Date(remindFor.startsAt) : now}
        onPick={() => {
          showToast(t('catalog.events.remindSoon'));
          closeRemind();
        }}
        onPickCustom={() => {
          showToast(t('catalog.events.remindSoon'));
          closeRemind();
        }}
        onRemove={closeRemind}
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
