import { StyleSheet, Text, View } from 'react-native';
import { Button } from './components';
import { type, useColors } from './theme';

// Общее пустое состояние: заголовок, необязательная подпись и необязательная кнопка.
export function EmptyState({ title, hint, actionTitle, onAction }: { title: string; hint?: string; actionTitle?: string; onAction?: () => void }) {
  const colors = useColors();
  return (
    <View style={styles.box} accessible accessibilityRole="text">
      <Text style={[type.headline, styles.center, { color: colors.text }]}>{title}</Text>
      {hint ? <Text style={[type.subhead, styles.center, { color: colors.muted }]}>{hint}</Text> : null}
      {actionTitle && onAction ? (
        <View style={styles.action}>
          <Button title={actionTitle} variant="secondary" size="compact" square onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 6, paddingVertical: 36, paddingHorizontal: 16 },
  center: { textAlign: 'center' },
  action: { marginTop: 10 },
});
