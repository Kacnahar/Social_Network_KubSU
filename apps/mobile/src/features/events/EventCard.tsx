import type { EventItem } from '@app/shared';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { darkColors, radius, type } from '../../ui/theme';
import { coverUri } from './EventCover';
import { EVENT_CATEGORY_LABEL, eventLine } from './eventsView';

const D = darkColors;

// Большая карточка события на всю ширину: обложка 180 px со скруглением 12, ярлык категории слева сверху,
// внизу поверх затемнения название, «дата · время · место» и кнопка «Посмотреть». Текст на обложке всегда светлый: фон под ним тёмный
export function EventCard({ event, onOpen }: { event: EventItem; onOpen: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('catalog.events.cardLabel', { title: event.title, line: eventLine(event) })}
      onPress={onOpen}
      style={({ pressed }) => [styles.card, { backgroundColor: D.surfaceSecondary, opacity: pressed ? 0.92 : 1 }]}
    >
      <Image source={{ uri: coverUri(event) }} accessibilityIgnoresInvertColors style={styles.cover} />
      <View style={[styles.shade, { backgroundColor: D.scrim }]} />
      <View style={[styles.tag, { backgroundColor: D.card }]}>
        <Text style={[type.footnote, styles.tagText, { color: D.textPrimary }]}>{EVENT_CATEGORY_LABEL[event.category]}</Text>
      </View>
      <View style={styles.bottom}>
        <View style={styles.text}>
          <Text numberOfLines={2} style={[type.headline, { color: D.textPrimary }]}>
            {event.title}
          </Text>
          <Text numberOfLines={1} style={[type.footnote, { color: D.textSecondary }]}>
            {eventLine(event)}
          </Text>
        </View>
        <View style={[styles.button, { backgroundColor: D.textPrimary }]}>
          <Text style={[type.footnote, styles.buttonText, { color: D.background }]}>{t('catalog.events.view')}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { height: 180, borderRadius: 12, borderCurve: 'continuous', overflow: 'hidden', justifyContent: 'flex-end' },
  cover: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, width: '100%', height: '100%' },
  shade: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  tag: { position: 'absolute', left: 12, top: 12, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  tagText: { fontWeight: '600' },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, padding: 14 },
  text: { flex: 1, minWidth: 0, gap: 3 },
  button: { minHeight: 36, paddingHorizontal: 14, borderRadius: radius.control + 1, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontWeight: '700' },
});
