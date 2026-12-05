import {
  DEFAULT_PROFILE_PRIVACY,
  SIGNUP_MIN_AGE,
  ageOn,
  mediaPath,
  type Author,
  type Friendship,
  type LastSeen,
  type UpdatePrivacyRequest,
  type Capability,
  type MyProfileResponse,
  type Profile,
  type ProfilePrivacy,
  type Role,
  type UpdateProfileRequest,
} from '@app/shared';
import { randomInt } from 'node:crypto';
import { and, eq, inArray, ne } from 'drizzle-orm';
import { isUniqueViolation, type Db, type DbOrTx, type Tx } from '../../db/client';
import { accounts, profiles } from '../../db/schema';
import { getAccountStanding, requireCapability, requireNotBanned } from '../account';
import { ApiError, unauthorized } from '../errors';
import { deleteMedia, findOwnMedia, type MediaDeps } from '../media/service';
import { friendCountOf, friendshipOf, lastSeenFor } from '../friends/service';
import { hasBlocked, userNotFound } from '../blocks/service';

type ProfileRow = typeof profiles.$inferSelect;

// Служебные имена отвечают как занятые
const RESERVED_USERNAMES = new Set(['admin', 'administrator', 'support', 'moderator', 'help', 'system', 'root', 'kubsu', 'kubgu']);

const usernameTaken = () => new ApiError(409, 'username_taken', 'Этот никнейм занят', 'profile.usernameTaken');

// Что смотрящий знает о владельце профиля
// blockedByMe — я заблокировал владельца: вижу только шапку, как у закрытого аккаунта
type Viewing = { friendship: Friendship; friendCount: number; lastSeen: LastSeen; blockedByMe?: boolean };

// Свой профиль виден целиком. Чужой закрытый не другу — только шапка: имя, аватар, никнейм, ID, роль, «о себе»
function toProfile(row: ProfileRow, role: Role, view: Viewing, graduate: boolean): Profile {
  const own = view.friendship === 'self';
  const blockedByMe = !own && Boolean(view.blockedByMe);
  const locked = blockedByMe || (row.isPrivate && !own && view.friendship !== 'friends');
  return {
    profileId: row.id,
    publicId: row.publicId,
    displayName: row.displayName,
    avatarUrl: row.avatarMediaId ? mediaPath(row.avatarMediaId) : null,
    faculty: locked ? null : row.faculty,
    // Курс есть только у студента, даже если роль поменяли позже
    // У выпускника курса нет: в базе он хранится (вдруг галочку снимут), но наружу не отдаётся
    course: role === 'student' && !locked && !graduate ? row.course : null,
    about: row.about,
    role,
    isGraduate: role === 'student' && graduate,
    username: row.username,
    department: role === 'teacher' && !locked ? row.department : null,
    links: locked ? [] : row.links,
    birthDate: !locked && (own || row.showBirth) ? row.birthDate : null,
    isPrivate: row.isPrivate,
    locked,
    // Число друзей скрыто у закрытого аккаунта и при выключенном «Показывать список друзей»
    friendCount: locked || (!own && !row.showFriends) ? null : view.friendCount,
    friendship: view.friendship,
    lastSeen: view.lastSeen,
    blockedByMe,
  };
}

async function ownView(db: DbOrTx, row: ProfileRow): Promise<Viewing> {
  return { friendship: 'self', friendCount: await friendCountOf(db, row.id), lastSeen: { state: 'online', at: null } };
}

// Случайный публичный ID из 8 цифр, первая не ноль. Занятый не берём; от одновременной выдачи защищает уникальность в базе
async function freePublicId(db: DbOrTx): Promise<string> {
  for (;;) {
    const candidate = String(randomInt(10_000_000, 100_000_000));
    const [taken] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.publicId, candidate));
    if (!taken) return candidate;
  }
}

const toPrivacy = (row: ProfileRow): ProfilePrivacy => ({
  isPrivate: row.isPrivate,
  mentions: row.mentionPolicy,
  lastSeen: row.lastSeenPolicy,
  messages: row.messagePolicy,
  showBirth: row.showBirth,
  showFriends: row.showFriends,
  showOnline: row.showOnline,
});

export async function getOwnProfile(db: Db, accountId: string): Promise<MyProfileResponse> {
  const account = await getAccountStanding(db, accountId);
  if (!account) throw unauthorized();
  const [row] = await db.select().from(profiles).where(eq(profiles.accountId, accountId));
  return row ? { profile: toProfile(row, account.role, await ownView(db, row), await isGraduateAccount(db, accountId)), privacy: toPrivacy(row) } : { profile: null, privacy: null };
}

export async function getProfileById(db: Db, profileId: string, viewerAccountId?: string): Promise<Profile> {
  const [found] = await db
    .select({ profile: profiles, role: accounts.role, isGraduate: accounts.isGraduate })
    .from(profiles)
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(eq(profiles.id, profileId));
  if (!found) throw userNotFound();
  const [viewer] = viewerAccountId ? await db.select().from(profiles).where(eq(profiles.accountId, viewerAccountId)) : [];
  if (viewer?.id === profileId) return toProfile(found.profile, found.role, await ownView(db, found.profile), found.isGraduate);
  // Он заблокировал меня — для меня его нет. Ответ тот же, что для несуществующего профиля: о блокировке я не узнаю
  if (viewer && (await hasBlocked(db, profileId, viewer.id))) throw userNotFound();
  // Я заблокировал его — только шапка, без дружбы и статуса
  if (viewer && (await hasBlocked(db, viewer.id, profileId))) {
    return toProfile(found.profile, found.role, { friendship: 'none', friendCount: 0, lastSeen: { state: 'recently', at: null }, blockedByMe: true }, found.isGraduate);
  }
  const friendship = await friendshipOf(db, viewer?.id ?? null, profileId);
  return toProfile(found.profile, found.role, {
    friendship,
    friendCount: await friendCountOf(db, profileId),
    lastSeen: lastSeenFor(found.profile, viewer ?? null, friendship, new Date()),
  }, found.isGraduate);
}

// Свободен ли никнейм для этого человека (свой нынешний никнейм считается свободным)
export async function isUsernameAvailable(db: DbOrTx, accountId: string, username: string): Promise<boolean> {
  if (RESERVED_USERNAMES.has(username)) return false;
  const [taken] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(and(eq(profiles.username, username), ne(profiles.accountId, accountId)));
  return !taken;
}

// Профиль сразу после регистрации с анкетой: имя и дата рождения из анкеты
export async function createInitialProfile(
  tx: Tx,
  accountId: string,
  input: { displayName: string; birthDate: string | null },
  now: Date,
): Promise<void> {
  await tx
    .insert(profiles)
    .values({ accountId, publicId: await freePublicId(tx), displayName: input.displayName, birthDate: input.birthDate, createdAt: now, updatedAt: now, lastSeenAt: now })
    .onConflictDoNothing({ target: profiles.accountId });
}

export async function saveOwnProfile(deps: MediaDeps, accountId: string, input: UpdateProfileRequest): Promise<MyProfileResponse> {
  const { db } = deps;
  const account = await getAccountStanding(db, accountId);
  if (!account) throw unauthorized();
  const [existing] = await db.select().from(profiles).where(eq(profiles.accountId, accountId));

  // Факультет и курс студента задаёт только подтверждение статуса (или админ): сам студент менять их не может.
  // Те же значения, что уже сохранены, присылать можно (форма редактирования отправляет профиль целиком)
  // Выпускник: курса не требуем — пустой курс от него значит «не трогать» (сохранённый остаётся в базе)
  const graduate = account.role === 'student' && (input.isGraduate ?? (await isGraduateAccount(db, accountId)));
  const courseInput = graduate && input.course === null ? undefined : input.course;
  if (account.role === 'student') {
    const facultyChanged = input.faculty !== undefined && (input.faculty ?? '') !== (existing?.faculty ?? '');
    const courseChanged = courseInput !== undefined && (courseInput ?? null) !== (existing?.course ?? null);
    if (facultyChanged || courseChanged) {
      throw new ApiError(403, 'forbidden', 'Факультет и курс задаются при подтверждении статуса студента. Изменить их самостоятельно нельзя', 'profile.facultyLocked');
    }
  }

  let avatarMediaId = existing?.avatarMediaId ?? null;
  if (input.avatarMediaId !== undefined) {
    if (input.avatarMediaId !== null && !(await findOwnMedia(db, accountId, input.avatarMediaId, 'avatar'))) {
      throw new ApiError(400, 'validation_error', 'Не получилось найти загруженное фото. Выберите его ещё раз', 'media.uploadedNotFound');
    }
    avatarMediaId = input.avatarMediaId;
  }

  if (input.username && input.username !== existing?.username && !(await isUsernameAvailable(db, accountId, input.username))) {
    throw usernameTaken();
  }
  if (input.birthDate && (input.birthDate > isoDay(new Date()) || ageOn(input.birthDate, new Date()) < SIGNUP_MIN_AGE)) {
    throw new ApiError(400, 'validation_error', `Дата рождения: не младше ${SIGNUP_MIN_AGE} лет`, 'profile.minAge', { age: SIGNUP_MIN_AGE });
  }

  const now = new Date();
  // Не переданное необязательное поле не трогаем
  const keep = <T>(next: T | undefined, current: T): T => (next === undefined ? current : next);
  const values = {
    displayName: input.displayName,
    avatarMediaId,
    faculty: keep(input.faculty, existing?.faculty ?? null),
    course: account.role !== 'student' ? null : keep(courseInput, existing?.course ?? null),
    about: keep(input.about, existing?.about ?? null),
    username: keep(input.username, existing?.username ?? null),
    department: account.role !== 'teacher' ? null : keep(input.department, existing?.department ?? null),
    links: keep(input.links, existing?.links ?? []),
    birthDate: keep(input.birthDate, existing?.birthDate ?? null),
    isPrivate: keep(input.privacy?.isPrivate, existing?.isPrivate ?? DEFAULT_PROFILE_PRIVACY.isPrivate),
    mentionPolicy: keep(input.privacy?.mentions, existing?.mentionPolicy ?? DEFAULT_PROFILE_PRIVACY.mentions),
    lastSeenPolicy: keep(input.privacy?.lastSeen, existing?.lastSeenPolicy ?? DEFAULT_PROFILE_PRIVACY.lastSeen),
    messagePolicy: keep(input.privacy?.messages, existing?.messagePolicy ?? DEFAULT_PROFILE_PRIVACY.messages),
    showBirth: keep(input.privacy?.showBirth, existing?.showBirth ?? DEFAULT_PROFILE_PRIVACY.showBirth),
    showFriends: keep(input.privacy?.showFriends, existing?.showFriends ?? DEFAULT_PROFILE_PRIVACY.showFriends),
    showOnline: keep(input.privacy?.showOnline, existing?.showOnline ?? DEFAULT_PROFILE_PRIVACY.showOnline),
    updatedAt: now,
  };
  let saved: ProfileRow | undefined;
  try {
    [saved] = await db
      .insert(profiles)
      // ID выдаётся один раз, при создании профиля: при изменении профиля он не меняется
      .values({ accountId, createdAt: now, lastSeenAt: now, publicId: existing?.publicId ?? (await freePublicId(db)), ...values })
      .onConflictDoUpdate({ target: profiles.accountId, set: values })
      .returning();
  } catch (error) {
    // Двое одновременно заняли один никнейм
    if (isUniqueViolation(error)) throw usernameTaken();
    throw error;
  }

  // «Я выпускник» хранится в аккаунте (так его задаёт регистрация); менять может только студент
  if (input.isGraduate !== undefined && account.role === 'student') {
    await db.update(accounts).set({ isGraduate: input.isGraduate }).where(eq(accounts.id, accountId));
  }

  // Старый аватар больше нигде не используется — удаляем вместе с файлом
  if (existing?.avatarMediaId && existing.avatarMediaId !== avatarMediaId) {
    await deleteMedia(deps, existing.avatarMediaId);
  }
  return { profile: toProfile(saved!, account.role, await ownView(db, saved!), await isGraduateAccount(db, accountId)), privacy: toPrivacy(saved!) };
}

async function isGraduateAccount(db: DbOrTx, accountId: string): Promise<boolean> {
  const [row] = await db.select({ isGraduate: accounts.isGraduate }).from(accounts).where(eq(accounts.id, accountId));
  return row?.isGraduate ?? false;
}

const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

export type ProfileRef = { profileId: string; role: Role };

const profileRequired = () => new ApiError(409, 'profile_required', 'Сначала заполните профиль', 'profile.required');

// Для модулей соцсети: «кто я» в виде открытого профиля. Заодно проверяет право роли.
// write: 'new' — запрос создаёт новое (пост, лайк, комментарий, историю): забаненному это запрещено.
export async function requireProfile(db: Db, accountId: string, capability?: Capability, write?: 'new'): Promise<ProfileRef> {
  const account = capability ? await requireCapability(db, accountId, capability) : await getAccountStanding(db, accountId);
  if (!account) throw unauthorized();
  if (write === 'new') requireNotBanned(account, new Date());
  const [row] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.accountId, accountId));
  if (!row) throw profileRequired();
  return { profileId: row.id, role: account.role };
}

// «Конфиденциальность»: закрытый аккаунт, кто отмечает, кто видит статус (и прочие «что видно»)
export async function savePrivacy(db: Db, accountId: string, input: UpdatePrivacyRequest): Promise<ProfilePrivacy> {
  const [row] = await db
    .update(profiles)
    .set({
      ...(input.isPrivate === undefined ? {} : { isPrivate: input.isPrivate }),
      ...(input.mentions === undefined ? {} : { mentionPolicy: input.mentions }),
      ...(input.lastSeen === undefined ? {} : { lastSeenPolicy: input.lastSeen }),
      ...(input.messages === undefined ? {} : { messagePolicy: input.messages }),
      ...(input.showBirth === undefined ? {} : { showBirth: input.showBirth }),
      ...(input.showFriends === undefined ? {} : { showFriends: input.showFriends }),
      ...(input.showOnline === undefined ? {} : { showOnline: input.showOnline }),
      updatedAt: new Date(),
    })
    .where(eq(profiles.accountId, accountId))
    .returning();
  if (!row) throw profileRequired();
  return toPrivacy(row);
}

// Открытые данные авторов для модулей соцсети (посты, форум, «Мне нравится»)
export async function loadAuthors(db: Db, profileIds: string[]): Promise<Map<string, Author>> {
  if (profileIds.length === 0) return new Map();
  const rows = await db
    .select({ id: profiles.id, displayName: profiles.displayName, avatarMediaId: profiles.avatarMediaId, role: accounts.role })
    .from(profiles)
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(inArray(profiles.id, [...new Set(profileIds)]));
  return new Map(
    rows.map((row) => [
      row.id,
      { profileId: row.id, displayName: row.displayName, avatarUrl: row.avatarMediaId ? mediaPath(row.avatarMediaId) : null, role: row.role },
    ]),
  );
}

// Для чтения: профиль может быть ещё не заполнен
export async function findProfileId(db: Db, accountId: string): Promise<string | null> {
  const [row] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.accountId, accountId));
  return row?.id ?? null;
}
