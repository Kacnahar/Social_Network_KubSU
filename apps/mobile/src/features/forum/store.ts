// Форум на экране: копия того, что пришло с сервера. Темы и открытая тема общие для всех экранов форума,
// поэтому лайк или новое сообщение сразу видны и в списке, и внутри темы.

import type { ForumMessage, ForumTopic } from '@app/shared';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { ApiError, mediaUrl, uploadMedia } from '../../lib/api';
import { readPhoto } from '../../lib/photo';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { showToast } from '../../ui/toastStore';
import type { Attachment } from './attachments';
import * as api from './api';
import { attachmentPlaceholder, type ForumCategory, type Reply, type Topic } from './forum';

// Как часто открытая тема спрашивает у сервера новые сообщения
const REFRESH_MS = 10_000;

type State = { owner: string; topics: Topic[]; threads: Record<string, Reply[]> };
let state: State = { owner: '', topics: [], threads: {} };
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
  if (state.owner !== token) set({ owner: token, topics: [], threads: {} });
};

// Вложения сообщений сервер пока не хранит: они живут в памяти приложения
const attachmentsById = new Map<string, Attachment[]>();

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
  canDelete: dto.canDelete,
});

const toReply = (dto: ForumMessage): Reply => {
  const attachments = attachmentsById.get(dto.messageId);
  return {
    replyId: dto.messageId,
    topicId: dto.topicId,
    parentId: dto.parentId,
    author: dto.author.displayName,
    authorId: dto.author.profileId,
    authorRole: roleOf(dto.author.role),
    authorAvatar: dto.author.avatarUrl,
    // Сообщение из одних вложений уходит на сервер с текстом-заглушкой — рядом с самими вложениями он не нужен
    text: attachments && dto.text === attachmentPlaceholder() ? '' : dto.text,
    likes: dto.likeCount,
    likedByMe: dto.likedByMe,
    canDelete: dto.canDelete,
    ...(attachments ? { attachments } : {}),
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
        .then((topics) => state.owner === token && set({ topics: topics.map(toTopic) }))
        .catch(async (caught) => {
          const message = await fail(caught);
          if (message !== null) showToast(message);
        });
    }, [token, fail]),
  );
  return useStore().topics;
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
    publishTopic: (input: { category: ForumCategory; title: string; text: string; isQuestion: boolean; photos: string[] }) =>
      run(async () => {
        const photoMediaIds: string[] = [];
        for (const uri of input.photos) photoMediaIds.push((await uploadMedia(token, 'forum', await readPhoto(uri))).mediaId);
        putTopic(toTopic(await api.createForumTopic(token, { category: input.category, title: input.title, text: input.text, isQuestion: input.isQuestion, photoMediaIds })));
      }),
    removeTopic: (topicId: string) =>
      run(async () => {
        await api.deleteForumTopic(token, topicId);
        dropTopic(topicId);
      }),
    sendMessage: (topicId: string, text: string, parentId: string | null, attachments: Attachment[]) =>
      run(async () => {
        const created = await api.addForumMessage(token, topicId, { text: text || attachmentPlaceholder(), parentId });
        if (attachments.length > 0) attachmentsById.set(created.messageId, attachments);
        patchReplies(topicId, (replies) => [...replies.filter((item) => item.replyId !== created.messageId), toReply(created)]);
        patchTopic(topicId, (topic) => ({ ...topic, replies: topic.replies + 1 }));
      }),
    removeMessage: (topicId: string, messageId: string) =>
      run(async () => {
        await api.deleteForumMessage(token, messageId);
        patchReplies(topicId, (replies) => replies.filter((item) => item.replyId !== messageId));
        patchTopic(topicId, (topic) => ({ ...topic, replies: Math.max(0, topic.replies - 1), bestReplyId: topic.bestReplyId === messageId ? null : topic.bestReplyId }));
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
