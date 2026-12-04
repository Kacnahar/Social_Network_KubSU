// Блокировка пользователей: запросы к серверу
import { blockResponseSchema, blockedPageSchema, type BlockedPage } from '@app/shared';
import { request } from '../../lib/api';

const id = encodeURIComponent;

export const blockUser = (token: string, profileId: string): Promise<boolean> =>
  request(`/users/${id(profileId)}/block`, blockResponseSchema, { method: 'POST', token }).then((response) => response.blocked);

export const unblockUser = (token: string, profileId: string): Promise<boolean> =>
  request(`/users/${id(profileId)}/block`, blockResponseSchema, { method: 'DELETE', token }).then((response) => response.blocked);

export const getBlocked = (token: string, cursor?: string | null): Promise<BlockedPage> =>
  request(`/me/blocked${cursor ? `?cursor=${id(cursor)}` : ''}`, blockedPageSchema, { token });
