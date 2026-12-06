import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { dateFormat } from '../../i18n/format';
import { Button, ErrorText, ListScreen } from '../../ui/components';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { AdsIcon, DotsIcon } from '../../ui/icons';
import { Popover, PopoverItem, PopoverSeparator, type Rect } from '../../ui/Popover';
import { ScreenBar } from '../../ui/ScreenBar';
import { radius, type, useColors } from '../../ui/theme';
import { AdPhoto } from './AdPhoto';
import { cardPrice, type Ad } from './ads';
import type { AdsListData } from './FavoritesScreen';
import { t } from '../../i18n';

// Строка «Моих объявлений»: само объявление, до какого числа видно и короткие числа статистики
export type MyAdItem = { ad: Ad; expiresAt: string | null; views: number; contacts: number; favorites: number };

type Props = {
  data: Omit<AdsListData, 'ads'> & { items: MyAdItem[] };
  onBack: () => void;
  onOpen: (adId: string) => void;
  onStats: (adId: string) => void;
  onEdit: (ad: Ad) => void;
  onRenew: (adId: string) => void;
  onDelete: (adId: string) => void;
  onCreate: (() => void) | null;
};

const untilDay = () => dateFormat({ day: 'numeric', month: 'long' });

// «Мои объявления»: список строк (фото 64, название, цена, срок, числа), у каждой «⋯» — Статистика,
// Редактировать, Продлить (если срок вышел) и красное «Удалить» с подтверждением
export function MyAdsScreen({ data, onBack, onOpen, onStats, onEdit, onRenew, onDelete, onCreate }: Props) {
  const colors = useColors();
  const [menu, setMenu] = useState<{ item: MyAdItem; at: Rect } | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const pick = (action: (item: MyAdItem) => void) => {
    const item = menu?.item;
    setMenu(null);
    if (item) action(item);
  };
  const expired = (item: MyAdItem) => item.expiresAt !== null && Date.parse(item.expiresAt) <= now;

  return (
    <ListScreen>
      <ScreenBar title={t('ads.mine.title')} onBack={onBack} />
      <FlatList
        style={styles.list}
        data={data.items}
        keyExtractor={(item) => item.ad.adId}
        renderItem={({ item }) => <Row item={item} expired={expired(item)} onPress={() => onOpen(item.ad.adId)} onMenu={(at) => setMenu({ item, at })} />}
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
              <AdsIcon color={colors.textSecondary} />
              <Text style={[type.headline, { color: colors.textPrimary }]}>{t('ads.mine.emptyTitle')}</Text>
              <Text style={[type.body, styles.emptyText, { color: colors.muted }]}>{t('ads.mine.emptyText')}</Text>
              {onCreate ? <Button variant="secondary" size="compact" square title={t('ads.mine.create')} onPress={onCreate} /> : null}
            </View>
          )
        }
        ListFooterComponent={data.loadingMore ? <ActivityIndicator color={colors.primary} style={styles.spinner} /> : undefined}
      />
      <Popover visible={menu !== null} anchor={menu?.at ?? null} onClose={() => setMenu(null)}>
        <PopoverItem first title={t('ads.mine.stats')} onPress={() => pick((item) => onStats(item.ad.adId))} />
        <PopoverItem title={t('ads.mine.edit')} onPress={() => pick((item) => onEdit(item.ad))} />
        {menu && expired(menu.item) ? <PopoverItem title={t('ads.mine.renew')} onPress={() => pick((item) => onRenew(item.ad.adId))} /> : null}
        <PopoverSeparator />
        <PopoverItem first danger title={t('ads.mine.delete')} onPress={() => pick((item) => setConfirm(item.ad.adId))} />
      </Popover>
      <ConfirmDialog
        visible={confirm !== null}
        title={t('ads.detailScreen.deleteTitle')}
        message={t('ads.detailScreen.deleteMessage')}
        confirmTitle={t('ads.mine.delete')}
        danger
        onConfirm={() => {
          const adId = confirm;
          setConfirm(null);
          if (adId) onDelete(adId);
        }}
        onCancel={() => setConfirm(null)}
      />
    </ListScreen>
  );
}

function Row({ item, expired, onPress, onMenu }: { item: MyAdItem; expired: boolean; onPress: () => void; onMenu: (at: Rect) => void }) {
  const colors = useColors();
  const more = useRef<ComponentRef<typeof View>>(null);
  const status = expired ? t('ads.mine.expired') : item.expiresAt ? t('ads.mine.until', { date: untilDay().format(new Date(item.expiresAt)) }) : null;
  // Строка — обычный блок: нажатие на объявление и кнопка «⋯» рядом (кнопка в кнопке в браузере недопустима)
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={item.ad.title} onPress={onPress} style={({ pressed }) => [styles.main, { opacity: pressed ? 0.7 : 1 }]}>
        <AdPhoto ad={item.ad} style={styles.photo} />
        <View style={styles.body}>
          <Text numberOfLines={1} style={[type.headline, { color: colors.textPrimary }]}>
            {item.ad.title}
          </Text>
          <Text numberOfLines={1} style={[type.subhead, { color: colors.textPrimary }]}>
            {cardPrice(item.ad)}
          </Text>
          {status ? (
            <Text numberOfLines={1} style={[type.footnote, { color: colors.muted }, expired && styles.expired]}>
              {status}
            </Text>
          ) : null}
          <Text numberOfLines={2} style={[type.footnote, { color: colors.muted }]}>
            {t('ads.mine.counts', { views: item.views, contacts: item.contacts, favorites: item.favorites })}
          </Text>
        </View>
      </Pressable>
      <View ref={more} collapsable={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('ads.mine.actions')}
          hitSlop={8}
          onPress={() => more.current?.measureInWindow((x, y, width, height) => onMenu({ x, y, width, height }))}
          style={({ pressed }) => [styles.more, { opacity: pressed ? 0.4 : 1 }]}
        >
          <DotsIcon color={colors.textPrimary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { paddingTop: 4, paddingBottom: 28 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  main: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 },
  photo: { width: 64, height: 64, borderRadius: radius.control, borderCurve: 'continuous' },
  body: { flex: 1, minWidth: 0, gap: 2 },
  expired: { fontWeight: '600' },
  more: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
  spinner: { paddingVertical: 28 },
  empty: { alignItems: 'center', gap: 10, paddingTop: 72, paddingHorizontal: 24 },
  emptyText: { textAlign: 'center' },
});
