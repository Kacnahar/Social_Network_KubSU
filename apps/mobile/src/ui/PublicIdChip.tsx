import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Copy } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { t } from '../i18n';
import { useColors } from './theme';
import { showToast } from './toastStore';

// Чип с публичным ID пользователя рядом с ролью: «# 48271953» и значок копирования. Тап копирует ID
export function PublicIdChip({ publicId }: { publicId: string }) {
  const colors = useColors();

  const copy = async () => {
    try {
      await Clipboard.setStringAsync(publicId);
      if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
      showToast(t('profile.publicId.copied'));
    } catch {
      showToast(t('profile.publicId.copyFailed'));
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('profile.publicId.label', { id: publicId })}
      // Чип низкий, поэтому область нажатия расширена по вертикали до 44 px
      hitSlop={{ top: 12, bottom: 12, left: 3, right: 8 }}
      onPress={() => void copy()}
      style={({ pressed }) => [styles.chip, { borderColor: colors.border, opacity: pressed ? 0.55 : 1 }]}
    >
      <Text numberOfLines={1} style={[styles.text, { color: colors.textSecondary }]}>
        # {publicId}
      </Text>
      <Copy color={colors.textSecondary} size={12} strokeWidth={1.8} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 8, borderCurve: 'continuous', paddingVertical: 2, paddingHorizontal: 8 },
  text: { fontSize: 12, lineHeight: 16, letterSpacing: 1, fontVariant: ['tabular-nums'] },
});
