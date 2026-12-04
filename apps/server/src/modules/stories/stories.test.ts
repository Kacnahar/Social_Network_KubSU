import { storiesResponseSchema, storyViewersResponseSchema, type Role } from '@app/shared';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import { mediaFiles, stories, storyReplies, storyViews } from '../../db/schema';
import { purgeUnusedMedia, runMaintenance } from '../../maintenance';
import { createTestContext, type TestContext } from '../../testing';

const HOUR = 60 * 60 * 1000;
const SOME_ID = '00000000-0000-4000-8000-000000000000';
const NOW = new Date('2026-11-23T10:00:00.000Z');
const photo = () => sharp({ create: { width: 720, height: 1280, channels: 3, background: { r: 200, g: 60, b: 90 } } }).jpeg().toBuffer();

describe('истории', () => {
  let t: TestContext;
  let anya: { token: string; profileId: string };
  let boris: { token: string; profileId: string };
  let guest: { token: string; profileId: string };

  const member = async (role: Role, email: string, displayName: string) => {
    const token = await t.registerAs(role, email);
    const saved = await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: t.authed(token), payload: { displayName } });
    return { token, profileId: saved.json().profile.profileId as string };
  };
  // По умолчанию история видна только друзьям (то есть пока никому), поэтому в тестах «видна всем» явно просим visibility: 'all'
  const call = (method: string, url: string, token: string, payload?: unknown) => {
    const body = payload as Record<string, unknown> | undefined;
    const open = method === 'POST' && url === '/v1/stories' && body && ('mediaId' in body || body.type === 'text') && !('visibility' in body);
    return t.app.inject({ method: method as 'GET', url, headers: t.authed(token), ...(payload === undefined ? {} : { payload: (open ? { ...body, visibility: 'all' } : payload) as object }) });
  };
  const upload = async (token: string, purpose = 'story') =>
    (
      await t.app.inject({
        method: 'POST',
        url: `/v1/media?purpose=${purpose}`,
        headers: { ...t.authed(token), 'content-type': 'image/jpeg' },
        payload: await photo(),
      })
    ).json().mediaId as string;
  const publish = async (token: string, caption = '') => call('POST', '/v1/stories', token, { mediaId: await upload(token), caption });
  const publishDefault = async (token: string) =>
    t.app.inject({ method: 'POST', url: '/v1/stories', headers: t.authed(token), payload: { mediaId: await upload(token), caption: '' } });
  const list = async (token: string) => storiesResponseSchema.parse((await call('GET', '/v1/stories', token)).json()).groups;

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    t = await createTestContext();
    anya = await member('student', 'anya@example.com', 'Аня');
    boris = await member('teacher', 'boris@example.com', 'Борис');
    guest = await member('guest', 'guest@example.com', 'Гость');
  });

  afterEach(async () => {
    await t.close();
    vi.useRealTimers();
  });

  it('история с фото и подписью видна всем и собрана в кружок автора', async () => {
    expect((await publish(anya.token, '  Утро в парке  ')).statusCode).toBe(200);
    const [group] = await list(guest.token);
    expect(group).toMatchObject({ author: { profileId: anya.profileId, displayName: 'Аня' }, isMine: false, hasUnseen: true });
    expect(group!.stories).toHaveLength(1);
    expect(group!.stories[0]).toMatchObject({
      mediaType: 'photo',
      textBg: null,
      caption: 'Утро в парке',
      viewedByMe: false,
      viewCount: null,
      canDelete: false,
      photo: { width: 720, height: 1280 },
      expiresAt: new Date(NOW.getTime() + 24 * HOUR).toISOString(),
    });
    expect((await t.app.inject({ method: 'GET', url: group!.stories[0]!.photo!.url })).statusCode).toBe(200);
  });

  it('пропадает ровно через 24 часа — из списка, просмотра и списка посмотревших', async () => {
    await publish(anya.token);
    const storyId = (await list(anya.token))[0]!.stories[0]!.storyId;

    vi.setSystemTime(NOW.getTime() + 24 * HOUR - 1000);
    expect(await list(boris.token)).toHaveLength(1);
    expect((await call('POST', `/v1/stories/${storyId}/view`, boris.token)).statusCode).toBe(200);

    vi.setSystemTime(NOW.getTime() + 24 * HOUR);
    expect(await list(boris.token)).toEqual([]);
    expect(await list(anya.token)).toEqual([]);
    expect((await call('POST', `/v1/stories/${storyId}/view`, guest.token)).statusCode).toBe(404);
    expect((await call('GET', `/v1/stories/${storyId}/viewers`, anya.token)).statusCode).toBe(404);
    expect((await call('DELETE', `/v1/stories/${storyId}`, anya.token)).statusCode).toBe(404);
  });

  it('фоновая уборка стирает просроченную историю вместе с файлом, а свежую не трогает', async () => {
    await publish(anya.token, 'старая');
    vi.setSystemTime(NOW.getTime() + 20 * HOUR);
    await publish(boris.token, 'свежая');
    expect(t.media.files.size).toBe(2);

    vi.setSystemTime(NOW.getTime() + 25 * HOUR);
    await runMaintenance({ db: t.db, media: t.media }, new Date());
    expect((await t.db.select().from(stories)).map((row) => row.caption)).toEqual(['свежая']);
    expect(t.media.files.size).toBe(1);
    expect(await t.db.select().from(mediaFiles)).toHaveLength(1);
  });

  it('автор видит, кто посмотрел, и сколько; остальные — нет; свои просмотры не считаются', async () => {
    await publish(anya.token);
    const storyId = (await list(anya.token))[0]!.stories[0]!.storyId;
    await call('POST', `/v1/stories/${storyId}/view`, anya.token);
    await call('POST', `/v1/stories/${storyId}/view`, boris.token);
    await call('POST', `/v1/stories/${storyId}/view`, boris.token);
    vi.setSystemTime(NOW.getTime() + 60_000);
    await call('POST', `/v1/stories/${storyId}/view`, guest.token);

    const viewers = storyViewersResponseSchema.parse((await call('GET', `/v1/stories/${storyId}/viewers`, anya.token)).json()).viewers;
    expect(viewers.map((item) => item.viewer.displayName)).toEqual(['Гость', 'Борис']);

    const denied = await call('GET', `/v1/stories/${storyId}/viewers`, boris.token);
    expect(denied.statusCode).toBe(403);

    const mine = (await list(anya.token))[0]!;
    expect([mine.isMine, mine.hasUnseen, mine.stories[0]!.viewCount, mine.stories[0]!.canDelete]).toEqual([true, false, 2, true]);
    const forBoris = (await list(boris.token))[0]!;
    expect([forBoris.hasUnseen, forBoris.stories[0]!.viewedByMe, forBoris.stories[0]!.viewCount]).toEqual([false, true, null]);
  });

  it('кружки идут так: свои, потом с непросмотренными, потом просмотренные; внутри — от старых к новым', async () => {
    await publish(boris.token, 'б1');
    vi.setSystemTime(NOW.getTime() + 60_000);
    await publish(anya.token, 'а1');
    vi.setSystemTime(NOW.getTime() + 120_000);
    await publish(boris.token, 'б2');
    const carol = await member('student', 'carol@example.com', 'Вера');
    vi.setSystemTime(NOW.getTime() + 180_000);
    await publish(carol.token, 'в1');

    const before = await list(anya.token);
    expect(before.map((group) => group.author.displayName)).toEqual(['Аня', 'Вера', 'Борис']);
    expect(before[2]!.stories.map((story) => story.caption)).toEqual(['б1', 'б2']);

    for (const story of before[1]!.stories) await call('POST', `/v1/stories/${story.storyId}/view`, anya.token);
    const after = await list(anya.token);
    expect(after.map((group) => [group.author.displayName, group.hasUnseen])).toEqual([
      ['Аня', false],
      ['Борис', true],
      ['Вера', false],
    ]);
  });

  it('текстовая история: слова на цветном фоне, без файла; видна всем, живёт 24 часа, автор может удалить', async () => {
    const made = await call('POST', '/v1/stories', anya.token, { type: 'text', text: '  Всем хорошего дня!  ', textBg: 'sage' });
    expect(made.statusCode).toBe(200);
    const [group] = await list(boris.token);
    expect(group!.stories[0]).toMatchObject({
      mediaType: 'text',
      photo: null,
      textBg: 'sage',
      caption: 'Всем хорошего дня!',
      canDelete: false,
      expiresAt: new Date(NOW.getTime() + 24 * HOUR).toISOString(),
    });
    // Рядом с фото-историей в одном кружке (она позже, поэтому порядок один и тот же)
    vi.setSystemTime(NOW.getTime() + 60_000);
    await publish(anya.token, 'фото');
    expect((await list(boris.token))[0]!.stories.map((story) => story.mediaType)).toEqual(['text', 'photo']);

    const textId = (await list(anya.token))[0]!.stories[0]!.storyId;
    expect((await call('POST', `/v1/stories/${textId}/view`, boris.token)).statusCode).toBe(200);
    expect((await call('DELETE', `/v1/stories/${textId}`, boris.token)).statusCode).toBe(403);
    expect((await call('DELETE', `/v1/stories/${textId}`, anya.token)).statusCode).toBe(200);
    expect((await list(anya.token))[0]!.stories.map((story) => story.mediaType)).toEqual(['photo']);
  });

  it('текстовая история проверяется: пустой текст, длинный текст, чужой фон — 400; гостю нельзя — 403; просроченная убирается уборкой', async () => {
    for (const bad of [{ text: '   ', textBg: 'ink' }, { text: 'а'.repeat(301), textBg: 'ink' }, { text: 'привет', textBg: 'красный' }, { text: 'привет' }]) {
      expect((await call('POST', '/v1/stories', anya.token, { type: 'text', ...bad })).statusCode, JSON.stringify(bad)).toBe(400);
    }
    const denied = await call('POST', '/v1/stories', guest.token, { type: 'text', text: 'привет', textBg: 'ink' });
    expect(denied.statusCode).toBe(403);
    expect(denied.json().error.code).toBe('forbidden');

    await call('POST', '/v1/stories', anya.token, { type: 'text', text: 'скоро исчезну', textBg: 'sky' });
    vi.setSystemTime(NOW.getTime() + 24 * HOUR + 1000);
    expect(await list(boris.token)).toHaveLength(0);
    await runMaintenance({ db: t.db, media: t.media }, new Date());
    expect(await t.db.select().from(stories)).toHaveLength(0);
  });

  it('объекты редактора (текст, рисунок, GIF, отметка, трек, сдвиг фото) хранятся вместе с историей и приходят всем', async () => {
    const overlay = {
      version: 1,
      photo: { x: 0.5, y: 0.45, scale: 1.2, rotation: 0.1 },
      items: [
        { type: 'text', id: 't1', text: 'Привет', color: '#FFFFFF', font: 'bold', align: 'center', bg: 'soft', size: 32, x: 0.5, y: 0.3, scale: 1, rotation: 0 },
        { type: 'gif', id: 'g1', gifUrl: null, title: 'Ура', width: 200, height: 200, x: 0.3, y: 0.6, scale: 1, rotation: -0.2 },
        // Отметка: Борис разрешил отмечать всех; имя и никнейм сервер берёт из его профиля
        { type: 'tag', id: 'a1', name: 'Борис', nickname: null, profileId: boris.profileId, x: 0.6, y: 0.7, scale: 1, rotation: 0 },
        { type: 'music', id: 'm1', title: 'Тест', artist: 'Исполнитель', x: 0.5, y: 0.8, scale: 1, rotation: 0 },
        { type: 'stroke', id: 's1', tool: 'neon', color: '#FF2D55', width: 8, points: [[0.1, 0.1], [0.2, 0.15]] },
      ],
    };
    await call('PUT', '/v1/profile/privacy', boris.token, { mentions: 'all' });
    expect((await call('POST', '/v1/stories', anya.token, { mediaId: await upload(anya.token), caption: '', overlay })).statusCode).toBe(200);
    const story = (await list(boris.token))[0]!.stories[0]!;
    expect(story.overlay).toEqual(overlay);

    // Без правок overlay пустой (вторая история позже первой, чтобы порядок был однозначным)
    vi.setSystemTime(NOW.getTime() + 1000);
    await publish(anya.token);
    expect((await list(boris.token))[0]!.stories[1]!.overlay).toBeNull();

    // Слишком много или кривые объекты не принимаются
    const bad = [
      { ...overlay, items: new Array(61).fill(overlay.items[0]) },
      { ...overlay, items: [{ type: 'text', id: 'x', text: '', color: '#fff', font: 'bold', align: 'center', bg: 'none', size: 20, x: 0, y: 0, scale: 1, rotation: 0 }] },
      { ...overlay, items: [{ type: 'sticker', id: 'x' }] },
      { ...overlay, items: [{ type: 'stroke', id: 'x', tool: 'pen', color: '#fff', width: 4, points: [] }] },
      { ...overlay, version: 2 },
    ];
    for (const value of bad) {
      expect((await call('POST', '/v1/stories', anya.token, { mediaId: await upload(anya.token), caption: '', overlay: value })).statusCode).toBe(400);
    }
  });

  it('кто видит: все / только студенты / друзья (пока только автор); неподходящему — 404', async () => {
    const teacher = boris;
    const student = await member('student', 'student-vis@example.com', 'Студент');
    const visible = async (token: string) => (await list(token)).flatMap((group) => group.stories.map((story) => story.caption));
    for (const [visibility, caption] of [['all', 'всем'], ['students', 'студентам'], ['friends', 'друзьям']] as const) {
      vi.setSystemTime(NOW.getTime() + 1000 * ['all', 'students', 'friends'].indexOf(visibility));
      expect((await call('POST', '/v1/stories', anya.token, { mediaId: await upload(anya.token), caption, visibility })).statusCode).toBe(200);
    }
    expect((await visible(anya.token)).sort()).toEqual(['всем', 'друзьям', 'студентам']);
    expect((await visible(student.token)).sort()).toEqual(['всем', 'студентам']);
    expect(await visible(teacher.token)).toEqual(['всем']);
    expect(await visible(guest.token)).toEqual(['всем']);
    // Прямые запросы по закрытой истории — 404, как будто её нет
    const own = (await list(anya.token))[0]!.stories;
    const onlyStudents = own.find((story) => story.caption === 'студентам')!;
    expect(onlyStudents.visibility).toBe('students');
    expect((await call('POST', `/v1/stories/${onlyStudents.storyId}/view`, teacher.token)).statusCode).toBe(404);
    expect((await call('POST', `/v1/stories/${onlyStudents.storyId}/replies`, teacher.token, { text: 'можно?' })).statusCode).toBe(404);
    expect((await call('POST', `/v1/stories/${onlyStudents.storyId}/view`, student.token)).statusCode).toBe(200);
    // Значение по умолчанию — друзья
    await publishDefault(anya.token);
    expect((await list(anya.token))[0]!.stories.at(-1)!.visibility).toBe('friends');
    // Неизвестное значение отвергается
    expect((await call('POST', '/v1/stories', anya.token, { mediaId: await upload(anya.token), visibility: 'public' })).statusCode).toBe(400);
  });

  it('фото-слои: только свои неиспользованные файлы; удаляются вместе с историей', async () => {
    const layer = await upload(anya.token);
    const item = { type: 'image', id: 'p1', mediaId: layer, width: 720, height: 1280, x: 0.5, y: 0.5, scale: 1, rotation: 0 };
    const body = async (items: unknown[]) => ({ mediaId: await upload(anya.token), caption: '', overlay: { version: 1, items } });
    // Чужой файл и несуществующий — отказ
    const foreign = await upload(boris.token);
    expect((await call('POST', '/v1/stories', anya.token, await body([{ ...item, mediaId: foreign }]))).statusCode).toBe(400);
    expect((await call('POST', '/v1/stories', anya.token, await body([{ ...item, mediaId: SOME_ID }]))).statusCode).toBe(400);
    expect((await call('POST', '/v1/stories', anya.token, await body([item]))).statusCode).toBe(200);
    // Тот же файл второй раз использовать нельзя
    expect((await call('POST', '/v1/stories', anya.token, await body([item]))).statusCode).toBe(400);
    // Неиспользованная уборка слой не трогает
    // Через 25 часов без истории файл был бы удалён как неиспользованный, но слой привязан к истории
    await purgeUnusedMedia({ db: t.db, media: t.media }, new Date(NOW.getTime() + 25 * HOUR));
    expect(await t.db.select().from(mediaFiles).where(eq(mediaFiles.id, layer))).toHaveLength(1);
    // Удаление истории убирает и слой
    const storyId = (await list(anya.token))[0]!.stories[0]!.storyId;
    expect((await call('DELETE', `/v1/stories/${storyId}`, anya.token)).statusCode).toBe(200);
    expect(await t.db.select().from(mediaFiles).where(eq(mediaFiles.id, layer))).toHaveLength(0);
  });

  it('ответ на историю: текст или GIF; автору виден в списке просмотров; гостю и автору самому нельзя', async () => {
    await publish(anya.token);
    const storyId = (await list(anya.token))[0]!.stories[0]!.storyId;

    expect((await call('POST', `/v1/stories/${storyId}/replies`, boris.token, { text: '  Красиво!  ' })).statusCode).toBe(200);
    expect((await call('POST', `/v1/stories/${storyId}/replies`, boris.token, { gif: { url: 'https://example.com/a.gif', title: 'Ура' } })).statusCode).toBe(200);
    for (const bad of [{}, { text: '   ' }, { text: 'а'.repeat(301) }, { gif: {} }]) {
      expect((await call('POST', `/v1/stories/${storyId}/replies`, boris.token, bad)).statusCode, JSON.stringify(bad)).toBe(400);
    }
    const denied = await call('POST', `/v1/stories/${storyId}/replies`, guest.token, { text: 'привет' });
    expect(denied.statusCode).toBe(403);
    expect((await call('POST', `/v1/stories/${storyId}/replies`, anya.token, { text: 'сама себе' })).statusCode).toBe(400);
    expect((await call('POST', `/v1/stories/${SOME_ID}/replies`, boris.token, { text: 'нет такой' })).statusCode).toBe(404);

    // Автор видит, кто и когда смотрел, но не ответы; адрес /views и старый /viewers одинаковы
    for (const path of ['views', 'viewers']) {
      const viewers = storyViewersResponseSchema.parse((await call('GET', `/v1/stories/${storyId}/${path}`, anya.token)).json()).viewers;
      expect(viewers).toHaveLength(1);
      expect(viewers[0]).toMatchObject({ viewer: { displayName: 'Борис' } });
      expect(viewers[0]).not.toHaveProperty('reply');
    }
    // Сами ответы сохранены
    expect(await t.db.select().from(storyReplies).where(eq(storyReplies.storyId, storyId))).toHaveLength(2);
    // Посторонним список не показывают
    expect((await call('GET', `/v1/stories/${storyId}/views`, boris.token)).statusCode).toBe(403);

    // Просроченной истории ответить нельзя
    vi.setSystemTime(NOW.getTime() + 24 * HOUR + 1000);
    expect((await call('POST', `/v1/stories/${storyId}/replies`, boris.token, { text: 'поздно' })).statusCode).toBe(404);
  });

  it('гость смотрит и отмечает просмотр, но публиковать и удалять не может', async () => {
    await publish(anya.token);
    const storyId = (await list(guest.token))[0]!.stories[0]!.storyId;
    expect((await call('POST', `/v1/stories/${storyId}/view`, guest.token)).statusCode).toBe(200);

    const changing = t.routes.filter(
      (route) => route.url.startsWith('/v1/stories') && !['GET', 'HEAD'].includes(route.method) && !route.url.endsWith('/view'),
    );
    expect(changing.length).toBeGreaterThanOrEqual(2);
    for (const route of changing) {
      const response = await call(route.method, route.url.replace(':storyId', storyId), guest.token, route.method === 'DELETE' ? undefined : { mediaId: SOME_ID });
      expect(response.statusCode, `${route.method} ${route.url}`).toBe(403);
      expect(response.json().error.code).toBe('forbidden');
    }
    expect(await t.db.select().from(stories)).toHaveLength(1);
  });

  it('прикрепить можно только своё фото, загруженное для истории и не использованное', async () => {
    const foreign = await upload(boris.token);
    const forPost = await upload(anya.token, 'post');
    const used = await upload(anya.token);
    await call('POST', '/v1/stories', anya.token, { mediaId: used });
    for (const mediaId of [foreign, forPost, used, SOME_ID]) {
      expect((await call('POST', '/v1/stories', anya.token, { mediaId })).statusCode, mediaId).toBe(400);
    }
    expect((await call('POST', '/v1/stories', anya.token, { mediaId: await upload(anya.token), caption: 'а'.repeat(201) })).statusCode).toBe(400);
    expect((await call('POST', '/v1/stories', anya.token, {})).statusCode).toBe(400);
  });

  it('без входа и без профиля: смотреть список можно только вошедшему, отмечать просмотр — только с профилем', async () => {
    expect((await t.app.inject({ method: 'GET', url: '/v1/stories' })).statusCode).toBe(401);
    await publish(anya.token);
    const noProfile = await t.registerAs('student', 'noprofile@example.com');
    const groups = await list(noProfile);
    expect(groups).toHaveLength(1);
    const response = await call('POST', `/v1/stories/${groups[0]!.stories[0]!.storyId}/view`, noProfile);
    expect(response.json().error.code).toBe('profile_required');
  });

  it('удалить может только автор; файл стирается', async () => {
    await publish(anya.token);
    const storyId = (await list(anya.token))[0]!.stories[0]!.storyId;
    await call('POST', `/v1/stories/${storyId}/view`, boris.token);
    expect((await call('DELETE', `/v1/stories/${storyId}`, boris.token)).statusCode).toBe(403);
    expect((await call('DELETE', `/v1/stories/${storyId}`, anya.token)).statusCode).toBe(200);
    expect(await list(boris.token)).toEqual([]);
    expect(t.media.files.size).toBe(0);
    expect(await t.db.select().from(storyViews)).toHaveLength(0);
    expect((await call('DELETE', `/v1/stories/${SOME_ID}`, anya.token)).statusCode).toBe(404);
  });

  it('удаление аккаунта стирает его истории, файлы и его просмотры чужих историй', async () => {
    await publish(anya.token);
    await publish(boris.token);
    const borisStory = (await list(anya.token)).find((group) => !group.isMine)!.stories[0]!.storyId;
    await call('POST', `/v1/stories/${borisStory}/view`, anya.token);

    expect((await t.deleteAccountOf(anya.token)).statusCode).toBe(200);
    expect((await list(boris.token)).map((group) => group.author.displayName)).toEqual(['Борис']);
    expect(await t.db.select().from(storyViews)).toHaveLength(0);
    expect(t.media.files.size).toBe(1);
  });

  it('загруженные и нигде не использованные фото удаляются через сутки, использованные — нет', async () => {
    const avatar = await upload(anya.token, 'avatar');
    await call('PUT', '/v1/profile', anya.token, { displayName: 'Аня', avatarMediaId: avatar });
    const inPost = await upload(anya.token, 'post');
    await call('POST', '/v1/posts', anya.token, { photoMediaIds: [inPost] });
    await upload(anya.token, 'post');
    await upload(anya.token, 'avatar');
    expect(t.media.files.size).toBe(4);

    expect(await purgeUnusedMedia({ db: t.db, media: t.media }, new Date(NOW.getTime() + 23 * HOUR))).toBe(0);
    expect(await purgeUnusedMedia({ db: t.db, media: t.media }, new Date(NOW.getTime() + 25 * HOUR))).toBe(2);
    expect([...t.media.files.keys()].sort()).toEqual([`${avatar}.jpg`, `${inPost}.jpg`].sort());
  });
});
