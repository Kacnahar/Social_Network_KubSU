import { StyleSheet, Text, View } from 'react-native';
import { t } from '../i18n';
import { Button } from './components';
import { type, useColors } from './theme';

// Внизу списка: следующую страницу загрузить не удалось. «Повторить» запрашивает её снова
export function LoadMoreError({ onRetry, loading = false }: { onRetry: () => void; loading?: boolean }) {
  const colors = useColors();
  return (
    <View accessibilityRole="alert" style={styles.row}>
      <Text style={[type.subhead, { color: colors.muted }]}>{t('common.loadMoreFailed')}</Text>
      <Button variant="plain" size="compact" title={t('common.retry')} onPress={onRetry} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12 },
});
