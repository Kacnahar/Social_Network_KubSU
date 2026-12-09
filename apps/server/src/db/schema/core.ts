// Таблицы ЯДРА соцсети: аккаунт, вход, приглашения, уведомления.
// Открытый профиль соцсети появится здесь же (см. docs/DATA_MODEL.md).

import { sql } from 'drizzle-orm';
import { boolean, check, index, integer, jsonb, pgTable, primaryKey, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { ADMIN_ACTIONS, AUDIENCES, GENDERS, MEDIA_PURPOSES, NOTIFICATION_TYPES, PUSH_PLATFORMS, ROLES, type Signup } from '@app/shared';
import { id, time } from './columns';

// ---------- Зона аккаунта: наружу не выходит ----------

export const inviteCodes = pgTable('invite_codes', {
  id: id(),
  code: text('code').notNull().unique(),
  label: text('label').notNull(),
  maxUses: integer('max_uses').notNull(),
  usedCount: integer('used_count').notNull().default(0),
  // Какую роль получает тот, кто зарегистрировался по этому коду
  role: text('role', { enum: ROLES }).notNull().default('student'),
  expiresAt: time('expires_at'),
  createdAt: time('created_at').notNull(),
});

export const accounts = pgTable('accounts', {
  id: id(),
  // Почты нет только у гостя, вошедшего без регистрации
  emailEncrypted: text('email_encrypted'),
  emailHash: text('email_hash').unique(),
  // Есть только у тех, кто регистрировался по коду приглашения
  inviteCodeId: uuid('invite_code_id').references(() => inviteCodes.id),
  // Меняет только админ
  role: text('role', { enum: ROLES }).notNull(),
  // Анкета регистрации. Наружу не отдаётся; номер преподавателя видят только админы
  lastName: text('last_name'),
  firstName: text('first_name'),
  patronymic: text('patronymic'),
  gender: text('gender', { enum: GENDERS }),
  staffId: text('staff_id'),
  status: text('status', { enum: ['active', 'banned'] })
    .notNull()
    .default('active'),
  bannedUntil: time('banned_until'),
  // Хеш пароля (scrypt); самого пароля нигде нет. null — аккаунт заведён без пароля (старые аккаунты входят по коду из письма)
  passwordHash: text('password_hash'),
  isGraduate: boolean('is_graduate').notNull().default(false),
  createdAt: time('created_at').notNull(),
});

export const emailLoginCodes = pgTable('email_login_codes', {
  emailHash: text('email_hash').primaryKey(),
  codeHash: text('code_hash').notNull(),
  inviteCodeId: uuid('invite_code_id').references(() => inviteCodes.id),
  // Анкета регистрации ждёт подтверждения почты; удаляется вместе с кодом
  signup: jsonb('signup').$type<Signup>(),
  // false — письмо не отправлялось (аккаунта нет), код заведомо не подойдёт
  deliverable: boolean('deliverable').notNull(),
  // Пароль и отметка «выпускник», заданные при регистрации: применятся, когда почту подтвердят
  passwordHash: text('password_hash'),
  isGraduate: boolean('is_graduate').notNull().default(false),
  attempts: integer('attempts').notNull().default(0),
  expiresAt: time('expires_at').notNull(),
  createdAt: time('created_at').notNull(),
});

// Смена почты в настройках: ждёт кода, отправленного на НОВУЮ почту. Одна заявка на аккаунт; почта аккаунта меняется
// только при верном коде. Новая почта хранится так же, как в accounts: хеш и зашифрованная
export const emailChangeCodes = pgTable('email_change_codes', {
  accountId: uuid('account_id')
    .primaryKey()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  newEmailHash: text('new_email_hash').notNull(),
  newEmailEncrypted: text('new_email_encrypted').notNull(),
  codeHash: text('code_hash').notNull(),
  // false — почта занята: письмо не отправлялось, на шаге 2 верный код получит ответ «почта занята».
  // Шаг 1 отвечает одинаково, поэтому по нему нельзя узнать, есть ли у адреса аккаунт
  deliverable: boolean('deliverable').notNull().default(true),
  attempts: integer('attempts').notNull().default(0),
  expiresAt: time('expires_at').notNull(),
  createdAt: time('created_at').notNull(),
});

// Одноразовые коды на СВОЮ почту для действий с аккаунтом: удаление и «задать пароль» (у старых аккаунтов без пароля).
// Одна запись на аккаунт и действие; удаляется вместе с аккаунтом
// reset_password — «Забыли пароль?» на экране входа
export const ACCOUNT_CODE_PURPOSES = ['delete', 'set_password', 'reset_password'] as const;
export const accountCodes = pgTable(
  'account_codes',
  {
    accountId: uuid('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    purpose: text('purpose', { enum: ACCOUNT_CODE_PURPOSES }).notNull(),
    codeHash: text('code_hash').notNull(),
    attempts: integer('attempts').notNull().default(0),
    expiresAt: time('expires_at').notNull(),
    createdAt: time('created_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.accountId, table.purpose] })],
);

// «Забыли пароль?»: попытки ввести код на одну почту за сутки. Новый код счётчик не сбрасывает, поэтому код нельзя
// перебирать, запрашивая новые. Строка заводится и для почты без аккаунта — ответы не отличаются. Хранится хеш почты
export const passwordResetAttempts = pgTable('password_reset_attempts', {
  emailHash: text('email_hash').primaryKey(),
  attempts: integer('attempts').notNull(),
  since: time('since').notNull(),
});

export const sessions = pgTable(
  'sessions',
  {
    id: id(),
    tokenHash: text('token_hash').notNull().unique(),
    accountId: uuid('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    expiresAt: time('expires_at').notNull(),
    createdAt: time('created_at').notNull(),
    // «Активные сеансы»: устройство по User-Agent, IP скрыт наполовину (как в истории входов), последняя активность.
    // У сеансов, созданных до этих полей, — null («Неизвестное устройство»)
    device: text('device'),
    ipMasked: text('ip_masked'),
    lastActiveAt: time('last_active_at'),
  },
  // «Завершить другие сеансы», смена пароля, удаление аккаунта
  (table) => [index('sessions_account_idx').on(table.accountId)],
);

// Устройство для push-уведомлений. Привязано к аккаунту и сеансу, наружу не отдаётся.
// webpush (браузер): endpoint — адрес push-сервиса браузера, p256dh и auth — ключи шифрования.
// expo (iOS, Android): endpoint — токен Expo Push («ExponentPushToken[…]»), ключей нет.
export const pushSubscriptions = pgTable(
  'push_subscriptions',
  {
    id: id(),
    accountId: uuid('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    // Сеанс, в котором устройство зарегистрировано: выход, «Завершить другие сеансы» и смена пароля удаляют и устройство
    sessionId: uuid('session_id').references(() => sessions.id, { onDelete: 'cascade' }),
    kind: text('kind', { enum: ['webpush', 'expo'] }).notNull(),
    platform: text('platform', { enum: PUSH_PLATFORMS }).notNull().default('web'),
    endpoint: text('endpoint').notNull().unique(),
    p256dh: text('p256dh'),
    auth: text('auth'),
    createdAt: time('created_at').notNull(),
  },
  (table) => [
    // Устройства человека при отправке push; удаление вместе с сеансом
    index('push_subscriptions_account_idx').on(table.accountId),
    index('push_subscriptions_session_idx').on(table.sessionId),
  ],
);

// ---------- Уведомления соцсети: список в приложении и push ----------

// Одна строка — одно уведомление в списке. Похожие события (лайки одной публикации, сообщения в одной теме)
// склеиваются в одну непрочитанную строку по group_key: actor — последний, actor_count — сколько всего людей.
export const notifications = pgTable(
  'notifications',
  {
    id: id(),
    recipientProfileId: uuid('recipient_profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    actorProfileId: uuid('actor_profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    type: text('type', { enum: NOTIFICATION_TYPES }).notNull(),
    // На что ссылается (публикация, тема, история, профиль) и что внутри (комментарий, сообщение)
    targetId: uuid('target_id'),
    subId: uuid('sub_id'),
    groupKey: text('group_key'),
    actorCount: integer('actor_count').notNull().default(1),
    preview: text('preview'),
    readAt: time('read_at'),
    lastPushedAt: time('last_pushed_at'),
    createdAt: time('created_at').notNull(),
    updatedAt: time('updated_at').notNull(),
  },
  (table) => [
    index('notifications_recipient_updated_idx').on(table.recipientProfileId, table.updatedAt, table.id),
    index('notifications_target_idx').on(table.targetId),
    index('notifications_sub_idx').on(table.subId),
    // Блокировка и удаление аккаунта убирают уведомления от этого человека
    index('notifications_actor_idx').on(table.actorProfileId),
    // Одна непрочитанная строка на группу: два одновременных лайка не создадут две строки
    uniqueIndex('notifications_open_group_idx').on(table.recipientProfileId, table.groupKey).where(sql`${table.readAt} is null and ${table.groupKey} is not null`),
  ],
);

// Кто входит в склеенное уведомление (чтобы один человек, лайкнувший дважды, не считался два раза)
export const notificationActors = pgTable(
  'notification_actors',
  {
    notificationId: uuid('notification_id')
      .notNull()
      .references(() => notifications.id, { onDelete: 'cascade' }),
    actorProfileId: uuid('actor_profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.notificationId, table.actorProfileId] }), index('notification_actors_actor_idx').on(table.actorProfileId)],
);

// Настройки уведомлений. Строки нет — всё включено. disabled_types — типы, по которым push не приходит
export const notificationSettings = pgTable('notification_settings', {
  profileId: uuid('profile_id')
    .primaryKey()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  pushEnabled: boolean('push_enabled').notNull().default(true),
  pausedUntil: time('paused_until'),
  disabledTypes: jsonb('disabled_types').$type<string[]>().notNull().default([]),
  updatedAt: time('updated_at').notNull(),
});

// Очередь отправки push (вместо Redis — в базе): запрос пользователя только кладёт задание, отправляет фоновый
// обработчик, при ошибке — повтор с паузой. Отправленные задания удаляются сразу.
export const pushJobs = pgTable(
  'push_jobs',
  {
    id: id(),
    accountId: uuid('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    notificationId: uuid('notification_id').references(() => notifications.id, { onDelete: 'cascade' }),
    // Полный текст — для браузера (шифруется до самого браузера); короткий без имён и текста — для телефонов
    payload: jsonb('payload').$type<{ title: string; body: string; url: string; nativeBody: string; nativeUrl?: string }>().notNull(),
    attempts: integer('attempts').notNull().default(0),
    nextAttemptAt: time('next_attempt_at').notNull(),
    lockedUntil: time('locked_until'),
    createdAt: time('created_at').notNull(),
  },
  (table) => [
    index('push_jobs_next_idx').on(table.nextAttemptAt),
    // Удаление аккаунта и уведомления уносит его задания
    index('push_jobs_account_idx').on(table.accountId),
    index('push_jobs_notification_idx').on(table.notificationId),
  ],
);

// ---------- Фото: аватары, позже — посты и истории ----------

export const mediaFiles = pgTable('media_files', {
  id: id(),
  ownerAccountId: uuid('owner_account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  // message_file — файл в личном сообщении (не фото): отдаётся только участникам переписки
  purpose: text('purpose', { enum: [...MEDIA_PURPOSES, 'message_file', 'forum_file'] as const }).notNull(),
  // Где лежит сам файл: на диске при разработке, в облачном хранилище при запуске
  storageKey: text('storage_key').notNull().unique(),
  mime: text('mime').notNull(),
  width: integer('width').notNull(),
  height: integer('height').notNull(),
  bytes: integer('bytes').notNull(),
  createdAt: time('created_at').notNull(),
});

// ---------- Открытый профиль соцсети. С персоной комнат напрямую не связан ----------

export const profiles = pgTable('profiles', {
  id: id(),
  accountId: uuid('account_id')
    .notNull()
    .unique()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  displayName: text('display_name').notNull(),
  // Публичный ID: 8 цифр, не с нуля, случайный (не порядковый). Значение по умолчанию заполняет и уже существующие строки при миграции
  publicId: text('public_id')
    .notNull()
    .unique()
    .default(sql`(floor(random() * 90000000) + 10000000)::bigint::text`),
  avatarMediaId: uuid('avatar_media_id').references(() => mediaFiles.id, { onDelete: 'set null' }),
  faculty: text('faculty'),
  course: integer('course'),
  // Подтверждённый студент. Самого подтверждения пока нет: ставят тестовые аккаунты разработки (позже — проверка статуса)
  isVerified: boolean('is_verified').notNull().default(false),
  about: text('about'),
  // Публичный никнейм соцсети (в API — username). К нику комнат отношения не имеет
  username: text('username').unique(),
  department: text('department'),
  links: jsonb('links').$type<string[]>().notNull().default([]),
  // «2005-03-14»; другим видна только при showBirth
  birthDate: text('birth_date'),
  isPrivate: boolean('is_private').notNull().default(false),
  mentionPolicy: text('mention_policy', { enum: AUDIENCES }).notNull().default('friends'),
  lastSeenPolicy: text('last_seen_policy', { enum: AUDIENCES }).notNull().default('all'),
  // Кто может писать мне в личные сообщения
  messagePolicy: text('message_policy', { enum: AUDIENCES }).notNull().default('all'),
  // Последнее действие в соцсети (запросы комнат его не обновляют — правило 2)
  lastSeenAt: time('last_seen_at'),
  showBirth: boolean('show_birth').notNull().default(false),
  showFriends: boolean('show_friends').notNull().default(true),
  showOnline: boolean('show_online').notNull().default(true),
  createdAt: time('created_at').notNull(),
  updatedAt: time('updated_at').notNull(),
}, (table) => [
  // Поиск людей по части имени и никнейма (расширение pg_trgm): то же выражение, что в запросе поиска
  index('profiles_search_name_idx').using('gin', sql`replace(lower(${table.displayName}), 'ё', 'е') gin_trgm_ops`),
  index('profiles_search_username_idx').using('gin', sql`lower(${table.username}) gin_trgm_ops`),
]);

// ---------- Журнал действий админов: записи не редактируются ----------

export const adminAuditLog = pgTable('admin_audit_log', {
  id: id(),
  // Аккаунт админа; наружу не отдаётся
  adminAccountId: uuid('admin_account_id').references(() => accounts.id, { onDelete: 'set null' }),
  // «Админ 1», «Админ 2» — подпись на момент действия
  adminLabel: text('admin_label').notNull(),
  action: text('action', { enum: ADMIN_ACTIONS }).notNull(),
  // К чему относится действие: идентификатор жалобы, записи или персоны комнат
  targetId: uuid('target_id'),
  note: text('note'),
  createdAt: time('created_at').notNull(),
});

// ---------- Друзья: одна строка на пару; заявка (pending) становится дружбой (accepted) ----------

export const friendships = pgTable(
  'friendships',
  {
    requesterProfileId: uuid('requester_profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    addresseeProfileId: uuid('addressee_profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    status: text('status', { enum: ['pending', 'accepted'] }).notNull(),
    createdAt: time('created_at').notNull(),
    acceptedAt: time('accepted_at'),
  },
  (table) => [
    primaryKey({ columns: [table.requesterProfileId, table.addresseeProfileId] }),
    index('friendships_addressee_idx').on(table.addresseeProfileId, table.status),
    // Одна строка на пару без учёта направления: встречные заявки не создают вторую
    uniqueIndex('friendships_pair_idx').on(sql`least(${table.requesterProfileId}, ${table.addresseeProfileId})`, sql`greatest(${table.requesterProfileId}, ${table.addresseeProfileId})`),
  ],
);

// ---------- Блокировки: кто кого заблокировал. Ядро — проверяют все модули ----------

export const profileBlocks = pgTable(
  'profile_blocks',
  {
    blockerProfileId: uuid('blocker_profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    blockedProfileId: uuid('blocked_profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    createdAt: time('created_at').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.blockerProfileId, table.blockedProfileId] }),
    index('profile_blocks_blocked_idx').on(table.blockedProfileId),
    // Список «мои заблокированные, новые сверху»
    index('profile_blocks_blocker_created_idx').on(table.blockerProfileId, table.createdAt),
    // Себя заблокировать нельзя
    check('profile_blocks_not_self', sql`${table.blockerProfileId} <> ${table.blockedProfileId}`),
  ],
);

// ---------- История входов: последние 50 на аккаунт. Полного IP нет — только скрытый наполовину ----------

export const loginEvents = pgTable(
  'login_events',
  {
    id: id(),
    accountId: uuid('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    device: text('device').notNull(),
    ipMasked: text('ip_masked').notNull(),
    createdAt: time('created_at').notNull(),
  },
  (table) => [index('login_events_account_created_idx').on(table.accountId, table.createdAt)],
);

// ---------- Жалобы на профиль, объявление, тему и сообщение форума. Разбирать будет админ (админка — позже) ----------
// Жалобы на посты и комментарии живут в своей таблице post_reports (модуль «Посты»).
// Одна жалоба от человека на одно и то же: повторная не создаёт новую строку

export const REPORT_TARGETS = ['profile', 'ad', 'forum_topic', 'forum_message'] as const;
export const contentReports = pgTable(
  'content_reports',
  {
    id: id(),
    // Кто пожаловался. Удалили аккаунт — жалоба остаётся без автора (её всё равно нужно разобрать)
    reporterProfileId: uuid('reporter_profile_id').references(() => profiles.id, { onDelete: 'set null' }),
    targetType: text('target_type', { enum: REPORT_TARGETS }).notNull(),
    // Без внешнего ключа: жалоба переживает удаление самой записи
    targetId: uuid('target_id').notNull(),
    // Автор записи (или сам профиль) на момент жалобы — чтобы админ мог принять меры и после удаления записи
    targetAuthorProfileId: uuid('target_author_profile_id').references(() => profiles.id, { onDelete: 'set null' }),
    reason: text('reason').notNull(),
    details: text('details'),
    status: text('status', { enum: ['new', 'closed'] })
      .notNull()
      .default('new'),
    createdAt: time('created_at').notNull(),
  },
  (table) => [
    uniqueIndex('content_reports_once_idx').on(table.reporterProfileId, table.targetType, table.targetId),
    index('content_reports_status_created_idx').on(table.status, table.createdAt),
  ],
);

// ---------- Обращения в поддержку и «Сообщить о проблеме». Читать будет админ (админка — позже) ----------

export const SUPPORT_KINDS = ['support', 'problem'] as const;
export const supportRequests = pgTable(
  'support_requests',
  {
    id: id(),
    // Удаление аккаунта удаляет и его обращения (правило 9)
    accountId: uuid('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    kind: text('kind', { enum: SUPPORT_KINDS }).notNull(),
    subject: text('subject').notNull(),
    text: text('text').notNull(),
    status: text('status', { enum: ['new', 'closed'] })
      .notNull()
      .default('new'),
    createdAt: time('created_at').notNull(),
  },
  (table) => [index('support_requests_status_created_idx').on(table.status, table.createdAt)],
);

// Скриншоты к обращению (до 3): обычные фото с purpose = 'support'
export const supportRequestMedia = pgTable(
  'support_request_media',
  {
    requestId: uuid('request_id')
      .notNull()
      .references(() => supportRequests.id, { onDelete: 'cascade' }),
    mediaId: uuid('media_id')
      .notNull()
      .references(() => mediaFiles.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
  },
  (table) => [primaryKey({ columns: [table.requestId, table.mediaId] })],
);
