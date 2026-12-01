import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Avatar } from '../../ui/Avatar';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Button } from '../../ui/components';
import { SearchField } from '../../ui/SearchField';
import { showToast } from '../../ui/toastStore';
import { type, useColors } from '../../ui/theme';
import { EmptyState } from './parts';
import { usePref } from './prefs';
import { TEST_BLOCKED, type BlockedPerson } from './settingsContent';

const NONE: string[] = [];

// «Заблокированные»: поиск, список с аватаркой, именем, @никнеймом и кнопкой «Разблокировать» (с подтверждением)
export function BlockedBody() {
  const colors = useColors();
  const [removed, setRemoved] = usePref('blockedRemoved', NONE);
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState<BlockedPerson | null>(null);
  const all = TEST_BLOCKED.filter((person) => !removed.includes(person.id));
  const words = query.trim().toLowerCase();
  const shown = all.filter((person) => !words || `${person.name} ${person.nickname ?? ''}`.toLowerCase().includes(words));

  return (
    <View style={styles.page}>
      {all.length > 0 ? <SearchField value={query} onChangeText={setQuery} placeholder="Поиск по заблокированным" /> : null}
      {all.length === 0 ? <EmptyState text="Вы никого не заблокировали" /> : null}
      {all.length > 0 && shown.length === 0 ? <EmptyState text="Ничего не нашлось" /> : null}
      <View style={styles.list}>
        {shown.map((person, index) => (
          <View key={person.id} style={[styles.row, index < shown.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
            <Avatar avatarUrl={null} name={person.name} size={44} />
            <View style={styles.text}>
              <Text numberOfLines={2} style={[type.body, styles.name, { color: colors.text }]}>
                {person.name}
              </Text>
              {person.nickname ? (
                <Text numberOfLines={1} style={[type.footnote, { color: colors.muted }]}>
                  @{person.nickname}
                </Text>
              ) : null}
            </View>
            <Button variant="secondary" size="compact" square title="Разблокировать" onPress={() => setTarget(person)} />
          </View>
        ))}
      </View>
      <ConfirmDialog
        visible={target !== null}
        title={`Разблокировать ${target?.name ?? ''}?`}
        message="Этот человек снова сможет видеть ваши публикации и писать вам"
        confirmTitle="Да"
        onConfirm={() => {
          if (target) {
            setRemoved([...removed, target.id]);
            showToast(`${target.name} разблокирован`);
          }
          setTarget(null);
        }}
        onCancel={() => setTarget(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 8, paddingTop: 4 },
  list: { marginHorizontal: -20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingHorizontal: 20, paddingVertical: 10 },
  text: { flex: 1, minWidth: 0, gap: 1 },
  name: { fontWeight: '600' },
});
