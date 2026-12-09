import { Pressable, StyleSheet } from 'react-native';
import { CloseIcon } from '../../ui/icons';
import { useColors, circle } from '../../ui/theme';

// Маленький крестик «убрать» в углу миниатюры
export function PressRemove({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={11} onPress={onPress} style={[styles.remove, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
      <CloseIcon color={colors.textPrimary} size={10} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  remove: { position: 'absolute', right: -5, top: -5, ...circle(20), alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 5, elevation: 2 },
});
