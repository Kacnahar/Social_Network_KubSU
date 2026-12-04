import { peopleSearchPageSchema, profileRepliesPageSchema, type Role } from '@app/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { profiles } from '../../db/schema';
import { createTestContext, type TestContext } from '../../testing';

// Правки профиля: «Выпускник», моя дружба в списке чужих друзей, вкладка «Ответы», поиск людей
describe('профиль: выпускник, чужие друзья, ответы, поиск', () => {
  let t: TestContext;
  type Person = { token: string; profileId: string; publicId: string };
  let anya: Person;
  let boris: Person;
  let vera: Person;
  let teacher: Person;
  let guest: Person;

  const call = (method: string, url: string, who: Person | null, payload?: unknown) =>
    t.app.inject({ method: method as 'GET', url, headers: who ? t.authed(who.token) : {}, ...(payload === undefined ? {} : { payload: payload as object }) });
  const ok = async (method: string, url: string, who: Person, payload?: unknown) => {
    const response = await call(method, url, who, payload);
    expect(response.statusCode, `${method} ${url} ${response.body}`).toBe(200);
    return response.json();
  };
  const member = async (role: Role, email: string, displayName: string, username?: string): Promise<Person> => {
    const token = await t.registerAs(role, email);
    const saved = await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: t.authed(token), payload: { displayName, ...(username ? { username } : {}) } });
    const profile = saved.json().profile;
    return { token, profileId: profile.profileId as string, publicId: profile.publicId as string };
  };
  const search = async (who: Person, q: string) =>
    peopleSearchPageSchema.parse(await ok('GET', `/v1/people/search?q=${encodeURIComponent(q)}`, who)).people.map((person) => person.profileId);
  const replies = async (who: Person, of: Person) => profileRepliesPageSchema.parse(await ok('GET', `/v1/profiles/${of.profileId}/replies`, who)).replies;

  beforeAll(async () => {
    t = await createTestContext();
    anya = await member('student', 'anya@example.com', 'Анна Соколова', 'anna.sokolova');
    boris = await member('student', 'boris@example.com', 'Борис Орлов', 'boris.orlov');
    vera = await member('student', 'vera@example.com', 'Вера Ёлкина', 'vera.k');
    teacher = await member('teacher', 'teacher@example.com', 'Елена Викторовна', 'elena.v');
    guest = await member('guest', 'guest@example.com', 'Гость');
  });

  afterAll(async () => {
    await t.close();
  });

  it('«Я выпускник» сохраняется на сервере и виден в профиле; у преподавателя не меняется', async () => {
    const saved = await ok('PUT', '/v1/profile', anya, { displayName: 'Анна Соколова', isGraduate: true });
    expect(saved.profile.isGraduate).toBe(true);
    expect((await ok('GET', `/v1/profiles/${anya.profileId}`, boris)).isGraduate).toBe(true);
    const teacherSaved = await ok('PUT', '/v1/profile', teacher, { displayName: 'Елена Викторовна', isGraduate: true });
    expect(teacherSaved.profile.isGraduate).toBe(false);
    // Поле не передано — значение не меняется
    expect((await ok('PUT', '/v1/profile', anya, { displayName: 'Анна Соколова' })).profile.isGraduate).toBe(true);
    await ok('PUT', '/v1/profile', anya, { displayName: 'Анна Соколова', isGraduate: false });
    expect((await ok('GET', '/v1/profile', anya)).profile.isGraduate).toBe(false);
  });

  it('у выпускника курса нет: не отдаётся и не требуется, но после снятия галочки возвращается', async () => {
    // Курс задаёт подтверждение — в тесте ставим его прямо в базе
    await t.db.update(profiles).set({ course: 3 }).where(eq(profiles.id, boris.profileId));
    expect((await ok('GET', '/v1/profile', boris)).profile.course).toBe(3);
    // Форма выпускника присылает пустой курс — это не попытка сменить курс, отказа нет
    const graduate = await ok('PUT', '/v1/profile', boris, { displayName: 'Борис Орлов', isGraduate: true, course: null });
    expect(graduate.profile.course).toBeNull();
    expect((await ok('GET', `/v1/profiles/${boris.profileId}`, anya)).course).toBeNull();
    // Сменить курс выпускник всё равно не может
    expect((await call('PUT', '/v1/profile', boris, { displayName: 'Борис Орлов', course: 1 })).statusCode).toBe(403);
    const back = await ok('PUT', '/v1/profile', boris, { displayName: 'Борис Орлов', isGraduate: false });
    expect(back.profile.course).toBe(3);
    await t.db.update(profiles).set({ course: null }).where(eq(profiles.id, boris.profileId));
  });

  it('список чужих друзей: моя дружба с каждым; у закрытого аккаунта не другу — 403', async () => {
    await ok('PUT', `/v1/friends/${boris.profileId}`, anya);
    await ok('PUT', `/v1/friends/${anya.profileId}`, boris);
    await ok('PUT', `/v1/friends/${vera.profileId}`, anya);
    await ok('PUT', `/v1/friends/${anya.profileId}`, vera);
    await ok('PUT', `/v1/friends/${vera.profileId}`, boris);
    // Борис смотрит друзей Ани: себя (self) и Веру, которой он отправил заявку (outgoing)
    const list = (await ok('GET', `/v1/profiles/${anya.profileId}/friends`, boris)).friends as { profileId: string; friendship: string }[];
    expect(Object.fromEntries(list.map((item) => [item.profileId, item.friendship]))).toEqual({ [boris.profileId]: 'self', [vera.profileId]: 'outgoing' });
    await ok('PUT', '/v1/profile/privacy', anya, { isPrivate: true });
    const closed = await call('GET', `/v1/profiles/${anya.profileId}/friends`, teacher);
    expect(closed.statusCode).toBe(403);
    expect(closed.json().error.code).toBe('private_account');
    await ok('PUT', '/v1/profile/privacy', anya, { isPrivate: false });
    await ok('DELETE', `/v1/friends/${vera.profileId}`, boris);
  });

  it('«Ответы»: комментарии к чужим постам, новые сверху; без своих постов и удалённых', async () => {
    const anyaPost = (await ok('POST', '/v1/posts', anya, { text: 'Пост Ани' })).postId as string;
    const borisPost = (await ok('POST', '/v1/posts', boris, { text: 'Пост Бориса' })).postId as string;
    const first = (await ok('POST', `/v1/posts/${anyaPost}/comments`, boris, { text: 'Первый ответ' })).commentId as string;
    await ok('POST', `/v1/posts/${borisPost}/comments`, boris, { text: 'Под своим постом' });
    const second = (await ok('POST', `/v1/posts/${anyaPost}/comments`, boris, { text: 'Второй ответ' })).commentId as string;

    const list = await replies(anya, boris);
    expect(list.map((item) => item.comment.commentId)).toEqual([second, first]);
    expect(list[0]!.post.postId).toBe(anyaPost);
    expect(list[0]!.post.text).toBe('Пост Ани');
    // Автор поста может удалить ответ под своим постом
    expect(list[0]!.comment.canDelete).toBe(true);

    await ok('DELETE', `/v1/posts/comments/${second}`, boris);
    expect((await replies(teacher, boris)).map((item) => item.comment.commentId)).toEqual([first]);
    await ok('DELETE', `/v1/posts/${anyaPost}`, anya);
    expect(await replies(teacher, boris)).toEqual([]);
  });

  it('«Ответы» закрытого аккаунта видят только друзья; ответы на закрытые посты не друга скрыты', async () => {
    const veraPost = (await ok('POST', '/v1/posts', vera, { text: 'Пост Веры' })).postId as string;
    await ok('POST', `/v1/posts/${veraPost}/comments`, boris, { text: 'Ответ Вере' });
    await ok('PUT', '/v1/profile/privacy', boris, { isPrivate: true });
    expect((await call('GET', `/v1/profiles/${boris.profileId}/replies`, teacher)).statusCode).toBe(403);
    expect((await replies(anya, boris)).map((item) => item.comment.text)).toEqual(['Ответ Вере']);
    await ok('PUT', '/v1/profile/privacy', boris, { isPrivate: false });
    // Вера закрыла аккаунт: преподаватель (не друг Веры) не видит ответ на её пост
    await ok('PUT', '/v1/profile/privacy', vera, { isPrivate: true });
    expect(await replies(teacher, boris)).toEqual([]);
    expect((await replies(anya, boris)).length).toBe(1);
    await ok('PUT', '/v1/profile/privacy', vera, { isPrivate: false });
  });

  it('поиск: по имени без учёта регистра и «ё», по @нику, по ID с «#» и без', async () => {
    expect(await search(boris, 'анна')).toEqual([anya.profileId]);
    expect(await search(boris, 'СОКОЛОВА АННА')).toEqual([anya.profileId]);
    expect(await search(boris, 'елкина')).toEqual([vera.profileId]);
    expect(await search(boris, '@anna.so')).toEqual([anya.profileId]);
    expect(await search(boris, 'anna')).toEqual([anya.profileId]);
    expect(await search(boris, anya.publicId)).toEqual([anya.profileId]);
    expect(await search(boris, `#${anya.publicId}`)).toEqual([anya.profileId]);
    // Короткий запрос и символы шаблона ничего не находят
    expect(await search(boris, 'а')).toEqual([]);
    expect(await search(boris, '%%')).toEqual([]);
    // Себя найти можно; гость тоже ищет
    expect(await search(anya, 'анна')).toEqual([anya.profileId]);
    expect(await search(guest, 'борис')).toEqual([boris.profileId]);
    // В ответе нет ничего, кроме открытой шапки
    const page = await ok('GET', `/v1/people/search?q=${encodeURIComponent('анна')}`, boris);
    expect(Object.keys(page.people[0]).sort()).toEqual(['avatarUrl', 'displayName', 'isGraduate', 'profileId', 'publicId', 'role', 'username']);
  });

  it('поиск: заблокированные в любую сторону не находятся; без входа — 401', async () => {
    await ok('POST', `/v1/users/${vera.profileId}/block`, anya);
    expect(await search(anya, 'вера')).toEqual([]);
    expect(await search(vera, 'анна')).toEqual([]);
    expect(await search(boris, 'вера')).toEqual([vera.profileId]);
    await ok('DELETE', `/v1/users/${vera.profileId}/block`, anya);
    expect(await search(anya, 'вера')).toEqual([vera.profileId]);
    expect((await call('GET', '/v1/people/search?q=anna', null)).statusCode).toBe(401);
  });
});
