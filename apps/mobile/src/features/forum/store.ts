// Форум на экране: копия того, что пришло с сервера. Темы и открытая тема общие для всех экранов форума,
// поэтому лайк или новое сообщение сразу видны и в списке, и внутри темы. Открытая тема получает новое сразу
// по живому соединению (live.ts), а раз в минуту ещё и перечитывается — на случай, если соединение пропало.

import type { ForumLifetime, ForumLiveEvent, ForumMessage, ForumTopic } from '@app/shared';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ApiError, mediaUrl, uploadMedia } from '../../lib/api';
import { readPhoto } from '../../lib/photo';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { showToast } from '../../ui/toastStore';
import { fromServer, uploadAttachment, type Attachment } from './attachments';
import * as api from './api';
import { type ForumCategory, type Reply, type Topic } from './forum';
import { useForumEvents } from './live';

// Запасное перечитывание открытой темы (основное — живое соединение)
const REFRESH_MS = 60_000;

// canCreateTopic — может ли человек создать тему (подтверждённый студент, преподаватель, админ); говорит сервер
type State = { owner: string; topics: Topic[]; threads: Record<string, Reply[]>; canCreateTopic: boolean };
let state: State = { owner: '', topics: [], threads: {}, canCreateTopic: false };
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
};
const useStore = () => useSyncExternalStore(subscribe, () => state, () => state);

// Другой аккаунт — чужие «мне нравится» и права не должны остаться от прежнего
const own = (token: string) => {
  if (state.owner !== token) set({ owner: token, topics: [], threads: {}, canCreateTopic: false });
};

const roleOf = (role: string) => (role === 'teacher' ? ('teacher' as const) : ('student' as const));

export const toTopic = (dto: ForumTopic): Topic => ({
  topicId: dto.topicId,
  category: dto.category,
  title: dto.title,
  text: dto.text,
  author: dto.author.displayName,
  authorId: dto.author.profileId,
  authorRole: roleOf(dto.author.role),
  authorAvatar: dto.author.avatarUrl,
  photos: dto.photos.map((photo) => mediaUrl(photo.url) as string),
  pinned: dto.pinned,
  isQuestion: dto.isQuestion,
  bestReplyId: dto.bestMessageId,
  likes: dto.likeCount,
  likedByMe: dto.likedByMe,
  replies: dto.messageCount,
  createdAt: dto.createdAt,
  closesAt: dto.closesAt,
  deletesAt: dto.deletesAt,
  canDelete: dto.canDelete,
  canExtend: dto.canExtend,
});

const toReply = (dto: ForumMessage): Reply => {
  const attachments = dto.attachments.map(fromServer);
  return {
    replyId: dto.messageId,
    topicId: dto.topicId,
    parentId: dto.parentId,
    author: dto.author.displayName,
    authorId: dto.author.profileId,
    authorRole: roleOf(dto.author.role),
    authorAvatar: dto.author.avatarUrl,
    text: dto.text,
    likes: dto.likeCount,
    likedByMe: dto.likedByMe,
    canDelete: dto.canDelete,
    ...(attachments.length > 0 ? { attachments } : {}),
    ...(dto.fromBlocked ? { fromBlocked: true } : {}),
    createdAt: dto.createdAt,
  };
};

const putTopic = (topic: Topic) => set({ topics: state.topics.some((item) => item.topicId === topic.topicId) ? state.topics.map((item) => (item.topicId === topic.topicId ? topic : item)) : [topic, ...state.topics] });
const patchTopic = (topicId: string, patch: (topic: Topic) => Topic) => set({ topics: state.topics.map((item) => (item.topicId === topicId ? patch(item) : item)) });
const patchReplies = (topicId: string, patch: (replies: Reply[]) => Reply[]) => set({ threads: { ...state.threads, [topicId]: patch(state.threads[topicId] ?? []) } });

function dropTopic(topicId: string) {
  const threads = { ...state.threads };
  delete threads[topicId];
  set({ topics: state.topics.filter((item) => item.topicId !== topicId), threads });
}

// Все темы (для разделов и поиска); перечитываются при каждом возвращении на экран
export function useTopics(): Topic[] {
  const { token } = useSignedIn();
  const fail = useFail();
  useFocusEffect(
    useCallback(() => {
      own(token);
      api
        .getForumTopics(token)
        .then((response) => state.owner === token && set({ topics: response.topics.map(toTopic), canCreateTopic: response.canCreateTopic }))
        .catch(async (caught) => {
          const message = await fail(caught);
          if (message !== null) showToast(message);
        });
    }, [token, fail]),
  );
  return useStore().topics;
}

// Может ли человек создать тему (после загрузки списка тем)
export const useCanCreateTopic = (): boolean => useStore().canCreateTopic;

// Новое сообщение в открытой теме: добавить, если его ещё нет (своё уже добавлено после отправки)
function addReply(topicId: string, reply: Reply) {
  if ((state.threads[topicId] ?? []).some((item) => item.replyId === reply.replyId)) return;
  patchReplies(topicId, (replies) => [...replies, reply]);
  patchTopic(topicId, (topic) => ({ ...topic, replies: topic.replies + 1 }));
}

function removeReply(topicId: string, messageId: string) {
  if (!(state.threads[topicId] ?? []).some((item) => item.replyId === messageId)) return;
  patchReplies(topicId, (replies) => replies.filter((item) => item.replyId !== messageId));
  patchTopic(topicId, (topic) => ({ ...topic, replies: Math.max(0, topic.replies - 1), bestReplyId: topic.bestReplyId === messageId ? null : topic.bestReplyId }));
}

export type ThreadStatus = 'loading' | 'ready' | 'missing' | 'error';

export function useThread(topicId: string) {
  const { token } = useSignedIn();
  const fail = useFail();
  const [status, setStatus] = useState<ThreadStatus>('loading');
  const [message, setMessage] = useState<string | null>(null);
  const store = useStore();

  const load = useCallback(async () => {
    own(token);
    try {
      const thread = await api.getForumThread(token, topicId);
      if (state.owner !== token) return;
      putTopic(toTopic(thread.topic));
      patchReplies(topicId, () => thread.messages.map(toReply));
      setStatus('ready');
    } catch (caught) {
      if (caught instanceof ApiError && (caught.code === 'not_found' || caught.code === 'validation_error')) {
        dropTopic(topicId);
        setStatus('missing');
        return;
      }
      const text = await fail(caught);
      if (text === null) return;
      setMessage(text);
      // Фоновое обновление не должно закрывать уже открытую тему
      setStatus((current) => (current === 'ready' ? current : 'error'));
    }
  }, [token, topicId, fail]);

  useEffect(() => {
    setStatus('loading');
  }, [topicId]);
  useFocusEffect(
    useCallback(() => {
      void load();
      const timer = setInterval(() => void load(), REFRESH_MS);
      return () => clearInterval(timer);
    }, [load]),
  );

  // Живое соединение: новое появляется сразу у всех, кто открыл тему
  const connected = useRef(false);
  useForumEvents(topicId, token, status === 'ready', (event: ForumLiveEvent) => {
    if (state.owner !== token) return;
    if (event.type === 'ready') {
      // Переподключились — могли что-то пропустить
      if (connected.current) void load();
      connected.current = true;
    } else if (event.type === 'message_added') addReply(topicId, toReply(event.message));
    else if (event.type === 'message_removed') removeReply(topicId, event.messageId);
    else if (event.type === 'topic_changed') void load();
    else if (event.type === 'topic_removed') {
      dropTopic(topicId);
      setStatus('missing');
    }
  });

  return { status, message, reload: load, topic: store.topics.find((item) => item.topicId === topicId), replies: store.threads[topicId] ?? NO_REPLIES };
}

const NO_REPLIES: Reply[] = [];

// ——— Действия. Ошибку показываем уведомлением; true — получилось ———

export function useForumActions() {
  const { token } = useSignedIn();
  const fail = useFail();
  const run = useCallback(
    async (work: () => Promise<void>): Promise<boolean> => {
      try {
        await work();
        return true;
      } catch (caught) {
        const message = await fail(caught);
        if (message !== null) showToast(message);
        return false;
      }
    },
    [fail],
  );

  return {
    publishTopic: (input: { category: ForumCategory; title: string; text: string; isQuestion: boolean; photos: string[]; lifetime: ForumLifetime }) =>
      run(async () => {
        const photoMediaIds: string[] = [];
        for (const uri of input.photos) photoMediaIds.push((await uploadMedia(token, 'forum', await readPhoto(uri))).mediaId);
        putTopic(toTopic(await api.createForumTopic(token, { category: input.category, title: input.title, text: input.text, isQuestion: input.isQuestion, photoMediaIds, lifetime: input.lifetime })));
      }),
    removeTopic: (topicId: string) =>
      run(async () => {
        await api.deleteForumTopic(token, topicId);
        dropTopic(topicId);
      }),
    sendMessage: (topicId: string, text: string, parentId: string | null, attachments: Attachment[]) =>
      run(async () => {
        // Сначала загружаем вложения (фото и файлы), потом отправляем сообщение со ссылками на них
        const refs = [];
        for (const item of attachments) refs.push(await uploadAttachment(token, item));
        const created = await api.addForumMessage(token, topicId, { text, parentId, attachments: refs });
        addReply(topicId, toReply(created));
      }),
    removeMessage: (topicId: string, messageId: string) =>
      run(async () => {
        await api.deleteForumMessage(token, messageId);
        removeReply(topicId, messageId);
      }),
    extendTopic: (topicId: string, lifetime: ForumLifetime) =>
      run(async () => {
        putTopic(toTopic(await api.extendForumTopic(token, topicId, lifetime)));
      }),
    markBest: (topicId: string, messageId: string | null) =>
      run(async () => {
        await api.setForumBest(token, topicId, messageId);
        patchTopic(topicId, (topic) => ({ ...topic, bestReplyId: messageId }));
      }),
    likeTopic: (topic: Topic) =>
      run(async () => {
        const result = await api.setForumTopicLike(token, topic.topicId, !topic.likedByMe);
        patchTopic(topic.topicId, (item) => ({ ...item, likes: result.likeCount, likedByMe: result.likedByMe }));
      }),
    likeMessage: (reply: Reply) =>
      run(async () => {
        const result = await api.setForumMessageLike(token, reply.replyId, !reply.likedByMe);
        patchReplies(reply.topicId, (replies) => replies.map((item) => (item.replyId === reply.replyId ? { ...item, likes: result.likeCount, likedByMe: result.likedByMe } : item)));
      }),
  };
}
