// Модуль «Личные сообщения»: запросы к серверу
import {
  API_PREFIX,
  conversationSchema,
  conversationsPageSchema,
  directMessageSchema,
  messageMediaPageSchema,
  messageSearchResponseSchema,
  messagesPageSchema,
  messagesUnreadSchema,
  okResponseSchema,
  uploadMessageFileResponseSchema,
  type Conversation,
  type ConversationsPage,
  type DirectMessage,
  type MessageMediaKind,
  type MessageMediaPage,
  type MessageSearchResponse,
  type MessagesPage,
  type SendMessageRequest,
  type UploadMessageFileResponse,
} from '@app/shared';
import { API_URL, ApiError, request, UPLOAD_TIMEOUT_MS } from '../../lib/api';
import { t } from '../../i18n';

const id = encodeURIComponent;
const page = (before?: string | null) => (before ? `?before=${id(before)}` : '');

export const getConversations = (token: string, before?: string | null): Promise<ConversationsPage> => request(`/messages/conversations${page(before)}`, conversationsPageSchema, { token });

export const getConversation = (token: string, conversationId: string): Promise<Conversation> => request(`/messages/conversations/${id(conversationId)}`, conversationSchema, { token });

// Открыть (или создать) переписку с человеком
export const openConversation = (token: string, profileId: string): Promise<Conversation> => request('/messages/conversations', conversationSchema, { method: 'POST', token, body: { profileId } });

export const getMessages = (token: string, conversationId: string, before?: string | null): Promise<MessagesPage> =>
  request(`/messages/conversations/${id(conversationId)}/messages${page(before)}`, messagesPageSchema, { token });

// Догрузить разом все сообщения старше курсора вплоть до этого (к нему ведёт поиск)
export const getMessagesUntil = (token: string, conversationId: string, before: string | null, until: string): Promise<MessagesPage> =>
  request(`/messages/conversations/${id(conversationId)}/messages?${before ? `before=${id(before)}&` : ''}until=${id(until)}`, messagesPageSchema, { token, timeoutMs: 20_000 });

// Поиск по тексту сообщений переписки: совпадения от новых к старым
export const searchMessages = (token: string, conversationId: string, query: string): Promise<MessageSearchResponse> =>
  request(`/messages/conversations/${id(conversationId)}/search?q=${id(query)}`, messageSearchResponseSchema, { token });

export const sendMessage = (token: string, conversationId: string, body: SendMessageRequest): Promise<DirectMessage> =>
  request(`/messages/conversations/${id(conversationId)}/messages`, directMessageSchema, { method: 'POST', token, body, timeoutMs: 15_000 });

export const editMessage = (token: string, messageId: string, text: string): Promise<DirectMessage> => request(`/messages/messages/${id(messageId)}`, directMessageSchema, { method: 'PUT', token, body: { text } });

export const deleteMessage = (token: string, messageId: string, forAll: boolean) => request(`/messages/messages/${id(messageId)}`, okResponseSchema, { method: 'DELETE', token, body: { forAll } });

export const reactToMessage = (token: string, messageId: string, emoji: string | null): Promise<DirectMessage> =>
  request(`/messages/messages/${id(messageId)}/reaction`, directMessageSchema, { method: 'PUT', token, body: { emoji } });

export const markRead = (token: string, conversationId: string, messageId: string) =>
  request(`/messages/conversations/${id(conversationId)}/read`, okResponseSchema, { method: 'POST', token, body: { messageId } });

export const setMuted = (token: string, conversationId: string, muted: boolean) => request(`/messages/conversations/${id(conversationId)}/mute`, okResponseSchema, { method: 'PUT', token, body: { muted } });

export const clearHistory = (token: string, conversationId: string) => request(`/messages/conversations/${id(conversationId)}/clear`, okResponseSchema, { method: 'POST', token });

export const getUnread = (token: string): Promise<number> => request('/messages/unread', messagesUnreadSchema, { token }).then((response) => response.count);

export const getMedia = (token: string, conversationId: string, kind: MessageMediaKind, before?: string | null): Promise<MessageMediaPage> =>
  request(`/messages/conversations/${id(conversationId)}/media?kind=${kind}${before ? `&before=${id(before)}` : ''}`, messageMediaPageSchema, { token });

// Файл: байты как есть, тип и имя — в заголовках
export const uploadFile = (token: string, blob: Blob, name: string, mime: string): Promise<UploadMessageFileResponse> =>
  request('/messages/files', uploadMessageFileResponseSchema, {
    method: 'POST',
    token,
    rawBody: { data: blob, contentType: 'application/octet-stream' },
    headers: { 'x-file-type': mime, 'x-file-name': encodeURIComponent(name) },
    timeoutMs: UPLOAD_TIMEOUT_MS,
  });

// Скачать файл (только участник переписки): возвращает байты
export async function downloadFile(token: string, fileId: string): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${API_PREFIX}/messages/files/${id(fileId)}`, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS) });
  } catch {
    throw new ApiError('network_error', t('errors.client.network'));
  }
  if (!response.ok) throw new ApiError(response.status === 404 ? 'not_found' : 'internal_error', t('messages.file.downloadError'));
  return response.blob();
}

// Адрес живого соединения: тот же сервер, но ws:// / wss://
export const socketUrl = (): string => `${API_URL.replace(/^http/, 'ws')}${API_PREFIX}/messages/ws`;
