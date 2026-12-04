import type { NotificationItem } from '@app/shared';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { formatPostTime } from '../../lib/relativeTime';
import { Avatar } from '../../ui/Avatar';
import { type, useColors } from '../../ui/theme';
import { notificationParts } from './format';

// Строка уведомления: аватар, «кто + что сделал» (имя жирным), начало текста серым и время. У непрочитанного слева точка
function RowView({ item, now, onPress }: { item: NotificationItem; now: Date; onPress: (item: NotificationItem) => void }) {
  const colors = useColors();
  const { who, action } = notificationParts(item);
  const time = formatPostTime(new Date(item.createdAt), now);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.read ? '' : `${t('feed.notifications.unread')}. `}${who} ${action}. ${time}`}
      onPress={() => onPress(item)}
      style={({ pressed }) => [styles.row, { borderBottomColor: colors.border, opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={styles.dotSlot}>{item.read ? null : <View style={[styles.dot, { backgroundColor: colors.primary }]} />}</View>
      <Avatar avatarUrl={item.actor?.avatarUrl ?? null} name={item.actor?.displayName ?? ''} size={40} />
      <View style={styles.body}>
        <Text style={[type.body, { color: colors.text }]}>
          <Text style={styles.bold}>{who}</Text> {action}
        </Text>
        {item.preview ? (
          <Text numberOfLines={2} style={[type.subhead, { color: colors.muted }]}>
            {item.preview}
          </Text>
        ) : null}
        <Text style={[type.footnote, { color: colors.muted }]}>{time}</Text>
      </View>
    </Pressable>
  );
}

export const NotificationRow = memo(RowView);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  dotSlot: { width: 8, height: 40, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  body: { flex: 1, minWidth: 0, gap: 3 },
  bold: { fontWeight: '700' },
});
