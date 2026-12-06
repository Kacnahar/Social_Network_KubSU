import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { BagIcon, CloseIcon } from '../../ui/icons';
import { type, useColors } from '../../ui/theme';
import { t } from '../../i18n';

// Объявление в переписке: карточка в пузыре и плашка «По объявлению» над полем ввода.
// photoUrl — уже готовый адрес картинки (или null — тогда значок сумки)

function Thumb({ photoUrl, size, color, background }: { photoUrl: string | null; size: number; color: string; background: string }) {
  if (photoUrl) return <Image source={{ uri: photoUrl }} style={[styles.thumb, { width: size, height: size }]} />;
  return (
    <View style={[styles.thumb, styles.thumbEmpty, { width: size, height: size, backgroundColor: background }]}>
      <BagIcon color={color} />
    </View>
  );
}

// Карточка в пузыре: фото 44, название (2 строки), цена и серая подпись «Объявление». Удалённое — серая надпись
export function AdShareCard({ available, photoUrl, title, price, color, soft, border, onPress }: { available: boolean; photoUrl: string | null; title: string | null; price: string | null; color: string; soft: string; border: string; onPress: () => void }) {
  if (!available) {
    return (
      <View style={[styles.card, { borderColor: border }]}>
        <Text style={[type.footnote, { color: soft }]}>{t('messages.share.adGone')}</Text>
      </View>
    );
  }
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={t('messages.share.openAd', { title: title ?? '' })} onPress={onPress} style={({ pressed }) => [styles.card, styles.row, { borderColor: border, opacity: pressed ? 0.8 : 1 }]}>
      <Thumb photoUrl={photoUrl} size={44} color={soft} background={border} />
      <View style={styles.text}>
        <Text numberOfLines={2} style={[type.subhead, styles.bold, { color }]}>
          {title}
        </Text>
        {price ? (
          <Text numberOfLines={1} style={[type.footnote, { color }]}>
            {price}
          </Text>
        ) : null}
        <Text numberOfLines={1} style={[type.footnote, { color: soft }]}>
          {t('messages.share.ad')}
        </Text>
      </View>
    </Pressable>
  );
}

// Плашка над полем ввода: «По объявлению» и «название · цена», крестик убирает карточку из первого сообщения
export function AdContextBanner({ photoUrl, title, price, onClose }: { photoUrl: string | null; title: string; price: string | null; onClose: () => void }) {
  const colors = useColors();
  return (
    <View style={styles.banner}>
      <Thumb photoUrl={photoUrl} size={36} color={colors.textSecondary} background={colors.fill} />
      <View style={styles.text}>
        <Text numberOfLines={1} style={[type.footnote, styles.bold, { color: colors.textPrimary }]}>
          {t('messages.composer.aboutAd')}
        </Text>
        <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>
          {[title, price].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={t('messages.composer.removeAd')} hitSlop={16} onPress={onClose} style={styles.close}>
        <CloseIcon color={colors.textSecondary} size={12} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 10, padding: 8, maxWidth: 250 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { flexShrink: 1, flexGrow: 1, minWidth: 0 },
  bold: { fontWeight: '700' },
  thumb: { borderRadius: 8, borderCurve: 'continuous' },
  thumbEmpty: { alignItems: 'center', justifyContent: 'center' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4, minHeight: 44 },
  close: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
});
