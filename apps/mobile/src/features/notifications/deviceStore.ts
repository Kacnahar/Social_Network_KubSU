import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Мелкие отметки про уведомления на этом устройстве (браузер — localStorage, телефон — защищённое хранилище)
const key = (name: string) => `app.notify.${name}`;

export async function readDevice(name: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return globalThis.localStorage?.getItem(key(name)) ?? null;
    return await SecureStore.getItemAsync(key(name));
  } catch {
    return null;
  }
}

export async function writeDevice(name: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(key(name), value);
    else await SecureStore.setItemAsync(key(name), value);
  } catch {
    // Не запомнилось — вопрос могут задать ещё раз
  }
}

// Короткая метка сеанса: сам токен на диск второй раз не кладём
export function sessionMark(token: string): string {
  let hash = 5381;
  for (let i = 0; i < token.length; i += 1) hash = ((hash * 33) ^ token.charCodeAt(i)) >>> 0;
  return hash.toString(36);
}
