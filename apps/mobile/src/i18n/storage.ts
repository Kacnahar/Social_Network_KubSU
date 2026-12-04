// Где запоминается язык: в браузере — localStorage, на телефоне — защищённое хранилище
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { connectLanguageStorage } from './index';
import type { LanguageCode } from './languages';

const KEY = 'app.language';

export function restoreLanguage() {
  const save = (code: LanguageCode) => {
    try {
      if (Platform.OS === 'web') globalThis.localStorage?.setItem(KEY, code);
      else void SecureStore.setItemAsync(KEY, code).catch(() => undefined);
    } catch {
      // Не запомнилось — до перезапуска
    }
  };
  try {
    if (Platform.OS === 'web') connectLanguageStorage({ save }, globalThis.localStorage?.getItem(KEY));
    else {
      connectLanguageStorage({ save }, null);
      void SecureStore.getItemAsync(KEY)
        .then((saved) => connectLanguageStorage({ save }, saved))
        .catch(() => undefined);
    }
  } catch {
    connectLanguageStorage({ save }, null);
  }
}
