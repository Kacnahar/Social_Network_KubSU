import { useEffect, useState, type ReactNode } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../../i18n';
import { Avatar } from '../../ui/Avatar';
import { SearchField } from '../../ui/SearchField';
import { ForceScheme, darkColors, type, rounded } from '../../ui/theme';
import { useSignedIn } from '../../lib/session';
import { getMentionable } from '../friends/api';
import type { Person } from '../friends/testData';
import { CHROME_ICON } from './StoryChrome';
import { TEST_TRACKS } from './storyOverlay';

// Окна выбора для редактора: «Отметить» (поиск по друзьям) и «Музыка» (пока тестовый список). Всегда тёмные, как и сам редактор
const D = darkColors;

function PickerModal({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
      <ForceScheme scheme="dark">
        <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom }]}>
          <View style={styles.head}>
            <Text accessibilityRole="header" style={[type.headline, { color: D.textPrimary }]}>
              {title}
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} hitSlop={10} onPress={onClose} style={styles.close}>
              <Text style={[type.headline, { color: D.textPrimary }]}>{t('common.close')}</Text>
            </Pressable>
          </View>
          {children}
        </View>
      </ForceScheme>
    </Modal>
  );
}

// «Отметить»: поиск по друзьям, на истории появится плашка @имя. TODO backend: уведомление отмеченному — когда появятся настоящие друзья
export function TagPicker({ visible, onPick, onClose }: { visible: boolean; onPick: (person: Person) => void; onClose: () => void }) {
  const { token } = useSignedIn();
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState<Person[]>([]);
  // Подсказки даёт сервер: в них только те, кто разрешил себя отмечать (настройка «Кто может отмечать меня»)
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      getMentionable(token, query)
        .then((people) => {
          if (!cancelled) setShown(people.map((item) => ({ id: item.profileId, profileId: item.profileId, name: item.displayName, nickname: item.username ?? '', faculty: '', addedAt: 0 })));
        })
        .catch(() => !cancelled && setShown([]));
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [visible, query, token]);
  return (
    <PickerModal visible={visible} title={t('stories.pickers.tag')} onClose={onClose}>
      <View style={styles.search}>
        <SearchField value={query} onChangeText={setQuery} placeholder={t('stories.pickers.searchName')} />
      </View>
      <FlatList
        data={shown}
        keyExtractor={(person) => person.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={[type.body, styles.empty]}>{t('stories.pickers.nothingFound')}</Text>}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('stories.pickers.tagPerson', { name: item.name })}
            onPress={() => {
              onPick(item);
              setQuery('');
            }}
            style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Avatar avatarUrl={null} name={item.name} size={44} />
            <View style={styles.rowText}>
              <Text numberOfLines={1} style={[type.body, { color: D.textPrimary, fontWeight: '600' }]}>
                {item.name}
              </Text>
              {item.nickname ? (
                <Text numberOfLines={1} style={[type.footnote, { color: D.textSecondary }]}>
                  @{item.nickname}
                </Text>
              ) : null}
            </View>
          </Pressable>
        )}
      />
    </PickerModal>
  );
}

// «Музыка»: пока заглушка. 5 тестовых треков, воспроизведения нет (лицензии на музыку решим позже)
export function MusicPicker({ visible, onPick, onClose }: { visible: boolean; onPick: (track: { title: string; artist: string }) => void; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const shown = TEST_TRACKS.filter((track) => !words || `${track.title} ${track.artist}`.toLowerCase().includes(words));
  return (
    <PickerModal visible={visible} title={t('stories.pickers.music')} onClose={onClose}>
      <View style={styles.search}>
        <SearchField value={query} onChangeText={setQuery} placeholder={t('stories.pickers.searchTracks')} />
      </View>
      <Text style={[type.footnote, styles.note]}>{t('stories.pickers.testNote')}</Text>
      <FlatList
        data={shown}
        keyExtractor={(track) => track.id}
        ListEmptyComponent={<Text style={[type.body, styles.empty]}>{t('stories.pickers.nothingFound')}</Text>}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.title}, ${item.artist}`}
            onPress={() => {
              onPick(item);
              setQuery('');
            }}
            style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
          >
            <View style={styles.note2}>
              <Text style={[type.title, { color: CHROME_ICON }]}>♪</Text>
            </View>
            <View style={styles.rowText}>
              <Text numberOfLines={1} style={[type.body, { color: D.textPrimary, fontWeight: '600' }]}>
                {item.title}
              </Text>
              <Text numberOfLines={1} style={[type.footnote, { color: D.textSecondary }]}>
                {item.artist}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </PickerModal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: D.background },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, minHeight: 44 },
  close: { minHeight: 44, justifyContent: 'center' },
  search: { paddingHorizontal: 16, paddingVertical: 8 },
  note: { color: D.textSecondary, paddingHorizontal: 20, paddingBottom: 8 },
  empty: { color: D.textSecondary, textAlign: 'center', paddingVertical: 40 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 20, paddingVertical: 8 },
  rowText: { flex: 1, minWidth: 0, gap: 1 },
  note2: { width: 44, height: 44, ...rounded('md'), backgroundColor: D.surface, alignItems: 'center', justifyContent: 'center' },
});
