// ТОЛЬКО для разработки: тестовые аккаунты. У всех пароль 00000000; входят и по постоянному коду 0000 (см. startLogin).
// В продакшене настройка DEV_TEST_ACCOUNTS запрещена. Пересоздать с нуля — `pnpm db:seed` (src/db/seed.ts).
//
// 1@mail.ru — студент, подтверждённый (факультет и курс задаёт только подтверждение; на сервере — profiles.is_verified,
//   по нему форум разрешает создавать темы; значок «подтверждён» приложение пока рисует по тестовой таблице ui/verification.testData.ts);
// 2@mail.ru — студент, не подтверждённый (без факультета и курса);
// 3@mail.ru — преподаватель;
// 4@mail.ru — гость с почтой (как после кода приглашения «гость»; гость без почты заводится кнопкой «Продолжить как гость»).

import type { Gender, Role } from '@app/shared';
import { TEST_LOGIN_EMAILS } from '@app/shared';
import { eq } from 'drizzle-orm';
import type { Config } from '../config';
import type { Db } from '../db/client';
import { profiles } from '../db/schema';
import { encryptEmail, hashEmail } from './crypto';
import { createAccount, findAccountIdByEmailHash } from './identity';
import { hashPassword } from './password';
import { createInitialProfile } from './profile/service';

export const DEV_PASSWORD = '00000000';

type DevPerson = {
  role: Role;
  firstName: string;
  lastName: string;
  patronymic?: string;
  gender?: Gender;
  birthDate?: string;
  staffId?: string;
  username: string;
  // Только у подтверждённого студента (и у преподавателя — кафедра/факультет по желанию)
  faculty?: string;
  course?: number;
  about?: string;
  // Подтверждённый студент (самого подтверждения пока нет — отметка только у тестового аккаунта)
  verified?: boolean;
};

export const DEV_PEOPLE: Record<(typeof TEST_LOGIN_EMAILS)[number], DevPerson> = {
  '1@mail.ru': {
    role: 'student',
    firstName: 'Анна',
    lastName: 'Соколова',
    gender: 'female',
    birthDate: '2006-04-12',
    username: 'anna.sokolova',
    faculty: 'Факультет компьютерных технологий и прикладной математики',
    course: 2,
    about: 'Учусь на ФКТиПМ, люблю кофе и хакатоны',
    verified: true,
  },
  '2@mail.ru': { role: 'student', firstName: 'Максим', lastName: 'Орлов', gender: 'male', birthDate: '2005-09-30', username: 'max.orlov', about: 'Пишу про университет и спорт' },
  '3@mail.ru': {
    role: 'teacher',
    firstName: 'Елена',
    lastName: 'Лебедева',
    patronymic: 'Викторовна',
    staffId: 'T-0042',
    username: 'e.lebedeva',
    about: 'Доцент кафедры',
  },
  '4@mail.ru': { role: 'guest', firstName: 'Гость', lastName: 'Тестовый', username: 'guest.test' },
};

const displayNameOf = (person: DevPerson) =>
  person.role === 'teacher' && person.patronymic ? `${person.firstName} ${person.patronymic} ${person.lastName}` : `${person.firstName} ${person.lastName}`;

// Заводит недостающие тестовые аккаунты (существующие не трогает)
export async function ensureDevTestAccounts(db: Db, config: Config, now: Date): Promise<void> {
  const passwordHash = await hashPassword(DEV_PASSWORD);
  for (const email of TEST_LOGIN_EMAILS) {
    const emailHash = hashEmail(email, config.emailHashKey);
    if (await findAccountIdByEmailHash(db, emailHash)) continue;
    const person = DEV_PEOPLE[email];
    await db.transaction(async (tx) => {
      const accountId = await createAccount(tx, {
        emailHash,
        emailEncrypted: encryptEmail(email, config.emailEncryptionKey),
        role: person.role,
        now,
        passwordHash,
        person: { lastName: person.lastName, firstName: person.firstName, patronymic: person.patronymic ?? null, gender: person.gender ?? null, staffId: person.staffId ?? null },
      });
      // public_id выдаётся здесь же, случайный и уникальный
      await createInitialProfile(tx, accountId, { displayName: displayNameOf(person), birthDate: person.birthDate ?? null }, now);
      // Никнейм могли занять в локальной базе — тогда аккаунт остаётся без него
      const [busy] = await tx.select({ id: profiles.id }).from(profiles).where(eq(profiles.username, person.username));
      await tx
        .update(profiles)
        .set({ username: busy ? null : person.username, faculty: person.faculty ?? null, course: person.course ?? null, about: person.about ?? null, isVerified: person.verified === true })
        .where(eq(profiles.accountId, accountId));
    });
  }
}
