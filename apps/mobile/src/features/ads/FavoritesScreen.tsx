import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { Button, ErrorText, ListScreen } from '../../ui/components';
import { HeartIcon } from '../../ui/icons';
import { ScreenBar } from '../../ui/ScreenBar';
import { type, useColors } from '../../ui/theme';
import { AdCard } from './AdCard';
import type { Ad } from './ads';
import { t } from '../../i18n';

// Что экрану списка объявлений нужно от загрузки (сервер или тестовые данные)
export type AdsListData = {
  ads: Ad[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  loadMore: () => void;
  reload: () => void;
};

type Cell = Ad | { adId: 'empty'; empty: true };

// «Избранное»: сетка 2×2 как в «Объявлениях», без поиска и фильтров. Пусто — сердце и подсказка
export function FavoritesScreen({ data, onBack, onOpen }: { data: AdsListData; onBack: () => void; onOpen: (adId: string) => void }) {
  const colors = useColors();
  const [now] = useState(() => new Date());
  const cells: Cell[] = data.ads.length % 2 === 1 ? [...data.ads, { adId: 'empty', empty: true }] : data.ads;
  return (
    <ListScreen>
      <ScreenBar title={t('ads.favorites.title')} onBack={onBack} />
      <FlatList
        style={styles.list}
        data={cells}
        numColumns={2}
        keyExtractor={(cell) => cell.adId}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => ('empty' in item ? <View style={styles.cell} /> : <AdCard ad={item} now={now} onPress={() => onOpen(item.adId)} />)}
        onEndReached={data.loadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          data.loading ? (
            <ActivityIndicator accessibilityLabel={t('common.loading')} color={colors.primary} style={styles.spinner} />
          ) : data.error ? (
            <View style={styles.empty}>
              <ErrorText>{data.error}</ErrorText>
              <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={data.reload} />
            </View>
          ) : (
            <View style={styles.empty}>
              <HeartIcon color={colors.textSecondary} size={40} />
              <Text style={[type.headline, { color: colors.textPrimary }]}>{t('ads.favorites.emptyTitle')}</Text>
              <Text style={[type.body, styles.emptyText, { color: colors.muted }]}>{t('ads.favorites.emptyText')}</Text>
            </View>
          )
        }
        ListFooterComponent={data.loadingMore ? <ActivityIndicator color={colors.primary} style={styles.spinner} /> : undefined}
      />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { paddingTop: 8, paddingBottom: 28, gap: 20 },
  row: { gap: 12 },
  cell: { flex: 1 },
  spinner: { paddingVertical: 28 },
  empty: { alignItems: 'center', gap: 10, paddingTop: 72, paddingHorizontal: 24 },
  emptyText: { textAlign: 'center' },
});
