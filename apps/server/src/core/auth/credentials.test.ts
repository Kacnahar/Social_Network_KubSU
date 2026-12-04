import { PROFILE_ABOUT_MAX } from '@app/shared';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { emailChangeCodes } from '../../db/schema';
import { createTestContext, type TestContext } from '../../testing';
import { resetCredentialAttempts } from './credentials';

const STUDENT = { role: 'student', lastName: 'Смирнова', firstName: 'Ольга', gender: 'female', birthDate: '2005-03-14' };
const PASSWORD = 'secret123';

describe('смена почты и пароля', () => {
  let t: TestContext;

  beforeAll(async () => {
    t = await createTestContext();
  });

  afterAll(async () => {
    vi.useRealTimers();
    await t.close();
  });

  beforeEach(() => resetCredentialAttempts());

  const post = (url: string, token: string, payload: unknown) => t.app.inject({ method: 'POST', url, headers: t.authed(token), payload: payload as object });
  const put = (url: string, token: string, payload: unknown) => t.app.inject({ method: 'PUT', url, headers: t.authed(token), payload: payload as object });
  const login = (email: string, password: string) => t.app.inject({ method: 'POST', url: '/v1/auth/login', payload: { email, password } });
  const signUp = async (email: string): Promise<string> => {
    await t.app.inject({ method: 'POST', url: '/v1/auth/start', payload: { email, signup: STUDENT, password: PASSWORD } });
    const verified = await t.app.inject({ method: 'POST', url: '/v1/auth/verify', payload: { email, code: t.mailer.lastCodeFor(email) } });
    expect(verified.statusCode, verified.body).toBe(200);
    return verified.json().token;
  };

  describe('почта', () => {
    it('владелец видит свою почту; без входа — 401', async () => {
      const token = await signUp('own@example.com');
      const mine = await t.app.inject({ method: 'GET', url: '/v1/account/email', headers: t.authed(token) });
      expect(mine.json()).toEqual({ email: 'own@example.com', hasPassword: true });
      expect((await t.app.inject({ method: 'GET', url: '/v1/account/email' })).statusCode).toBe(401);
    });

    it('код уходит на новую почту, почта меняется только после верного кода; вход — уже с новой', async () => {
      const token = await signUp('old@example.com');
      const started = await post('/v1/account/email/start', token, { email: 'New@Example.com', password: PASSWORD });
      expect(started.statusCode, started.body).toBe(200);
      const code = t.mailer.lastCodeFor('new@example.com');

      // До кода почта прежняя
      expect((await login('old@example.com', PASSWORD)).statusCode).toBe(200);
      expect((await post('/v1/account/email/verify', token, { code: code === '000000' ? '111111' : '000000' })).json().error.code).toBe('invalid_code');

      expect((await post('/v1/account/email/verify', token, { code })).statusCode).toBe(200);
      expect((await login('old@example.com', PASSWORD)).statusCode).toBe(401);
      expect((await login('new@example.com', PASSWORD)).statusCode).toBe(200);
      expect((await t.app.inject({ method: 'GET', url: '/v1/account/email', headers: t.authed(token) })).json().email).toBe('new@example.com');
      // Код одноразовый
      expect(await t.db.select().from(emailChangeCodes)).toHaveLength(0);
    });

    it('неверный пароль, занятая и своя же почта — понятные ошибки, письмо не уходит', async () => {
      const token = await signUp('busy-a@example.com');
      await signUp('busy-b@example.com');
      const sent = t.mailer.sent.length;

      const wrong = await post('/v1/account/email/start', token, { email: 'free@example.com', password: 'nope1234' });
      expect(wrong.statusCode).toBe(400);
      expect(wrong.json().error).toMatchObject({ code: 'wrong_password', key: 'account.wrongPassword' });

      // Занятая почта на шаге 1 не выдаёт себя: ответ как у свободной, но письмо не уходит
      const taken = await post('/v1/account/email/start', token, { email: 'busy-b@example.com', password: PASSWORD });
      expect(taken.statusCode).toBe(200);
      expect(Object.keys(taken.json())).toEqual(['ok']);

      const same = await post('/v1/account/email/start', token, { email: 'busy-a@example.com', password: PASSWORD });
      expect(same.json().error.code).toBe('same_mail');

      expect((await post('/v1/account/email/start', token, { email: 'не почта', password: PASSWORD })).statusCode).toBe(400);
      expect(t.mailer.sent.length).toBe(sent);
    });

    it('код живёт 10 минут; после 5 неверных попыток — «слишком много попыток»', async () => {
      const token = await signUp('timer@example.com');
      await post('/v1/account/email/start', token, { email: 'timer-new@example.com', password: PASSWORD });
      const code = t.mailer.lastCodeFor('timer-new@example.com');
      const bad = code === '000000' ? '111111' : '000000';
      for (let i = 0; i < 5; i += 1) expect((await post('/v1/account/email/verify', token, { code: bad })).statusCode).toBe(400);
      const blocked = await post('/v1/account/email/verify', token, { code });
      expect(blocked.statusCode).toBe(429);
      expect(blocked.json().error.key).toBe('auth.tooManyAttempts');

      const other = await signUp('timer2@example.com');
      await post('/v1/account/email/start', other, { email: 'timer2-new@example.com', password: PASSWORD });
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(Date.now() + 11 * 60 * 1000);
      const expired = await post('/v1/account/email/verify', other, { code: t.mailer.lastCodeFor('timer2-new@example.com') });
      vi.useRealTimers();
      expect(expired.json().error).toMatchObject({ code: 'code_expired', key: 'account.codeExpired' });
    });

    it('повторно запросить код можно не раньше чем через минуту', async () => {
      const token = await signUp('again@example.com');
      expect((await post('/v1/account/email/start', token, { email: 'again-1@example.com', password: PASSWORD })).statusCode).toBe(200);
      expect((await post('/v1/account/email/start', token, { email: 'again-2@example.com', password: PASSWORD })).statusCode).toBe(429);
    });

    it('если почту заняли, пока шло письмо, — 409, почта не меняется', async () => {
      const token = await signUp('race@example.com');
      await post('/v1/account/email/start', token, { email: 'race-new@example.com', password: PASSWORD });
      const code = t.mailer.lastCodeFor('race-new@example.com');
      await signUp('race-new@example.com');
      const result = await post('/v1/account/email/verify', token, { code });
      expect(result.statusCode).toBe(409);
      expect((await login('race@example.com', PASSWORD)).statusCode).toBe(200);
    });

    it('после смены почты другие устройства выходят, это остаётся', async () => {
      const token = await signUp('sessions@example.com');
      const other = (await login('sessions@example.com', PASSWORD)).json().token as string;
      await post('/v1/account/email/start', token, { email: 'sessions-new@example.com', password: PASSWORD });
      const done = await post('/v1/account/email/verify', token, { code: t.mailer.lastCodeFor('sessions-new@example.com') });
      expect(done.json()).toEqual({ ok: true, ended: 1 });
      expect((await t.app.inject({ method: 'GET', url: '/v1/account', headers: t.authed(token) })).statusCode).toBe(200);
      expect((await t.app.inject({ method: 'GET', url: '/v1/account', headers: t.authed(other) })).statusCode).toBe(401);
    });

    it('к одному адресу код действует только у одного аккаунта: подбирать с многих нельзя, а ответ не выдаёт, что адрес ждёт код', async () => {
      const dev = await createTestContext({ DEV_EXPOSE_LOGIN_CODES: 'true' });
      const devPost = (url: string, token: string, payload: object) => dev.app.inject({ method: 'POST', url, headers: dev.authed(token), payload });
      const devSignUp = async (email: string) => {
        await dev.app.inject({ method: 'POST', url: '/v1/auth/start', payload: { email, signup: STUDENT, password: PASSWORD } });
        const verified = await dev.app.inject({ method: 'POST', url: '/v1/auth/verify', payload: { email, code: dev.mailer.lastCodeFor(email) } });
        return verified.json().token as string;
      };
      try {
        const first = await devSignUp('multi-a@example.com');
        const second = await devSignUp('multi-b@example.com');
        const normal = await devPost('/v1/account/email/start', first, { email: 'target@example.com', password: PASSWORD });
        expect(normal.statusCode).toBe(200);
        const sent = dev.mailer.sent.length;
        const again = await devPost('/v1/account/email/start', second, { email: 'target@example.com', password: PASSWORD });
        // Тот же ответ, что в обычном случае; письмо второму не уходит
        expect(again.statusCode).toBe(200);
        expect(Object.keys(again.json()).sort()).toEqual(Object.keys(normal.json()).sort());
        expect(dev.mailer.sent.length).toBe(sent);
        // Даже угаданный код второй заявки не меняет почту
        const verify = await devPost('/v1/account/email/verify', second, { code: again.json().devCode });
        expect(verify.statusCode).toBe(409);
        // А у первого всё работает
        const done = await devPost('/v1/account/email/verify', first, { code: normal.json().devCode });
        expect(done.statusCode).toBe(200);
      } finally {
        await dev.close();
      }
    });

    it('шаг 1 одинаковый для свободной и занятой почты; «занята» — только на шаге 2 после верного кода', async () => {
      const dev = await createTestContext({ DEV_EXPOSE_LOGIN_CODES: 'true' });
      try {
        const reg = async (email: string) => {
          await dev.app.inject({ method: 'POST', url: '/v1/auth/start', payload: { email, signup: STUDENT, password: PASSWORD } });
          return (await dev.app.inject({ method: 'POST', url: '/v1/auth/verify', payload: { email, code: dev.mailer.lastCodeFor(email) } })).json().token as string;
        };
        const a = await reg('same-a@example.com');
        const b = await reg('same-b@example.com');
        await reg('same-taken@example.com');
        const sent = dev.mailer.sent.length;
        const free = await dev.app.inject({ method: 'POST', url: '/v1/account/email/start', headers: dev.authed(a), payload: { email: 'same-free@example.com', password: PASSWORD } });
        const taken = await dev.app.inject({ method: 'POST', url: '/v1/account/email/start', headers: dev.authed(b), payload: { email: 'same-taken@example.com', password: PASSWORD } });
        expect(free.statusCode).toBe(200);
        expect(taken.statusCode).toBe(200);
        expect(Object.keys(taken.json()).sort()).toEqual(Object.keys(free.json()).sort());
        // Письмо ушло только на свободную почту
        expect(dev.mailer.sent.slice(sent).map((item) => item.email)).toEqual(['same-free@example.com']);

        const wrong = await dev.app.inject({ method: 'POST', url: '/v1/account/email/verify', headers: dev.authed(b), payload: { code: taken.json().devCode === '000000' ? '111111' : '000000' } });
        expect(wrong.json().error.code).toBe('invalid_code');
        const right = await dev.app.inject({ method: 'POST', url: '/v1/account/email/verify', headers: dev.authed(b), payload: { code: taken.json().devCode } });
        expect(right.statusCode).toBe(409);
        expect(right.json().error).toMatchObject({ code: 'mail_taken', key: 'account.mailTaken' });
      } finally {
        await dev.close();
      }
    });

    it('гостю без регистрации менять нечего', async () => {
      const guest = (await t.app.inject({ method: 'POST', url: '/v1/auth/guest' })).json().token as string;
      expect((await t.app.inject({ method: 'GET', url: '/v1/account/email', headers: t.authed(guest) })).json()).toEqual({ email: null, hasPassword: false });
      expect((await post('/v1/account/email/start', guest, { email: 'g@example.com', password: PASSWORD })).statusCode).toBe(403);
      expect((await put('/v1/account/password', guest, { currentPassword: PASSWORD, newPassword: 'other1234' })).statusCode).toBe(403);
    });
  });

  describe('пароль', () => {
    it('проверяет текущий, сохраняет новый и завершает другие сеансы, оставляя этот', async () => {
      const token = await signUp('pass@example.com');
      const other = (await login('pass@example.com', PASSWORD)).json().token as string;

      const changed = await put('/v1/account/password', token, { currentPassword: PASSWORD, newPassword: 'fresh5678' });
      expect(changed.statusCode, changed.body).toBe(200);
      expect(changed.json()).toEqual({ ok: true, ended: 1 });

      expect((await t.app.inject({ method: 'GET', url: '/v1/account', headers: t.authed(token) })).statusCode).toBe(200);
      expect((await t.app.inject({ method: 'GET', url: '/v1/account', headers: t.authed(other) })).statusCode).toBe(401);
      expect((await login('pass@example.com', PASSWORD)).statusCode).toBe(401);
      expect((await login('pass@example.com', 'fresh5678')).statusCode).toBe(200);
    });

    it('неверный текущий, слабый новый и тот же самый — ошибки, пароль не меняется', async () => {
      const token = await signUp('pass2@example.com');
      const wrong = await put('/v1/account/password', token, { currentPassword: 'nope1234', newPassword: 'fresh5678' });
      expect(wrong.json().error).toMatchObject({ code: 'wrong_password', key: 'account.wrongPassword' });

      const weak = await put('/v1/account/password', token, { currentPassword: PASSWORD, newPassword: 'short1' });
      expect(weak.statusCode).toBe(400);
      expect(weak.json().error.key).toBe('password.short');
      expect((await put('/v1/account/password', token, { currentPassword: PASSWORD, newPassword: 'onlyletters' })).json().error.key).toBe('password.lettersDigits');

      const same = await put('/v1/account/password', token, { currentPassword: PASSWORD, newPassword: PASSWORD });
      expect(same.json().error).toMatchObject({ code: 'same_password', key: 'account.samePassword' });

      expect((await login('pass2@example.com', PASSWORD)).statusCode).toBe(200);
    });

    it('после 10 неверных паролей — пауза, даже верный не принимается', async () => {
      const token = await signUp('brute@example.com');
      for (let i = 0; i < 10; i += 1) await put('/v1/account/password', token, { currentPassword: `wrong${i}abc`, newPassword: 'fresh5678' });
      const blocked = await put('/v1/account/password', token, { currentPassword: PASSWORD, newPassword: 'fresh5678' });
      expect(blocked.statusCode).toBe(429);
    });
  });

  describe('аккаунт без пароля', () => {
    it('не может сменить почту и пароль, но задаёт пароль по коду со своей почты', async () => {
      const token = await t.register('nopass@example.com');
      expect((await t.app.inject({ method: 'GET', url: '/v1/account/email', headers: t.authed(token) })).json()).toEqual({ email: 'nopass@example.com', hasPassword: false });
      expect((await post('/v1/account/email/start', token, { email: 'np-new@example.com', password: 'whatever1' })).json().error.code).toBe('no_password');
      expect((await put('/v1/account/password', token, { currentPassword: 'whatever1', newPassword: 'fresh5678' })).json().error.code).toBe('no_password');

      expect((await post('/v1/account/password/setup/start', token, {})).statusCode).toBe(200);
      const code = t.mailer.lastCodeFor('nopass@example.com');
      expect((await post('/v1/account/password/setup', token, { code: code === '000000' ? '111111' : '000000', newPassword: 'fresh5678' })).json().error.code).toBe('invalid_code');
      expect((await post('/v1/account/password/setup', token, { code, newPassword: 'weak' })).statusCode).toBe(400);
      const done = await post('/v1/account/password/setup', token, { code, newPassword: 'fresh5678' });
      expect(done.statusCode, done.body).toBe(200);
      expect((await login('nopass@example.com', 'fresh5678')).statusCode).toBe(200);
      // Пароль уже есть — «задать» второй раз нельзя
      expect((await post('/v1/account/password/setup/start', token, {})).statusCode).toBe(400);
    });
  });

  describe('удаление аккаунта', () => {
    it('без верного кода аккаунт не удаляется; с кодом — удаляется', async () => {
      const token = await signUp('del@example.com');
      const del = (payload: unknown) => t.app.inject({ method: 'DELETE', url: '/v1/account', headers: t.authed(token), payload: payload as object });

      expect((await post('/v1/account/delete/start', token, { password: 'nope1234' })).json().error.code).toBe('wrong_password');
      expect((await post('/v1/account/delete/start', token, {})).json().error.code).toBe('wrong_password');
      expect((await del({})).json().error.code).toBe('invalid_code');

      expect((await post('/v1/account/delete/start', token, { password: PASSWORD })).statusCode).toBe(200);
      const code = t.mailer.lastCodeFor('del@example.com');
      expect((await del({})).statusCode).toBe(400);
      expect((await del({ code: code === '000000' ? '111111' : '000000' })).json().error.code).toBe('invalid_code');
      expect((await login('del@example.com', PASSWORD)).statusCode).toBe(200);

      expect((await del({ code })).statusCode).toBe(200);
      expect((await login('del@example.com', PASSWORD)).statusCode).toBe(401);
      expect((await t.app.inject({ method: 'GET', url: '/v1/account', headers: t.authed(token) })).statusCode).toBe(401);
    });

    it('после 5 неверных кодов — пауза, даже верный не удаляет', async () => {
      const token = await signUp('del-brute@example.com');
      await post('/v1/account/delete/start', token, { password: PASSWORD });
      const code = t.mailer.lastCodeFor('del-brute@example.com');
      const bad = code === '000000' ? '111111' : '000000';
      for (let i = 0; i < 5; i += 1) await t.app.inject({ method: 'DELETE', url: '/v1/account', headers: t.authed(token), payload: { code: bad } });
      const blocked = await t.app.inject({ method: 'DELETE', url: '/v1/account', headers: t.authed(token), payload: { code } });
      expect(blocked.statusCode).toBe(429);
      expect((await login('del-brute@example.com', PASSWORD)).statusCode).toBe(200);
    });

    it('код удаления не подходит для «задать пароль» и наоборот', async () => {
      // У аккаунта нет пароля: запрашиваем оба кода и подставляем их наоборот
      const token = await t.register('cross@example.com');
      await post('/v1/account/delete/start', token, {});
      const deleteCode = t.mailer.lastCodeFor('cross@example.com')!;
      await post('/v1/account/password/setup/start', token, {});
      const setupCode = t.mailer.lastCodeFor('cross@example.com')!;
      expect((await post('/v1/account/password/setup', token, { code: deleteCode, newPassword: 'fresh5678' })).json().error.code).toBe('invalid_code');
      const wrongDelete = await t.app.inject({ method: 'DELETE', url: '/v1/account', headers: t.authed(token), payload: { code: setupCode } });
      expect(wrongDelete.json().error.code).toBe('invalid_code');
      // Свои коды по-прежнему работают
      expect((await post('/v1/account/password/setup', token, { code: setupCode, newPassword: 'fresh5678' })).statusCode).toBe(200);
    });

    it('гость без почты удаляется без кода', async () => {
      const guest = (await t.app.inject({ method: 'POST', url: '/v1/auth/guest' })).json().token as string;
      expect((await t.app.inject({ method: 'DELETE', url: '/v1/account', headers: t.authed(guest), payload: {} })).statusCode).toBe(200);
    });
  });

  describe('«О себе»', () => {
    it(`${PROFILE_ABOUT_MAX} знаков — можно, ${PROFILE_ABOUT_MAX + 1} — 400`, async () => {
      const token = await signUp('about@example.com');
      const ok = await put('/v1/profile', token, { displayName: 'Ольга Смирнова', about: 'а'.repeat(PROFILE_ABOUT_MAX) });
      expect(ok.statusCode, ok.body).toBe(200);
      const tooLong = await put('/v1/profile', token, { displayName: 'Ольга Смирнова', about: 'а'.repeat(PROFILE_ABOUT_MAX + 1) });
      expect(tooLong.statusCode).toBe(400);
      expect(PROFILE_ABOUT_MAX).toBe(150);
    });
  });
});
