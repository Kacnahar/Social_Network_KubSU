import { ROLE_LABEL, can, type Post } from '@app/shared';
import { useRouter } from 'expo-router';
import * as ExpoLinking from 'expo-linking';
import { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { useSignedIn } from '../../lib/session';
import { Avatar } from '../../ui/Avatar';
import { Button, ErrorText } from '../../ui/components';
import { CollapseRow } from '../../ui/CollapseRow';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { copyText } from '../../ui/copyText';
import { openShare } from '../messages/sharePicker';
import { CommentButton, DoubleTapLike, LikeButton, ShareButton } from '../../ui/ActionButtons';
import { BlockIcon, DotsIcon, FlagIcon, LinkIcon, TrashIcon } from '../../ui/icons';
import { Popover, PopoverItem, PopoverSeparator, useAnchor, type Rect } from '../../ui/Popover';
import { showToast } from '../../ui/toastStore';
import { type, useColors } from '../../ui/theme';
import { deletePost, likePost, reportPost, unlikePost } from './api';
import { PostPhotos } from './PostPhotos';
import { PostGif } from '../gif/GifPicker';
import { formatPostTime } from '../../lib/relativeTime';
import { useFail } from '../../lib/useFail';
import { useBlockedIds } from '../blocks/store';
import { useBlockAction } from '../blocks/useBlockAction';
import { ReportDialog } from './ReportDialog';
import { t } from '../../i18n';

const COLLAPSE_AFTER = 600;

type PostCardProps = {
  post: Post;
  now: Date;
  // На экране самого поста текст показывается целиком
  expanded?: boolean;
  onChanged: (post: Post) => void;
  onDeleted: (postId: string) => void;
};

export function PostCard({ post, now, expanded = false, onChanged, onDeleted }: PostCardProps) {
  const router = useRouter();
  const colors = useColors();
  const fail = useFail();
  const { token, account, profile } = useSignedIn();
  const canReact = can(account.role, 'react');
  const isMine = profile?.profileId === post.author.profileId;
  const blockedIds = useBlockedIds();
  const block = useBlockAction();

  const [showFull, setShowFull] = useState(false);
  // Меню «⋯» открывается от самой кнопки; жалоба и удаление — отдельные окна
  const menuAnchor = useAnchor();
  const [menuAt, setMenuAt] = useState<Rect | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [busy, setBusy] = useState<'delete' | 'report' | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Запускает плавное сворачивание поста; назначается, когда пост нарисован
  const collapse = useRef<(() => void) | null>(null);
  // Лайк показываем сразу, не дожидаясь сервера; null — берём данные поста
  const [liking, setLiking] = useState<{ likedByMe: boolean; likeCount: number } | null>(null);

  const shownLike = liking ?? post;
  const open = () => router.push(`/posts/${post.postId}`);
  const openAuthor = () => router.push(isMine ? '/profile' : `/profiles/${post.author.profileId}`);

  const toggleLike = async () => {
    if (liking) return;
    setError(null);
    const next = !post.likedByMe;
    setLiking({ likedByMe: next, likeCount: Math.max(0, post.likeCount + (next ? 1 : -1)) });
    try {
      const result = await (next ? likePost(token, post.postId) : unlikePost(token, post.postId));
      onChanged({ ...post, likeCount: result.likeCount, likedByMe: result.likedByMe });
    } catch (caught) {
      // Ошибку лайка (например, «Слишком часто, попробуйте позже») — коротким уведомлением
      const message = await fail(caught);
      if (message !== null) showToast(message);
    } finally {
      setLiking(null);
    }
  };

  // Двойное касание только ставит лайк; уже поставленный не снимает
  const likeByDoubleTap = () => {
    if (canReact && !shownLike.likedByMe) void toggleLike();
  };

  const remove = async () => {
    setError(null);
    setBusy('delete');
    try {
      await deletePost(token, post.postId);
      setConfirmingDelete(false);
      // Пост плавно исчезает, и только потом убирается из списка
      if (collapse.current) collapse.current();
      else onDeleted(post.postId);
    } catch (caught) {
      setConfirmingDelete(false);
      setError(await fail(caught));
      setBusy(null);
    }
  };

  const report = async (reason: string) => {
    setReportError(null);
    setBusy('report');
    try {
      await reportPost(token, post.postId, reason);
      setReporting(false);
      showToast(t('feed.comments.thanks'));
    } catch (caught) {
      setReportError(await fail(caught));
    } finally {
      setBusy(null);
    }
  };

  const openMenu = () => {
    if (Platform.OS === 'android') Vibration.vibrate(8);
    menuAnchor.measure(setMenuAt);
  };

  // Ссылка на пост: адрес внутри приложения
  const copyLink = async () => {
    setMenuAt(null);
    const copied = await copyText(ExpoLinking.createURL(`/posts/${post.postId}`));
    if (copied) showToast(t('feed.post.linkCopied'));
  };

  const long = !expanded && !showFull && post.text.length > COLLAPSE_AFTER;
  const text = long ? `${post.text.slice(0, COLLAPSE_AFTER).trimEnd()}…` : post.text;

  // Сообщение под постом, когда поделиться с этого устройства не получилось
  const [shareNote, setShareNote] = useState(false);
  // «Поделиться» (самолётик под постом): окно получателей в личных сообщениях; гостю — меню телефона
  const share = async () => {
    setShareNote(false);
    openShare({ type: 'post', id: post.postId }, post.text ? `${post.author.displayName}: ${post.text}` : t('feed.post.shareText', { name: post.author.displayName }));
  };

  const canReport = !isMine && canReact;

  // Автора заблокировали: пост пропадает сразу
  if (blockedIds.has(post.author.profileId)) return null;

  return (
    <CollapseRow onRemove={() => onDeleted(post.postId)}>
      {(removeRow) => {
        collapse.current = removeRow;
        return (
    <View style={[styles.post, { borderBottomColor: colors.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('feed.comments.openProfile', { name: post.author.displayName })}
        onPress={openAuthor}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      >
        <Avatar avatarUrl={post.author.avatarUrl} name={post.author.displayName} size={40} />
      </Pressable>

      <View style={styles.body}>
        <View style={styles.head}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('feed.comments.openProfile', { name: post.author.displayName })}
            onPress={openAuthor}
            style={({ pressed }) => [styles.author, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Text numberOfLines={1} style={[type.headline, styles.name, { color: colors.text }]}>
              {post.author.displayName}
            </Text>
            <Text numberOfLines={1} style={[type.subhead, styles.time, { color: colors.muted }]}>
              {formatPostTime(new Date(post.createdAt), now)}
            </Text>
          </Pressable>
          <Pressable
            ref={menuAnchor.ref}
            accessibilityRole="button"
            accessibilityLabel={t('feed.post.actions')}
            onPress={openMenu}
            style={({ pressed }) => [styles.kebab, { opacity: pressed ? 0.5 : 1 }]}
          >
            <DotsIcon color={colors.textSecondary} />
          </Pressable>
        </View>
        {post.author.role !== 'student' ? (
          <Text style={[type.footnote, styles.role, { color: colors.muted }]}>{ROLE_LABEL[post.author.role]}</Text>
        ) : null}

        <DoubleTapLike onLike={likeByDoubleTap}>
          {post.text ? <Text style={[type.body, styles.text, { color: colors.text }]}>{text}</Text> : null}
          {long ? <Button variant="plain" title={t('feed.post.showFull')} onPress={() => setShowFull(true)} /> : null}

          {post.photos.length > 0 ? (
            <View style={styles.photos}>
              <PostPhotos photos={post.photos} />
            </View>
          ) : null}

          {post.gif ? (
            <View style={styles.photos}>
              <PostGif gif={post.gif} />
            </View>
          ) : null}
        </DoubleTapLike>

        <View style={styles.actions}>
          {/* Гость лайкать не может: сердце у него не нажимается и только показывает счёт */}
          <LikeButton liked={shownLike.likedByMe} count={shownLike.likeCount} onPress={canReact ? () => void toggleLike() : undefined} />
          <CommentButton count={post.commentCount} onPress={expanded ? undefined : open} />
          <ShareButton onPress={() => void share()} />
        </View>
        {shareNote ? <Text style={[type.footnote, { color: colors.muted }]}>{t('feed.post.shareNote')}</Text> : null}
        <ErrorText>{error}</ErrorText>
      </View>

      {/* Меню «⋯»: гость видит только «Скопировать ссылку»; «Пожаловаться» — у чужих постов; «Удалить» — у своих */}
      <Popover visible={menuAt !== null} anchor={menuAt} onClose={() => setMenuAt(null)}>
        <PopoverItem compact first title={t('feed.post.copyLink')} icon={<LinkIcon color={colors.textPrimary} />} onPress={() => void copyLink()} />
        {canReport ? (
          <PopoverItem
            compact
            title={t('common.report')}
            icon={<FlagIcon color={colors.textPrimary} />}
            onPress={() => {
              setMenuAt(null);
              setReportError(null);
              setReporting(true);
            }}
          />
        ) : null}
        {canReport ? (
          <PopoverItem
            compact
            danger
            title={t('feed.comments.block')}
            icon={<BlockIcon color={colors.danger} />}
            onPress={() => {
              setMenuAt(null);
              block.ask({ profileId: post.author.profileId, displayName: post.author.displayName });
            }}
          />
        ) : null}
        {post.canDelete ? <PopoverSeparator /> : null}
        {post.canDelete ? (
          <PopoverItem
            compact
            first
            danger
            title={t('common.delete')}
            icon={<TrashIcon color={colors.danger} />}
            onPress={() => {
              setMenuAt(null);
              setConfirmingDelete(true);
            }}
          />
        ) : null}
      </Popover>

      {block.dialog}
      <ConfirmDialog
        visible={confirmingDelete}
        title={t('feed.post.deleteTitle')}
        message={t('feed.comments.irreversible')}
        confirmTitle={t('common.delete')}
        cancelTitle={t('common.cancel')}
        danger
        loading={busy === 'delete'}
        onConfirm={() => void remove()}
        onCancel={() => setConfirmingDelete(false)}
      />

      <ReportDialog visible={reporting} loading={busy === 'report'} error={reportError} onSend={(reason) => void report(reason)} onCancel={() => setReporting(false)} />
    </View>
        );
      }}
    </CollapseRow>
  );
}

const styles = StyleSheet.create({
  // Пост без карточки и теней: аватар слева, всё остальное справа, снизу тонкая линия на всю ширину экрана
  post: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginHorizontal: -20,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  body: { flex: 1, gap: 6 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 24 },
  author: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  // Длинное имя сокращается, время видно всегда
  name: { flexShrink: 1 },
  time: { flexShrink: 0 },
  role: { marginTop: -6 },
  text: { marginTop: -2 },
  photos: { marginTop: 4 },
  // Область нажатия «⋯» — не меньше 44×44, сам значок тонкий и серый
  kebab: { width: 44, height: 44, marginRight: -12, marginVertical: -10, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 22, marginTop: 6, marginLeft: -2 },
});
