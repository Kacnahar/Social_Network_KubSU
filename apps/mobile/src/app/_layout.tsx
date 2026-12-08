import { can } from '@app/shared';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { PushSetup } from '../features/notifications/PushSetup';
import { MessagesLive } from '../features/messages/MessagesLive';
import { SessionProvider, useSession } from '../lib/session';
import { Body, Button, LoadingScreen, Screen, Title } from '../ui/components';
import { useScheme } from '../ui/theme';
import { ToastHost } from '../ui/ToastHost';
import { t } from '../i18n';
import { restoreLanguage } from '../i18n/storage';

// Язык интерфейса, выбранный раньше, — до первого показа экранов
restoreLanguage();

function Navigation() {
  const { state, retry } = useSession();

  if (state.status === 'loading') return <LoadingScreen />;
  if (state.status === 'offline') {
    return (
      <Screen>
        <Title>{t('common.noConnection')}</Title>
        <Body muted>{t('common.noConnectionText')}</Body>
        <Button title={t('common.tryAgain')} onPress={retry} />
      </Screen>
    );
  }

  const signedIn = state.status === 'signedIn';
  // Гость только смотрит: профиль ему заполнять не нужно
  const hasProfile = signedIn && (state.profile !== null || state.account.role === 'guest');
  const canUseRooms = signedIn && can(state.account.role, 'rooms');

  return (
    <>
    {/* Push: только вошедшим и не гостям */}
    {state.status === 'signedIn' && hasProfile && state.account.role !== 'guest' ? <PushSetup token={state.token} /> : null}
    {/* Живое соединение личных сообщений: тем, кто может писать */}
    {state.status === 'signedIn' && state.profile !== null && can(state.account.role, 'message') ? <MessagesLive token={state.token} /> : null}
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="login" />
        <Stack.Screen name="verify" />
        <Stack.Screen name="forgot-password" options={{ animation: 'slide_from_right' }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !hasProfile}>
        <Stack.Screen name="profile/setup" />
      </Stack.Protected>
      {/* Невошедшего с главного адреса ведём на стартовый экран, а не на форму */}
      <Stack.Protected guard={hasProfile} redirectTo={signedIn ? '/profile/setup' : '/welcome'}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile/edit" />
        <Stack.Screen name="profile/verify" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="messages/index" options={{ animation: 'slide_from_right', gestureEnabled: true, fullScreenGestureEnabled: true }} />
        <Stack.Screen name="messages/media" options={{ animation: 'slide_from_right', gestureEnabled: true, fullScreenGestureEnabled: true }} />
        <Stack.Screen name="messages/[chatId]" options={{ animation: 'slide_from_right', gestureEnabled: true, fullScreenGestureEnabled: true }} />
        <Stack.Screen name="notifications" options={{ animation: 'slide_from_right', gestureEnabled: true, fullScreenGestureEnabled: true }} />
        <Stack.Screen name="friends" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="friends-of" options={{ animation: 'slide_from_right', gestureEnabled: true, fullScreenGestureEnabled: true }} />
        <Stack.Screen name="search" options={{ animation: 'slide_from_right', gestureEnabled: true, fullScreenGestureEnabled: true }} />
        <Stack.Screen name="settings/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings/[item]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings/more/[page]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="profiles/[profileId]" />
        {/* Экран поста выезжает справа, закрывается стрелкой или свайпом от левого края */}
        <Stack.Screen name="posts/[postId]" options={{ animation: 'slide_from_right', gestureEnabled: true, fullScreenGestureEnabled: true }} />
        <Stack.Screen name="catalog/[section]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="catalog/forum" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="catalog/forum-new" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="catalog/forum-section" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="catalog/forum-topic" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="catalog/events" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="catalog/schedule" />
        <Stack.Screen name="ad/[adId]" options={{ animation: 'slide_from_right', gestureEnabled: true, fullScreenGestureEnabled: true }} />
        <Stack.Screen name="ad/new" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="ad/favorites" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="ad/mine" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="ad/stats" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="ad/new-sell" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="ad/new-rent" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="ad/new-service" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="ad/new-job" options={{ animation: 'slide_from_right' }} />
        {/* Новый пост выезжает снизу поверх ленты */}
        <Stack.Screen name="compose" options={{ presentation: 'modal' }} />
        <Stack.Screen name="stories/[profileId]" />
        <Stack.Screen name="stories/new" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="admin/index" />
      </Stack.Protected>
      <Stack.Protected guard={hasProfile && canUseRooms}>
        <Stack.Screen name="rooms/nickname" />
        <Stack.Screen name="rooms/call" />
        <Stack.Screen name="rooms/settings" />
        <Stack.Screen name="rooms/friends" />
      </Stack.Protected>
    </Stack>
    </>
  );
}

// Значки в верхней строке телефона следуют выбранной теме, а не только системной
function ThemedStatusBar() {
  return <StatusBar style={useScheme() === 'dark' ? 'light' : 'dark'} />;
}

export default function RootLayout() {
  return (
    // Жесты (двигать, щипок, поворот) в редакторе историй работают только внутри этого корня
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SessionProvider>
        <Navigation />
        <ThemedStatusBar />
        <ToastHost />
      </SessionProvider>
    </GestureHandlerRootView>
  );
}
