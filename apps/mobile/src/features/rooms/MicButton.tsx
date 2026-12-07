import { Mic, MicOff } from 'lucide-react-native';
import { useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { type, useColors, useReduceMotion } from '../../ui/theme';

const SIZE = 88;

// disabled — микрофон выключили голосованием; note — важное пояснение под кнопкой (обычной подписи нет: состояние видно по иконке и цвету)
type Props = { enabled: boolean; busy: boolean; onPress: () => void; disabled?: boolean; note?: string | null };

export function MicButton({ enabled, busy, onPress, disabled = false, note = null }: Props) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;

  // Отклик в момент касания, пружина без отскока
  const press = (pressed: boolean) => {
    if (reduceMotion) return;
    Animated.spring(scale, {
      toValue: pressed ? 0.96 : 1,
      speed: 40,
      bounciness: 0,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  const iconColor = enabled ? colors.onPrimary : colors.text;

  return (
    <View style={styles.wrap}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={t('rooms.mic.label')}
          accessibilityState={{ checked: enabled, busy, disabled }}
          disabled={disabled}
          onPress={onPress}
          onPressIn={() => press(true)}
          onPressOut={() => press(false)}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: enabled ? colors.primary : colors.fill, opacity: disabled ? 0.45 : busy ? 0.6 : pressed ? 0.85 : 1 },
          ]}
        >
          {enabled ? <Mic color={iconColor} size={34} strokeWidth={1.75} /> : <MicOff color={iconColor} size={34} strokeWidth={1.75} />}
        </Pressable>
      </Animated.View>
      {note ? <Text style={[type.subhead, styles.caption, { color: colors.muted }]}>{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', gap: 12 },
  button: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  caption: { textAlign: 'center' },
});
