import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { t } from '../../i18n';
import { Button, Screen } from '../../ui/components';
import { type, useColors } from '../../ui/theme';

type AfterRoomProps = {
  // Ники тех, кто был в комнате вместе со мной (без меня)
  nicknames: string[];
  onDone: () => void;
};

// После комнаты: «Хотите пообщаться ещё?» — переключатель у каждого ника.
//
// ВАЖНО. Это только внешний вид: сервер отметки пока не принимает. Отметки живут в памяти этого экрана,
// никуда не отправляются и не пишутся в журнал — правило проекта: невзаимные отметки не видит никто.
// Когда появится сервер, отправлять их можно только туда, где невзаимную отметку не увидит ни админ, ни лог.
export function AfterRoom({ nicknames, onDone }: AfterRoomProps) {
  const colors = useColors();
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const count = Object.values(marked).filter(Boolean).length;

  if (nicknames.length === 0) {
    return (
      <Screen>
        <Text accessibilityRole="header" style={[type.largeTitle, { color: colors.text }]}>
          {t('rooms.after.ended')}
        </Text>
        <Text style={[type.body, { color: colors.muted }]}>{t('rooms.after.thanks')}</Text>
        <Button title={t('rooms.toRooms')} onPress={onDone} />
      </Screen>
    );
  }

  return (
    <Screen align="top">
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={[type.largeTitle, { color: colors.text }]}>
          {t('rooms.after.title')}
        </Text>
        <Text style={[type.body, { color: colors.muted }]}>{t('rooms.after.subtitle')}</Text>
      </View>

      <View>
        {nicknames.map((nickname) => (
          <View key={nickname} style={[styles.row, { borderBottomColor: colors.border }]}>
            <View style={[styles.circle, { backgroundColor: colors.fill }]}>
              <Text style={[type.headline, { color: colors.text }]}>{nickname.charAt(0).toUpperCase()}</Text>
            </View>
            <Text numberOfLines={1} style={[type.body, styles.name, { color: colors.text }]}>
              {nickname}
            </Text>
            <Switch
              accessibilityLabel={t('rooms.after.switchLabel', { nickname })}
              value={marked[nickname] ?? false}
              onValueChange={(value) => setMarked((current) => ({ ...current, [nickname]: value }))}
              trackColor={{ false: colors.fill, true: colors.accent }}
              thumbColor={colors.card}
            />
          </View>
        ))}
      </View>

      <View style={[styles.note, { backgroundColor: colors.fill }]}>
        <Text style={[type.subhead, styles.noteTitle, { color: colors.text }]}>{t('rooms.after.noteTitle')}</Text>
        <Text style={[type.footnote, { color: colors.muted }]}>
          {t('rooms.after.noteText')}
        </Text>
      </View>

      <Button title={count > 0 ? t('rooms.after.doneMarked', { count }) : t('common.done')} onPress={onDone} />
      <Text style={[type.footnote, styles.stub, { color: colors.muted }]}>
        {t('rooms.after.stub')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  circle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  name: { flex: 1 },
  note: { borderRadius: 20, padding: 16, gap: 4 },
  noteTitle: { fontWeight: '600' },
  stub: { textAlign: 'center' },
});
