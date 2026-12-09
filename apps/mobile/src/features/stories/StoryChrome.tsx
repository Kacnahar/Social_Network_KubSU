import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { circle } from '../../ui/theme';

// Кнопки и подложки поверх истории. История может быть любого цвета (даже белой), поэтому значки белые, у круглых кнопок
// полупрозрачная тёмная подложка (чёрный 35%) и мягкая тень, а сверху и снизу экрана — лёгкое затемнение (ступенями вместо градиента).
export const CHROME_ICON = '#FFFFFF';
export const CHROME_DIM = 'rgba(0,0,0,0.35)';

// Круглая кнопка-значок на тёмной подложке
export function ChromeButton({ onPress, label, children, active = false, size = 44, style, disabled = false }: { onPress: () => void; label: string; children: ReactNode; active?: boolean; size?: number; style?: StyleProp<ViewStyle>; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active, disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { ...circle(size), backgroundColor: active ? 'rgba(0,0,0,0.6)' : CHROME_DIM, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }, active && styles.activeRing, style]}
    >
      {children}
    </Pressable>
  );
}

// Затемнение у края экрана: несколько полос с убывающей прозрачностью (выглядит как градиент)
const STEPS = 7;
export function EdgeScrim({ edge, height }: { edge: 'top' | 'bottom'; height: number }) {
  return (
    <View pointerEvents="none" style={[styles.scrim, { height, [edge]: 0 }]}>
      {Array.from({ length: STEPS }, (_, i) => {
        // Темнее всего у самого края: у верхнего — первые полосы, у нижнего — последние
        const k = edge === 'top' ? i : STEPS - 1 - i;
        const alpha = (0.5 * (STEPS - k)) / STEPS ** 1.2;
        return <View key={i} style={{ flex: 1, backgroundColor: `rgba(0,0,0,${alpha.toFixed(3)})` }} />;
      })}
    </View>
  );
}

// Текст поверх истории: белый с тенью
export const chromeText = { color: CHROME_ICON, textShadowColor: 'rgba(0,0,0,0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 } as const;

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 3 },
  activeRing: { borderWidth: 1.5, borderColor: CHROME_ICON },
  scrim: { position: 'absolute', left: 0, right: 0 },
});
