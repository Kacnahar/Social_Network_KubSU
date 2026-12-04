// Модуль «Форум»: запросы к серверу
import {
  forumMessageSchema,
  forumThreadSchema,
  forumTopicSchema,
  forumTopicsResponseSchema,
  likeResponseSchema,
  okResponseSchema,
  type CreateForumMessageRequest,
  type CreateForumTopicRequest,
  type ForumMessage,
  type ForumThread,
  type ForumTopic,
  type LikeResponse,
} from '@app/shared';
import { request } from '../../lib/api';

const id = encodeURIComponent;

export const getForumTopics = (token: string): Promise<ForumTopic[]> => request('/forum/topics', forumTopicsResponseSchema, { token }).then((response) => response.topics);

export const getForumThread = (token: string, topicId: string): Promise<ForumThread> => request(`/forum/topics/${id(topicId)}`, forumThreadSchema, { token });

export const createForumTopic = (token: string, body: CreateForumTopicRequest): Promise<ForumTopic> => request('/forum/topics', forumTopicSchema, { method: 'POST', token, body });

export const deleteForumTopic = (token: string, topicId: string) => request(`/forum/topics/${id(topicId)}`, okResponseSchema, { method: 'DELETE', token });

export const addForumMessage = (token: string, topicId: string, body: CreateForumMessageRequest): Promise<ForumMessage> =>
  request(`/forum/topics/${id(topicId)}/messages`, forumMessageSchema, { method: 'POST', token, body });

export const deleteForumMessage = (token: string, messageId: string) => request(`/forum/messages/${id(messageId)}`, okResponseSchema, { method: 'DELETE', token });

export const setForumBest = (token: string, topicId: string, messageId: string | null) =>
  request(`/forum/topics/${id(topicId)}/best`, okResponseSchema, { method: 'PUT', token, body: { messageId } });

export const setForumTopicLike = (token: string, topicId: string, liked: boolean): Promise<LikeResponse> =>
  request(`/forum/topics/${id(topicId)}/like`, likeResponseSchema, { method: liked ? 'PUT' : 'DELETE', token });

export const setForumMessageLike = (token: string, messageId: string, liked: boolean): Promise<LikeResponse> =>
  request(`/forum/messages/${id(messageId)}/like`, likeResponseSchema, { method: liked ? 'PUT' : 'DELETE', token });
