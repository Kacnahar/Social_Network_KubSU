import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { formatPostTime } from '../../lib/relativeTime';
import { CommentIcon } from '../../ui/icons';
import { rounded, type, useColors } from '../../ui/theme';
import { PinIcon, TickIcon } from './ForumIcons';
import { categoryLabel, isSolved, timerLine, topicPhase, type Topic } from './forum';

// Строка темы форума: заголовок в 1–2 строки, под ним «автор · время» и обратный отсчёт до закрытия, справа число ответов.
// Закреплённая — с булавкой, вопрос с лучшим ответом — с отметкой «Решено»
export function TopicRow({ topic, now, onPress, showCategory = false }: { topic: Topic; now: Date; onPress: () => void; showCategory?: boolean }) {
  const colors = useColors();
  const solved = isSolved(topic);
  const meta = `${topic.author} · ${formatPostTime(new Date(topic.createdAt), now)}`;
  const timer = timerLine(topic, now);
  const closed = topicPhase(topic, now) !== 'open';
  const label = [topic.title, meta, timer, t('catalog.forum.repliesCount', { count: topic.replies }), solved ? t('catalog.forum.solved') : '', topic.pinned ? t('catalog.forum.pinned') : ''].filter(Boolean).join('. ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { borderBottomColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={styles.text}>
        <View style={styles.titleLine}>
          {topic.pinned ? <PinIcon color={colors.textSecondary} /> : null}
          <Text numberOfLines={2} style={[type.headline, styles.title, { color: colors.text }]}>
            {topic.title}
          </Text>
        </View>
        <Text numberOfLines={showCategory ? 2 : 1} style={[type.footnote, { color: colors.muted }]}>
          {showCategory ? `${categoryLabel(topic.category)} · ` : ''}
          {meta}
        </Text>
        <Text numberOfLines={1} style={[type.footnote, closed && styles.closed, { color: colors.muted }]}>
          {timer}
        </Text>
        {solved ? (
          <View style={[styles.solved, { backgroundColor: colors.surfaceSecondary }]}>
            <TickIcon color={colors.textPrimary} />
            <Text style={[type.caption, styles.solvedText, { color: colors.textPrimary }]}>{t('catalog.forum.solved')}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.count}>
        <CommentIcon color={colors.textSecondary} size={18} />
        <Text style={[type.footnote, { color: colors.textSecondary }]}>{topic.replies}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 14, paddingHorizontal: 20, marginHorizontal: -20, borderBottomWidth: StyleSheet.hairlineWidth },
  text: { flex: 1, gap: 4, minWidth: 0 },
  titleLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  title: { flex: 1 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 24, paddingTop: 1 },
  solved: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, ...rounded('sm'), marginTop: 2 },
  solvedText: { fontWeight: '600' },
  closed: { fontWeight: '600' },
});
