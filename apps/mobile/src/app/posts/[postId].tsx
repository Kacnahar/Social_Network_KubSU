import { can, type Comment, type Post } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ApiError } from '../../lib/api';
import { useSession, useSignedIn } from '../../lib/session';
import { Body, Button, LoadingScreen, Screen, Title } from '../../ui/components';
import { getPost } from '../../features/posts/api';
import { CommentComposer, CommentList, useComments } from '../../features/posts/Comments';
import { useBlockedIds } from '../../features/blocks/store';
import { PostCard } from '../../features/posts/PostCard';
import { BackButton } from '../../ui/BackButton';
import { IconButton } from '../../ui/IconButton';
import { type, useColors } from '../../ui/theme';
import { t } from '../../i18n';

type LoadState =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'error'; message: string }
  | { status: 'ready'; post: Post };

export default function PostScreen() {
  const router = useRouter();
  // commentId — комментарий, к которому надо прокрутить (переход из «Мне нравится»)
  const { postId, commentId } = useLocalSearchParams<{ postId: string; commentId?: string }>();
  const { forgetSession } = useSession();
  const { token } = useSignedIn();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [now] = useState(() => new Date());

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      setState({ status: 'ready', post: await getPost(token, postId) });
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'unauthorized') await forgetSession();
      else if (caught instanceof ApiError && caught.code === 'not_found') setState({ status: 'missing' });
      else setState({ status: 'error', message: caught instanceof Error ? caught.message : t('common.somethingWrong') });
    }
  }, [token, postId, forgetSession]);

  useEffect(() => {
    void load();
  }, [load]);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const change = (post: Post) => setState({ status: 'ready', post });
  const countChanged = (delta: number) =>
    setState((current) =>
      current.status === 'ready'
        ? { status: 'ready', post: { ...current.post, commentCount: Math.max(0, current.post.commentCount + delta) } }
        : current,
    );

  if (state.status === 'loading') return <LoadingScreen />;
  if (state.status === 'ready') {
    return (
      <PostWithComments
        post={state.post}
        commentId={commentId}
        now={now}
        onBack={back}
        onChanged={change}
        // Удалённого поста больше нет
        onDeleted={() => setState({ status: 'missing' })}
        onCountChange={countChanged}
      />
    );
  }
  return (
    <Screen>
      <Title>{state.status === 'missing' ? t('feed.post.missing') : t('feed.post.loadFailed')}</Title>
      {state.status === 'error' ? <Body muted>{state.message}</Body> : null}
      {state.status === 'error' ? <Button title={t('common.tryAgain')} onPress={() => void load()} /> : null}
      <Button variant={state.status === 'error' ? 'plain' : 'primary'} title={t('common.back')} onPress={back} />
    </Screen>
  );
}

type PostWithCommentsProps = {
  post: Post;
  commentId?: string;
  now: Date;
  onBack: () => void;
  onChanged: (post: Post) => void;
  onDeleted: () => void;
  onCountChange: (delta: number) => void;
};

// Пост сверху, под ним комментарии; поле ввода закреплено внизу и поднимается над клавиатурой
function PostWithComments({ post, commentId, now, onBack, onChanged, onDeleted, onCountChange }: PostWithCommentsProps) {
  const colors = useColors();
  const { account, signOut } = useGuestExit();
  const canReact = can(account.role, 'react');
  const comments = useComments(post.postId, onCountChange);
  // Автора поста заблокировали (отсюда же) — возвращаемся назад
  const blockedIds = useBlockedIds();
  const authorBlocked = blockedIds.has(post.author.profileId);
  useEffect(() => {
    if (authorBlocked) onBack();
  }, [authorBlocked, onBack]);
  const [focusKey, setFocusKey] = useState(0);

  // Прокрутка к комментарию: меряем, где он и где список, и сдвигаем на разницу
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const viewport = useRef<ComponentRef<typeof View>>(null);
  const offset = useRef(0);
  const reveal = (row: ComponentRef<typeof View>) =>
    viewport.current?.measureInWindow((_x: number, top: number) =>
      row.measureInWindow((_rx: number, y: number) => scroll.current?.scrollTo({ y: Math.max(0, offset.current + y - top - 90), animated: true })),
    );

  const reply = (comment: Comment) => {
    comments.setReplyTo(comment);
    setFocusKey((key) => key + 1);
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill}>
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.column, styles.bar]}>
            <BackButton inline onPress={onBack} />
            <View style={styles.titleBox}>
              <Text accessibilityRole="header" numberOfLines={1} style={[type.headline, styles.title, { color: colors.textPrimary }]}>
                {t('feed.comments.title')}
              </Text>
              {/* Склонять имя по падежам без ошибок нельзя, поэтому «Пост · Имя Фамилия» */}
              <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.subtitle, { color: colors.textSecondary }]}>
                {t('feed.comments.postBy', { name: post.author.displayName })}
              </Text>
            </View>
            <View style={styles.barSpace} />
          </View>

          <View ref={viewport} collapsable={false} style={styles.fill}>
          <ScrollView ref={scroll} scrollEventThrottle={32} onScroll={(event) => (offset.current = event.nativeEvent.contentOffset.y)} style={styles.fill} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={styles.column}>
              <PostCard post={post} now={now} expanded onChanged={onChanged} onDeleted={onDeleted} />
              <CommentList comments={comments} now={now} canReact={canReact} onReply={reply} postAuthorId={post.author.profileId} highlightId={commentId} onFocusRow={reveal} />
            </View>
          </ScrollView>
          </View>

          <View style={styles.column}>
            {canReact ? (
              <CommentComposer comments={comments} focusKey={focusKey} />
            ) : (
              // Гость комментарии только читает
              <View style={[styles.guest, { borderTopColor: colors.border }]}>
                <Pressable accessibilityRole="button" hitSlop={8} onPress={signOut} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
                  <Text style={[type.subhead, styles.guestText, { color: colors.accent }]}>{t('feed.comments.guest')}</Text>
                </Pressable>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// Гостю кнопка регистрации завершает гостевой вход — откроется стартовый экран
function useGuestExit() {
  const { signOut } = useSession();
  const { account } = useSignedIn();
  return { account, signOut: () => void signOut() };
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52 },
  barSpace: { width: 40 },
  titleBox: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  title: { fontWeight: '700' },
  subtitle: { ...type.footnote, maxWidth: '100%' },
  scroll: { flexGrow: 1, paddingBottom: 16 },
  guest: { borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 16 },
  guestText: { textAlign: 'center', fontWeight: '600' },
});
