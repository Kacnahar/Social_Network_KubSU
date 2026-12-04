import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PlaneIcon } from '../features/messages/MessageIcons';
import { useMessagesUnread } from '../features/messages/live';
import { type, useColors } from './theme';
import { t } from '../i18n';

// Кнопка личных сообщений в шапке ленты: бумажный самолётик без фона и рамки; на нём маленький счётчик непрочитанных (с сервера, обновляется сам).
// Область нажатия 44 px, при нажатии значок бледнеет
export function MessagesButton({ onPress }: { onPress: () => void }) {
  const colors = useColors();
  const unread = useMessagesUnread();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={unread > 0 ? t('messages.button.labelUnread', { count: unread }) : t('messages.button.label')} onPress={onPress} style={({ pressed }) => [styles.button, { opacity: pressed ? 0.4 : 1 }]}>
      <PlaneIcon color={colors.textPrimary} size={26} />
      {unread > 0 ? (
        <View style={[styles.badge, { backgroundColor: colors.primary, borderColor: colors.background }]}>
          <Text style={[type.caption, styles.badgeText, { color: colors.onPrimary }]}>{unread > 9 ? '9+' : unread}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 5, right: 3, minWidth: 18, height: 18, borderRadius: 9, borderWidth: 2, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 10, lineHeight: 12, fontWeight: '700' },
});
