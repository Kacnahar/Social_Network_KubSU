// «Мне нравится»: запросы к серверу
import { likedItemResponseSchema, likesPageSchema, type LikeTarget, type LikedItem, type LikesFilter, type LikesPage } from '@app/shared';
import { request } from '../../lib/api';

export const getMyLikes = (token: string, filter: LikesFilter, cursor?: string | null): Promise<LikesPage> =>
  request(`/me/likes?type=${filter}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, likesPageSchema, { token });

// Существует ли ещё оригинал (если удалён — сервер отвечает not_found)
export const getMyLike = (token: string, type: LikeTarget, id: string): Promise<LikedItem> =>
  request(`/me/likes/${type}/${encodeURIComponent(id)}`, likedItemResponseSchema, { token }).then((response) => response.item);
