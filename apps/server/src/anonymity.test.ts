// Главное правило проекта: ник нельзя связать с аккаунтом ни в одном ответе сервера.

import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { decryptEmail } from './core/crypto';
import { accounts, events, sessions, slots } from './db/schema';
import { createTestContext, type TestContext } from './testing';

const EMAIL = 'secret.student@example.com';
const NICKNAME = 'Ночной_кот';
const DISPLAY_NAME = 'Анна Секретова';
const OWN_MAIL_URL = '/v1/account/email';

describe('анонимность', () => {
  let t: TestContext;
  let token: string;

  beforeAll(async () => {
    t = await createTestContext({ DEV_EXPOSE_LOGIN_CODES: 'true' });
    token = await t.register(EMAIL);
    const headers = t.authed(token);

    // Проходим все адреса сервера, включая ошибки
    await t.app.inject({ method: 'PUT', url: '/v1/rooms/me/nickname', headers, payload: { nickname: NICKNAME } });
    await t.app.inject({ method: 'PUT', url: '/v1/rooms/me/nickname', headers, payload: { nickname: 'Другой' } });
    await t.app.inject({ method: 'PUT', url: '/v1/rooms/me/nickname', headers, payload: { nickname: '!' } });
    await t.app.inject({ method: 'GET', url: '/v1/rooms/me', headers });
    await t.app.inject({ method: 'GET', url: '/v1/account', headers });
    await t.app.inject({ method: 'GET', url: '/v1/health' });
    await t.app.inject({ method: 'GET', url: '/v1/rooms/me' });
    // Профиль соцсети — открытая личность того же человека
    await t.app.inject({ method: 'GET', url: '/v1/profile', headers });
    const saved = await t.app.inject({ method: 'PUT', url: '/v1/profile', headers, payload: { displayName: DISPLAY_NAME } });
    await t.app.inject({ method: 'GET', url: '/v1/profile', headers });
    await t.app.inject({ method: 'GET', url: `/v1/profiles/${saved.json().profile.profileId}`, headers });
    await t.app.inject({ method: 'GET', url: '/v1/profiles/not-an-id', headers });
    await t.app.inject({ method: 'PUT', url: '/v1/profile', headers, payload: { displayName: '' } });
    await t.app.inject({ method: 'POST', url: '/v1/media?purpose=avatar', headers: { ...headers, 'content-type': 'image/jpeg' }, payload: Buffer.from('не фото') });
    // Посты, лайки, комментарии, жалобы — всё от имени открытого профиля
    const post = await t.app.inject({ method: 'POST', url: '/v1/posts', headers, payload: { text: 'Первый пост' } });
    const postId = post.json().postId as string;
    await t.app.inject({ method: 'GET', url: `/v1/posts/${postId}`, headers });
    await t.app.inject({ method: 'PUT', url: `/v1/posts/${postId}/like`, headers });
    const comment = await t.app.inject({ method: 'POST', url: `/v1/posts/${postId}/comments`, headers, payload: { text: 'комментарий' } });
    await t.app.inject({ method: 'GET', url: `/v1/posts/${postId}/comments`, headers });
    // Ветки: ответ на комментарий и «Показать ещё»; адрес реального времени обычным запросом отвечает отказом
    await t.app.inject({ method: 'POST', url: `/v1/posts/${postId}/comments`, headers, payload: { text: 'ответ', parentId: comment.json().commentId } });
    await t.app.inject({ method: 'GET', url: `/v1/posts/comments/${comment.json().commentId}/replies`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/posts/${postId}/comments/live`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/profiles/${saved.json().profile.profileId}/posts`, headers });
    await t.app.inject({ method: 'POST', url: `/v1/posts/${postId}/report`, headers, payload: { reason: 'тест' } });
    await t.app.inject({ method: 'DELETE', url: `/v1/posts/comments/${comment.json().commentId}`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/posts/${postId}/like`, headers });
    await t.app.inject({ method: 'POST', url: '/v1/posts', headers, payload: {} });
    await t.app.inject({ method: 'GET', url: '/v1/feed', headers });
    await t.app.inject({ method: 'GET', url: '/v1/gifs/trending', headers });
    await t.app.inject({ method: 'GET', url: '/v1/gifs/search?q=кот', headers });
    await t.app.inject({ method: 'GET', url: '/v1/gifs/search', headers });
    // Друзья, приватность, история входов
    const other = await t.register('anon-friend@example.com');
    const otherProfile = await t.app.inject({ method: 'PUT', url: '/v1/profile', headers: t.authed(other), payload: { displayName: 'Друг' } });
    const otherId = otherProfile.json().profile.profileId as string;
    await t.app.inject({ method: 'PUT', url: `/v1/friends/${otherId}`, headers });
    await t.app.inject({ method: 'PUT', url: `/v1/friends/${saved.json().profile.profileId}`, headers: t.authed(other) });
    await t.app.inject({ method: 'GET', url: '/v1/friends', headers });
    await t.app.inject({ method: 'GET', url: '/v1/friends/requests', headers });
    await t.app.inject({ method: 'GET', url: `/v1/profiles/${otherId}`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/profiles/${otherId}/friends`, headers });
    // Ответы в профиле и поиск людей (по имени, никнейму, ID)
    await t.app.inject({ method: 'GET', url: `/v1/profiles/${otherId}/replies`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/profiles/${saved.json().profile.profileId}/replies`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/people/search?q=${encodeURIComponent('аня')}`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/people/search?q=${encodeURIComponent('@')}`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/people/search?q=${saved.json().profile.publicId}`, headers });
    await t.app.inject({ method: 'GET', url: '/v1/profiles/mentionable?q=Др', headers });
    await t.app.inject({ method: 'PUT', url: '/v1/profile/privacy', headers, payload: { isPrivate: true, mentions: 'nobody', lastSeen: 'friends' } });
    await t.app.inject({ method: 'GET', url: '/v1/account/logins', headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/friends/${otherId}`, headers });
    // Блокировка
    await t.app.inject({ method: 'POST', url: `/v1/users/${otherId}/block`, headers });
    await t.app.inject({ method: 'GET', url: '/v1/me/blocked', headers });
    await t.app.inject({ method: 'GET', url: `/v1/profiles/${otherId}`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/users/${otherId}/block`, headers });
    // Личные сообщения: переписка, отправка, ответ, реакция, «прочитано», медиафайлы, ошибки
    const dm = await t.app.inject({ method: 'POST', url: '/v1/messages/conversations', headers, payload: { profileId: otherId } });
    const dmId = dm.json().conversationId as string;
    const dmSent = await t.app.inject({ method: 'POST', url: `/v1/messages/conversations/${dmId}/messages`, headers, payload: { clientId: 'anon-msg-1', text: 'Привет https://example.com' } });
    const dmMessageId = dmSent.json().messageId as string;
    await t.app.inject({ method: 'POST', url: `/v1/messages/conversations/${dmId}/messages`, headers: t.authed(other), payload: { clientId: 'anon-msg-2', text: 'Ответ', replyToId: dmMessageId } });
    await t.app.inject({ method: 'POST', url: `/v1/messages/conversations/${dmId}/messages`, headers, payload: { clientId: 'anon-msg-3', share: { type: 'profile', id: otherId } } });
    await t.app.inject({ method: 'POST', url: `/v1/messages/conversations/${dmId}/messages`, headers, payload: {} });
    await t.app.inject({ method: 'GET', url: '/v1/messages/conversations', headers });
    await t.app.inject({ method: 'GET', url: '/v1/messages/conversations', headers: t.authed(other) });
    await t.app.inject({ method: 'GET', url: `/v1/messages/conversations/${dmId}`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/messages/conversations/${dmId}/messages`, headers: t.authed(other) });
    await t.app.inject({ method: 'GET', url: '/v1/messages/unread', headers: t.authed(other) });
    await t.app.inject({ method: 'POST', url: `/v1/messages/conversations/${dmId}/read`, headers: t.authed(other), payload: { messageId: dmMessageId } });
    await t.app.inject({ method: 'PUT', url: `/v1/messages/messages/${dmMessageId}/reaction`, headers: t.authed(other), payload: { emoji: '👍' } });
    await t.app.inject({ method: 'PUT', url: `/v1/messages/messages/${dmMessageId}`, headers, payload: { text: 'Изменено' } });
    await t.app.inject({ method: 'GET', url: `/v1/messages/conversations/${dmId}/search?q=${encodeURIComponent('привет')}`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/messages/conversations/${dmId}/messages?until=${dmMessageId}`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/messages/conversations/${dmId}/media?kind=links`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/messages/conversations/${dmId}/media?kind=photos`, headers });
    await t.app.inject({ method: 'PUT', url: `/v1/messages/conversations/${dmId}/mute`, headers, payload: { muted: true } });
    await t.app.inject({ method: 'POST', url: '/v1/messages/files', headers: { ...headers, 'content-type': 'application/octet-stream', 'x-file-type': 'application/pdf' }, payload: Buffer.from('%PDF-1.4') });
    await t.app.inject({ method: 'GET', url: `/v1/messages/files/${dmId}`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/messages/messages/${dmMessageId}`, headers, payload: { forAll: true } });
    await t.app.inject({ method: 'POST', url: `/v1/messages/conversations/${dmId}/clear`, headers });
    await t.app.inject({ method: 'GET', url: '/v1/messages/conversations/not-an-id', headers });
    await t.app.inject({ method: 'POST', url: '/v1/account/sessions/end-others', headers: t.authed(other) });
    // Активные сеансы, жалоба на профиль, поддержка, «Забыли пароль?»
    await t.app.inject({ method: 'GET', url: '/v1/account/sessions', headers });
    await t.app.inject({ method: 'DELETE', url: '/v1/account/sessions/0123456789abcdef0123456789abcdef', headers });
    await t.app.inject({ method: 'POST', url: `/v1/profiles/${otherId}/report`, headers, payload: { reason: 'Спам', details: 'тест' } });
    await t.app.inject({ method: 'POST', url: '/v1/support', headers, payload: { kind: 'support', subject: 'account', text: 'Помогите' } });
    await t.app.inject({ method: 'POST', url: '/v1/auth/password/reset/start', payload: { email: EMAIL } });
    await t.app.inject({ method: 'POST', url: '/v1/auth/password/reset', payload: { email: EMAIL, code: '123456', newPassword: 'newpass123' } });
    // Форум и «Мне нравится»
    await t.verifyAll();
    const topic = await t.app.inject({ method: 'POST', url: '/v1/forum/topics', headers, payload: { category: 'study', title: 'Тема', isQuestion: true } });
    const topicId = topic.json().topicId as string;
    const message = await t.app.inject({ method: 'POST', url: `/v1/forum/topics/${topicId}/messages`, headers, payload: { text: 'сообщение' } });
    const messageId = message.json().messageId as string;
    const liked = await t.app.inject({ method: 'POST', url: `/v1/posts/${postId}/comments`, headers, payload: { text: 'ещё' } });
    await t.app.inject({ method: 'PUT', url: `/v1/posts/comments/${liked.json().commentId}/like`, headers });
    await t.app.inject({ method: 'PUT', url: `/v1/forum/topics/${topicId}/like`, headers });
    await t.app.inject({ method: 'PUT', url: `/v1/forum/messages/${messageId}/like`, headers });
    await t.app.inject({ method: 'PUT', url: `/v1/forum/topics/${topicId}/best`, headers, payload: { messageId } });
    await t.app.inject({ method: 'POST', url: `/v1/forum/topics/${topicId}/report`, headers: t.authed(other), payload: { reason: 'Спам' } });
    await t.app.inject({ method: 'POST', url: `/v1/forum/messages/${messageId}/report`, headers: t.authed(other), payload: { reason: 'Спам' } });
    await t.app.inject({ method: 'GET', url: '/v1/forum/topics', headers });
    await t.app.inject({ method: 'GET', url: `/v1/forum/topics/${topicId}`, headers });
    await t.app.inject({ method: 'POST', url: `/v1/forum/topics/${topicId}/extend`, headers, payload: { lifetime: '14d' } });
    const forumFile = await t.app.inject({ method: 'POST', url: '/v1/forum/files', headers: { ...headers, 'content-type': 'application/octet-stream', 'x-file-type': 'application/pdf', 'x-file-name': 'a.pdf' }, payload: Buffer.from('%PDF-1.4 тест') });
    const forumFileId = forumFile.json().fileId as string;
    await t.app.inject({ method: 'POST', url: `/v1/forum/topics/${topicId}/messages`, headers, payload: { attachments: [{ kind: 'file', id: forumFileId, name: 'a.pdf' }] } });
    await t.app.inject({ method: 'GET', url: `/v1/forum/files/${forumFileId}`, headers });
    await t.app.inject({ method: 'GET', url: '/v1/me/likes', headers });
    await t.app.inject({ method: 'GET', url: `/v1/me/likes/forum_topic/${topicId}`, headers });
    await t.app.inject({ method: 'GET', url: '/v1/me/likes?type=bad', headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/forum/messages/${messageId}/like`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/posts/comments/${liked.json().commentId}/like`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/forum/messages/${messageId}`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/forum/topics/${topicId}/like`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/forum/topics/${topicId}`, headers });
    await t.app.inject({ method: 'GET', url: '/v1/feed?before=x', headers });
    // Афиша
    const [anyAccount] = await t.db.select().from(accounts);
    const [event] = await t.db
      .insert(events)
      .values({ title: 'Событие', category: 'study', startsAt: new Date(Date.now() + 3_600_000), place: 'Корпус', description: '', organizer: '', createdBy: anyAccount!.id, createdAt: new Date() })
      .returning();
    await t.app.inject({ method: 'GET', url: '/v1/events', headers });
    await t.app.inject({ method: 'GET', url: `/v1/events/${event!.id}`, headers });
    await t.app.inject({ method: 'POST', url: `/v1/events/${event!.id}/attend`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/events/${event!.id}/attend`, headers });
    await t.app.inject({ method: 'PUT', url: `/v1/events/${event!.id}/reminder`, headers, payload: { preset: '30m' } });
    await t.app.inject({ method: 'DELETE', url: `/v1/events/${event!.id}/reminder`, headers });
    await t.app.inject({ method: 'PUT', url: `/v1/events/${event!.id}`, headers, payload: { title: 'y' } });
    await t.app.inject({ method: 'DELETE', url: `/v1/events/${event!.id}`, headers });
    await t.app.inject({ method: 'POST', url: '/v1/events', headers, payload: { title: 'x' } });
    await t.app.inject({ method: 'GET', url: '/v1/events/not-an-id', headers });
    // Объявления
    const ad = await t.app.inject({
      method: 'POST',
      url: '/v1/ads',
      headers,
      payload: { type: 'item', title: 'Лампа', price: 500, details: { itemCategory: 'home', itemSubcategory: '0', condition: 'used', meetingPlace: 'campus' }, contact: { phone: '9001234567', messengers: ['telegram'] } },
    });
    const adId = ad.json().adId as string;
    await t.app.inject({ method: 'GET', url: '/v1/ads', headers });
    await t.app.inject({ method: 'GET', url: `/v1/ads?filters=${encodeURIComponent(JSON.stringify({ category: 'items' }))}&q=лампа&sort=cheap`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/ads/${adId}`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/ads/${adId}`, headers: t.authed(other) });
    await t.app.inject({ method: 'POST', url: `/v1/ads/${adId}/report`, headers: t.authed(other), payload: { reason: 'Спам' } });
    await t.app.inject({ method: 'PUT', url: `/v1/ads/${adId}`, headers, payload: { type: 'item', title: 'Лампа настольная', price: null, details: { itemCategory: 'home', itemSubcategory: null, condition: null, meetingPlace: null } } });
    await t.app.inject({ method: 'POST', url: `/v1/ads/${adId}/renew`, headers });
    await t.app.inject({ method: 'POST', url: '/v1/ads', headers, payload: { type: 'job' } });
    await t.app.inject({ method: 'GET', url: '/v1/ads?filters=bad', headers });
    await t.app.inject({ method: 'PUT', url: `/v1/ads/${adId}/favorite`, headers: t.authed(other) });
    await t.app.inject({ method: 'GET', url: '/v1/ads/favorites', headers: t.authed(other) });
    await t.app.inject({ method: 'GET', url: '/v1/ads/mine', headers });
    await t.app.inject({ method: 'GET', url: `/v1/ads/${adId}/stats?days=30`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/ads/${adId}/stats?days=3`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/ads/${adId}/favorite`, headers: t.authed(other) });
    await t.app.inject({ method: 'DELETE', url: `/v1/ads/${adId}`, headers });
    await t.app.inject({ method: 'GET', url: '/v1/ads/not-an-id', headers });
    // Истории
    await t.app.inject({ method: 'GET', url: '/v1/stories', headers });
    await t.app.inject({ method: 'POST', url: '/v1/stories', headers, payload: { type: 'text', text: 'Привет', textBg: 'sand' } });
    await t.app.inject({ method: 'POST', url: '/v1/stories', headers, payload: {} });
    await t.app.inject({ method: 'POST', url: `/v1/stories/${postId}/view`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/stories/${postId}/viewers`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/stories/${postId}/views`, headers });
    await t.app.inject({ method: 'POST', url: `/v1/stories/${postId}/replies`, headers, payload: { text: 'Круто' } });
    await t.app.inject({ method: 'PUT', url: `/v1/stories/${postId}/like`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/stories/${postId}/like`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/stories/${postId}`, headers });
    await t.app.inject({ method: 'POST', url: '/v1/auth/start', payload: { email: EMAIL } });
    await t.app.inject({ method: 'GET', url: '/v1/profile/username-available?username=anya.p', headers });
    await t.app.inject({ method: 'GET', url: '/v1/profile/username-available?username=!', headers });
    await t.app.inject({ method: 'PUT', url: '/v1/profile', headers, payload: { displayName: DISPLAY_NAME, username: 'anya.p', links: ['https://t.me/anya'], privacy: { showBirth: true } } });
    await t.app.inject({ method: 'POST', url: '/v1/auth/guest' });
    await t.app.inject({
      method: 'POST',
      url: '/v1/auth/start',
      payload: { email: 'teacher-anon@example.com', signup: { role: 'teacher', lastName: 'Тайнова', firstName: 'Ольга', patronymic: null, staffId: 'STAFF-777' } },
    });
    await t.app.inject({ method: 'POST', url: '/v1/auth/start', payload: { email: EMAIL, inviteCode: 'NOPE' } });
    await t.app.inject({ method: 'POST', url: '/v1/auth/login', payload: { email: EMAIL, password: 'wrong-pass1' } });
    await t.app.inject({ method: 'POST', url: '/v1/auth/verify', payload: { email: EMAIL, code: '000000' } });
    await t.app.inject({ method: 'POST', url: '/v1/auth/verify', payload: { email: 'плохо', code: '1' } });
    await t.app.inject({ method: 'GET', url: `/v1/nope?email=${EMAIL}` });
    await t.app.inject({ method: 'GET', url: '/v1/rooms/slots', headers });
    const [slot] = await t.db
      .insert(slots)
      .values({ title: 'Комната', startsAt: new Date(Date.now() - 60_000), durationMinutes: 45, createdAt: new Date() })
      .returning();
    const joined = await t.app.inject({ method: 'POST', url: `/v1/rooms/slots/${slot!.id}/join`, headers });
    // Модерация комнат
    const joinedRoomId = joined.json().roomId as string;
    await t.app.inject({ method: 'GET', url: `/v1/rooms/${joinedRoomId}/state`, headers });
    await t.app.inject({ method: 'POST', url: `/v1/rooms/${joinedRoomId}/votes`, headers, payload: { type: 'mute', targetPersonaId: joinedRoomId } });
    await t.app.inject({ method: 'POST', url: `/v1/rooms/votes/${joinedRoomId}/ballot`, headers });
    await t.app.inject({ method: 'PUT', url: `/v1/rooms/me/mutes/${joinedRoomId}`, headers });
    await t.app.inject({ method: 'POST', url: '/v1/rooms/reports', headers, payload: { text: 'жалоба' } });
    await t.app.inject({ method: 'PUT', url: `/v1/rooms/${joined.json().roomId}/hand`, headers });
    await t.app.inject({ method: 'GET', url: `/v1/rooms/${joined.json().roomId}/state`, headers });
    await t.app.inject({ method: 'DELETE', url: `/v1/rooms/${joined.json().roomId}/hand`, headers });
    await t.app.inject({ method: 'POST', url: `/v1/rooms/${joined.json().roomId}/leave`, headers });
    await t.app.inject({ method: 'POST', url: '/v1/rooms/slots/not-an-id/join', headers });
    // Смена почты и пароля: ответы и ошибки (у этого аккаунта пароля нет — тоже ветка с ошибкой)
    await t.app.inject({ method: 'GET', url: '/v1/account/email', headers });
    await t.app.inject({ method: 'POST', url: '/v1/account/email/start', headers, payload: { email: 'anon-new@example.com', password: 'secret123' } });
    await t.app.inject({ method: 'POST', url: '/v1/account/email/start', headers, payload: { email: 'anon-friend@example.com', password: 'secret123' } });
    await t.app.inject({ method: 'POST', url: '/v1/account/email/start', headers, payload: { email: 'плохо', password: '' } });
    await t.app.inject({ method: 'POST', url: '/v1/account/email/verify', headers, payload: { code: '123456' } });
    await t.app.inject({ method: 'PUT', url: '/v1/account/password', headers, payload: { currentPassword: 'secret123', newPassword: 'short' } });
    await t.app.inject({ method: 'PUT', url: '/v1/account/password', headers, payload: { currentPassword: 'secret123', newPassword: 'fresh5678' } });
    await t.app.inject({ method: 'POST', url: '/v1/account/password/setup/start', headers, payload: {} });
    await t.app.inject({ method: 'POST', url: '/v1/account/password/setup', headers, payload: { code: '123456', newPassword: 'fresh5678' } });
    await t.app.inject({ method: 'POST', url: '/v1/account/delete/start', headers, payload: {} });
    await t.app.inject({ method: 'DELETE', url: '/v1/account', headers, payload: { code: '123456' } });
    await t.app.inject({ method: 'GET', url: '/v1/push/config' });
    const subscription = { endpoint: 'https://fcm.googleapis.com/fcm/send/device-1', keys: { p256dh: 'k', auth: 'a' } };
    await t.app.inject({ method: 'POST', url: '/v1/push/subscriptions', headers, payload: subscription });
    await t.app.inject({ method: 'POST', url: '/v1/push/subscriptions', headers, payload: { endpoint: 'https://evil.example/x', keys: subscription.keys } });
    await t.app.inject({ method: 'DELETE', url: '/v1/push/subscriptions', headers, payload: { endpoint: subscription.endpoint } });
    // Уведомления: список, непрочитанные, «прочитано», настройки, устройство телефона
    await t.app.inject({ method: 'GET', url: '/v1/notifications', headers });
    await t.app.inject({ method: 'GET', url: '/v1/notifications?before=плохой', headers });
    await t.app.inject({ method: 'GET', url: '/v1/notifications/unread-count', headers });
    await t.app.inject({ method: 'POST', url: '/v1/notifications/read', headers, payload: { all: true } });
    await t.app.inject({ method: 'GET', url: '/v1/notifications/settings', headers });
    await t.app.inject({ method: 'PUT', url: '/v1/notifications/settings', headers, payload: { pushEnabled: false, pauseHours: 8, types: { post_like: false } } });
    await t.app.inject({ method: 'POST', url: '/v1/push/devices', headers, payload: { platform: 'ios', token: 'ExponentPushToken[anon-device-0001]' } });
    await t.app.inject({ method: 'DELETE', url: '/v1/push/devices', headers, payload: { token: 'ExponentPushToken[anon-device-0001]' } });
  });

  afterAll(async () => {
    await t.close();
  });

  it('ни один ответ не содержит почту, идентификатор аккаунта или сессии', async () => {
    const [account] = await t.db.select().from(accounts);
    const [session] = await t.db.select().from(sessions);
    // Анкета регистрации (фамилия, номер преподавателя) тоже не должна попадать в ответы
    const secrets = [EMAIL, EMAIL.split('@')[0]!, account!.id, account!.emailHash!, account!.emailEncrypted!, session!.id, session!.tokenHash, 'STAFF-777', 'Тайнова'];

    expect(t.responses.length).toBeGreaterThan(10);
    for (const { url, body } of t.responses) {
      // Единственное исключение (решение T118): своя почта владельцу — проверяется отдельным тестом ниже
      if (url === OWN_MAIL_URL) continue;
      for (const secret of secrets) {
        expect(body, `ответ ${url}`).not.toContain(secret);
      }
      expect(body, `ответ ${url}`).not.toMatch(/account_?id|email/i);
    }
  });

  it('свою почту отдаёт только адрес /v1/account/email, только владельцу и без других данных аккаунта', async () => {
    const [account] = await t.db.select().from(accounts);
    const own = t.responses.filter((item) => item.url === OWN_MAIL_URL);
    expect(own).toHaveLength(1);
    expect(JSON.parse(own[0]!.body)).toEqual({ email: EMAIL, hasPassword: false });
    for (const secret of [account!.id, account!.emailHash!, account!.emailEncrypted!]) expect(own[0]!.body).not.toContain(secret);
    // Чужую почту получить нельзя: у адреса нет параметров, без входа — 401
    const anonymous = await t.app.inject({ method: 'GET', url: OWN_MAIL_URL });
    expect(anonymous.statusCode).toBe(401);
    expect(anonymous.body).not.toContain(EMAIL);
  });

  it('серверу звука сообщаются только персона и ник', async () => {
    const [account] = await t.db.select().from(accounts);
    const issued = JSON.stringify(t.voice.tokens);
    expect(t.voice.tokens).toHaveLength(1);
    expect(issued).toContain(NICKNAME);
    for (const secret of [EMAIL, account!.id, account!.emailHash]) expect(issued).not.toContain(secret);
  });

  it('ни один ответ не связывает профиль соцсети с ником комнат', async () => {
    const persona = JSON.parse(t.responses.findLast((item) => item.url === '/v1/rooms/me' && item.body.includes('personaId'))!.body);
    const profile = JSON.parse(t.responses.findLast((item) => item.url === '/v1/profile' && item.body.includes('profileId'))!.body).profile;
    expect(persona.nickname).toBe(NICKNAME);
    expect(profile.displayName).toBe(DISPLAY_NAME);

    const profileMarks = [profile.profileId, profile.publicId, DISPLAY_NAME, 'profileId', 'publicId', 'displayName', 'avatarUrl'];
    const personaMarks = [persona.personaId, NICKNAME, 'personaId', 'nickname'];
    let withProfile = 0;
    let withPersona = 0;
    for (const { url, body } of t.responses) {
      const hasProfile = profileMarks.some((mark) => body.includes(mark));
      const hasPersona = personaMarks.some((mark) => body.includes(mark));
      withProfile += Number(hasProfile);
      withPersona += Number(hasPersona);
      expect(hasProfile && hasPersona, `ответ ${url} содержит и профиль, и персону комнат`).toBe(false);
    }
    // Проверка не пустая: оба вида ответов в прогоне действительно были
    expect(withProfile).toBeGreaterThan(0);
    expect(withPersona).toBeGreaterThan(0);
  });

  it('пропуск на сервер звука не содержит данных профиля', () => {
    expect(JSON.stringify(t.voice.tokens)).not.toContain(DISPLAY_NAME);
  });

  it('данные аккаунта и данные персоны не встречаются в одном ответе', async () => {
    const me = t.responses.findLast((item) => item.url === '/v1/rooms/me' && item.body.includes('personaId'))!;
    const personaId = JSON.parse(me.body).personaId as string;

    const account = t.responses.find((item) => item.url === '/v1/account')!;
    expect(account.body).not.toContain(personaId);
    expect(account.body).not.toContain(NICKNAME);
    expect(Object.keys(JSON.parse(account.body)).sort()).toEqual(['bannedUntil', 'isAdmin', 'role', 'status']);
    expect(Object.keys(JSON.parse(me.body)).sort()).toEqual(['nickname', 'nicknameChangeAvailableAt', 'personaId']);
  });

  it('почта лежит в базе зашифрованной, и расшифровать её можно только ключом', async () => {
    const [account] = await t.db.select().from(accounts);
    expect(JSON.stringify(account)).not.toContain(EMAIL);
    expect(decryptEmail(account!.emailEncrypted!, t.config.emailEncryptionKey)).toBe(EMAIL);
    expect(() => decryptEmail(account!.emailEncrypted!, Buffer.alloc(32, 9))).toThrow();
  });

  it('токен сессии не хранится в базе в открытом виде', async () => {
    const [session] = await t.db.select().from(sessions);
    expect(JSON.stringify(session)).not.toContain(token);
  });
});

describe('устройство кода', () => {
  const srcDir = fileURLToPath(new URL('.', import.meta.url));

  function sourceFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return sourceFiles(path);
      return entry.name.endsWith('.ts') ? [path] : [];
    });
  }

  it('таблицу связи «аккаунт ↔ персона» использует только модуль identity', () => {
    const allowed = ['db/schema/bridge.ts', 'core/identity/index.ts', 'anonymity.test.ts'];
    const offenders = sourceFiles(srcDir)
      .map((path) => relative(srcDir, path))
      .filter((path) => !allowed.includes(path))
      .filter((path) => /personaLinks|persona_links/.test(readFileSync(join(srcDir, path), 'utf8')));
    expect(offenders).toEqual([]);
  });
});
