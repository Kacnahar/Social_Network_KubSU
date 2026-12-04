// Push на iOS и Android: токен Expo Push, который сервер запоминает за аккаунтом. Для браузера — push.web.ts
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { registerPushDevice, removePushDevice } from '../features/notifications/api';
import { t } from '../i18n';

export type PushStatus = 'unsupported' | 'unavailable' | 'blocked' | 'off' | 'on';

const TOKEN_KEY = 'app.push.deviceToken';
const CHANNEL_ID = 'default';

// Пока на устройстве приложение открыто, уведомление показываем баннером
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

const projectId = (): string | undefined => {
  const fromConfig: unknown = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  return typeof fromConfig === 'string' && fromConfig.length > 0 ? fromConfig : undefined;
};

// Без настоящего телефона и проекта EAS токен не получить — это нормально, пока проект не заведён
const available = () => Device.isDevice && projectId() !== undefined;

const readStored = async (): Promise<string | null> => SecureStore.getItemAsync(TOKEN_KEY).catch(() => null);
const writeStored = (value: string | null) => (value ? SecureStore.setItemAsync(TOKEN_KEY, value) : SecureStore.deleteItemAsync(TOKEN_KEY)).catch(() => undefined);

export async function getPushStatus(): Promise<PushStatus> {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return 'unsupported';
  if (!available()) return 'unavailable';
  try {
    const permission = await Notifications.getPermissionsAsync();
    if (permission.status === 'denied' && !permission.canAskAgain) return 'blocked';
    return permission.granted && (await readStored()) !== null ? 'on' : 'off';
  } catch {
    return 'off';
  }
}

// Разрешение на телефоне уже выдано? Нужно, чтобы тихо зарегистрировать устройство без вопроса
export async function isPushPermissionGranted(): Promise<boolean> {
  try {
    return (await Notifications.getPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

export async function enablePush(token: string): Promise<PushStatus> {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return 'unsupported';
  const id = projectId();
  if (!Device.isDevice || id === undefined) return 'unavailable';

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, { name: t('feed.notifications.title'), importance: Notifications.AndroidImportance.DEFAULT });
  }
  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) {
    if (!permission.canAskAgain) return 'blocked';
    permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) return permission.canAskAgain ? 'off' : 'blocked';
  }

  const { data } = await Notifications.getExpoPushTokenAsync({ projectId: id });
  await registerPushDevice(token, { platform: Platform.OS, token: data });
  await writeStored(data);
  return 'on';
}

// Снимаем этот телефон с рассылки (выход из аккаунта или выключатель в настройках). token — сеанс; null — сеанса уже нет
export async function disablePush(token: string | null): Promise<void> {
  const stored = await readStored();
  await writeStored(null);
  if (!token || !stored) return;
  await removePushDevice(token, stored).catch(() => undefined);
}
