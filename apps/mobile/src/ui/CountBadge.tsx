import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { type, useColors, rounded } from './theme';

// Счётчик непрочитанного: прямоугольный бейдж с плавными углами. size="icon" — маленький на иконке шапки (с обводкой цвета фона), "row" — в строке списка.
// Больше 99 показывает «99+»; muted — приглушённый (например, переписка без звука)
export function CountBadge({ count, size = 'row', muted = false, style }: { count: number; size?: 'icon' | 'row'; muted?: boolean; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  if (count <= 0) return null;
  const onIcon = size === 'icon';
  return (
    <View
      style={[
        styles.base,
        onIcon ? styles.icon : styles.row,
        { backgroundColor: muted ? colors.muted : colors.primary },
        onIcon && { borderColor: colors.background },
        style,
      ]}
    >
      <Text style={[type.badge, { color: colors.onPrimary }]}>{count > 99 ? '99+' : count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  icon: { position: 'absolute', top: 5, right: 1, minWidth: 18, height: 18, ...rounded('sm'), borderWidth: 2, paddingHorizontal: 3 },
  row: { minWidth: 20, height: 20, ...rounded('sm'), paddingHorizontal: 6 },
});
