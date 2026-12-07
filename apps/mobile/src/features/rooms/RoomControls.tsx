import { LogOut } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { t } from '../../i18n';
import { useColors } from '../../ui/theme';
import { MicButton } from './MicButton';

type RoomControlsProps = {
  micEnabled: boolean;
  micBusy: boolean;
  micBlocked: boolean;
  micNote: string | null;
  onToggleMic: () => void;
  onLeave: () => void;
};

// Нижняя панель комнаты: микрофон по центру (крупнее) и выход справа; подписей нет — смысл несут иконки и цвет
export function RoomControls({ micEnabled, micBusy, micBlocked, micNote, onToggleMic, onLeave }: RoomControlsProps) {
  const colors = useColors();
  return (
    <View style={styles.row}>
      {/* Пустая ячейка слева уравновешивает кнопку выхода, чтобы микрофон стоял ровно по центру */}
      <View style={styles.side} />
      <MicButton enabled={micEnabled} busy={micBusy} onPress={onToggleMic} disabled={micBlocked} note={micNote} />
      <View style={styles.side}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('rooms.controls.leaveLabel')}
          onPress={onLeave}
          style={({ pressed }) => [styles.leave, { backgroundColor: colors.dangerTint, opacity: pressed ? 0.7 : 1 }]}
        >
          <LogOut color={colors.danger} size={24} strokeWidth={1.75} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  side: { width: 84, alignItems: 'center' },
  leave: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
});
