import { Pressable, StyleSheet } from 'react-native';
import { PlaneIcon } from '../features/messages/MessageIcons';
import { useMessagesUnread } from '../features/messages/live';
import { CountBadge } from './CountBadge';
import { useColors } from './theme';
import { t } from '../i18n';

// Кнопка личных сообщений в шапке ленты: бумажный самолётик без фона и рамки; на нём маленький счётчик непрочитанных (с сервера, обновляется сам).
// Область нажатия 44 px, при нажатии значок бледнеет
export function MessagesButton({ onPress }: { onPress: () => void }) {
  const colors = useColors();
  const unread = useMessagesUnread();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={unread > 0 ? t('messages.button.labelUnread', { count: unread }) : t('messages.button.label')} onPress={onPress} style={({ pressed }) => [styles.button, { opacity: pressed ? 0.4 : 1 }]}>
      <PlaneIcon color={colors.text} size={26} />
      <CountBadge count={unread} size="icon" style={{ right: 3 }} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
