import { useEffect } from 'react';
import { AppState } from 'react-native';
import { ShareHost } from './ShareHost';
import { getAccount } from '../../lib/api';
import { useFail } from '../../lib/useFail';
import { onSessionEnded, startMessagesLive, stopMessagesLive, wakeMessagesLive } from './live';

// Держит живое соединение личных сообщений, пока человек вошёл; рисует только окно выбора получателя (оно скрыто, пока не нужно)
export function MessagesLive({ token }: { token: string }) {
  const fail = useFail();
  // Сеанс завершили с другого устройства — сервер закрывает соединение; проверяем запросом и выходим (useFail)
  useEffect(() => onSessionEnded(() => void getAccount(token).catch(fail)), [token, fail]);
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
