import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { type, useColors } from '../../ui/theme';
import { getUnreadCount } from './api';
import { setUnreadCount, useUnreadCount } from './unreadStore';

const REFRESH_MS = 45_000;

// Число непрочитанных обновляем при открытии экрана, при возвращении в приложение и раз в 45 секунд, пока оно открыто
function useUnreadSync(token: string) {
  const refresh = useCallback(() => {
    getUnreadCount(token).then(setUnreadCount).catch(() => undefined);
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      refresh();
      const timer = setInterval(refresh, REFRESH_MS);
      const subscription = AppState.addEventListener('change', (next) => next === 'active' && refresh());
      return () => {
        clearInterval(timer);
        subscription.remove();
      };
    }, [refresh]),
  );
  // Сменился аккаунт — чужое число не показываем
  useEffect(() => () => setUnreadCount(0), [token]);
}

// Колокольчик: тонкая линия, как у «самолётика» сообщений
function BellLine({ color, size = 26 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15L6 16.5ZM10 20.5a2 2 0 0 0 4 0" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

// Кнопка уведомлений в шапке ленты: область нажатия 44 px, при нажатии бледнеет; на ней число непрочитанных (больше 99 — «99+»)
export function NotificationsButton({ onPress }: { onPress: () => void }) {
  const colors = useColors();
  const { token } = useSignedIn();
  useUnreadSync(token);
  const unread = useUnreadCount();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={unread > 0 ? t('feed.notifications.labelUnread', { count: unread }) : t('feed.notifications.label')}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { opacity: pressed ? 0.4 : 1 }]}
    >
      <BellLine color={colors.textPrimary} />
      {unread > 0 ? (
        <View style={[styles.badge, { backgroundColor: colors.primary, borderColor: colors.background }]}>
          <Text style={[type.caption, styles.badgeText, { color: colors.onPrimary }]}>{unread > 99 ? '99+' : unread}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 5, right: 1, minWidth: 18, height: 18, borderRadius: 9, borderWidth: 2, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 10, lineHeight: 12, fontWeight: '700' },
});
