import type { MessageMediaItem, MessageMediaKind } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { BackButton } from '../../ui/BackButton';
import { Button } from '../../ui/components';
import { LinkIcon } from '../../ui/icons';
import { rounded, type, useColors, bar } from '../../ui/theme';
import { PhotoViewer } from '../ads/detail/AdGallery';
import { formatSize } from '../forum/attachments';
import { getConversation, getMedia } from './api';
import { photoUri } from './BubbleParts';
import { openMessageFile } from './openFile';
import { FileIcon } from './MessageIcons';
import { dateFormat } from '../../i18n/format';
import { t } from '../../i18n';

const TABS = ['photos', 'files', 'links', 'voices'] as const;
type Tab = (typeof TABS)[number];
const TAB_LABEL: Record<Tab, () => string> = {
  photos: () => t('messages.media.tabPhotos'),
  files: () => t('messages.media.tabFiles'),
  links: () => t('messages.media.tabLinks'),
  voices: () => t('messages.media.tabVoices'),
};
const dm = { format: (date: Date) => dateFormat({ day: 'numeric', month: 'short' }).format(date).replace('.', '') };
const monthTitle = (iso: string) => {
  const text = dateFormat({ month: 'long', year: 'numeric' }).format(new Date(iso)).replace(/ \u0433\.$/, '');
  return text.charAt(0).toUpperCase() + text.slice(1);
};
const domainOf = (url: string) => url.replace(/^https?:\/\//i, '').split(/[/?#]/)[0] ?? url;

type TabState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; items: MessageMediaItem[]; nextCursor: string | null };

// «Медиафайлы» переписки: фото (сетка по месяцам), файлы, ссылки из сообщений — с сервера, новые сверху.
// Голосовых сообщений пока нет, их вкладка пустая
export function MediaScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const router = useRouter();
  const colors = useColors();
  const fail = useFail();
  const { token } = useSignedIn();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<Tab>('photos');
  const [title, setTitle] = useState('');
  const [tabs, setTabs] = useState<Partial<Record<MessageMediaKind, TabState>>>({});
  const [loadingMore, setLoadingMore] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);
  const loaded = useRef(new Set<MessageMediaKind>());
  const back = () => (router.canGoBack() ? router.back() : router.replace('/messages'));
  const cell = (width - 2) / 3;

  useEffect(() => {
    if (!chatId) return;
    getConversation(token, chatId)
      .then((conversation) => setTitle(conversation.peer.displayName))
      .catch(() => undefined);
  }, [chatId, token]);

  const load = useCallback(
    async (kind: MessageMediaKind) => {
      if (!chatId) return;
      setTabs((current) => ({ ...current, [kind]: { status: 'loading' } }));
      try {
        const page = await getMedia(token, chatId, kind);
        setTabs((current) => ({ ...current, [kind]: { status: 'ready', items: page.items, nextCursor: page.nextCursor } }));
      } catch (caught) {
        const message = await fail(caught);
        if (message !== null) setTabs((current) => ({ ...current, [kind]: { status: 'error', message } }));
      }
    },
    [chatId, token, fail],
  );

  // Каждая вкладка загружается при первом открытии
  useEffect(() => {
    if (tab === 'voices' || loaded.current.has(tab)) return;
    loaded.current.add(tab);
    void load(tab);
  }, [tab, load]);

  const loadMore = async () => {
    if (tab === 'voices' || !chatId) return;
    const state = tabs[tab];
    if (state?.status !== 'ready' || !state.nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await getMedia(token, chatId, tab, state.nextCursor);
      setTabs((current) => {
        const now = current[tab];
        return now?.status === 'ready' ? { ...current, [tab]: { status: 'ready', items: [...now.items, ...page.items], nextCursor: page.nextCursor } } : current;
      });
    } catch {
      // Попробуем при следующей прокрутке
    } finally {
      setLoadingMore(false);
    }
  };

  const current: TabState = tab === 'voices' ? { status: 'ready', items: [], nextCursor: null } : (tabs[tab] ?? { status: 'loading' });
  const items = current.status === 'ready' ? current.items : [];
  const photos = useMemo(() => items.filter((item): item is Extract<MessageMediaItem, { kind: 'photo' }> => item.kind === 'photo'), [items]);

  const months = useMemo(() => {
    const groups: { title: string; items: { url: string; id: string; index: number }[] }[] = [];
    photos.forEach((photo, index) => {
      const name = monthTitle(photo.createdAt);
      const last = groups[groups.length - 1];
      const entry = { url: photoUri(photo.url), id: `${photo.messageId}-${photo.mediaId}`, index };
      if (last && last.title === name) last.items.push(entry);
      else groups.push({ title: name, items: [entry] });
    });
    return groups;
  }, [photos]);

  const empty = <Text style={[type.subhead, styles.empty, { color: colors.textSecondary }]}>{t('messages.media.empty')}</Text>;
  const row = (key: string, left: React.ReactNode, rowTitle: string, sub: string, right: string, onPress: () => void) => (
    <Pressable key={key} accessibilityRole="button" accessibilityLabel={rowTitle} onPress={onPress} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}>
      {left}
      <View style={styles.rowBody}>
        <Text numberOfLines={1} style={[type.body, { color: colors.textPrimary }]}>{rowTitle}</Text>
        <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>{sub}</Text>
      </View>
      <Text style={[type.caption, { color: colors.textSecondary }]}>{right}</Text>
    </Pressable>
  );

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill} edges={['top']}>
        <View style={styles.bar}>
          <BackButton inline onPress={back} />
          <View style={styles.titleCol}>
            <Text accessibilityRole="header" style={[type.headline, { color: colors.textPrimary }]}>{t('messages.media.title')}</Text>
            <Text numberOfLines={1} style={[type.caption, { color: colors.textSecondary }]}>{title}</Text>
          </View>
          <View style={styles.space} />
        </View>

        <View style={[styles.tabsWrap, { borderBottomColor: colors.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
            {TABS.map((name) => (
              <Pressable key={name} accessibilityRole="tab" accessibilityState={{ selected: tab === name }} onPress={() => setTab(name)} style={styles.tab}>
                <Text style={[type.subhead, { color: tab === name ? colors.textPrimary : colors.textSecondary, fontWeight: tab === name ? '700' : '500' }]}>{TAB_LABEL[name]()}</Text>
                <View style={[styles.underline, { backgroundColor: tab === name ? colors.textPrimary : 'transparent' }]} />
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          scrollEventThrottle={200}
          onScroll={(event) => {
            const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
            if (contentOffset.y + layoutMeasurement.height >= contentSize.height - 200) void loadMore();
          }}
        >
          {current.status === 'loading' ? (
            <ActivityIndicator style={styles.empty} color={colors.textSecondary} />
          ) : current.status === 'error' ? (
            <View style={styles.errorBox}>
              <Text style={[type.subhead, styles.errorText, { color: colors.textSecondary }]}>{current.message}</Text>
              <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => tab !== 'voices' && void load(tab)} />
            </View>
          ) : items.length === 0 ? (
            empty
          ) : tab === 'photos' ? (
            months.map((group) => (
              <View key={group.title}>
                <Text style={[type.subhead, styles.month, { color: colors.textPrimary }]}>{group.title}</Text>
                <View style={styles.grid}>
                  {group.items.map((photo) => (
                    <Pressable key={photo.id} accessibilityRole="button" accessibilityLabel={t('messages.media.photo')} onPress={() => setViewer(photo.index)} style={[styles.cell, { width: cell, height: cell, backgroundColor: colors.fill }]}>
                      <Image source={{ uri: photo.url }} style={StyleSheet.absoluteFill} />
                    </Pressable>
                  ))}
                </View>
              </View>
            ))
          ) : (
            items.map((item) =>
              item.kind === 'file'
                ? row(`${item.messageId}-${item.fileId}`, <View style={[styles.icon, { backgroundColor: colors.surfaceSecondary }]}><FileIcon color={colors.textPrimary} size={22} /></View>, item.name, `${item.name.split('.').pop()?.toUpperCase() ?? ''} · ${formatSize(item.size)}`, dm.format(new Date(item.createdAt)), () => void openMessageFile(token, item.fileId, item.name))
                : item.kind === 'link'
                  ? row(`${item.messageId}-${item.url}`, <View style={[styles.icon, { backgroundColor: colors.primary }]}><LinkIcon color={colors.onPrimary} /></View>, item.url.replace(/^https?:\/\//i, ''), domainOf(item.url), dm.format(new Date(item.createdAt)), () => void Linking.openURL(item.url).catch(() => undefined))
                  : null,
            )
          )}
          {loadingMore ? <ActivityIndicator style={styles.more} color={colors.textSecondary} /> : null}
        </ScrollView>
      </SafeAreaView>

      {viewer !== null ? <PhotoViewer photos={photos.map((photo) => photoUri(photo.url))} start={viewer} onClose={() => setViewer(null)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingRight: 8 },
  titleCol: { flex: 1, alignItems: 'center' },
  space: { width: 44 },
  tabsWrap: { marginTop: -4, borderBottomWidth: StyleSheet.hairlineWidth },
  tabs: { paddingHorizontal: 12, gap: 6 },
  tab: { paddingHorizontal: 10, paddingTop: 12, minHeight: 44 },
  underline: { height: 2, ...bar(2), marginTop: 8 },
  content: { paddingBottom: 40 },
  month: { fontWeight: '700', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  rowBody: { flex: 1, minWidth: 0 },
  icon: { width: 44, height: 44, ...rounded('md'), alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', marginTop: 64 },
  more: { paddingVertical: 16 },
  errorBox: { alignItems: 'center', gap: 12, marginTop: 48, paddingHorizontal: 32 },
  errorText: { textAlign: 'center' },
  cell: { overflow: 'hidden' },
});
