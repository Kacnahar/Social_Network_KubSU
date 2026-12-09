import type { Response as LightMyRequestResponse } from 'light-my-request';
import type { FastifyInstance } from 'fastify';
import { buildApp } from './app';
import { loadConfig, type Config } from './config';
import { createDb, type Db } from './db/client';
import { createInviteCode } from './core/invites';
import type { Mailer } from './core/mailer';
import { MemoryMediaStorage } from './core/media/storage';
import type { Role } from '@app/shared';
import type { NativePushGateway, NativePushMessage, PushGateway, PushTarget } from './core/push/service';
import { processPushJobs } from './core/notifications/queue';
import type { GifsPage, PushMessage } from '@app/shared';
import type { GifProvider } from './core/gifs/gifsru';
import type { VoiceGateway } from './modules/rooms/voice/gateway';
import { createMemoryBus, type RealtimeBus } from './core/realtime/bus';
import { profiles } from './db/schema';

export class CapturingMailer implements Mailer {
  readonly sent: { email: string; code: string }[] = [];

  async sendLoginCode(email: string, code: string): Promise<void> {
    this.sent.push({ email, code });
  }

  lastCodeFor(email: string): string {
    const message = this.sent.findLast((item) => item.email === email);
    if (!message) throw new Error(`Письмо для ${email} не отправлялось`);
    return message.code;
  }
}

export class CapturingPush implements PushGateway {
  readonly publicKey = 'test-vapid-public-key';
  readonly sent: { endpoint: string; message: PushMessage; ttlSeconds: number }[] = [];
  readonly goneEndpoints = new Set<string>();
  readonly brokenEndpoints = new Set<string>();

  async send(target: PushTarget, message: PushMessage, ttlSeconds: number): Promise<'sent' | 'gone'> {
    if (this.brokenEndpoints.has(target.endpoint)) throw new Error('push-сервис недоступен');
    if (this.goneEndpoints.has(target.endpoint)) return 'gone';
    this.sent.push({ endpoint: target.endpoint, message, ttlSeconds });
    return 'sent';
  }
}

// Телефоны: запоминает сообщения; токены из goneTokens «больше не действуют»
export class CapturingNativePush implements NativePushGateway {
  readonly sent: NativePushMessage[] = [];
  readonly goneTokens = new Set<string>();

  async send(messages: NativePushMessage[]): Promise<('sent' | 'gone' | 'error')[]> {
    return messages.map((message) => {
      if (this.goneTokens.has(message.token)) return 'gone';
      this.sent.push(message);
      return 'sent';
    });
  }
}

// Подделка gifs.ru: отдаёт заранее заданные GIF и запоминает, о чём её спрашивали
export class FakeGifs implements GifProvider {
  readonly calls: { kind: 'trending' | 'search'; query: string; pos: string | undefined }[] = [];
  down = false;
  page: GifsPage = {
    gifs: [
      {
        id: 'gif1',
        previewUrl: 'https://media1.gifs.ru/gif1_300.webp',
        url: 'https://media1.gifs.ru/gif1_500.webp',
        width: 889,
        height: 500,
      },
    ],
    next: '24',
  };

  async trending(pos?: string): Promise<GifsPage> {
    this.calls.push({ kind: 'trending', query: '', pos });
    if (this.down) throw new Error('gifs.ru не отвечает');
    return this.page;
  }

  async search(query: string, pos?: string): Promise<GifsPage> {
    this.calls.push({ kind: 'search', query, pos });
    if (this.down) throw new Error('gifs.ru не отвечает');
    return this.page;
  }
}

export class FakeVoice implements VoiceGateway {
  readonly url = 'ws://voice.test';
  readonly counts = new Map<string, number>();
  readonly closed: string[] = [];
  readonly tokens: { roomName: string; identity: string; name: string; ttlSeconds: number; canPublish?: boolean }[] = [];
  // Кто «на связи» в каждой комнате; тест задаёт это сам
  readonly present = new Map<string, Set<string>>();
  readonly publishChanges: { roomName: string; identity: string; canPublish: boolean }[] = [];
  readonly removed: { roomName: string; identity: string }[] = [];
  down = false;

  async createToken(input: { roomName: string; identity: string; name: string; ttlSeconds: number; canPublish?: boolean }): Promise<string> {
    if (this.down) throw new Error('сервер звука недоступен');
    this.tokens.push(input);
    return `voice-token-${this.tokens.length}`;
  }

  async countParticipants(roomName: string): Promise<number> {
    if (this.down) throw new Error('сервер звука недоступен');
    return this.counts.get(roomName) ?? this.present.get(roomName)?.size ?? 0;
  }

  async listIdentities(roomName: string): Promise<string[]> {
    if (this.down) throw new Error('сервер звука недоступен');
    return [...(this.present.get(roomName) ?? [])];
  }

  async setCanPublish(roomName: string, identity: string, canPublish: boolean): Promise<void> {
    if (this.down) throw new Error('сервер звука недоступен');
    this.publishChanges.push({ roomName, identity, canPublish });
  }

  async removeParticipant(roomName: string, identity: string): Promise<void> {
    if (this.down) throw new Error('сервер звука недоступен');
    this.removed.push({ roomName, identity });
    this.present.get(roomName)?.delete(identity);
  }

  async closeRoom(roomName: string): Promise<void> {
    if (this.down) throw new Error('сервер звука недоступен');
    this.closed.push(roomName);
  }
}

export const TEST_INVITE = 'TEST-INVITE';
export const TEST_INVITE_BY_ROLE: Record<Role, string> = {
  student: TEST_INVITE,
  teacher: 'TEST-TEACHER',
  guest: 'TEST-GUEST',
};

export type TestContext = {
  app: FastifyInstance;
  db: Db;
  config: Config;
  mailer: CapturingMailer;
  push: CapturingPush;
  nativePush: CapturingNativePush;
  // Отправить всё, что лежит в очереди push (в тестах фоновый обработчик не запущен)
  drainPush: () => Promise<void>;
  voice: FakeVoice;
  media: MemoryMediaStorage;
  gifs: FakeGifs;
  // Рассылка живых событий (в памяти): тесты могут сами отметить «переписка открыта»
  bus: RealtimeBus;
  // Все адреса сервера — чтобы тесты могли пройти по каждому
  routes: { method: string; url: string }[];
  registerAs: (role: Role, email: string) => Promise<string>;
  // Тела всех ответов сервера за время теста — для проверки анонимности
  responses: { url: string; body: string }[];
  close: () => Promise<void>;
  register: (email: string, inviteCode?: string) => Promise<string>;
  authed: (token: string) => { authorization: string };
  // Отметить всех студентов с профилем подтверждёнными (подтверждения в приложении ещё нет; темы форума создают только они)
  verifyAll: () => Promise<void>;
  // Удалить аккаунт как в приложении: код на почту, затем DELETE с кодом
  deleteAccountOf: (token: string) => Promise<LightMyRequestResponse>;
};

export async function createTestContext(env: Record<string, string> = {}): Promise<TestContext> {
  const config = loadConfig({
    NODE_ENV: 'test',
    DEV_EXPOSE_LOGIN_CODES: 'false',
    RATE_LIMIT_PER_MINUTE: '100000',
    AUTH_RATE_LIMIT_PER_MINUTE: '100000',
    ACTION_LIMITS: 'false',
    SCHEDULE_WEEKDAYS: '',
    ...env,
  });
  const { db, close: closeDb } = await createDb(config.database);
  for (const [role, code] of Object.entries(TEST_INVITE_BY_ROLE)) {
    await createInviteCode(db, { code, label: `тест: ${role}`, maxUses: 100, role: role as Role });
  }
  const mailer = new CapturingMailer();
  const push = new CapturingPush();
  const nativePush = new CapturingNativePush();
  const voice = new FakeVoice();
  const media = new MemoryMediaStorage();
  const gifs = new FakeGifs();
  const routes: TestContext['routes'] = [];
  const bus = createMemoryBus();
  const app = await buildApp({ config, db, mailer, push, voice, media, gifs, bus, onRoute: (route) => routes.push(route) });

  const responses: TestContext['responses'] = [];
  app.addHook('onSend', async (request, _reply, payload) => {
    responses.push({ url: request.url, body: typeof payload === 'string' ? payload : '' });
    return payload;
  });

  const register = async (email: string, inviteCode: string = TEST_INVITE): Promise<string> => {
    const start = await app.inject({ method: 'POST', url: '/v1/auth/start', payload: { email, inviteCode } });
    if (start.statusCode !== 200) throw new Error(`auth/start: ${start.body}`);
    const verify = await app.inject({
      method: 'POST',
      url: '/v1/auth/verify',
      payload: { email, code: mailer.lastCodeFor(email) },
    });
    if (verify.statusCode !== 200) throw new Error(`auth/verify: ${verify.body}`);
    return verify.json().token;
  };

  return {
    app,
    db,
    config,
    mailer,
    push,
    nativePush,
    drainPush: async () => {
      // Ошибки push-сервисов здесь ожидаемы (тесты повторов): очередь их сама учитывает
      await processPushJobs({ db, web: push, native: nativePush, onError: () => undefined }, new Date());
    },
    voice,
    media,
    gifs,
    bus,
    routes,
    registerAs: (role, email) => register(email, TEST_INVITE_BY_ROLE[role]),
    responses,
    register,
    authed: (token) => ({ authorization: `Bearer ${token}` }),
    verifyAll: async () => {
      await db.update(profiles).set({ isVerified: true });
    },
    deleteAccountOf: async (token) => {
      const headers = { authorization: `Bearer ${token}` };
      const before = mailer.sent.length;
      await app.inject({ method: 'POST', url: '/v1/account/delete/start', headers, payload: {} });
      const code = mailer.sent.length > before ? mailer.sent.at(-1)!.code : undefined;
      return app.inject({ method: 'DELETE', url: '/v1/account', headers, payload: code ? { code } : {} });
    },
    close: async () => {
      await app.close();
      await closeDb();
    },
  };
}
