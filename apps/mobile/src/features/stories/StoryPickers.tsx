import { useState, type ReactNode } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../../ui/Avatar';
import { SearchField } from '../../ui/SearchField';
import { ForceScheme, darkColors, type } from '../../ui/theme';
import { TEST_FRIENDS, type Person } from '../friends/testData';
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
            <Pressable accessibilityRole="button" accessibilityLabel="Закрыть" hitSlop={10} onPress={onClose} style={styles.close}>
              <Text style={[type.headline, { color: D.textPrimary }]}>Закрыть</Text>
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
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const shown = TEST_FRIENDS.filter((person) => !words || `${person.name} ${person.nickname}`.toLowerCase().includes(words)).slice(0, 60);
  return (
    <PickerModal visible={visible} title="Отметить друга" onClose={onClose}>
      <View style={styles.search}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Поиск по друзьям" />
      </View>
      <FlatList
        data={shown}
        keyExtractor={(person) => person.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={[type.body, styles.empty]}>Ничего не нашлось</Text>}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Отметить ${item.name}`}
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
              <Text numberOfLines={1} style={[type.footnote, { color: D.textSecondary }]}>
                @{item.nickname}
              </Text>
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
    <PickerModal visible={visible} title="Музыка" onClose={onClose}>
      <View style={styles.search}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Поиск треков" />
      </View>
      <Text style={[type.footnote, styles.note]}>Пока тестовый список: на истории появится плашка трека, звук не воспроизводится</Text>
      <FlatList
        data={shown}
        keyExtractor={(track) => track.id}
        ListEmptyComponent={<Text style={[type.body, styles.empty]}>Ничего не нашлось</Text>}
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
  note2: { width: 44, height: 44, borderRadius: 10, backgroundColor: D.surface, alignItems: 'center', justifyContent: 'center' },
});
