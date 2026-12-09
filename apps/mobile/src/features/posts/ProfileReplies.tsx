import type { ProfileReply } from '@app/shared';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { mediaUrl } from '../../lib/api';
import { formatPostTime } from '../../lib/relativeTime';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { Avatar } from '../../ui/Avatar';
import { Button, ErrorText } from '../../ui/components';
import { LoadMoreError } from '../../ui/LoadMoreError';
import { rounded, type, useColors, bar } from '../../ui/theme';
import { getProfileReplies } from './api';

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; replies: ProfileReply[]; nextCursor: string | null };

// Вкладка «Ответы» в профиле: сверху пост, на который ответили, под ним сам ответ; между ними тонкая линия-ветка
export function ProfileReplies({ profileId, isMine }: { profileId: string; isMine: boolean }) {
  const router = useRouter();
  const colors = useColors();
  const fail = useFail();
  const { token } = useSignedIn();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [now, setNow] = useState(() => new Date());
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);
  // Ответ устаревшего запроса не должен затирать свежий
  const generation = useRef(0);

  const load = useCallback(async () => {
    const mine = ++generation.current;
    try {
      const page = await getProfileReplies(token, profileId);
      if (mine !== generation.current) return;
      setNow(new Date());
      setState({ status: 'ready', replies: page.replies, nextCursor: page.nextCursor });
    } catch (caught) {
      const message = await fail(caught);
      if (mine === generation.current && message !== null) setState({ status: 'error', message });
    }
  }, [token, profileId, fail]);

  useFocusEffect(
    useCallback(() => {
      void load();
      return () => {
        generation.current++;
      };
    }, [load]),
  );

  const retry = () => {
    setState({ status: 'loading' });
    void load();
  };

  const loadMore = async () => {
    if (state.status !== 'ready' || !state.nextCursor) return;
    const mine = generation.current;
    setMoreError(null);
    setLoadingMore(true);
    try {
      const page = await getProfileReplies(token, profileId, state.nextCursor);
      if (mine !== generation.current) return;
      setState((current) => (current.status === 'ready' ? { status: 'ready', replies: [...current.replies, ...page.replies], nextCursor: page.nextCursor } : current));
    } catch (caught) {
      setMoreError(await fail(caught));
    } finally {
      setLoadingMore(false);
    }
  };

  if (state.status === 'loading') return <ActivityIndicator color={colors.accent} style={styles.spinner} />;
  if (state.status === 'error') {
    return (
      <View style={styles.notice}>
        <Text style={[type.headline, styles.center, { color: colors.text }]}>{t('profile.repliesList.loadFailed')}</Text>
        <ErrorText>{state.message}</ErrorText>
        <Button variant="secondary" size="compact" square title={t('common.retry')} onPress={retry} />
      </View>
    );
  }
  if (state.replies.length === 0) return <Text style={[type.body, styles.empty, { color: colors.muted }]}>{isMine ? t('profile.noReplies') : t('profile.emptyHere')}</Text>;

  return (
    <View>
      {state.replies.map(({ post, comment }) => {
        const photo = post.photos[0];
        // Удалённый комментарий приходит без автора; в «Ответах» таких не бывает, но тип это допускает
        const author = comment.author;
        if (!author) return null;
        return (
          <Pressable
            key={comment.commentId}
            accessibilityRole="button"
            accessibilityLabel={t('profile.repliesList.open', { name: author.displayName })}
            onPress={() => router.push({ pathname: '/posts/[postId]', params: { postId: post.postId, commentId: comment.commentId } })}
            style={({ pressed }) => [styles.item, { borderBottomColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={styles.line}>
              <View style={styles.side}>
                <Avatar avatarUrl={post.author.avatarUrl} name={post.author.displayName} size={28} />
                <View style={[styles.branch, { backgroundColor: colors.border }]} />
              </View>
              <View style={[styles.content, styles.postContent]}>
                <Text numberOfLines={1} style={[type.footnote, styles.name, { color: colors.textSecondary }]}>{post.author.displayName}</Text>
                <View style={styles.postBody}>
                  <Text numberOfLines={2} style={[type.footnote, styles.flex, { color: colors.textSecondary }]}>{post.text || (photo ? t('profile.repliesList.photo') : '')}</Text>
                  {photo ? <Image source={{ uri: mediaUrl(photo.url) ?? undefined }} style={[styles.thumb, { backgroundColor: colors.fill }]} resizeMode="cover" /> : null}
                </View>
              </View>
            </View>
            <View style={styles.line}>
              <Avatar avatarUrl={author.avatarUrl} name={author.displayName} size={28} />
              <View style={styles.content}>
                <View style={styles.head}>
                  <Text numberOfLines={1} style={[type.subhead, styles.name, styles.shrink, { color: colors.text }]}>{author.displayName}</Text>
                  <Text style={[type.footnote, { color: colors.muted }]}>{formatPostTime(new Date(comment.createdAt), now)}</Text>
                </View>
                <Text style={[type.body, { color: colors.text }]}>{comment.text}</Text>
              </View>
            </View>
          </Pressable>
        );
      })}

      {state.nextCursor ? (
        <View style={styles.more}>
          {moreError !== null ? (
            <LoadMoreError loading={loadingMore} onRetry={() => void loadMore()} />
          ) : (
            <Button variant="secondary" title={t('common.showMore')} onPress={() => void loadMore()} loading={loadingMore} />
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  spinner: { paddingVertical: 24 },
  notice: { alignItems: 'center', gap: 12, paddingVertical: 28 },
  center: { textAlign: 'center' },
  empty: { textAlign: 'center', paddingVertical: 36 },
  item: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  line: { flexDirection: 'row', gap: 10 },
  side: { width: 28, alignItems: 'center' },
  branch: { width: 1.5, flex: 1, marginTop: 4, ...bar(1.5) },
  content: { flex: 1, minWidth: 0, gap: 2 },
  postContent: { paddingBottom: 10 },
  postBody: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  thumb: { width: 40, height: 40, ...rounded('xs') },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontWeight: '700' },
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  more: { paddingTop: 16, gap: 8 },
});
