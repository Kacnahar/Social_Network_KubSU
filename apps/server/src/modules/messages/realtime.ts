// Живое соединение личных сообщений: WebSocket /v1/messages/ws.
// Первое сообщение — вход с токеном (в адресе токен не передаётся, чтобы не попасть в журналы).
// Сервер шлёт: новые сообщения, «прочитано», «печатает…», статус собеседников, «перечитай переписку», «изменился счётчик».
// Между несколькими серверами события ходят через общую прослойку (в памяти или Redis — core/realtime/bus.ts).

import { randomUUID } from 'node:crypto';
import { API_PREFIX, clientEventSchema, can } from '@app/shared';
import websocket from '@fastify/websocket';
import type { FastifyInstance } from 'fastify';
import type { WebSocket } from 'ws';
import { getAccountStanding } from '../../core/account';
import { authenticate } from '../../core/auth/service';
import { findProfileId } from '../../core/profile/service';
import { PRESENCE_REFRESH_MS, type RealtimeBus } from '../../core/realtime/bus';
import type { Db } from '../../db/client';
import { emitPresence, emitTyping, markOffline, onlineKey, profileChannel, requireConversation, viewingKey } from './service';

const AUTH_TIMEOUT_MS = 10_000;
// Нет ни одного сообщения от приложения дольше этого — соединение считается оборванным
const IDLE_MS = 75_000;
const TYPING_GAP_MS = 2000;
// Каждый вид сигнала («печатает», «выбирает GIF») после смены или «перестал» — не чаще раза в столько (чередованием не обойти паузу)
const TYPING_SWITCH_GAP_MS = 500;
const MAX_FRAME = 4096;
// Не больше стольких соединений у одного человека на одной копии сервера (телефон, браузер, вкладки)
const MAX_CONNECTIONS = 8;
// Не больше стольких кадров от приложения за 10 секунд — дальше соединение закрывается
const MAX_FRAMES_PER_WINDOW = 40;
const FRAME_WINDOW_MS = 10_000;
// «В сети» собеседникам — не чаще раза в столько (частые переподключения не нагружают базу)
const PRESENCE_GAP_MS = 15_000;

// Коды закрытия: 4001 — нужно войти заново; 4003 — роли недоступно; 4008 — слишком много соединений или кадров
export function registerMessagesSocket(app: FastifyInstance, { db, bus }: { db: Db; bus: RealtimeBus }): void {
  const connections = new Map<string, number>();
  const lastPresence = new Map<string, number>();
  const presenceSoon = (profileId: string) => {
    const now = Date.now();
    if (now - (lastPresence.get(profileId) ?? 0) < PRESENCE_GAP_MS) return false;
    lastPresence.set(profileId, now);
    if (lastPresence.size > 10_000) lastPresence.clear();
    return true;
  };
  void app.register(websocket, { options: { maxPayload: MAX_FRAME } });
  const logError = (error: unknown) => app.log.error({ err: error instanceof Error ? error.message : 'error' }, 'messages ws: ошибка');

  void app.register(async (scope) => {
    scope.get(`${API_PREFIX}/messages/ws`, { websocket: true }, (socket: WebSocket) => {
      const connectionId = randomUUID();
      let profileId: string | null = null;
      let token: string | null = null;
      let viewing: string | null = null;
      const lastTypingAt: Record<string, number> = {};
      let lastTypingKind: string | null = null;
      let lastFrame = Date.now();
      let unsubscribe: (() => void) | null = null;
      let counted = false;
      let windowStart = Date.now();
      let frames = 0;
      const send = (event: object) => {
        if (socket.readyState === socket.OPEN) socket.send(JSON.stringify(event));
      };

      const authTimer = setTimeout(() => {
        if (!profileId) socket.close(4001, 'auth');
      }, AUTH_TIMEOUT_MS);
      // Присутствие продлевается, пока соединение живо; молчащее соединение закрываем
      // Сеанс сервер перепроверяет сам: вышел на другом устройстве или сменил пароль — соединение закрывается,
      // даже если приложение не шлёт ping
      const heartbeat = setInterval(() => {
        if (Date.now() - lastFrame > IDLE_MS) return socket.terminate();
        if (!profileId || !token) return;
        const id = profileId;
        void authenticate(db, `Bearer ${token}`).then(
          () => {
            void bus.markPresent(onlineKey(id), connectionId).catch(logError);
            if (viewing) void bus.markPresent(viewingKey(id, viewing), connectionId).catch(logError);
          },
          () => socket.close(4001, 'auth'),
        );
      }, PRESENCE_REFRESH_MS);

      const setViewing = async (next: string | null) => {
        if (!profileId) return;
        if (viewing) await bus.markAbsent(viewingKey(profileId, viewing), connectionId);
        viewing = next;
        if (next) await bus.markPresent(viewingKey(profileId, next), connectionId);
      };

      socket.on('message', (raw) => {
        const now = Date.now();
        if (now - windowStart > FRAME_WINDOW_MS) {
          windowStart = now;
          frames = 0;
        }
        if ((frames += 1) > MAX_FRAMES_PER_WINDOW) return socket.close(4008, 'rate');
        lastFrame = now;
        void (async () => {
          let parsed;
          try {
            parsed = clientEventSchema.safeParse(JSON.parse(String(raw)));
          } catch {
            return;
          }
          if (!parsed.success) return;
          const event = parsed.data;

          if (event.type === 'auth') {
            if (profileId) return;
            try {
              const session = await authenticate(db, `Bearer ${event.token}`);
              const account = await getAccountStanding(db, session.accountId);
              if (!account || !can(account.role, 'message')) return socket.close(4003, 'role');
              const found = await findProfileId(db, session.accountId);
              if (!found) return socket.close(4003, 'profile');
              if (socket.readyState !== socket.OPEN) return;
              if ((connections.get(found) ?? 0) >= MAX_CONNECTIONS) return socket.close(4008, 'too many');
              connections.set(found, (connections.get(found) ?? 0) + 1);
              counted = true;
              profileId = found;
              token = event.token;
              clearTimeout(authTimer);
              unsubscribe = bus.subscribe(profileChannel(found), (payload) => {
                if (socket.readyState === socket.OPEN) socket.send(payload);
              });
              const wasOnline = await bus.isPresent(onlineKey(found));
              // Соединение могло закрыться, пока шли запросы: тогда «в сети» не ставим
              if (socket.readyState !== socket.OPEN) return;
              await bus.markPresent(onlineKey(found), connectionId);
              if (socket.readyState !== socket.OPEN) {
                await bus.markAbsent(onlineKey(found), connectionId);
                return;
              }
              send({ type: 'ready' });
              if (!wasOnline && presenceSoon(found)) await emitPresence({ db, bus }, found);
            } catch {
              socket.close(4001, 'auth');
            }
            return;
          }
          if (!profileId) return;

          if (event.type === 'ping') {
            // Заодно проверяем, что сеанс ещё действует (вышли на другом устройстве — закрываем) и отмечаем «в сети»
            try {
              await authenticate(db, `Bearer ${token}`);
            } catch {
              return socket.close(4001, 'auth');
            }
            send({ type: 'pong' });
            return;
          }
          if (event.type === 'open') {
            if (event.conversationId) {
              const allowed = await requireConversation(db, profileId, event.conversationId).then(() => true, () => false);
              await setViewing(allowed ? event.conversationId : null);
            } else await setViewing(null);
            return;
          }
          if (event.type === 'typing') {
            const now = Date.now();
            if (event.stop) {
              // «Перестал» проходит сразу, но только один раз на начатый сигнал
              if (lastTypingKind === null) return;
              lastTypingKind = null;
            } else {
              // Повтор того же сигнала — раз в 2 с; смена («печатает» ↔ «выбирает GIF») проходит сразу,
              // но каждый вид — не чаще раза в полсекунды
              const gap = event.kind === lastTypingKind ? TYPING_GAP_MS : TYPING_SWITCH_GAP_MS;
              if (now - (lastTypingAt[event.kind] ?? 0) < gap) return;
              lastTypingAt[event.kind] = now;
              lastTypingKind = event.kind;
            }
            await emitTyping({ db, bus }, profileId, event.conversationId, event.kind, event.stop === true).catch(() => undefined);
          }
        })().catch(logError);
      });

      socket.on('close', () => {
        clearTimeout(authTimer);
        clearInterval(heartbeat);
        unsubscribe?.();
        const id = profileId;
        if (!id) return;
        if (counted) {
          const left = (connections.get(id) ?? 1) - 1;
          if (left > 0) connections.set(id, left);
          else connections.delete(id);
        }
        void (async () => {
          if (viewing) await bus.markAbsent(viewingKey(id, viewing), connectionId);
          await bus.markAbsent(onlineKey(id), connectionId);
          if (!(await bus.isPresent(onlineKey(id)))) {
            await markOffline(db, id);
            // «Вышел» сообщаем всегда, иначе собеседник видел бы «в сети» после выхода
            await emitPresence({ db, bus }, id);
          }
        })().catch(logError);
      });
    });
  });
}
