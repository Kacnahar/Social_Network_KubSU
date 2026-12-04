import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { t } from '../../i18n';
import { formatPostTime } from '../../lib/relativeTime';
import { LikeButton } from '../../ui/ActionButtons';
import { Avatar } from '../../ui/Avatar';
import { CommentIcon } from '../../ui/icons';
import { radius, type, useColors } from '../../ui/theme';
import { TickIcon } from './ForumIcons';
import { categoryLabel, isSolved, type Topic } from './forum';

// Маленький бейдж «Преподаватель» рядом с именем
export function TeacherBadge() {
  const colors = useColors();
  return (
    <View style={[styles.teacher, { backgroundColor: colors.surfaceSecondary }]}>
      <Text numberOfLines={1} style={[type.caption, styles.teacherText, { color: colors.textPrimary }]}>
        {t('common.roles.teacher')}
      </Text>
    </View>
  );
}

// Тема на экране: автор, заголовок, текст, фото, лайк и число ответов
export function TopicBody({ topic, now, liked, likes, onLike }: { topic: Topic; now: Date; liked: boolean; likes: number; onLike: () => void }) {
  const colors = useColors();
  const { width: screenWidth } = useWindowDimensions();
  // Одиночное фото: не шире 300 px и не шире экрана без отступов по 20 px; высота — 4:3
  const singlePhotoWidth = Math.min(300, screenWidth - 40);
  const solved = isSolved(topic);
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Avatar avatarUrl={topic.authorAvatar ?? null} name={topic.author} size={40} />
        <View style={styles.who}>
          <View style={styles.nameLine}>
            <Text numberOfLines={1} style={[type.headline, styles.name, { color: colors.text }]}>
              {topic.author}
            </Text>
            {topic.authorRole === 'teacher' ? <TeacherBadge /> : null}
          </View>
          <Text numberOfLines={1} style={[type.footnote, { color: colors.muted }]}>
            {categoryLabel(topic.category)} · {formatPostTime(new Date(topic.createdAt), now)}
          </Text>
        </View>
      </View>

      <Text accessibilityRole="header" style={[type.title, { color: colors.text }]}>
        {topic.title}
      </Text>
      {solved ? (
        <View style={[styles.solved, { backgroundColor: colors.surfaceSecondary }]}>
          <TickIcon color={colors.textPrimary} />
          <Text style={[type.footnote, styles.solvedText, { color: colors.textPrimary }]}>{t('catalog.forum.solved')}</Text>
        </View>
      ) : null}
      <Text style={[type.body, { color: colors.text }]}>{topic.text}</Text>

      {topic.photos.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photos} style={styles.photoScroll}>
          {topic.photos.map((uri, index) => (
            <Image key={uri} source={{ uri }} accessibilityLabel={t('catalog.forum.topicPhoto', { n: index + 1, total: topic.photos.length })} style={[styles.photo, topic.photos.length === 1 && { width: singlePhotoWidth, height: (singlePhotoWidth * 3) / 4 }, { backgroundColor: colors.fill }]} />
          ))}
        </ScrollView>
      ) : null}

      <View style={styles.actions}>
        <LikeButton liked={liked} count={likes} onPress={onLike} />
        <View style={styles.count}>
          <CommentIcon color={colors.textSecondary} size={22} />
          <Text style={[type.subhead, { color: colors.textSecondary }]}>{topic.replies}</Text>
        </View>
      </View>
      <View style={[styles.rule, { backgroundColor: colors.border }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12, paddingTop: 4 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  who: { flex: 1, minWidth: 0, gap: 1 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flexShrink: 1 },
  teacher: { paddingHorizontal: 7, paddingVertical: 1, borderRadius: 8, flexShrink: 0 },
  teacherText: { fontWeight: '600' },
  solved: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8 },
  solvedText: { fontWeight: '600' },
  photoScroll: { marginHorizontal: -20 },
  photos: { gap: 8, paddingHorizontal: 20 },
  photo: { width: 220, height: 220, borderRadius: radius.field, borderCurve: 'continuous' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 22, marginLeft: -2 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rule: { height: StyleSheet.hairlineWidth, marginHorizontal: -20, marginTop: 2 },
});
