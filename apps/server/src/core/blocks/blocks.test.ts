import { BLOCKED_PAGE_SIZE, BLOCKS_PER_MINUTE, blockedPageSchema, profileSchema, type Role } from '@app/shared';
import { and, eq, or } from 'drizzle-orm';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { commentLikes, events, forumMessageLikes, forumTopicLikes, friendships, postLikes, profileBlocks } from '../../db/schema';
import { createTestContext, type TestContext } from '../../testing';

const photo = () => sharp({ create: { width: 64, height: 64, channels: 3, background: { r: 10, g: 20, b: 30 } } }).jpeg().toBuffer();

describe('блокировка пользователей', () => {
  let t: TestContext;
  type Person = { token: string; profileId: string };
  let anya: Person;
  let boris: Person;
  let vera: Person;
  let guest: Person;
  // Записи, созданные до блокировки
  const ids: Record<string, string> = {};

  const member = async (role: Role, email: string, displayName: string): Promise<Person> => {
    const token = await t.registerAs(role, email);
    const saved = await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: t.authed(token), payload: { displayName } });
    return { token, profileId: saved.json().profile?.profileId as string };
  };
  const call = (method: string, url: string, who: Person, payload?: unknown) =>
    t.app.inject({ method: method as 'GET', url, headers: t.authed(who.token), ...(payload === undefined ? {} : { payload: payload as object }) });
  const ok = async (method: string, url: string, who: Person, payload?: unknown) => {
    const response = await call(method, url, who, payload);
    expect(response.statusCode, `${method} ${url} ${response.body}`).toBe(200);
    return response.json();
  };
  const status = async (method: string, url: string, who: Person, payload?: unknown) => (await call(method, url, who, payload)).statusCode;
  const befriend = async (a: Person, b: Person) => {
    await ok('PUT', `/v1/friends/${b.profileId}`, a);
    await ok('PUT', `/v1/friends/${a.profileId}`, b);
  };
  const story = async (who: Person) => {
    const upload = await t.app.inject({ method: 'POST', url: '/v1/media?purpose=story', headers: { ...t.authed(who.token), 'content-type': 'image/jpeg' }, payload: await photo() });
    await ok('POST', '/v1/stories', who, { mediaId: upload.json().mediaId, caption: '', visibility: 'all' });
  };
  const storyAuthors = async (who: Person) => (await ok('GET', '/v1/stories', who)).groups.map((group: { author: { profileId: string } }) => group.author.profileId);
  const feedAuthors = async (who: Person) => (await ok('GET', '/v1/feed', who)).posts.map((post: { author: { profileId: string } }) => post.author.profileId);
  const likedIds = async (who: Person) => (await ok('GET', '/v1/me/likes', who)).items.map((item: { id: string }) => item.id);
  const pairLikes = async () => {
    const between = (table: typeof postLikes | typeof commentLikes | typeof forumTopicLikes | typeof forumMessageLikes) =>
      t.db.select().from(table).where(or(eq(table.profileId, anya.profileId), eq(table.profileId, boris.profileId)));
    return {
      posts: (await between(postLikes)).length,
      comments: (await between(commentLikes)).length,
      topics: (await between(forumTopicLikes)).length,
      messages: (await between(forumMessageLikes)).length,
    };
  };

  beforeAll(async () => {
    t = await createTestContext();
    anya = await member('student', 'anya@example.com', 'Аня Соколова');
    boris = await member('student', 'boris@example.com', 'Борис Орлов');
    vera = await member('student', 'vera@example.com', 'Вера Ким');
    guest = await member('guest', 'guest@example.com', 'Гость');
  });

  afterAll(async () => {
    await t.close();
  });

  it('до блокировки: друзья, посты, комментарии, лайки, форум, истории, «Пойду»', async () => {
    await befriend(anya, boris);
    await befriend(vera, boris);
    await befriend(vera, anya);
    await ok('PUT', '/v1/profile/privacy', boris, { mentions: 'all' });
    await ok('PUT', '/v1/profile/privacy', anya, { mentions: 'all' });

    ids.anyaPost = (await ok('POST', '/v1/posts', anya, { text: 'Пост Ани' })).postId;
    ids.borisPost = (await ok('POST', '/v1/posts', boris, { text: 'Пост Бориса' })).postId;
    ids.veraPost = (await ok('POST', '/v1/posts', vera, { text: 'Пост Веры' })).postId;
    ids.anyaComment = (await ok('POST', `/v1/posts/${ids.veraPost}/comments`, anya, { text: 'Аня у Веры' })).commentId;
    ids.borisComment = (await ok('POST', `/v1/posts/${ids.veraPost}/comments`, boris, { text: 'Борис у Веры' })).commentId;
    ids.veraOnBoris = (await ok('POST', `/v1/posts/${ids.borisPost}/comments`, vera, { text: 'Вера у Бориса' })).commentId;
    // Лайки друг друга (их блокировка удалит) и лайк Ани на комментарий Веры под постом Бориса (его скроет «Мне нравится»)
    await ok('PUT', `/v1/posts/${ids.borisPost}/like`, anya);
    await ok('PUT', `/v1/posts/${ids.anyaPost}/like`, boris);
    await ok('PUT', `/v1/posts/comments/${ids.anyaComment}/like`, boris);
    await ok('PUT', `/v1/posts/comments/${ids.veraOnBoris}/like`, anya);

    await t.verifyAll();
    ids.veraTopic = (await ok('POST', '/v1/forum/topics', vera, { category: 'study', title: 'Общая тема', isQuestion: false })).topicId;
    ids.borisTopic = (await ok('POST', '/v1/forum/topics', boris, { category: 'study', title: 'Тема Бориса', isQuestion: false })).topicId;
    ids.anyaMessage = (await ok('POST', `/v1/forum/topics/${ids.veraTopic}/messages`, anya, { text: 'Привет от Ани' })).messageId;
    ids.borisMessage = (await ok('POST', `/v1/forum/topics/${ids.veraTopic}/messages`, boris, { text: 'Привет от Бориса' })).messageId;
    ids.borisReply = (await ok('POST', `/v1/forum/topics/${ids.veraTopic}/messages`, boris, { text: 'Отвечаю Ане', parentId: ids.anyaMessage })).messageId;
    ids.veraInBoris = (await ok('POST', `/v1/forum/topics/${ids.borisTopic}/messages`, vera, { text: 'Вера в теме Бориса' })).messageId;
    await ok('PUT', `/v1/forum/topics/${ids.borisTopic}/like`, anya);
    await ok('PUT', `/v1/forum/messages/${ids.anyaMessage}/like`, boris);
    await ok('PUT', `/v1/forum/messages/${ids.borisMessage}/like`, anya);
    await ok('PUT', `/v1/forum/messages/${ids.veraInBoris}/like`, anya);

    await story(anya);
    await story(boris);

    const [event] = await t.db
      .insert(events)
      .values({ title: 'Хакатон', category: 'career', startsAt: new Date(Date.now() + 86_400_000), place: 'Ауд. 1', description: '', organizer: 'Клуб', createdAt: new Date() })
      .returning();
    ids.event = event!.id;
    await ok('POST', `/v1/events/${ids.event}/attend`, anya);
    await ok('POST', `/v1/events/${ids.event}/attend`, boris);

    expect(await storyAuthors(anya)).toContain(boris.profileId);
    expect(await pairLikes()).toEqual({ posts: 2, comments: 2, topics: 1, messages: 3 });
  });

  it('Аня блокирует Бориса: дружба и лайки друг друга удалены', async () => {
    expect(await ok('POST', `/v1/users/${boris.profileId}/block`, anya)).toEqual({ blocked: true });
    const pair = await t.db
      .select()
      .from(friendships)
      .where(
        or(
          and(eq(friendships.requesterProfileId, anya.profileId), eq(friendships.addresseeProfileId, boris.profileId)),
          and(eq(friendships.requesterProfileId, boris.profileId), eq(friendships.addresseeProfileId, anya.profileId)),
        ),
      );
    expect(pair).toEqual([]);
    // Остались только лайки Ани на записях Веры (комментарий под постом Бориса и сообщение в теме Бориса)
    expect(await pairLikes()).toEqual({ posts: 0, comments: 1, topics: 0, messages: 1 });
    // Повтор ничего не ломает
    expect(await ok('POST', `/v1/users/${boris.profileId}/block`, anya)).toEqual({ blocked: true });
    expect(await status('POST', `/v1/users/${anya.profileId}/block`, anya)).toBe(400);
    expect(await status('POST', `/v1/users/${guest.profileId}/block`, anya)).toBe(404);
  });

  it('профиль: Борис не находит Аню, Аня видит только шапку', async () => {
    const hidden = await call('GET', `/v1/profiles/${anya.profileId}`, boris);
    expect(hidden.statusCode).toBe(404);
    const missing = await call('GET', '/v1/profiles/00000000-0000-4000-8000-000000000000', boris);
    // Тот же ответ, что для несуществующего: о блокировке не узнать
    expect(hidden.json()).toEqual(missing.json());

    const header = profileSchema.parse(await ok('GET', `/v1/profiles/${boris.profileId}`, anya));
    expect(header).toMatchObject({ blockedByMe: true, locked: true, friendCount: null, friendship: 'none', faculty: null, links: [], birthDate: null, lastSeen: { state: 'recently', at: null } });
    expect((await ok('GET', `/v1/profiles/${vera.profileId}`, anya)).blockedByMe).toBe(false);
    expect((await ok('GET', '/v1/profile', anya)).profile.blockedByMe).toBe(false);
  });

  it('посты, лента, комментарии скрыты у обоих; Борис не может комментировать, лайкать и жаловаться', async () => {
    expect(await status('GET', `/v1/profiles/${anya.profileId}/posts`, boris)).toBe(404);
    expect(await status('GET', `/v1/profiles/${boris.profileId}/posts`, anya)).toBe(404);
    expect(await status('GET', `/v1/posts/${ids.anyaPost}`, boris)).toBe(404);
    expect(await status('GET', `/v1/posts/${ids.borisPost}`, anya)).toBe(404);
    expect(await feedAuthors(anya)).not.toContain(boris.profileId);
    expect(await feedAuthors(boris)).not.toContain(anya.profileId);
    expect(await feedAuthors(vera)).toEqual(expect.arrayContaining([anya.profileId, boris.profileId]));

    const commentsFor = async (who: Person) => (await ok('GET', `/v1/posts/${ids.veraPost}/comments`, who)).comments.map((item: { commentId: string }) => item.commentId);
    expect(await commentsFor(anya)).toEqual([ids.anyaComment]);
    expect(await commentsFor(boris)).toEqual([ids.borisComment]);
    expect(await commentsFor(vera)).toHaveLength(2);

    expect(await status('POST', `/v1/posts/${ids.anyaPost}/comments`, boris, { text: 'Привет' })).toBe(404);
    expect(await status('PUT', `/v1/posts/${ids.anyaPost}/like`, boris)).toBe(404);
    expect(await status('PUT', `/v1/posts/comments/${ids.anyaComment}/like`, boris)).toBe(404);
    expect(await status('POST', `/v1/posts/comments/${ids.anyaComment}/report`, boris, {})).toBe(404);
    expect(await status('POST', `/v1/posts/${ids.anyaPost}/report`, boris, {})).toBe(404);
    expect(await status('PUT', `/v1/posts/${ids.borisPost}/like`, anya)).toBe(404);
  });

  it('истории, «Мне нравится», подсказки @, друзья, афиша', async () => {
    expect(await storyAuthors(anya)).not.toContain(boris.profileId);
    expect(await storyAuthors(boris)).not.toContain(anya.profileId);

    // Лайки Ани на записях Веры в посте и теме Бориса остались в базе, но не показываются
    const liked = await likedIds(anya);
    expect(liked).not.toContain(ids.veraOnBoris);
    expect(liked).not.toContain(ids.veraInBoris);
    expect(await status('GET', `/v1/me/likes/comment/${ids.veraOnBoris}`, anya)).toBe(404);

    const mentionable = async (who: Person, q: string) => (await ok('GET', `/v1/profiles/mentionable?q=${encodeURIComponent(q)}`, who)).people;
    expect(await mentionable(anya, 'Борис')).toEqual([]);
    expect(await mentionable(boris, 'Аня')).toEqual([]);

    expect(await status('PUT', `/v1/friends/${anya.profileId}`, boris)).toBe(404);
    expect(await status('PUT', `/v1/friends/${boris.profileId}`, anya)).toBe(404);
    const friendsOfVera = async (who: Person) => (await ok('GET', `/v1/profiles/${vera.profileId}/friends`, who)).friends.map((item: { profileId: string }) => item.profileId);
    // Каждый видит у Веры себя, но не того, с кем блокировка
    expect(await friendsOfVera(anya)).toEqual([anya.profileId]);
    expect(await friendsOfVera(boris)).toEqual([boris.profileId]);
    expect((await friendsOfVera(vera)).sort()).toEqual([anya.profileId, boris.profileId].sort());
    expect(await status('GET', `/v1/profiles/${anya.profileId}/friends`, boris)).toBe(404);

    const event = (await ok('GET', `/v1/events/${ids.event}`, anya)).event;
    expect(event.attendees.map((item: { profileId: string }) => item.profileId)).toEqual([anya.profileId]);
    expect(event.attendeeCount).toBe(2);
  });

  it('отметка заблокированного в истории выбрасывается', async () => {
    const upload = await t.app.inject({ method: 'POST', url: '/v1/media?purpose=story', headers: { ...t.authed(anya.token), 'content-type': 'image/jpeg' }, payload: await photo() });
    const tag = (profileId: string, id: string) => ({ type: 'tag', id, name: 'x', nickname: null, profileId, x: 0.5, y: 0.5, scale: 1, rotation: 0 });
    await ok('POST', '/v1/stories', anya, { mediaId: upload.json().mediaId, caption: '', visibility: 'all', overlay: { version: 1, photo: { x: 0.5, y: 0.5, scale: 1, rotation: 0 }, items: [tag(boris.profileId, 'b'), tag(vera.profileId, 'v')] } });
    const groups = (await ok('GET', '/v1/stories', vera)).groups as { author: { profileId: string }; stories: { overlay: { items: { profileId: string }[] } | null }[] }[];
    const mine = groups.find((group) => group.author.profileId === anya.profileId)!;
    expect(mine.stories.at(-1)!.overlay!.items.map((item) => item.profileId)).toEqual([vera.profileId]);
  });

  it('форум: темы скрыты, сообщения Бориса у Ани без текста, цитата и лайк — 404', async () => {
    const topicIds = async (who: Person) => (await ok('GET', '/v1/forum/topics', who)).topics.map((topic: { topicId: string }) => topic.topicId);
    expect(await topicIds(anya)).not.toContain(ids.borisTopic);
    expect(await topicIds(vera)).toContain(ids.borisTopic);
    expect(await status('GET', `/v1/forum/topics/${ids.borisTopic}`, anya)).toBe(404);
    expect(await status('POST', `/v1/forum/topics/${ids.borisTopic}/messages`, anya, { text: 'тут' })).toBe(404);
    expect(await status('PUT', `/v1/forum/topics/${ids.borisTopic}/like`, anya)).toBe(404);

    type Message = { messageId: string; parentId: string | null; text: string; fromBlocked: boolean; likeCount: number; likedByMe: boolean };
    const open = async (who: Person) => await ok('GET', `/v1/forum/topics/${ids.veraTopic}`, who);
    const thread = async (who: Person) => (await open(who)).messages as Message[];
    const byId = (list: Message[], id: string) => list.find((item) => item.messageId === id);
    // Аня сама заблокировала Бориса: его сообщения на месте, но «скрыты»
    const forAnya = await thread(anya);
    expect(byId(forAnya, ids.borisMessage!)).toMatchObject({ fromBlocked: true, text: '', likeCount: 0, likedByMe: false });
    expect(byId(forAnya, ids.borisReply!)).toMatchObject({ fromBlocked: true, text: '', parentId: ids.anyaMessage });
    expect(byId(forAnya, ids.anyaMessage!)).toMatchObject({ fromBlocked: false, text: 'Привет от Ани' });
    // Борис заблокирован: сообщений Ани для него нет вообще, как удалённых; ответ на её сообщение — без цитаты; счётчик без них
    const forBoris = await thread(boris);
    expect(byId(forBoris, ids.anyaMessage!)).toBeUndefined();
    expect(forBoris.every((item) => !item.fromBlocked)).toBe(true);
    expect(byId(forBoris, ids.borisReply!)).toMatchObject({ parentId: null, text: 'Отвечаю Ане' });
    expect((await open(boris)).topic.messageCount).toBe(forBoris.length);
    // Третий человек видит всё как есть
    const forVera = await thread(vera);
    expect(byId(forVera, ids.borisMessage!)).toMatchObject({ fromBlocked: false, text: 'Привет от Бориса' });
    expect(byId(forVera, ids.anyaMessage!)).toMatchObject({ fromBlocked: false, text: 'Привет от Ани' });
    expect(byId(forVera, ids.borisReply!)).toMatchObject({ parentId: ids.anyaMessage });
    expect((await open(vera)).topic.messageCount).toBe(forBoris.length + 1);
    // Сообщение Ани для Бориса неотличимо от несуществующего
    const missing = '00000000-0000-4000-8000-000000000000';
    for (const [method, path] of [['DELETE', ''], ['PUT', '/like']] as const) {
      const hidden = await call(method, `/v1/forum/messages/${ids.anyaMessage}${path}`, boris);
      const none = await call(method, `/v1/forum/messages/${missing}${path}`, boris);
      expect([hidden.statusCode, hidden.json()]).toEqual([none.statusCode, none.json()]);
    }
    expect(await ok('DELETE', `/v1/forum/messages/${ids.anyaMessage}/like`, boris)).toEqual({ likeCount: 0, likedByMe: false });
    expect(await status('DELETE', `/v1/forum/topics/${ids.borisTopic}`, anya)).toBe(404);
    expect(await ok('DELETE', `/v1/forum/topics/${ids.borisTopic}/like`, anya)).toEqual({ likeCount: 0, likedByMe: false });

    expect(await status('POST', `/v1/forum/topics/${ids.veraTopic}/messages`, boris, { text: 'Ответ', parentId: ids.anyaMessage })).toBe(404);
    expect(await status('PUT', `/v1/forum/messages/${ids.anyaMessage}/like`, boris)).toBe(404);
    expect(await status('PUT', `/v1/forum/messages/${ids.borisMessage}/like`, anya)).toBe(404);
    // Обычный ответ в общей теме и цитата на чужое сообщение работают
    await ok('POST', `/v1/forum/topics/${ids.veraTopic}/messages`, boris, { text: 'Всем привет', parentId: ids.borisMessage });
  });

  it('отметки людей с блокировкой не видны в чужих историях; скрытое не выдаёт себя через 403', async () => {
    const upload = await t.app.inject({ method: 'POST', url: '/v1/media?purpose=story', headers: { ...t.authed(vera.token), 'content-type': 'image/jpeg' }, payload: await photo() });
    const tag = { type: 'tag', id: 'a', name: 'x', nickname: null, profileId: anya.profileId, x: 0.5, y: 0.5, scale: 1, rotation: 0 };
    await ok('POST', '/v1/stories', vera, { mediaId: upload.json().mediaId, caption: '', visibility: 'all', overlay: { version: 1, photo: { x: 0.5, y: 0.5, scale: 1, rotation: 0 }, items: [tag] } });
    type Group = { author: { profileId: string }; stories: { storyId: string; overlay: { items: { profileId: string }[] } | null }[] };
    const veraStory = async (who: Person) => ((await ok('GET', '/v1/stories', who)).groups as Group[]).find((group) => group.author.profileId === vera.profileId)!.stories.at(-1)!;
    expect((await veraStory(boris)).overlay!.items).toEqual([]);
    expect((await veraStory(vera)).overlay!.items.map((item) => item.profileId)).toEqual([anya.profileId]);

    // История Ани для Бориса: просмотры и удаление — 404, как у несуществующей, а не 403
    const anyaStory = ((await ok('GET', '/v1/stories', vera)).groups as Group[]).find((group) => group.author.profileId === anya.profileId)!.stories[0]!.storyId;
    expect(await status('GET', `/v1/stories/${anyaStory}/views`, boris)).toBe(404);
    expect(await status('DELETE', `/v1/stories/${anyaStory}`, boris)).toBe(404);
    // Пост и комментарий Ани для Бориса: удаление — 404, снятие лайка — без настоящего числа
    expect(await status('DELETE', `/v1/posts/${ids.anyaPost}`, boris)).toBe(404);
    expect(await status('DELETE', `/v1/posts/comments/${ids.anyaComment}`, boris)).toBe(404);
    expect(await ok('DELETE', `/v1/posts/${ids.anyaPost}/like`, boris)).toEqual({ likeCount: 0, likedByMe: false });
    expect(await ok('DELETE', `/v1/posts/comments/${ids.anyaComment}/like`, boris)).toEqual({ likeCount: 0, likedByMe: false });
    // Видимое чужое — по-прежнему 403
    expect(await status('DELETE', `/v1/posts/${ids.veraPost}`, boris)).toBe(403);
  });

  it('список заблокированных: новые сверху, по страницам, с общим числом', async () => {
    const extra: Person[] = [];
    for (let index = 0; index < BLOCKED_PAGE_SIZE; index += 1) extra.push(await member('student', `extra${index}@example.com`, `Студент ${index}`));
    // Чтобы не упереться в лимит блокировок в минуту, лишних блокируем прямо в базе (время — по порядку)
    await t.db.insert(profileBlocks).values(extra.map((person, index) => ({ blockerProfileId: vera.profileId, blockedProfileId: person.profileId, createdAt: new Date(Date.now() - (index + 1) * 1000) })));
    await ok('POST', `/v1/users/${boris.profileId}/block`, vera);
    const first = blockedPageSchema.parse(await ok('GET', '/v1/me/blocked', vera));
    expect(first.total).toBe(BLOCKED_PAGE_SIZE + 1);
    expect(first.items).toHaveLength(BLOCKED_PAGE_SIZE);
    expect(first.items[0]!.profileId).toBe(boris.profileId);
    expect(first.nextCursor).not.toBeNull();
    const second = blockedPageSchema.parse(await ok('GET', `/v1/me/blocked?cursor=${encodeURIComponent(first.nextCursor!)}`, vera));
    expect(second.items).toHaveLength(1);
    expect(second.nextCursor).toBeNull();
    const all = [...first.items, ...second.items].map((item) => item.profileId);
    expect(new Set(all).size).toBe(BLOCKED_PAGE_SIZE + 1);
    expect(await status('GET', '/v1/me/blocked?cursor=мусор', vera)).toBe(400);
    // Заблокированный не видит, кто его заблокировал
    expect((await ok('GET', '/v1/me/blocked', boris)).total).toBe(0);
    await t.db.delete(profileBlocks).where(eq(profileBlocks.blockerProfileId, vera.profileId));
    expect((await ok('GET', '/v1/me/blocked', vera)).total).toBe(0);
  });

  it('разблокировка: всё снова видно, дружба не возвращается, заявку можно отправить', async () => {
    const page = blockedPageSchema.parse(await ok('GET', '/v1/me/blocked', anya));
    expect(page).toMatchObject({ total: 1, nextCursor: null });
    expect(page.items[0]).toMatchObject({ profileId: boris.profileId, displayName: 'Борис Орлов' });

    expect(await ok('DELETE', `/v1/users/${boris.profileId}/block`, anya)).toEqual({ blocked: false });
    expect(await ok('DELETE', `/v1/users/${boris.profileId}/block`, anya)).toEqual({ blocked: false });
    const profile = await ok('GET', `/v1/profiles/${anya.profileId}`, boris);
    expect(profile).toMatchObject({ friendship: 'none', blockedByMe: false, locked: false });
    expect(await ok('GET', `/v1/profiles/${boris.profileId}`, anya)).toMatchObject({ blockedByMe: false, locked: false });
    expect(await feedAuthors(anya)).toContain(boris.profileId);
    expect(await storyAuthors(boris)).toContain(anya.profileId);
    expect(await status('GET', `/v1/forum/topics/${ids.borisTopic}`, anya)).toBe(200);
    expect((await ok('PUT', `/v1/friends/${anya.profileId}`, boris)).friendship).toBe('outgoing');
    expect((await ok('GET', '/v1/me/blocked', anya)).total).toBe(0);
  });

  it(`не больше ${BLOCKS_PER_MINUTE} блокировок в минуту на аккаунт, сколько бы ни было сеансов`, async () => {
    const busy = await member('student', 'busy@example.com', 'Частый');
    for (let index = 0; index < BLOCKS_PER_MINUTE - 1; index += 1) await ok('DELETE', `/v1/users/${boris.profileId}/block`, busy);
    await ok('POST', `/v1/users/${boris.profileId}/block`, busy);
    // Новый сеанс того же аккаунта счётчик не сбрасывает
    const start = await t.app.inject({ method: 'POST', url: '/v1/auth/start', payload: { email: 'busy@example.com' } });
    expect(start.statusCode, start.body).toBe(200);
    const verify = await t.app.inject({ method: 'POST', url: '/v1/auth/verify', payload: { email: 'busy@example.com', code: t.mailer.lastCodeFor('busy@example.com') } });
    const second: Person = { token: verify.json().token, profileId: busy.profileId };
    expect(await status('DELETE', `/v1/users/${boris.profileId}/block`, second)).toBe(429);
    expect(await status('DELETE', `/v1/users/${boris.profileId}/block`, busy)).toBe(429);
    // У другого человека свой счётчик
    expect(await status('DELETE', `/v1/users/${boris.profileId}/block`, vera)).toBe(200);
  });

  it('гость получает отказ на каждом адресе блокировки', async () => {
    const closed = t.routes.filter((route) => route.url.startsWith('/v1/users/') || route.url === '/v1/me/blocked');
    // Три адреса (у GET ещё автоматический HEAD)
    expect(closed.length).toBeGreaterThanOrEqual(3);
    for (const route of closed) {
      const response = await call(route.method, route.url.replace(':profileId', anya.profileId), guest);
      expect(response.statusCode, `${route.method} ${route.url}`).toBe(403);
    }
  });

  it('удаление аккаунта удаляет его блокировки', async () => {
    await ok('POST', `/v1/users/${anya.profileId}/block`, boris);
    await ok('POST', `/v1/users/${boris.profileId}/block`, vera);
    expect((await t.deleteAccountOf(boris.token)).statusCode).toBe(200);
    const left = await t.db
      .select()
      .from(profileBlocks)
      .where(or(eq(profileBlocks.blockerProfileId, boris.profileId), eq(profileBlocks.blockedProfileId, boris.profileId)));
    expect(left).toEqual([]);
  });
});
