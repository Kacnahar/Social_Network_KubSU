import {
  COMMENTS_PAGE_SIZE,
  POSTS_PAGE_SIZE,
  REPLIES_PAGE_SIZE,
  type ProfileRepliesPage,
  mediaPath,
  type Comment,
  type CommentsPage,
  type Gif,
  type LikeResponse,
  type Post,
  type PostsPage,
} from '@app/shared';
import { and, asc, desc, eq, gt, inArray, lt, ne, or, sql, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import { isBlockedEitherWay, notBlockedWith, onBlock, unlessBlocked, userNotFound } from '../../core/blocks/service';
import { ApiError } from '../../core/errors';
import { deleteMedia, type MediaDeps } from '../../core/media/service';
import { canSeeContent, privateAccount, visibleAuthor } from '../../core/friends/service';
import { loadAuthors, type ProfileRef } from '../../core/profile/service';
import { notifySafely, removeNotificationsFor } from '../../core/notifications/service';
import type { Db, Tx } from '../../db/client';
import { commentLikes, mediaFiles, postComments, postLikes, postPhotos, postReports, posts, profiles } from '../../db/schema';

type PostRow = typeof posts.$inferSelect;
type CommentRow = typeof postComments.$inferSelect;

const notFound = (what: string, key: string) => new ApiError(404, 'not_found', what, key);
const postNotFound = () => notFound('Такого поста нет', 'posts.postNotFound');

// ---------- Курсор «откуда продолжать»: время и идентификатор последней показанной записи ----------

const cursorSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z_[0-9a-f-]{36}$/);

const encodeCursor = (row: { createdAt: Date; id: string }) => `${row.createdAt.toISOString()}_${row.id}`;

function decodeCursor(raw: string | undefined): { createdAt: Date; id: string } | null {
  if (raw === undefined) return null;
  const parsed = cursorSchema.safeParse(raw);
  if (!parsed.success) throw new ApiError(400, 'validation_error', 'Некорректный запрос', 'common.badRequest');
  const [iso, id] = parsed.data.split('_') as [string, string];
  return { createdAt: new Date(iso), id };
}

// ---------- Сборка ответа ----------

async function toPosts(db: Db, rows: PostRow[], viewerProfileId: string | null): Promise<Post[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.id);
  const count = sql<number>`count(*)::int`;

  const [authors, photos, likes, comments, mine] = await Promise.all([
    loadAuthors(db, rows.map((row) => row.authorProfileId)),
    db
      .select({ postId: postPhotos.postId, mediaId: postPhotos.mediaId, width: mediaFiles.width, height: mediaFiles.height })
      .from(postPhotos)
      .innerJoin(mediaFiles, eq(mediaFiles.id, postPhotos.mediaId))
      .where(inArray(postPhotos.postId, ids))
      .orderBy(asc(postPhotos.position)),
    db.select({ postId: postLikes.postId, count }).from(postLikes).where(inArray(postLikes.postId, ids)).groupBy(postLikes.postId),
    db
      .select({ postId: postComments.postId, count })
      .from(postComments)
      // Комментарии, скрытые от смотрящего из-за блокировки, не считаем
      .where(and(inArray(postComments.postId, ids), notBlockedWith(postComments.authorProfileId, viewerProfileId)))
      .groupBy(postComments.postId),
    viewerProfileId
      ? db
          .select({ postId: postLikes.postId })
          .from(postLikes)
          .where(and(inArray(postLikes.postId, ids), eq(postLikes.profileId, viewerProfileId)))
      : Promise.resolve([]),
  ]);

  const likeCounts = new Map(likes.map((row) => [row.postId, row.count]));
  const commentCounts = new Map(comments.map((row) => [row.postId, row.count]));
  const likedByMe = new Set(mine.map((row) => row.postId));

  return rows.map((row) => ({
    postId: row.id,
    author: authors.get(row.authorProfileId)!,
    text: row.text,
    gif: row.gif ?? null,
    photos: photos
      .filter((photo) => photo.postId === row.id)
      .map((photo) => ({ url: mediaPath(photo.mediaId), width: photo.width, height: photo.height })),
    likeCount: likeCounts.get(row.id) ?? 0,
    likedByMe: likedByMe.has(row.id),
    commentCount: commentCounts.get(row.id) ?? 0,
    createdAt: row.createdAt.toISOString(),
    canDelete: row.authorProfileId === viewerProfileId,
  }));
}

async function loadPostRow(db: Db, postId: string): Promise<PostRow> {
  const [row] = await db.select().from(posts).where(eq(posts.id, postId));
  if (!row) throw postNotFound();
  return row;
}

// Пост, который смотрящему можно видеть: пост закрытого аккаунта для не друга — «такого поста нет»
async function loadVisiblePost(db: Db, postId: string, viewerProfileId: string | null): Promise<PostRow> {
  const row = await loadPostRow(db, postId);
  if (!(await canSeeContent(db, viewerProfileId, row.authorProfileId))) throw postNotFound();
  return row;
}

// При блокировке убираем лайки человека на постах и комментариях другого (ядро вызывает для обеих сторон)
onBlock(async (tx: Tx, liker: string, author: string) => {
  await tx.delete(postLikes).where(and(eq(postLikes.profileId, liker), inArray(postLikes.postId, tx.select({ id: posts.id }).from(posts).where(eq(posts.authorProfileId, author)))));
  await tx
    .delete(commentLikes)
    .where(and(eq(commentLikes.profileId, liker), inArray(commentLikes.commentId, tx.select({ id: postComments.id }).from(postComments).where(eq(postComments.authorProfileId, author)))));
});

// Комментарий человека, с которым у смотрящего блокировка, для смотрящего не существует
async function requireVisibleCommentAuthor(db: Db, authorProfileId: string, viewerProfileId: string | null): Promise<void> {
  if (await isBlockedEitherWay(db, viewerProfileId, authorProfileId)) throw notFound('Такого комментария нет', 'posts.commentNotFound');
}

// ---------- Посты ----------

export async function createPost(
  db: Db,
  me: ProfileRef,
  accountId: string,
  input: { text: string; photoMediaIds: string[]; gif?: Gif },
): Promise<Post> {
  if (input.photoMediaIds.length > 0) {
    // Прикрепить можно только свои фото, загруженные для поста и ещё нигде не использованные
    const owned = await db
      .select({ id: mediaFiles.id })
      .from(mediaFiles)
      .where(
        and(inArray(mediaFiles.id, input.photoMediaIds), eq(mediaFiles.ownerAccountId, accountId), eq(mediaFiles.purpose, 'post')),
      );
    const used = await db.select({ mediaId: postPhotos.mediaId }).from(postPhotos).where(inArray(postPhotos.mediaId, input.photoMediaIds));
    if (owned.length !== input.photoMediaIds.length || used.length > 0) {
      throw new ApiError(400, 'validation_error', 'Не получилось найти загруженные фото. Выберите их ещё раз', 'media.uploadedManyNotFound');
    }
  }

  const row = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(posts)
      .values({ authorProfileId: me.profileId, text: input.text, gif: input.gif ?? null, createdAt: new Date() })
      .returning();
    if (input.photoMediaIds.length > 0) {
      await tx
        .insert(postPhotos)
        .values(input.photoMediaIds.map((mediaId, index) => ({ postId: created!.id, mediaId, position: index + 1 })));
    }
    return created!;
  });
  return (await toPosts(db, [row], me.profileId))[0]!;
}

export async function getPost(db: Db, postId: string, viewerProfileId: string | null): Promise<Post> {
  return (await toPosts(db, [await loadVisiblePost(db, postId, viewerProfileId)], viewerProfileId))[0]!;
}

export async function deletePost(deps: MediaDeps, me: ProfileRef, postId: string): Promise<void> {
  // Чужой скрытый пост — «такого поста нет», а не «нельзя»
  const row = await loadVisiblePost(deps.db, postId, me.profileId);
  if (row.authorProfileId !== me.profileId) throw new ApiError(403, 'forbidden', 'Удалить можно только свой пост', 'posts.deleteOnlyOwn');
  const photos = await deps.db.select({ mediaId: postPhotos.mediaId }).from(postPhotos).where(eq(postPhotos.postId, postId));
  await deps.db.delete(posts).where(eq(posts.id, postId));
  // Уведомления о посте и его комментариях больше не нужны
  await removeNotificationsFor(deps.db, [postId]);
  // Вместе с постом удаляются и сами файлы фото
  for (const photo of photos) await deleteMedia(deps, photo.mediaId);
}

function olderThan(cursor: { createdAt: Date; id: string } | null): SQL | undefined {
  if (!cursor) return undefined;
  return or(lt(posts.createdAt, cursor.createdAt), and(eq(posts.createdAt, cursor.createdAt), lt(posts.id, cursor.id)));
}

async function pageOfPosts(db: Db, where: SQL | undefined, viewerProfileId: string | null): Promise<PostsPage> {
  const rows = await db
    .select()
    .from(posts)
    .where(where)
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(POSTS_PAGE_SIZE + 1);
  const page = rows.slice(0, POSTS_PAGE_SIZE);
  return {
    posts: await toPosts(db, page, viewerProfileId),
    nextCursor: rows.length > POSTS_PAGE_SIZE ? encodeCursor(page.at(-1)!) : null,
  };
}

// Общая лента: посты всех пользователей, новые сверху. Друзья и подписки появятся позже.
export async function listAllPosts(db: Db, before: string | undefined, viewerProfileId: string | null): Promise<PostsPage> {
  // Посты закрытых аккаунтов попадают в ленту только их друзьям
  return pageOfPosts(db, and(olderThan(decodeCursor(before)), visibleAuthor(posts.authorProfileId, viewerProfileId)), viewerProfileId);
}

export async function listProfilePosts(
  db: Db,
  profileId: string,
  before: string | undefined,
  viewerProfileId: string | null,
): Promise<PostsPage> {
  const [profile] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.id, profileId));
  // Нет профиля или блокировка в любую сторону — одинаковое «не найдено»
  if (!profile || (await isBlockedEitherWay(db, viewerProfileId, profileId))) throw userNotFound();
  if (!(await canSeeContent(db, viewerProfileId, profileId))) throw privateAccount();
  return pageOfPosts(db, and(eq(posts.authorProfileId, profileId), olderThan(decodeCursor(before))), viewerProfileId);
}

// Вкладка «Ответы»: комментарии человека к чужим постам, новые сверху. Те же правила, что у его постов
// (закрытый аккаунт — только друзьям), плюс сам пост должен быть виден смотрящему: пост закрытого
// аккаунта не друга и пост человека, с которым у смотрящего блокировка, не показываются
export async function listProfileReplies(
  db: Db,
  profileId: string,
  before: string | undefined,
  viewerProfileId: string | null,
): Promise<ProfileRepliesPage> {
  const [profile] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.id, profileId));
  if (!profile || (await isBlockedEitherWay(db, viewerProfileId, profileId))) throw userNotFound();
  if (!(await canSeeContent(db, viewerProfileId, profileId))) throw privateAccount();
  const cursor = decodeCursor(before);
  const older = cursor
    ? or(lt(postComments.createdAt, cursor.createdAt), and(eq(postComments.createdAt, cursor.createdAt), lt(postComments.id, cursor.id)))
    : undefined;
  const rows = await db
    .select({ comment: postComments, post: posts })
    .from(postComments)
    .innerJoin(posts, eq(posts.id, postComments.postId))
    .where(
      and(
        eq(postComments.authorProfileId, profileId),
        // Ответы на свои же посты — не «ответы»
        ne(posts.authorProfileId, profileId),
        visibleAuthor(posts.authorProfileId, viewerProfileId),
        older,
      ),
    )
    .orderBy(desc(postComments.createdAt), desc(postComments.id))
    .limit(REPLIES_PAGE_SIZE + 1);
  const page = rows.slice(0, REPLIES_PAGE_SIZE);
  const uniquePosts = [...new Map(page.map((row) => [row.post.id, row.post])).values()];
  const [postList, comments] = await Promise.all([
    toPosts(db, uniquePosts, viewerProfileId),
    toComments(db, page.map((row) => row.comment), '', viewerProfileId),
  ]);
  const postById = new Map(postList.map((post) => [post.postId, post]));
  return {
    replies: page.map((row, index) => ({
      post: postById.get(row.post.id)!,
      // Удалить ответ может его автор и автор поста
      comment: { ...comments[index]!, canDelete: viewerProfileId !== null && (row.comment.authorProfileId === viewerProfileId || row.post.authorProfileId === viewerProfileId) },
    })),
    nextCursor: rows.length > REPLIES_PAGE_SIZE ? encodeCursor(page.at(-1)!.comment) : null,
  };
}

// ---------- Лайки ----------

async function likeState(db: Db, postId: string, profileId: string): Promise<LikeResponse> {
  const [total] = await db.select({ count: sql<number>`count(*)::int` }).from(postLikes).where(eq(postLikes.postId, postId));
  const [mine] = await db
    .select({ postId: postLikes.postId })
    .from(postLikes)
    .where(and(eq(postLikes.postId, postId), eq(postLikes.profileId, profileId)));
  return { likeCount: total?.count ?? 0, likedByMe: Boolean(mine) };
}

// Скрытая запись: снять свой лайк можно, но настоящего числа лайков не отдаём
const HIDDEN_LIKES: LikeResponse = { likeCount: 0, likedByMe: false };

export async function setLike(db: Db, me: ProfileRef, postId: string, liked: boolean): Promise<LikeResponse> {
  if (!liked) {
    // Снять свой лайк можно и с поста, который стал недоступен (закрыли аккаунт, удалили из друзей, блокировка)
    const row = await loadPostRow(db, postId);
    await db.delete(postLikes).where(and(eq(postLikes.postId, postId), eq(postLikes.profileId, me.profileId)));
    if (!(await canSeeContent(db, me.profileId, row.authorProfileId))) return HIDDEN_LIKES;
    return likeState(db, postId, me.profileId);
  }
  const post = await loadVisiblePost(db, postId, me.profileId);
  // Под замком пары «я — автор»: лайк не проскочит одновременно с блокировкой
  await unlessBlocked(db, me.profileId, post.authorProfileId, postNotFound, (tx) =>
    tx.insert(postLikes).values({ postId, profileId: me.profileId, createdAt: new Date() }).onConflictDoNothing(),
  );
  await notifySafely(db, { type: 'post_like', recipientProfileId: post.authorProfileId, actorProfileId: me.profileId, targetId: postId });
  return likeState(db, postId, me.profileId);
}

// ---------- Комментарии ----------

async function toComments(db: Db, rows: CommentRow[], postAuthorId: string, viewerProfileId: string | null): Promise<Comment[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.id);
  const [authors, likes, mine] = await Promise.all([
    loadAuthors(db, rows.map((row) => row.authorProfileId)),
    db.select({ commentId: commentLikes.commentId, count: sql<number>`count(*)::int` }).from(commentLikes).where(inArray(commentLikes.commentId, ids)).groupBy(commentLikes.commentId),
    viewerProfileId
      ? db.select({ commentId: commentLikes.commentId }).from(commentLikes).where(and(inArray(commentLikes.commentId, ids), eq(commentLikes.profileId, viewerProfileId)))
      : Promise.resolve([]),
  ]);
  const counts = new Map(likes.map((row) => [row.commentId, row.count]));
  const likedByMe = new Set(mine.map((row) => row.commentId));
  return rows.map((row) => ({
    commentId: row.id,
    author: authors.get(row.authorProfileId)!,
    text: row.text,
    gif: row.gif ?? null,
    likeCount: counts.get(row.id) ?? 0,
    likedByMe: likedByMe.has(row.id),
    createdAt: row.createdAt.toISOString(),
    canDelete: viewerProfileId !== null && (row.authorProfileId === viewerProfileId || postAuthorId === viewerProfileId),
  }));
}

export async function setCommentLike(db: Db, me: ProfileRef, commentId: string, liked: boolean): Promise<LikeResponse> {
  const [found] = await db
    .select({ id: postComments.id, postId: postComments.postId, authorProfileId: postComments.authorProfileId })
    .from(postComments)
    .where(eq(postComments.id, commentId));
  if (!found) throw notFound('Такого комментария нет', 'posts.commentNotFound');
  if (liked) {
    await loadVisiblePost(db, found.postId, me.profileId);
    await unlessBlocked(db, me.profileId, found.authorProfileId, () => notFound('Такого комментария нет', 'posts.commentNotFound'), (tx) =>
      tx.insert(commentLikes).values({ commentId, profileId: me.profileId, createdAt: new Date() }).onConflictDoNothing(),
    );
    await notifySafely(db, { type: 'comment_like', recipientProfileId: found.authorProfileId, actorProfileId: me.profileId, targetId: found.postId, subId: commentId });
  } else {
    await db.delete(commentLikes).where(and(eq(commentLikes.commentId, commentId), eq(commentLikes.profileId, me.profileId)));
    if (!(await commentVisible(db, found, me.profileId))) return HIDDEN_LIKES;
  }
  const [total] = await db.select({ count: sql<number>`count(*)::int` }).from(commentLikes).where(eq(commentLikes.commentId, commentId));
  return { likeCount: total?.count ?? 0, likedByMe: liked };
}

// Виден ли комментарий смотрящему: виден пост и нет блокировки с автором комментария
async function commentVisible(db: Db, comment: { postId: string; authorProfileId: string }, viewerProfileId: string | null): Promise<boolean> {
  const [post] = await db.select({ authorProfileId: posts.authorProfileId }).from(posts).where(eq(posts.id, comment.postId));
  if (!post || !(await canSeeContent(db, viewerProfileId, post.authorProfileId))) return false;
  return !(await isBlockedEitherWay(db, viewerProfileId, comment.authorProfileId));
}

export async function listComments(
  db: Db,
  postId: string,
  after: string | undefined,
  viewerProfileId: string | null,
): Promise<CommentsPage> {
  const post = await loadVisiblePost(db, postId, viewerProfileId);
  const cursor = decodeCursor(after);
  const newer = cursor
    ? or(
        gt(postComments.createdAt, cursor.createdAt),
        and(eq(postComments.createdAt, cursor.createdAt), gt(postComments.id, cursor.id)),
      )
    : undefined;
  const rows = await db
    .select()
    .from(postComments)
    // Комментарии людей, с которыми у смотрящего блокировка, не показываем
    .where(and(eq(postComments.postId, postId), newer, notBlockedWith(postComments.authorProfileId, viewerProfileId)))
    .orderBy(asc(postComments.createdAt), asc(postComments.id))
    .limit(COMMENTS_PAGE_SIZE + 1);
  const page = rows.slice(0, COMMENTS_PAGE_SIZE);
  return {
    comments: await toComments(db, page, post.authorProfileId, viewerProfileId),
    nextCursor: rows.length > COMMENTS_PAGE_SIZE ? encodeCursor(page.at(-1)!) : null,
  };
}

export async function addComment(db: Db, me: ProfileRef, postId: string, text: string, gif?: Gif): Promise<Comment> {
  const post = await loadVisiblePost(db, postId, me.profileId);
  const [row] = await db
    .insert(postComments)
    .values({ postId, authorProfileId: me.profileId, text, gif: gif ?? null, createdAt: new Date() })
    .returning();
  await notifySafely(db, { type: 'post_comment', recipientProfileId: post.authorProfileId, actorProfileId: me.profileId, targetId: postId, subId: row!.id, preview: text || 'GIF' });
  return (await toComments(db, [row!], post.authorProfileId, me.profileId))[0]!;
}

export async function deleteComment(db: Db, me: ProfileRef, commentId: string): Promise<void> {
  const [found] = await db
    .select({ authorProfileId: postComments.authorProfileId, postAuthorId: posts.authorProfileId, postId: postComments.postId })
    .from(postComments)
    .innerJoin(posts, eq(posts.id, postComments.postId))
    .where(eq(postComments.id, commentId));
  // Скрытый от меня комментарий — «такого нет», а не «нельзя»
  if (!found || !(await commentVisible(db, found, me.profileId))) throw notFound('Такого комментария нет', 'posts.commentNotFound');
  // Удалить может автор комментария и автор поста, под которым он оставлен
  if (found.authorProfileId !== me.profileId && found.postAuthorId !== me.profileId) {
    throw new ApiError(403, 'forbidden', 'Этот комментарий удалить нельзя', 'posts.cannotDeleteComment');
  }
  await db.delete(postComments).where(eq(postComments.id, commentId));
  await removeNotificationsFor(db, [commentId]);
}

// ---------- Жалобы ----------

export async function report(
  db: Db,
  reporterProfileId: string | null,
  target: { type: 'post' | 'comment'; id: string },
  reason: string,
): Promise<void> {
  const table = target.type === 'post' ? posts : postComments;
  const [exists] = await db.select({ id: table.id, authorProfileId: table.authorProfileId }).from(table).where(eq(table.id, target.id));
  if (!exists) throw target.type === 'post' ? postNotFound() : notFound('Такого комментария нет', 'posts.commentNotFound');
  // Жаловаться можно только на то, что видишь (закрытый аккаунт не друга — «такого нет»)
  const postId = target.type === 'post' ? target.id : (await db.select({ postId: postComments.postId }).from(postComments).where(eq(postComments.id, target.id)))[0]!.postId;
  await loadVisiblePost(db, postId, reporterProfileId);
  if (target.type === 'comment') await requireVisibleCommentAuthor(db, exists.authorProfileId, reporterProfileId);
  // Повторная жалоба того же человека на ту же запись ничего не добавляет
  if (reporterProfileId) {
    const [already] = await db
      .select({ id: postReports.id })
      .from(postReports)
      .where(
        and(
          eq(postReports.reporterProfileId, reporterProfileId),
          eq(postReports.targetType, target.type),
          eq(postReports.targetId, target.id),
        ),
      );
    if (already) return;
  }
  await db.insert(postReports).values({
    reporterProfileId,
    targetType: target.type,
    targetId: target.id,
    targetAuthorProfileId: exists.authorProfileId,
    reason,
    createdAt: new Date(),
  });
}
