import { useEffect } from 'react';
import { AppState } from 'react-native';
import { ShareHost } from './ShareHost';
import { startMessagesLive, stopMessagesLive, wakeMessagesLive } from './live';

// Держит живое соединение личных сообщений, пока человек вошёл; рисует только окно выбора получателя (оно скрыто, пока не нужно)
export function MessagesLive({ token }: { token: string }) {
  useEffect(() => {
    startMessagesLive(token);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') wakeMessagesLive();
    });
    return () => {
      sub.remove();
      stopMessagesLive();
    };
  }, [token]);
  return <ShareHost />;
}
