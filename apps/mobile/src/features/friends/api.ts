// Друзья: запросы к серверу
import { friendRequestsSchema, friendshipResponseSchema, friendsListSchema, mentionableSchema, type FriendItem, type Friendship } from '@app/shared';
import { request } from '../../lib/api';

const id = encodeURIComponent;

export const getFriends = (token: string): Promise<FriendItem[]> => request('/friends', friendsListSchema, { token }).then((response) => response.friends);

export const getFriendRequests = (token: string): Promise<FriendItem[]> => request('/friends/requests', friendRequestsSchema, { token }).then((response) => response.requests);

// Отправить заявку; если человек уже звал меня — сразу дружба
export const addFriend = (token: string, profileId: string): Promise<Friendship> =>
  request(`/friends/${id(profileId)}`, friendshipResponseSchema, { method: 'PUT', token }).then((response) => response.friendship);

// Удалить из друзей, отменить свою заявку или отклонить чужую
export const removeFriend = (token: string, profileId: string): Promise<Friendship> =>
  request(`/friends/${id(profileId)}`, friendshipResponseSchema, { method: 'DELETE', token }).then((response) => response.friendship);

export const getProfileFriends = (token: string, profileId: string): Promise<FriendItem[]> =>
  request(`/profiles/${id(profileId)}/friends`, friendsListSchema, { token }).then((response) => response.friends);

// Подсказки при вводе @: только те, кого мне можно отметить
export const getMentionable = (token: string, q: string) => request(`/profiles/mentionable?q=${id(q)}`, mentionableSchema, { token }).then((response) => response.people);
