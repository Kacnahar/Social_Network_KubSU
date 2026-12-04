import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { FlatList, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton } from '../../ui/BackButton';
import { CloseIcon, LinkIcon } from '../../ui/icons';
import { type, useColors } from '../../ui/theme';
import { mediaOf, type MediaPhoto } from '../../mocks/chatMedia';
import { CHATS, PEOPLE } from '../../mocks/messages';
import { FileIcon, PictureIcon, PlayIcon } from './MessageIcons';
import { dateFormat } from '../../i18n/format';
import { t } from '../../i18n';

const TABS = ['photos', 'files', 'links', 'voices'] as const;
const TAB_LABEL: Record<(typeof TABS)[number], () => string> = {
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
const duration = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

// «Медиафайлы» чата (макет): четыре вкладки — фото и видео (сетка по месяцам), файлы, ссылки, голосовые. Данные — mocks/chatMedia.ts
export function MediaScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const router = useRouter();
  const colors = useColors();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<(typeof TABS)[number]>('photos');
  const [viewer, setViewer] = useState<number | null>(null);
  const media = useMemo(() => mediaOf(chatId ?? ''), [chatId]);
  const chat = CHATS.find((item) => item.id === chatId);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/messages'));
  const cell = (width - 2) / 3;

  const months = useMemo(() => {
    const groups: { title: string; items: { photo: MediaPhoto; index: number }[] }[] = [];
    media.photos.forEach((photo, index) => {
      const title = monthTitle(photo.at);
      const last = groups[groups.length - 1];
      if (last && last.title === title) last.items.push({ photo, index });
      else groups.push({ title, items: [{ photo, index }] });
    });
    return groups;
  }, [media.photos]);

  const empty = <Text style={[type.subhead, styles.empty, { color: colors.textSecondary }]}>{t('messages.media.empty')}</Text>;
  const row = (key: string, left: React.ReactNode, title: string, sub: string, right?: string) => (
    <View key={key} style={styles.row}>
      {left}
      <View style={styles.rowBody}>
        <Text numberOfLines={1} style={[type.body, { color: colors.textPrimary }]}>{title}</Text>
        <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>{sub}</Text>
      </View>
      {right ? <Text style={[type.caption, { color: colors.textSecondary }]}>{right}</Text> : null}
    </View>
  );

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill} edges={['top']}>
        <View style={styles.bar}>
          <BackButton inline onPress={back} />
          <View style={styles.titleCol}>
            <Text accessibilityRole="header" style={[type.headline, { color: colors.textPrimary }]}>{t('messages.media.title')}</Text>
            <Text numberOfLines={1} style={[type.caption, { color: colors.textSecondary }]}>{chat?.title}</Text>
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

        <ScrollView contentContainerStyle={styles.content}>
          {tab === 'photos' ? (
            media.photos.length === 0 ? (
              empty
            ) : (
              months.map((group) => (
                <View key={group.title}>
                  <Text style={[type.subhead, styles.month, { color: colors.textPrimary }]}>{group.title}</Text>
                  <View style={styles.grid}>
                    {group.items.map(({ photo, index }) => (
                      <Pressable key={photo.id} accessibilityRole="button" accessibilityLabel={photo.videoSeconds ? t('messages.media.video') : t('messages.media.photo')} onPress={() => setViewer(index)} style={[styles.cell, { width: cell, height: cell, backgroundColor: photo.tint }]}>
                        <PictureIcon color="rgba(255,255,255,0.85)" size={26} />
                        {photo.videoSeconds ? (
                          <View style={styles.videoTag}>
                            <PlayIcon color="#FFFFFF" size={10} />
                            <Text style={[type.caption, { color: '#FFFFFF', fontWeight: '700' }]}>{duration(photo.videoSeconds)}</Text>
                          </View>
                        ) : null}
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))
            )
          ) : null}

          {tab === 'files' ? (media.files.length === 0 ? empty : media.files.map((file) => row(file.id, <View style={[styles.icon, { backgroundColor: colors.surfaceSecondary }]}><FileIcon color={colors.textPrimary} size={22} /></View>, file.name, `${file.name.split('.').pop()?.toUpperCase()} · ${file.size}`, dm.format(new Date(file.at)))) ) : null}

          {tab === 'links' ? (media.links.length === 0 ? empty : media.links.map((link) => row(link.id, <View style={[styles.icon, { backgroundColor: link.tint }]}><LinkIcon color="#FFFFFF" /></View>, link.title, link.domain, dm.format(new Date(link.at))))) : null}

          {tab === 'voices' ? (media.voices.length === 0 ? empty : media.voices.map((voice) => row(voice.id, <View style={[styles.icon, { backgroundColor: colors.primary }]}><PlayIcon color={colors.onPrimary} size={14} /></View>, t('messages.media.voiceMessage', { duration: duration(voice.seconds) }), voice.from === 'me' ? t('messages.media.you') : (PEOPLE[voice.from]?.name ?? ''), dm.format(new Date(voice.at))))) : null}
        </ScrollView>
      </SafeAreaView>

      <PhotoPager photos={media.photos} start={viewer} onClose={() => setViewer(null)} />
    </View>
  );
}

// Просмотр на весь экран: листается свайпом (плитки-заглушки вместо настоящих фото)
function PhotoPager({ photos, start, onClose }: { photos: MediaPhoto[]; start: number | null; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // null — ещё не листали, показываем номер открытого фото
  const [page, setPage] = useState<number | null>(null);
  const list = useRef<FlatList>(null);
  if (start === null) return null;
  const close = () => {
    setPage(null);
    onClose();
  };
  return (
    <Modal visible animationType="fade" onRequestClose={close} statusBarTranslucent>
      <View style={styles.viewer}>
        <FlatList
          ref={list}
          data={photos}
          horizontal
          pagingEnabled
          initialScrollIndex={start}
          getItemLayout={(_data, index) => ({ length: width, offset: width * index, index })}
          keyExtractor={(photo) => photo.id}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
          onLayout={() => {
            if (Platform.OS === 'web') list.current?.scrollToOffset({ offset: width * start, animated: false });
          }}
          renderItem={({ item }) => (
            <View style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
              <View style={[styles.big, { width: width - 24, height: (width - 24) * 1.2, backgroundColor: item.tint }]}>
                <PictureIcon color="rgba(255,255,255,0.9)" size={56} />
                {item.videoSeconds ? <Text style={[type.headline, { color: '#FFFFFF', marginTop: 8 }]}>{t('messages.media.videoDuration', { duration: duration(item.videoSeconds) })}</Text> : null}
              </View>
            </View>
          )}
        />
        <Text style={[type.subhead, styles.counter, { top: insets.top + 18 }]}>{t('messages.media.counter', { page: (page ?? start) + 1, total: photos.length })}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} hitSlop={10} onPress={close} style={[styles.close, { top: insets.top + 8 }]}>
          <CloseIcon color="#FFFFFF" size={18} />
        </Pressable>
      </View>
    </Modal>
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
  underline: { height: 2, borderRadius: 1, marginTop: 8 },
  content: { paddingBottom: 40 },
  month: { fontWeight: '700', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 1 },
  cell: { alignItems: 'center', justifyContent: 'center' },
  videoTag: { position: 'absolute', left: 5, bottom: 5, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  rowBody: { flex: 1, minWidth: 0 },
  icon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', marginTop: 64 },
  viewer: { flex: 1, backgroundColor: '#000000' },
  big: { borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  counter: { position: 'absolute', alignSelf: 'center', color: '#FFFFFF' },
  close: { position: 'absolute', right: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
});
