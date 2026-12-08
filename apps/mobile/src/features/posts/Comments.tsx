import { COMMENT_TEXT_MAX, type Comment, type CommentThread } from '@app/shared';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ActivityIndicator, Animated, Easing, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { GifPreview, GifSheet } from '../gif/GifPicker';
import { toServerGif, type Gif } from '../gif/gifs';
import { formatPostTime } from '../../lib/relativeTime';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { Avatar } from '../../ui/Avatar';
import { Button, ErrorText, noOutline } from '../../ui/components';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { CommentButton, LikeButton } from '../../ui/ActionButtons';
import { BlockIcon, CloseIcon, DotsIcon, FlagIcon, GifIcon, SendIcon, TrashIcon } from '../../ui/icons';
import { useNickname } from '../../ui/nicknameStore';
import { Popover, PopoverItem, PopoverSeparator, useAnchor, type Rect } from '../../ui/Popover';
import { showToast } from '../../ui/toastStore';
import { type, useColors, useReduceMotion } from '../../ui/theme';
import { GIF_PLACEHOLDER, rememberCommentGif, useCommentGif, visibleCommentText } from './commentGifs';
import { addComment, deleteComment, getCommentReplies, getComments, reportComment, setCommentLike } from './api';
import { useCommentEvents } from './live';
import { ancestorsOf, buildTree, parentOfComment, rememberReply, visibleReplies, withoutBlocked, type TreeNode } from './commentThreads';
import { useBlockedIds } from '../blocks/store';
import { useBlockAction } from '../blocks/useBlockAction';
import { t } from '../../i18n';

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  // comments — все загруженные комментарии и ответы одним списком (дерево собирает buildTree);
  // replyCursors — по номеру верхнего комментария: откуда продолжать его ветку (нет записи — ветка загружена целиком)
  | { status: 'ready'; comments: Comment[]; nextCursor: string | null; replyCursors: Record<string, string> };

// Номер верхнего комментария ветки
const rootOf = (comment: Comment) => comment.rootId ?? comment.commentId;

// Запоминает связи «ответ → комментарий», пришедшие с сервера
const remember = (comments: readonly Comment[]) => {
  for (const comment of comments) if (comment.parentId) rememberReply(comment.commentId, comment.parentId);
};

// Порция с сервера (верхние комментарии с началом веток) → плоский список и места продолжения веток
function flatten(threads: readonly CommentThread[]): { comments: Comment[]; replyCursors: Record<string, string> } {
  const comments: Comment[] = [];
  const replyCursors: Record<string, string> = {};
  for (const { replies, repliesCursor, ...root } of threads) {
    comments.push(root, ...replies);
    if (repliesCursor) replyCursors[root.commentId] = repliesCursor;
  }
  remember(comments);
  return { comments, replyCursors };
}

// Добавляет к списку только то, чего в нём ещё нет (свой только что отправленный комментарий может прийти и с сервера)
// Порядок всегда по времени, как на сервере: комментарий, пришедший «вживую», встаёт на своё место
const merge = (current: readonly Comment[], incoming: readonly Comment[]): Comment[] => {
  const known = new Set(current.map((comment) => comment.commentId));
  const fresh = incoming.filter((comment) => !known.has(comment.commentId));
  if (fresh.length === 0) return [...current];
  const order = (a: Comment, b: Comment) => (a.createdAt === b.createdAt ? (a.commentId < b.commentId ? -1 : 1) : a.createdAt < b.createdAt ? -1 : 1);
  return [...current, ...fresh].sort(order);
};

// Список после удаления комментария — так же, как это делает сервер: комментарий с ответами остаётся
// «заглушкой», без ответов — исчезает, а опустевшая «заглушка» над ним исчезает следом
function withoutComment(comments: readonly Comment[], commentId: string): Comment[] {
  const target = comments.find((comment) => comment.commentId === commentId);
  if (!target) return [...comments];
  const hasReplies = target.replyCount > 0 || comments.some((comment) => comment.parentId === commentId);
  if (hasReplies) {
    return comments.map((comment) =>
      comment.commentId === commentId ? { ...comment, deleted: true, author: null, text: '', gif: null, canDelete: false, isPostAuthor: false } : comment,
    );
  }
  let list = comments.filter((comment) => comment.commentId !== commentId);
  let parentId = target.parentId;
  while (parentId) {
    const id = parentId;
    const parent = list.find((comment) => comment.commentId === id);
    if (!parent) break;
    const replyCount = Math.max(0, parent.replyCount - 1);
    if (parent.deleted && replyCount === 0) {
      list = list.filter((comment) => comment.commentId !== id);
      parentId = parent.parentId;
    } else {
      list = list.map((comment) => (comment.commentId === id ? { ...comment, replyCount } : comment));
      break;
    }
  }
  return list;
}

// Комментарии одного поста: загрузка, отправка, ответ. Список и поле ввода рисуются отдельно,
// потому что поле закреплено внизу экрана, а список прокручивается вместе с постом
export function useComments(postId: string, onCountChange: (delta: number) => void) {
  const fail = useFail();
  const { token, profile } = useSignedIn();
  const [state, setState] = useState<State>({ status: 'loading' });
  // Свежий список для событий сервера и удаления: решения принимаются по тому, что на экране сейчас
  const stateRef = useRef(state);
  stateRef.current = state;
  // Что удалил я сам: событие сервера об этом же удалении повторно не считаем
  const removedHere = useRef(new Set<string>());
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  // Выбранный GIF (не больше одного)
  const [draftGif, setDraftGif] = useState<Gif | null>(null);
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  // Последний добавленный ответ: список раскрывает его ветку и показывает ответ плавно
  const [lastAdded, setLastAdded] = useState<{ id: string; parentId: string | null } | null>(null);

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const page = await getComments(token, postId);
      setState({ status: 'ready', ...flatten(page.comments), nextCursor: page.nextCursor });
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) setState({ status: 'error', message });
    }
  }, [token, postId, fail]);

  useEffect(() => {
    void load();
  }, [load]);

  const loadMore = async () => {
    if (state.status !== 'ready' || !state.nextCursor) return;
    setMoreError(null);
    setLoadingMore(true);
    try {
      const page = await getComments(token, postId, state.nextCursor);
      setState((current) => {
        if (current.status !== 'ready') return current;
        const next = flatten(page.comments);
        return {
          status: 'ready',
          comments: merge(current.comments, next.comments),
          nextCursor: page.nextCursor,
          replyCursors: { ...current.replyCursors, ...next.replyCursors },
        };
      });
    } catch (caught) {
      setMoreError(await fail(caught));
    } finally {
      setLoadingMore(false);
    }
  };

  // Есть ли у ветки этого комментария ответы, которые сервер ещё не прислал
  const hasMoreReplies = (comment: Comment) => state.status === 'ready' && rootOf(comment) in state.replyCursors;

  // «Показать ещё»: следующая порция ответов ветки
  const loadingReplies = useRef(new Set<string>());
  const loadReplies = async (comment: Comment) => {
    const rootId = rootOf(comment);
    const cursor = state.status === 'ready' ? state.replyCursors[rootId] : undefined;
    if (!cursor || loadingReplies.current.has(rootId)) return;
    loadingReplies.current.add(rootId);
    setMoreError(null);
    try {
      const page = await getCommentReplies(token, rootId, cursor);
      remember(page.comments);
      setState((current) => {
        if (current.status !== 'ready') return current;
        const { [rootId]: _done, ...rest } = current.replyCursors;
        return {
          ...current,
          comments: merge(current.comments, page.comments),
          replyCursors: page.nextCursor ? { ...rest, [rootId]: page.nextCursor } : rest,
        };
      });
    } catch (caught) {
      setMoreError(await fail(caught));
    } finally {
      loadingReplies.current.delete(rootId);
    }
  };

  const send = async () => {
    // Настоящий GIF уходит на сервер. Тестовую плитку (на сервере нет ключа gifs.ru) отправить нельзя:
    // она остаётся в памяти приложения, а на сервер уходит текст-заглушка
    const attached = toServerGif(draftGif);
    const gif = attached ? null : draftGif;
    const text = draft.trim() || (gif ? GIF_PLACEHOLDER : '');
    if ((text === '' && !attached) || sending) return;
    setSendError(null);
    setSending(true);
    try {
      const comment = await addComment(token, postId, text, attached, replyTo?.commentId);
      remember([comment]);
      if (gif) rememberCommentGif(comment.commentId, gif);
      setLastAdded({ id: comment.commentId, parentId: replyTo ? replyTo.commentId : null });
      setState((current) =>
        current.status === 'ready'
          ? {
              ...current,
              // У родителя стало на ответ больше
              comments: merge(
                current.comments.map((item) => (item.commentId === comment.parentId ? { ...item, replyCount: item.replyCount + 1 } : item)),
                [comment],
              ),
            }
          : current,
      );
      setDraft('');
      setDraftGif(null);
      setReplyTo(null);
      onCountChange(1);
    } catch (caught) {
      setSendError(await fail(caught));
    } finally {
      setSending(false);
    }
  };

  // Убирает комментарий из списка (или оставляет «заглушку»); повторный вызов ничего не меняет
  const drop = (commentId: string): boolean => {
    const current = stateRef.current;
    const target = current.status === 'ready' ? current.comments.find((comment) => comment.commentId === commentId) : undefined;
    if (!target || target.deleted) return false;
    setState((latest) => (latest.status === 'ready' ? { ...latest, comments: withoutComment(latest.comments, commentId) } : latest));
    onCountChange(-1);
    return true;
  };

  const removed = (commentId: string) => {
    removedHere.current.add(commentId);
    drop(commentId);
  };

  // Реальное время: чужие новые комментарии и удаления приходят с сервера, пока пост открыт
  useCommentEvents(postId, token, (event) => {
    const current = stateRef.current;
    if (current.status !== 'ready' || event.type === 'ready') return;

    if (event.type === 'comment_removed') {
      if (removedHere.current.has(event.commentId)) return;
      // Комментарий, которого нет на экране (ещё не загружен), всё равно уменьшает счётчик поста
      if (!drop(event.commentId) && !current.comments.some((comment) => comment.commentId === event.commentId)) onCountChange(-1);
      return;
    }

    const { comment } = event;
    // Свой комментарий уже добавлен ответом на отправку
    if (comment.author?.profileId === profile?.profileId) return;
    if (current.comments.some((item) => item.commentId === comment.commentId)) return;
    onCountChange(1);
    // Ответ на комментарий, которого ещё нет на экране, придёт вместе с ним по «Показать ещё»
    if (comment.parentId && !current.comments.some((item) => item.commentId === comment.parentId)) return;
    remember([comment]);
    setState((latest) =>
      latest.status === 'ready'
        ? {
            ...latest,
            comments: merge(
              latest.comments.map((item) => (item.commentId === comment.parentId ? { ...item, replyCount: item.replyCount + 1 } : item)),
              [comment],
            ),
          }
        : latest,
    );
    setLastAdded({ id: comment.commentId, parentId: comment.parentId });
  });

  // Лайк комментария хранит сервер; на экране показываем его ответ
  const like = async (comment: Comment) => {
    try {
      const result = await setCommentLike(token, comment.commentId, !comment.likedByMe);
      setState((current) =>
        current.status === 'ready'
          ? { ...current, comments: current.comments.map((item) => (item.commentId === comment.commentId ? { ...item, ...result } : item)) }
          : current,
      );
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    }
  };

  return { like, state, load, loadMore, loadReplies, hasMoreReplies, loadingMore, moreError, draft, setDraft, draftGif, setDraftGif, replyTo, setReplyTo, send, sending, sendError, removed, lastAdded };
}

type CommentsApi = ReturnType<typeof useComments>;

// Размеры дерева: аватарка 32, сдвиг ответа на её ширину и промежуток, толщина линии-ветки 1,5
const AVATAR = 32;
const INDENT = AVATAR + 10;
const LINE = 1.5;
const ROW_PAD = 8;
// Поле комментария: одна строка = высота строки текста 23 + отступы по 4,5 = 32 (как аватарка); максимум 5 строк
const INPUT_PAD = 4.5;
const INPUT_MIN = 23 + INPUT_PAD * 2;
const INPUT_MAX = 23 * 5 + INPUT_PAD * 2;
const ELBOW_Y = ROW_PAD + AVATAR / 2; // на какой высоте ветка подходит к аватарке ответа
const LINE_X = AVATAR / 2 - LINE / 2; // где проходит вертикальная линия под аватаркой родителя

type CommentListProps = {
  comments: CommentsApi;
  now: Date;
  canReact: boolean;
  onReply: (comment: Comment) => void;
  // Номер профиля автора поста: у его комментариев значок «Автор»
  postAuthorId?: string;
  // Комментарий, к которому надо прокрутить и подсветить (переход из «Мне нравится»)
  highlightId?: string;
  onFocusRow?: (row: ComponentRef<typeof View>) => void;
};

export function CommentList({ comments, now, canReact, onReply, postAuthorId, highlightId, onFocusRow }: CommentListProps) {
  const colors = useColors();
  const { state } = comments;
  const blockedIds = useBlockedIds();
  const tree = state.status === 'ready' ? buildTree(withoutBlocked(state.comments, blockedIds, parentOfComment), parentOfComment) : [];

  // Раскрытые «Показать ещё» (по номеру комментария-родителя)
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const expand = (ids: string[]) =>
    setExpanded((current) => {
      const next = new Set(current);
      ids.forEach((id) => next.add(id));
      return next;
    });

  // Новый ответ: раскрываем ветку, чтобы он был виден
  const added = comments.lastAdded;
  useEffect(() => {
    if (added?.parentId) expand([added.parentId, ...ancestorsOf(added.parentId)]);
  }, [added]);

  // Нужный комментарий может быть в следующей порции или в свёрнутой ветке: догружаем и раскрываем
  const present = state.status === 'ready' && highlightId !== undefined && state.comments.some((comment) => comment.commentId === highlightId);
  const missingReported = useRef(false);
  useEffect(() => {
    if (!highlightId || state.status !== 'ready') return;
    if (present) return expand(ancestorsOf(highlightId));
    if (state.nextCursor) {
      if (!comments.loadingMore && !comments.moreError) void comments.loadMore();
    } else if (!missingReported.current) {
      missingReported.current = true;
      showToast(t('feed.comments.deleted'));
    }
  }, [highlightId, present, state, comments.loadingMore, comments.moreError]);

  // Что уже было на экране: всё новое появляется плавно
  const known = useRef<Set<string> | null>(null);
  const firstLoad = known.current === null;
  const ids = state.status === 'ready' ? state.comments.map((comment) => comment.commentId) : [];
  const knownNow = known.current;
  useEffect(() => {
    if (state.status !== 'ready') return;
    known.current = new Set(ids);
  });

  const shared = { highlightId, onFocusRow, onLike: comments.like, now, canReact, onReply, postAuthorId, expanded, expand, isNew: (id: string) => !firstLoad && knownNow !== null && !knownNow.has(id), onRemoved: comments.removed, hasMoreReplies: comments.hasMoreReplies, loadReplies: comments.loadReplies };

  return (
    <View style={styles.list}>
      {state.status === 'loading' ? <ActivityIndicator color={colors.accent} style={styles.spinner} /> : null}
      {state.status === 'error' ? (
        <View style={styles.notice}>
          <ErrorText>{state.message}</ErrorText>
          <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={() => void comments.load()} />
        </View>
      ) : null}
      {state.status === 'ready' && tree.length === 0 ? (
        <Text style={[type.body, styles.empty, { color: colors.muted }]}>
          {canReact ? t('feed.comments.emptyFirst') : t('feed.comments.empty')}
        </Text>
      ) : null}

      {tree.map((node) => (
        <NodeView key={node.comment.commentId} node={node} sibling="root" {...shared} />
      ))}

      {state.status === 'ready' && state.nextCursor ? (
        <View style={styles.notice}>
          <ErrorText>{comments.moreError}</ErrorText>
          <Button variant="secondary" title={t('common.showMore')} onPress={() => void comments.loadMore()} loading={comments.loadingMore} />
        </View>
      ) : null}
    </View>
  );
}

type Shared = {
  now: Date;
  canReact: boolean;
  onReply: (comment: Comment) => void;
  postAuthorId?: string;
  expanded: Set<string>;
  expand: (ids: string[]) => void;
  isNew: (commentId: string) => boolean;
  onRemoved: (commentId: string) => void;
  // Ответы ветки, которые сервер ещё не прислал
  hasMoreReplies: (comment: Comment) => boolean;
  loadReplies: (comment: Comment) => Promise<void> | void;
  onLike: (comment: Comment) => Promise<void>;
  highlightId?: string;
  onFocusRow?: (row: ComponentRef<typeof View>) => void;
};

// Появление: прозрачность и лёгкий сдвиг (при «Уменьшении движения» — сразу)
function Reveal({ animate, children }: { animate: boolean; children: ReactNode }) {
  const reduceMotion = useReduceMotion();
  const on = animate && !reduceMotion;
  const progress = useRef(new Animated.Value(on ? 0 : 1)).current;
  useEffect(() => {
    if (on) Animated.timing(progress, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  }, [on, progress]);
  return <Animated.View style={{ opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>{children}</Animated.View>;
}

// Один комментарий и всё, что под ним. sibling: root — верхний уровень; last — последний ответ в ветке; more — не последний.
// У ответа рисуется «колено» ветки: линия от аватарки родителя загибается к аватарке ответа
function NodeView({ node, sibling, animate = false, ...shared }: { node: TreeNode; sibling: 'root' | 'last' | 'more'; animate?: boolean } & Shared) {
  const colors = useColors();
  const open = shared.expanded.has(node.comment.commentId);
  const { shown, hidden: folded } = visibleReplies(node.children, open);
  // Скрытые ответы: свёрнутые на экране плюс те, что ещё не пришли с сервера
  const notLoaded = shared.hasMoreReplies(node.comment) ? node.missing : 0;
  const hidden = folded + notLoaded;
  const hasChildren = shown.length > 0;
  const nested = sibling !== 'root';
  const showMore = hidden > 0;
  const showMoreReplies = () => {
    shared.expand([node.comment.commentId]);
    if (notLoaded > 0) void shared.loadReplies(node.comment);
  };

  return (
    <Reveal animate={animate || shared.isNew(node.comment.commentId)}>
      <View>
        {nested ? <View pointerEvents="none" style={[styles.elbow, { borderColor: colors.border }]} /> : null}
        {sibling === 'more' ? <View pointerEvents="none" style={[styles.through, { backgroundColor: colors.border }]} /> : null}
        {node.comment.deleted || !node.comment.author ? (
          <DeletedRow lineBelow={hasChildren || showMore} />
        ) : (
          <CommentRow node={node} author={node.comment.author} lineBelow={hasChildren || showMore} notLoaded={notLoaded} {...shared} />
        )}
        {hasChildren || showMore ? (
          <View style={styles.children}>
            {shown.map((child, index) => (
              <NodeView
                key={child.comment.commentId}
                node={child}
                // Последний на экране: если ниже есть «Показать ещё», ветка продолжается до него
                sibling={index === shown.length - 1 && !showMore ? 'last' : 'more'}
                animate={open && index >= 2}
                {...shared}
              />
            ))}
            {showMore ? (
              <View>
                <View pointerEvents="none" style={[styles.elbow, { borderColor: colors.border }]} />
                <Pressable accessibilityRole="button" hitSlop={8} onPress={showMoreReplies} style={({ pressed }) => [styles.moreReplies, { opacity: pressed ? 0.6 : 1 }]}>
                  <Text style={[type.footnote, styles.link, { color: colors.muted }]}>
                    {t('feed.comments.showMoreReplies', { count: hidden })}
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </Reveal>
  );
}

// Имя для показа: никнейм, если он известен (пока только свой), иначе имя профиля
function useHandle(author: Comment['author']): string {
  const nickname = useNickname(author?.profileId);
  return nickname ? nickname : (author?.displayName ?? '');
}

// Удалённый комментарий, оставленный в ветке ради ответов: без автора, текста и действий
function DeletedRow({ lineBelow }: { lineBelow: boolean }) {
  const colors = useColors();
  return (
    <View style={styles.row}>
      <View style={styles.avatarCol}>
        <View style={[styles.deletedAvatar, { backgroundColor: colors.fill }]} />
        {lineBelow ? <View pointerEvents="none" style={[styles.stem, { backgroundColor: colors.border }]} /> : null}
      </View>
      <View style={[styles.body, styles.deletedBody]}>
        <Text style={[type.body, { color: colors.muted }]}>{t('feed.comments.deleted')}</Text>
      </View>
    </View>
  );
}

function MentionLine({ comment, mention }: { comment: Comment; mention: Comment | null }) {
  const colors = useColors();
  const mentionName = useHandle((mention ?? comment).author);
  // Автор удалённого комментария неизвестен — «@имя» не показываем
  const mentioned = mention !== null && mention.author !== null;
  const localGif = useCommentGif(comment.commentId);
  // GIF с сервера; тестовая плитка — из памяти приложения
  const gif = comment.gif ?? localGif;
  const text = visibleCommentText(comment.text, localGif);
  return (
    <View style={styles.mentionLine}>
      {text !== '' || mentioned ? (
        <Text style={[type.body, { color: colors.text }]}>
          {mentioned ? <Text style={{ color: colors.muted }}>@{mentionName} </Text> : null}
          {text}
        </Text>
      ) : null}
      {/* GIF под текстом комментария */}
      {gif ? (
        <View style={styles.commentGif}>
          <GifPreview gif={gif} width={140} />
        </View>
      ) : null}
    </View>
  );
}

type CommentRowProps = { node: TreeNode; author: NonNullable<Comment['author']>; lineBelow: boolean; notLoaded: number } & Shared;

function CommentRow({ node, author, lineBelow, notLoaded, now, canReact, onReply, onRemoved, onLike, highlightId, onFocusRow, postAuthorId }: CommentRowProps) {
  // Автор точно есть: удалённые комментарии рисует DeletedRow
  const comment = { ...node.comment, author };
  // Ответов всего: загруженные плюс те, что сервер ещё не прислал
  const replies = node.children.length + notLoaded;
  const router = useRouter();
  const colors = useColors();
  const fail = useFail();
  const { token, profile } = useSignedIn();
  const handle = useHandle(comment.author);
  const isMine = profile?.profileId === comment.author.profileId;
  const isPostAuthor = comment.isPostAuthor || (postAuthorId !== undefined && comment.author.profileId === postAuthorId);
  const [menu, setMenu] = useState<'closed' | 'open' | 'confirm'>('closed');
  const [menuAt, setMenuAt] = useState<Rect | null>(null);
  const anchor = useAnchor();
  const [busy, setBusy] = useState<'delete' | 'report' | null>(null);
  const [reported, setReported] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canReport = !isMine && canReact && !reported;
  const canBlock = !isMine && canReact;
  const block = useBlockAction();
  const hasMenu = canReport || canBlock || comment.canDelete;

  // Подсветка найденного комментария: сначала прокрутка к нему, потом мягкая вспышка
  const highlighted = highlightId === comment.commentId;
  const rowRef = useRef<ComponentRef<typeof View>>(null);
  const flash = useRef(new Animated.Value(0)).current;
  const focus = useRef(onFocusRow);
  focus.current = onFocusRow;
  useEffect(() => {
    if (!highlighted) return;
    const timer = setTimeout(() => {
      if (rowRef.current) focus.current?.(rowRef.current);
      Animated.sequence([
        Animated.timing(flash, { toValue: 0.16, duration: 200, useNativeDriver: Platform.OS !== 'web' }),
        Animated.delay(900),
        Animated.timing(flash, { toValue: 0, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      ]).start();
    }, 400);
    return () => clearTimeout(timer);
  }, [highlighted, flash]);

  const remove = async () => {
    setError(null);
    setBusy('delete');
    try {
      await deleteComment(token, comment.commentId);
      onRemoved(comment.commentId);
    } catch (caught) {
      setError(await fail(caught));
    } finally {
      setBusy(null);
      setMenu('closed');
    }
  };

  const report = async () => {
    setError(null);
    setBusy('report');
    try {
      await reportComment(token, comment.commentId);
      setReported(true);
    } catch (caught) {
      setError(await fail(caught));
    } finally {
      setBusy(null);
    }
  };

  return (
    <View ref={rowRef} collapsable={false} style={styles.row}>
      {highlighted ? <Animated.View pointerEvents="none" style={[styles.flash, { backgroundColor: colors.primary, opacity: flash }]} /> : null}
      <View style={styles.avatarCol}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('feed.comments.openProfile', { name: comment.author.displayName })}
          onPress={() => router.push(isMine ? '/profile' : `/profiles/${comment.author.profileId}`)}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <Avatar avatarUrl={comment.author.avatarUrl} name={comment.author.displayName} size={AVATAR} />
        </Pressable>
        {/* Линия-ветка вниз от аватарки к ответам */}
        {lineBelow ? <View pointerEvents="none" style={[styles.stem, { backgroundColor: colors.border }]} /> : null}
      </View>

      <View style={styles.body}>
        <View style={styles.head}>
          <Text numberOfLines={1} style={[type.subhead, styles.name, { color: colors.text }]}>
            {handle}
          </Text>
          <Text numberOfLines={1} style={[type.footnote, styles.time, { color: colors.muted }]}>
            {formatPostTime(new Date(comment.createdAt), now)}
          </Text>
          {isPostAuthor ? (
            <View style={[styles.badge, { backgroundColor: colors.surfaceSecondary }]}>
              <Text style={[type.caption, styles.badgeText, { color: colors.textPrimary }]}>{t('feed.comments.author')}</Text>
            </View>
          ) : null}
          <View style={styles.flex} />
          {hasMenu ? (
            <Pressable
              ref={anchor.ref}
              accessibilityRole="button"
              accessibilityLabel={t('feed.comments.actionsWith', { name: comment.author.displayName })}
              onPress={() =>
                anchor.measure((rect) => {
                  setMenuAt(rect);
                  setMenu('open');
                })
              }
              style={({ pressed }) => [styles.kebab, { opacity: pressed ? 0.5 : 1 }]}
            >
              <DotsIcon color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        <MentionLine comment={comment} mention={node.mentionOf} />

        <View style={styles.actions}>
          <LikeButton liked={comment.likedByMe} count={comment.likeCount} onPress={canReact ? () => void onLike(comment) : undefined} size={18} />
          <CommentButton
            count={replies}
            size={18}
            label={t('feed.comments.replyLabel', { name: comment.author.displayName, count: replies })}
            onPress={canReact ? () => onReply(node.comment) : undefined}
          />
        </View>

        {reported ? <Text style={[type.footnote, { color: colors.muted }]}>{t('feed.comments.thanks')}</Text> : null}

        <Popover visible={menu === 'open'} anchor={menuAt} onClose={() => setMenu('closed')}>
          {canReport ? (
            <PopoverItem compact first title={t('common.report')} icon={<FlagIcon color={colors.textPrimary} />} onPress={() => { setMenu('closed'); void report(); }} />
          ) : null}
          {canBlock ? (
            <PopoverItem
              compact
              danger
              first={!canReport}
              title={t('feed.comments.block')}
              icon={<BlockIcon color={colors.danger} />}
              onPress={() => {
                setMenu('closed');
                block.ask({ profileId: comment.author.profileId, displayName: comment.author.displayName });
              }}
            />
          ) : null}
          {comment.canDelete && (canReport || canBlock) ? <PopoverSeparator /> : null}
          {comment.canDelete ? (
            <PopoverItem compact danger first={!canReport && !canBlock} title={t('common.delete')} icon={<TrashIcon color={colors.danger} />} onPress={() => setMenu('confirm')} />
          ) : null}
        </Popover>
        {block.dialog}
        <ConfirmDialog
          visible={menu === 'confirm'}
          title={t('feed.comments.deleteTitle')}
          message={t('feed.comments.irreversible')}
          confirmTitle={t('common.delete')}
          danger
          loading={busy === 'delete'}
          onConfirm={() => void remove()}
          onCancel={() => setMenu('closed')}
        />
        <ErrorText>{error}</ErrorText>
      </View>
    </View>
  );
}

// Поле «Написать комментарий…», закреплённое внизу экрана: аватар, ввод и круглая кнопка отправки.
// При ответе над полем — плашка «Ответ для Имя ✕»
export function CommentComposer({ comments, focusKey }: { comments: CommentsApi; focusKey: number }) {
  const colors = useColors();
  const replyHandle = useNickname(comments.replyTo?.author?.profileId);
  const { profile } = useSignedIn();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [pickingGif, setPickingGif] = useState(false);
  // Высота поля: одна строка по умолчанию, растёт ровно на строку, максимум 5 строк, дальше текст прокручивается внутри
  const reduceMotion = useReduceMotion();
  const [textH, setTextH] = useState(INPUT_MIN);
  const inputH = useRef(new Animated.Value(INPUT_MIN)).current;
  const placed = useRef(false);
  const targetH = Math.max(INPUT_MIN, Math.min(textH, INPUT_MAX));
  useEffect(() => {
    if (!placed.current || reduceMotion) {
      placed.current = true;
      inputH.setValue(targetH);
      return;
    }
    Animated.timing(inputH, { toValue: targetH, duration: 150, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [targetH, inputH, reduceMotion]);
  const canSend = (comments.draft.trim() !== '' || comments.draftGif !== null) && !comments.sending;

  // «Ответить» ставит курсор в поле
  useEffect(() => {
    if (focusKey > 0) input.current?.focus();
  }, [focusKey]);

  return (
    <View style={[styles.composer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
      {comments.replyTo ? (
        <View style={[styles.replyChip, { backgroundColor: colors.accentTint }]}>
          <Text numberOfLines={1} style={[type.footnote, styles.replyText, { color: colors.accent }]}>
            {t('feed.comments.replyTo', { name: replyHandle ?? comments.replyTo.author?.displayName ?? '' })}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel={t('feed.comments.cancelReply')} hitSlop={10} onPress={() => comments.setReplyTo(null)}>
            <CloseIcon color={colors.accent} size={11} />
          </Pressable>
        </View>
      ) : null}
      <ErrorText>{comments.sendError}</ErrorText>
      {/* Всё в одном блоке: GIF (если выбран), а в ряду — аватарка, поле, GIF, «Отправить» */}
      <View style={[styles.composerBox, { backgroundColor: colors.fill }]}>
        {comments.draftGif ? (
          <View style={styles.draftGif}>
            <GifPreview gif={comments.draftGif} width={120} onFill />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('feed.comments.removeGif')}
              hitSlop={11}
              onPress={() => comments.setDraftGif(null)}
              style={[styles.removeGif, { backgroundColor: colors.card, shadowColor: colors.shadow }]}
            >
              <CloseIcon color={colors.text} size={10} />
            </Pressable>
          </View>
        ) : null}
        <View style={styles.composerRow}>
          <Avatar avatarUrl={profile?.avatarUrl ?? null} name={profile?.displayName ?? ''} size={32} />
          <Animated.View style={[styles.inputWrap, { height: inputH }]}>
            <TextInput
              ref={input}
              accessibilityLabel={t('feed.comments.write')}
              value={comments.draft}
              onChangeText={comments.setDraft}
              placeholder={t('feed.comments.placeholder')}
              placeholderTextColor={colors.muted}
              selectionColor={colors.accent}
              maxLength={COMMENT_TEXT_MAX}
              autoCapitalize="sentences"
              autoCorrect
              multiline
              scrollEnabled={textH > INPUT_MAX}
              style={[type.body, styles.input, noOutline, { color: colors.text }]}
            />
            {/* Невидимая копия текста: по её высоте узнаём, сколько строк нужно */}
            <Text
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no"
              onLayout={(event) => setTextH(Math.ceil(event.nativeEvent.layout.height))}
              style={[type.body, styles.mirror]}
            >
              {`${comments.draft}\u200b`}
            </Text>
          </Animated.View>
          {/* Один GIF на комментарий: пока он выбран, кнопка бледная; чтобы заменить, сначала уберите прежний крестиком */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="GIF"
            disabled={comments.draftGif !== null}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
            onPress={() => setPickingGif(true)}
            style={({ pressed }) => [styles.gifButton, { opacity: comments.draftGif !== null ? 0.3 : pressed ? 0.5 : 1 }]}
          >
            <GifIcon color={colors.textSecondary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.send')}
            accessibilityState={{ disabled: !canSend, busy: comments.sending }}
            disabled={!canSend}
            onPress={() => void comments.send()}
            style={({ pressed }) => [styles.send, { backgroundColor: colors.primary, opacity: !canSend ? 0.4 : pressed ? 0.8 : 1 }]}
          >
            {comments.sending ? <ActivityIndicator color={colors.onPrimary} /> : <SendIcon color={colors.onPrimary} />}
          </Pressable>
        </View>
      </View>
      <GifSheet
        visible={pickingGif}
        onClose={() => setPickingGif(false)}
        onPick={(gif) => {
          comments.setDraftGif(gif);
          setPickingGif(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingTop: 4 },
  spinner: { paddingVertical: 24 },
  notice: { alignItems: 'center', gap: 10, paddingVertical: 16 },
  empty: { textAlign: 'center', paddingVertical: 36 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 10, paddingVertical: ROW_PAD },
  avatarCol: { width: AVATAR },
  flash: { position: 'absolute', left: -8, right: -8, top: 2, bottom: 2, borderRadius: 10 },
  // Линия вниз от аватарки к ответам
  stem: { position: 'absolute', left: LINE_X, top: AVATAR + 4, bottom: -ROW_PAD, width: LINE, borderRadius: 1 },
  body: { flex: 1, gap: 3, minWidth: 0 },
  // «Комментарий удалён»: серый круг на месте аватарки, текст по её центру
  deletedAvatar: { width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2 },
  deletedBody: { justifyContent: 'center', minHeight: AVATAR },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 20 },
  name: { fontWeight: '700', flexShrink: 1 },
  time: { flexShrink: 0 },
  badge: { paddingHorizontal: 7, paddingVertical: 1, borderRadius: 8, flexShrink: 0 },
  badgeText: { fontWeight: '600' },
  // Область нажатия «⋯» — 44×44, сам значок тонкий и серый
  kebab: { width: 44, height: 44, marginRight: -12, marginVertical: -12, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 20, marginTop: 4 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 24 },
  link: { fontWeight: '600' },
  // Ответы сдвинуты на ширину аватарки; у каждого — «колено» ветки от линии родителя
  children: { marginLeft: INDENT },
  elbow: { position: 'absolute', left: -INDENT + LINE_X, top: 0, width: INDENT - LINE_X - 6, height: ELBOW_Y, borderLeftWidth: LINE, borderBottomWidth: LINE, borderBottomLeftRadius: 14 },
  // Линия продолжается мимо ответа к следующему ответу той же ветки
  through: { position: 'absolute', left: -INDENT + LINE_X, top: ELBOW_Y, bottom: 0, width: LINE, borderRadius: 1 },
  moreReplies: { paddingVertical: 10, paddingLeft: 0, minHeight: 44, justifyContent: 'center' },
  composer: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8, paddingBottom: 8, gap: 6 },
  // Один общий блок: фон, скругление 12 px; всё внутри выровнено по вертикальному центру аватарки
  composerBox: { borderRadius: 12, borderCurve: 'continuous', paddingHorizontal: 8, paddingVertical: 4, gap: 6 },
  // Аватарка, GIF и «Отправить» прижаты к нижней строке поля (как в Instagram и Telegram)
  composerRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  inputWrap: { flex: 1, overflow: 'hidden' },
  input: { flex: 1, paddingHorizontal: 6, paddingTop: INPUT_PAD, paddingBottom: INPUT_PAD, textAlignVertical: 'top' },
  mirror: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0, paddingHorizontal: 6, paddingTop: INPUT_PAD, paddingBottom: INPUT_PAD },
  gifButton: { width: 36, height: 32, alignItems: 'center', justifyContent: 'center' },
  send: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  draftGif: { alignSelf: 'flex-start', paddingTop: 4, paddingLeft: 4 },
  removeGif: { position: 'absolute', right: -6, top: -2, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6, elevation: 2 },
  mentionLine: { gap: 6 },
  commentGif: { alignSelf: 'flex-start' },
  replyChip: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start', maxWidth: '100%', paddingLeft: 12, paddingRight: 10, paddingVertical: 6, borderRadius: 999 },
  replyText: { fontWeight: '600', flexShrink: 1 },
});
