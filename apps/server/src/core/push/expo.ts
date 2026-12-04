// Push на iOS и Android через Expo Push (expo-server-sdk). Ключ доступа EXPO_ACCESS_TOKEN — по желанию, только из .env.
import { Expo, type ExpoPushMessage } from 'expo-server-sdk';
import type { NativePushGateway } from './service';

export function createExpoPushGateway(accessToken: string | null): NativePushGateway {
  const expo = new Expo(accessToken ? { accessToken } : {});
  return {
    async send(messages) {
      const results: ('sent' | 'gone' | 'error')[] = messages.map((message) => (Expo.isExpoPushToken(message.token) ? 'error' : 'gone'));
      const valid = messages.map((message, index) => ({ message, index })).filter(({ index }) => results[index] === 'error');
      const payloads: ExpoPushMessage[] = valid.map(({ message }) => ({
        to: message.token,
        title: message.title,
        body: message.body,
        sound: 'default',
        data: { url: message.url },
        channelId: 'default',
      }));
      let offset = 0;
      for (const chunk of expo.chunkPushNotifications(payloads)) {
        const tickets = await expo.sendPushNotificationsAsync(chunk);
        tickets.forEach((ticket, position) => {
          const index = valid[offset + position]!.index;
          if (ticket.status === 'ok') results[index] = 'sent';
          else results[index] = ticket.details?.error === 'DeviceNotRegistered' ? 'gone' : 'error';
        });
        offset += chunk.length;
      }
      return results;
    },
  };
}
