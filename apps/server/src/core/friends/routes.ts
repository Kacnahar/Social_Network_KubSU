// Адреса друзей. Дружить могут студент и преподаватель (право 'react'), гость — нет.

import { API_PREFIX, type FriendRequests, type FriendsList, type FriendshipResponse, type Mentionable } from '@app/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import type { Db } from '../../db/client';
import { authenticate } from '../auth/service';
import { findProfileId, requireProfile } from '../profile/service';
import { isBlockedEitherWay, userNotFound } from '../blocks/service';
import { notifySafely, removeFriendRequestNotification, removeFriendshipNotifications } from '../notifications/service';
import { perMinuteLimit } from '../rateLimit';
import { befriend, canSeeFriends, friendshipOf, friendshipsWith, profileExists, listFriends, listMentionable, listRequests, privateAccount, unfriend } from './service';

const idParam = z.uuid();

export function registerFriendsRoutes(app: FastifyInstance, { db }: { db: Db }): void {
  const accountOf = async (request: FastifyRequest) => (await authenticate(db, request.headers.authorization)).accountId;
  const me = async (request: FastifyRequest) => requireProfile(db, await accountOf(request), 'react');

  app.get(`${API_PREFIX}/friends`, async (request): Promise<FriendsList> => ({ friends: await listFriends(db, (await me(request)).profileId) }));

  app.get(`${API_PREFIX}/friends/requests`, async (request): Promise<FriendRequests> => ({ requests: await listRequests(db, (await me(request)).profileId) }));

  const friendLimit = perMinuteLimit(30);
  app.put<{ Params: { profileId: string } }>(`${API_PREFIX}/friends/:profileId`, async (request): Promise<FriendshipResponse> => {
    const self = await requireProfile(db, await accountOf(request), 'react', 'new');
    // Цикл «заявка — отзыв» не должен засыпать человека уведомлениями
    friendLimit(self.profileId);
    const target = idParam.parse(request.params.profileId);
    const before = await friendshipOf(db, self.profileId, target);
    const friendship = await befriend(db, self.profileId, target, new Date());
    // Новая заявка — уведомление адресату; принял встречную — уведомление тому, кто звал
    if (friendship === 'outgoing' && before !== 'outgoing') {
      await notifySafely(db, { type: 'friend_request', recipientProfileId: target, actorProfileId: self.profileId, targetId: self.profileId });
    } else if (friendship === 'friends' && before === 'incoming') {
      await removeFriendRequestNotification(db, target, self.profileId);
      await notifySafely(db, { type: 'friend_accept', recipientProfileId: target, actorProfileId: self.profileId, targetId: self.profileId });
    }
    return { friendship };
  });

  app.delete<{ Params: { profileId: string } }>(`${API_PREFIX}/friends/:profileId`, async (request): Promise<FriendshipResponse> => {
    const self = (await me(request)).profileId;
    const target = idParam.parse(request.params.profileId);
    const before = await friendshipOf(db, self, target);
    const friendship = await unfriend(db, self, target);
    // Отозванная или отклонённая заявка — уведомление о ней больше не нужно
    if (before === 'outgoing') await removeFriendRequestNotification(db, self, target);
    if (before === 'incoming') await removeFriendRequestNotification(db, target, self);
    // Удалили из друзей — убираем «заявку приняли»; уведомления об удалении нет
    if (before === 'friends') await removeFriendshipNotifications(db, self, target);
    return { friendship };
  });

  // Друзья другого человека: у закрытого аккаунта — только его друзьям
  app.get<{ Params: { profileId: string } }>(`${API_PREFIX}/profiles/:profileId/friends`, async (request): Promise<FriendsList> => {
    const viewer = await findProfileId(db, await accountOf(request));
    const owner = idParam.parse(request.params.profileId);
    // Нет профиля или блокировка в любую сторону — одинаковое «не найдено»
    if (!(await profileExists(db, owner)) || (await isBlockedEitherWay(db, viewer, owner))) throw userNotFound();
    if (!(await canSeeFriends(db, viewer, owner))) throw privateAccount();
    const friends = await listFriends(db, owner, viewer);
    const mine = await friendshipsWith(db, viewer, friends.map((friend) => friend.profileId));
    return { friends: friends.map((friend) => ({ ...friend, friendship: mine.get(friend.profileId) ?? 'none' })) };
  });

  // Подсказки при вводе @
  app.get<{ Querystring: { q?: string } }>(`${API_PREFIX}/profiles/mentionable`, async (request): Promise<Mentionable> => {
    const self = await me(request);
    const q = z.string().max(50).default('').parse(request.query.q);
    return { people: await listMentionable(db, self.profileId, q) };
  });
}
