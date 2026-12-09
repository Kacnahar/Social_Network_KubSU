// Таблицы МОДУЛЯ «Личные сообщения»: переписка один на один. Работают с открытым профилем;
// о комнатах и персоне ничего не знают (жёсткое правило 1). Удаление аккаунта уносит всё каскадом:
// профиль → переписки с ним целиком (у собеседника тоже), его сообщения, реакции; файлы снимает уборка фото.

import { boolean, index, integer, jsonb, pgTable, primaryKey, text, unique, uuid, type AnyPgColumn } from 'drizzle-orm/pg-core';
import { MESSAGE_REACTIONS, STORED_SHARE_TYPES, type MessageGif } from '@app/shared';
import { id, time } from './columns';
import { mediaFiles, profiles } from './core';

const profileRef = (name: string) =>
  uuid(name)
    .notNull()
    .references(() => profiles.id, { onDelete: 'cascade' });

// Одна переписка на пару людей: low < high (по строке id), поэтому пара не может появиться дважды
export const dmConversations = pgTable(
  'dm_conversations',
  {
    id: id(),
    profileLow: profileRef('profile_low'),
    profileHigh: profileRef('profile_high'),
    // Время последнего сообщения — для порядка в списке
    lastMessageAt: time('last_message_at'),
    createdAt: time('created_at').notNull(),
  },
  (table) => [unique('dm_conversations_pair_uq').on(table.profileLow, table.profileHigh), index('dm_conversations_high_idx').on(table.profileHigh)],
);

// Участник: своё «прочитано до», «очищено до» (история и «Удалить чат» — только у себя) и «без звука»
export const dmParticipants = pgTable(
  'dm_participants',
  {
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => dmConversations.id, { onDelete: 'cascade' }),
    profileId: profileRef('profile_id'),
    lastReadAt: time('last_read_at'),
    clearedAt: time('cleared_at'),
    muted: boolean('muted').notNull().default(false),
  },
  (table) => [primaryKey({ columns: [table.conversationId, table.profileId] }), index('dm_participants_profile_idx').on(table.profileId)],
);

export const dmMessages = pgTable(
  'dm_messages',
  {
    id: id(),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => dmConversations.id, { onDelete: 'cascade' }),
    senderProfileId: profileRef('sender_profile_id'),
    // Метка от приложения: повторная отправка того же сообщения не создаёт второе
    clientId: text('client_id'),
    text: text('text'),
    replyToId: uuid('reply_to_id').references((): AnyPgColumn => dmMessages.id, { onDelete: 'set null' }),
    // «Переслано от …»: имя на момент пересылки
    forwardedFrom: text('forwarded_from'),
    gif: jsonb('gif').$type<MessageGif>(),
    // «Поделился»: публикация, профиль, событие, объявление; 'story' — «ответ на историю». Карточка собирается при чтении (удалённое — «недоступно»)
    shareType: text('share_type', { enum: STORED_SHARE_TYPES }),
    shareId: uuid('share_id'),
    editedAt: time('edited_at'),
    createdAt: time('created_at').notNull(),
  },
  (table) => [
    index('dm_messages_conversation_created_idx').on(table.conversationId, table.createdAt),
    unique('dm_messages_client_uq').on(table.senderProfileId, table.clientId),
  ],
);

// Фото и файлы сообщения. Файл удаляется вместе с сообщением (уборка снимает и сам файл с диска)
export const dmAttachments = pgTable(
  'dm_attachments',
  {
    messageId: uuid('message_id')
      .notNull()
      .references(() => dmMessages.id, { onDelete: 'cascade' }),
    mediaId: uuid('media_id')
      .notNull()
      .unique()
      .references(() => mediaFiles.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    kind: text('kind', { enum: ['photo', 'file'] }).notNull(),
    // Только у файла: имя, как его назвал отправитель
    fileName: text('file_name'),
  },
  (table) => [primaryKey({ columns: [table.messageId, table.position] })],
);

// «Удалить у себя»: сообщение остаётся у собеседника
export const dmHiddenMessages = pgTable(
  'dm_hidden_messages',
  {
    messageId: uuid('message_id')
      .notNull()
      .references(() => dmMessages.id, { onDelete: 'cascade' }),
    profileId: profileRef('profile_id'),
  },
  (table) => [primaryKey({ columns: [table.messageId, table.profileId] })],
);

// Реакция: одна от каждого человека на сообщение
export const dmReactions = pgTable(
  'dm_reactions',
  {
    messageId: uuid('message_id')
      .notNull()
      .references(() => dmMessages.id, { onDelete: 'cascade' }),
    profileId: profileRef('profile_id'),
    emoji: text('emoji', { enum: MESSAGE_REACTIONS }).notNull(),
    createdAt: time('created_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.messageId, table.profileId] })],
);
