import { useRouter, type Href } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { safePushPath } from './pushLink';

// Нажатие на push на телефоне: открываем адрес из data.url (только пути внутри приложения), в том числе при холодном старте
export function usePushTaps() {
  const router = useRouter();
  useEffect(() => {
    const open = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      const path = safePushPath(response.notification.request.content.data?.url);
      if (path) router.push(path as Href);
    };
    open(Notifications.getLastNotificationResponse());
    Notifications.clearLastNotificationResponse();
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      open(response);
      Notifications.clearLastNotificationResponse();
    });
    return () => subscription.remove();
  }, [router]);
}
