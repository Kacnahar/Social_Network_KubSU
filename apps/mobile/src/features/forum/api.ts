// Модуль «Форум»: запросы к серверу
import {
  API_PREFIX,
  uploadForumFileResponseSchema,
  type ForumLifetime,
  type UploadForumFileResponse,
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
import { API_URL, ApiError, request, UPLOAD_TIMEOUT_MS } from '../../lib/api';
import { t } from '../../i18n';

const id = encodeURIComponent;

// Темы и может ли смотрящий создать свою (подтверждённый студент, преподаватель, админ)
export const getForumTopics = (token: string): Promise<{ topics: ForumTopic[]; canCreateTopic: boolean }> => request('/forum/topics', forumTopicsResponseSchema, { token });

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

// Продлить таймер темы (автор или админ)
export const extendForumTopic = (token: string, topicId: string, lifetime: ForumLifetime): Promise<ForumTopic> =>
  request(`/forum/topics/${id(topicId)}/extend`, forumTopicSchema, { method: 'POST', token, body: { lifetime } });

// Файл по скрепке: байты как есть, тип и имя — в заголовках
export const uploadForumFile = (token: string, blob: Blob, name: string, mime: string): Promise<UploadForumFileResponse> =>
  request('/forum/files', uploadForumFileResponseSchema, {
    method: 'POST',
    token,
    rawBody: { data: blob, contentType: 'application/octet-stream' },
    headers: { 'x-file-type': mime, 'x-file-name': encodeURIComponent(name) },
    timeoutMs: UPLOAD_TIMEOUT_MS,
  });

// Скачать файл из сообщения (только вошедшим, кто видит тему)
export async function downloadForumFile(token: string, fileId: string): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${API_PREFIX}/forum/files/${id(fileId)}`, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS) });
  } catch {
    throw new ApiError('network_error', t('errors.client.network'));
  }
  if (!response.ok) throw new ApiError(response.status === 404 ? 'not_found' : 'internal_error', t('catalog.forum.file.downloadError'));
  return response.blob();
}

// Адрес живой темы: тот же сервер, но ws:// / wss://
export const forumLiveUrl = (topicId: string, baseUrl: string = API_URL): string => `${baseUrl.replace(/^http/, 'ws')}${API_PREFIX}/forum/topics/${id(topicId)}/live`;
