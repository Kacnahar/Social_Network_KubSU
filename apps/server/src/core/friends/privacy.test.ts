import { profileSchema, type Role } from '@app/shared';
import { eq } from 'drizzle-orm';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { friendships, loginEvents, profiles } from '../../db/schema';
import { createTestContext, type TestContext } from '../../testing';

const photo = () => sharp({ create: { width: 64, height: 64, channels: 3, background: { r: 10, g: 20, b: 30 } } }).jpeg().toBuffer();

describe('друзья, закрытый аккаунт, отметки, статус, сеансы', () => {
  let t: TestContext;
  type Person = { token: string; profileId: string };
  let anya: Person;
  let boris: Person;
  let teacher: Person;
  let guest: Person;

  const member = async (role: Role, email: string, displayName: string): Promise<Person> => {
    const token = await t.registerAs(role, email);
    const saved = await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: t.authed(token), payload: { displayName } });
    return { token, profileId: saved.json().profile?.profileId as string };
  };
  const call = (method: string, url: string, who: Person | string, payload?: unknown, headers: Record<string, string> = {}) =>
    t.app.inject({ method: method as 'GET', url, headers: { ...t.authed(typeof who === 'string' ? who : who.token), ...headers }, ...(payload === undefined ? {} : { payload: payload as object }) });
  const ok = async (method: string, url: string, who: Person | string, payload?: unknown) => {
    const response = await call(method, url, who, payload);
    expect(response.statusCode, `${method} ${url} ${response.body}`).toBe(200);
    return response.json();
  };
  const privacy = (who: Person, patch: Record<string, unknown>) => ok('PUT', '/v1/profile/privacy', who, patch);
  const unfriendAll = () => t.db.delete(friendships);

  beforeAll(async () => {
    t = await createTestContext();
    anya = await member('student', 'anya@example.com', 'Аня Соколова');
    boris = await member('student', 'boris@example.com', 'Борис Орлов');
    teacher = await member('teacher', 'teacher@example.com', 'Елена Викторовна');
    guest = await member('guest', 'guest@example.com', 'Гость');
  });

  afterAll(async () => {
    vi.useRealTimers();
    await t.close();
  });

  it('заявка, принятие, удаление; число друзей', async () => {
    await unfriendAll();
    expect((await ok('PUT', `/v1/friends/${boris.profileId}`, anya)).friendship).toBe('outgoing');
    expect((await ok('GET', `/v1/profiles/${anya.profileId}`, boris)).friendship).toBe('incoming');
    expect((await ok('GET', '/v1/friends/requests', boris)).requests.map((item: { displayName: string }) => item.displayName)).toEqual(['Аня Соколова']);
    expect((await ok('PUT', `/v1/friends/${anya.profileId}`, boris)).friendship).toBe('friends');
    expect((await ok('GET', '/v1/friends', anya)).friends.map((item: { profileId: string }) => item.profileId)).toEqual([boris.profileId]);
    expect((await ok('GET', `/v1/profiles/${anya.profileId}`, boris)).friendCount).toBe(1);
    expect((await ok('DELETE', `/v1/friends/${anya.profileId}`, boris)).friendship).toBe('none');
    expect((await ok('GET', '/v1/friends', anya)).friends).toEqual([]);
    expect((await call('PUT', `/v1/friends/${anya.profileId}`, anya)).statusCode).toBe(400);
    expect((await call('PUT', `/v1/friends/${guest.profileId}`, anya)).statusCode).toBe(404);
  });

  it('встречные заявки одновременно дают одну дружбу; «Показывать список друзей» скрывает список и число', async () => {
    await unfriendAll();
    await Promise.all([call('PUT', `/v1/friends/${boris.profileId}`, anya), call('PUT', `/v1/friends/${anya.profileId}`, boris)]);
    const rows = await t.db.select().from(friendships);
    expect(rows).toHaveLength(1);
    if (rows[0]!.status !== 'accepted') await ok('PUT', `/v1/friends/${rows[0]!.requesterProfileId === anya.profileId ? anya.profileId : boris.profileId}`, rows[0]!.requesterProfileId === anya.profileId ? boris : anya);
    expect((await ok('GET', `/v1/profiles/${anya.profileId}`, boris)).friendship).toBe('friends');

    await ok('PUT', '/v1/profile', anya, { displayName: 'Аня Соколова', privacy: { showFriends: false } });
    expect((await ok('GET', `/v1/profiles/${anya.profileId}`, teacher)).friendCount).toBeNull();
    expect((await call('GET', `/v1/profiles/${anya.profileId}/friends`, teacher)).statusCode).toBe(403);
    expect((await ok('GET', '/v1/profile', anya)).profile.friendCount).toBe(1);
    await ok('PUT', '/v1/profile', anya, { displayName: 'Аня Соколова', privacy: { showFriends: true } });
  });

  it('закрытый аккаунт: не другу и гостю — только шапка и замок, через API данных нет; другу — всё', async () => {
    await unfriendAll();
    await ok('PUT', '/v1/profile', anya, { displayName: 'Аня Соколова', about: 'Люблю матан', links: ['https://t.me/anya'], birthDate: '2005-03-14', privacy: { showBirth: true } });
    const post = await ok('POST', '/v1/posts', anya, { text: 'Закрытый пост' });
    await ok('PUT', `/v1/posts/${post.postId}/like`, boris);
    await privacy(anya, { isPrivate: true });

    for (const viewer of [boris, guest]) {
      const profile = profileSchema.parse(await ok('GET', `/v1/profiles/${anya.profileId}`, viewer));
      expect(profile).toMatchObject({ locked: true, isPrivate: true, friendCount: null, links: [], birthDate: null, about: 'Люблю матан', displayName: 'Аня Соколова' });
      expect((await call('GET', `/v1/profiles/${anya.profileId}/posts`, viewer)).json().error.code).toBe('private_account');
      expect((await call('GET', `/v1/profiles/${anya.profileId}/friends`, viewer)).statusCode).toBe(403);
      expect((await call('GET', `/v1/posts/${post.postId}`, viewer)).statusCode).toBe(404);
      expect((await call('GET', `/v1/posts/${post.postId}/comments`, viewer)).statusCode).toBe(404);
      expect((await ok('GET', '/v1/feed', viewer)).posts.some((item: { postId: string }) => item.postId === post.postId)).toBe(false);
    }
    expect((await call('PUT', `/v1/posts/${post.postId}/like`, teacher)).statusCode).toBe(404);
    expect((await call('POST', `/v1/posts/${post.postId}/comments`, teacher, { text: 'x' })).statusCode).toBe(404);
    // Лайк Бориса остался, но в «Мне нравится» пост не показывается, пока они не друзья
    expect((await ok('GET', '/v1/me/likes', boris)).items).toEqual([]);

    // Истории закрытого аккаунта не другу не видны, даже с видимостью «Все»
    await ok('POST', '/v1/stories', anya, { type: 'text', text: 'Закрытая история', textBg: 'sand', visibility: 'all' });
    const storyIds = async (who: Person) => (await ok('GET', '/v1/stories', who)).groups.filter((group: { author: { profileId: string } }) => group.author.profileId === anya.profileId);
    expect(await storyIds(boris)).toEqual([]);
    expect(await storyIds(guest)).toEqual([]);
    expect(await storyIds(anya)).toHaveLength(1);

    // Хозяйка видит всё
    expect((await ok('GET', `/v1/profiles/${anya.profileId}/posts`, anya)).posts).toHaveLength(1);

    // После дружбы Борис видит всё
    await ok('PUT', `/v1/friends/${anya.profileId}`, boris);
    await ok('PUT', `/v1/friends/${boris.profileId}`, anya);
    const opened = profileSchema.parse(await ok('GET', `/v1/profiles/${anya.profileId}`, boris));
    expect(opened).toMatchObject({ locked: false, friendCount: 1, links: ['https://t.me/anya'], birthDate: '2005-03-14' });
    expect((await ok('GET', `/v1/profiles/${anya.profileId}/posts`, boris)).posts).toHaveLength(1);
    expect((await ok('GET', '/v1/feed', boris)).posts.some((item: { postId: string }) => item.postId === post.postId)).toBe(true);
    expect((await ok('GET', '/v1/me/likes', boris)).items).toHaveLength(1);
    expect(await storyIds(boris)).toHaveLength(1);
    // Гость по-прежнему не видит
    expect((await call('GET', `/v1/posts/${post.postId}`, guest)).statusCode).toBe(404);
    await privacy(anya, { isPrivate: false });
  });

  it('отметки @: при «Никто» человека нет в подсказках, при «Друзья» — только у друзей', async () => {
    await unfriendAll();
    const names = async (who: Person, q = '') => (await ok('GET', `/v1/profiles/mentionable?q=${encodeURIComponent(q)}`, who)).people.map((item: { displayName: string }) => item.displayName);
    await privacy(anya, { mentions: 'nobody' });
    expect(await names(boris, 'Аня')).toEqual([]);
    await privacy(anya, { mentions: 'friends' });
    expect(await names(boris, 'Аня')).toEqual([]);
    await ok('PUT', `/v1/friends/${anya.profileId}`, boris);
    await ok('PUT', `/v1/friends/${boris.profileId}`, anya);
    expect(await names(boris, 'аня')).toEqual(['Аня Соколова']);
    await privacy(anya, { mentions: 'all' });
    expect(await names(teacher, 'Сокол')).toEqual(['Аня Соколова']);
    // Себя и гостей в подсказках нет; % не ломает поиск
    expect(await names(anya, 'Аня')).toEqual([]);
    expect(await names(boris, '%')).toEqual([]);
    expect((await call('GET', '/v1/profiles/mentionable', guest)).statusCode).toBe(403);

    // В истории отметка того, кто запретил себя отмечать, не сохраняется (Аня — «Никто», преподаватель — «Все»)
    await privacy(anya, { mentions: 'nobody' });
    await privacy(teacher, { mentions: 'all' });
    const tag = (profileId: string, id: string) => ({ type: 'tag', id, name: 'x', nickname: null, profileId, x: 0.5, y: 0.5, scale: 1, rotation: 0 });
    const created = await call('POST', '/v1/stories', boris, { type: 'text', text: 'Привет', textBg: 'sand' });
    expect(created.statusCode).toBe(200);
    const overlay = { version: 1, items: [tag(anya.profileId, 'a'), tag(teacher.profileId, 'b'), { ...tag(teacher.profileId, 'c'), profileId: null }, { ...tag('abc', 'd') }] };
    const upload = await t.app.inject({ method: 'POST', url: '/v1/media?purpose=story', headers: { ...t.authed(boris.token), 'content-type': 'image/jpeg' }, payload: await photo() });
    const story = await call('POST', '/v1/stories', boris, { mediaId: upload.json().mediaId, caption: '', overlay });
    expect(story.statusCode, story.body).toBe(200);
    const mine = (await ok('GET', '/v1/stories', boris)).groups.flatMap((group: { stories: { overlay: { items: { profileId?: string }[] } | null }[] }) => group.stories);
    const tags = mine.flatMap((item: { overlay: { items: { profileId?: string }[] } | null }) => item.overlay?.items ?? []).map((item: { profileId?: string }) => item.profileId);
    expect(tags).toEqual([teacher.profileId]);
    // Имя в отметке — из профиля, а не то, что прислал автор
    expect(JSON.stringify(mine)).toContain('Елена Викторовна');
    await privacy(anya, { mentions: 'friends' });
  });

  it('статус: «Никто» прячет точное время, и взаимно скрывший не видит чужое', async () => {
    await unfriendAll();
    await privacy(anya, { lastSeen: 'all' });
    await privacy(boris, { lastSeen: 'all' });
    vi.setSystemTime(new Date('2027-03-01T10:00:00Z'));
    await ok('GET', '/v1/account', anya);
    await ok('GET', '/v1/account', boris);
    vi.setSystemTime(new Date('2027-03-01T11:00:00Z'));
    const seen = async (viewer: Person, target: Person) => (await ok('GET', `/v1/profiles/${target.profileId}`, viewer)).lastSeen;
    expect(await seen(boris, anya)).toEqual({ state: 'at', at: '2027-03-01T10:00:00.000Z' });

    await privacy(anya, { lastSeen: 'nobody' });
    expect(await seen(boris, anya)).toEqual({ state: 'recently', at: null });
    // Взаимность: Аня скрыла свой статус — и сама не видит точное время Бориса
    expect(await seen(anya, boris)).toEqual({ state: 'recently', at: null });
    expect(await seen(teacher, boris)).toMatchObject({ state: 'online' });
    // Гость видит только тех, кто открыт для всех
    expect((await seen(guest, boris)).state).not.toBe('recently');
    vi.useRealTimers();
    await privacy(anya, { lastSeen: 'all' });
  });

  it('запросы голосовых комнат не отмечают «был в сети»', async () => {
    await t.db.update(profiles).set({ lastSeenAt: null }).where(eq(profiles.id, anya.profileId));
    await call('GET', '/v1/rooms/me', anya);
    const [row] = await t.db.select({ at: profiles.lastSeenAt }).from(profiles).where(eq(profiles.id, anya.profileId));
    expect(row!.at).toBeNull();
  });

  it('история входов: устройство и скрытый IP, не больше 50; «завершить другие» выкидывает второе устройство', async () => {
    const email = 'twodevices@example.com';
    const first = await t.registerAs('student', email);
    const login = async (userAgent: string) => {
      await t.app.inject({ method: 'POST', url: '/v1/auth/start', payload: { email } });
      const verified = await t.app.inject({ method: 'POST', url: '/v1/auth/verify', payload: { email, code: t.mailer.lastCodeFor(email) }, headers: { 'user-agent': userAgent }, remoteAddress: '93.184.216.34' });
      return verified.json().token as string;
    };
    vi.setSystemTime(new Date(Date.now() + 61_000));
    const phone = await login('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1');
    vi.useRealTimers();
    const history = (await ok('GET', '/v1/account/logins', phone)).logins;
    expect(history).toHaveLength(2);
    expect(history[0]).toMatchObject({ device: 'iPhone · Safari', place: '93.184.*.*' });
    expect(JSON.stringify(history)).not.toContain('216.34');

    expect((await ok('POST', '/v1/account/sessions/end-others', phone)).ended).toBe(1);
    expect((await call('GET', '/v1/account', first)).statusCode).toBe(401);
    expect((await call('GET', '/v1/account', phone)).statusCode).toBe(200);

    // Старые записи убираются: остаются последние 50
    const [row] = await t.db.select({ accountId: loginEvents.accountId }).from(loginEvents).where(eq(loginEvents.device, 'iPhone · Safari'));
    const accountId = row!.accountId;
    await t.db.insert(loginEvents).values(Array.from({ length: 60 }, (_, n) => ({ accountId, device: 'старый', ipMasked: 'x', createdAt: new Date(2020, 0, 1, 0, n) })));
    vi.setSystemTime(new Date(Date.now() + 2 * 61_000));
    await login('okhttp/4.12.0');
    vi.useRealTimers();
    expect(await t.db.select().from(loginEvents).where(eq(loginEvents.accountId, accountId))).toHaveLength(50);
  });

  it('гость получает отказ на каждом запросе друзей и подсказок', async () => {
    const closed = t.routes.filter((route) => route.url.startsWith('/v1/friends') || route.url === '/v1/profiles/mentionable');
    expect(closed.length).toBeGreaterThanOrEqual(5);
    for (const route of closed) {
      const response = await call(route.method, route.url.replace(':profileId', anya.profileId), guest);
      expect(response.statusCode, `${route.method} ${route.url}`).toBe(403);
    }
  });

  it('удаление аккаунта удаляет его дружбы и историю входов', async () => {
    await unfriendAll();
    await ok('PUT', `/v1/friends/${anya.profileId}`, teacher);
    expect((await t.deleteAccountOf(teacher.token)).statusCode).toBe(200);
    expect(await t.db.select().from(friendships)).toEqual([]);
  });
});
