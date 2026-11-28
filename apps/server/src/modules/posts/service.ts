import {
  COMMENTS_PAGE_SIZE,
  COMMENT_REPLIES_PAGE_SIZE,
  COMMENT_REPLIES_PREVIEW,
  POSTS_PAGE_SIZE,
  mediaPath,
  type Author,
  type Comment,
  type CommentRepliesPage,
  type CommentsPage,
  type Gif,
  type LikeResponse,
  type Post,
  type PostsPage,
} from '@app/shared';
import { and, asc, desc, eq, gt, inArray, isNull, lt, lte, or, sql, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import { ApiError } from '../../core/errors';
import { deleteMedia, type MediaDeps } from '../../core/media/service';
import type { ProfileRef } from '../../core/profile/service';
import type { Db } from '../../db/client';
import { accounts, mediaFiles, postComments, postLikes, postPhotos, postReports, posts, profileBlocks, profiles } from '../../db/schema';
import { removeComment } from './commentRemoval';

type PostRow = typeof posts.$inferSelect;
type CommentRow = typeof postComments.$inferSelect;

const notFound = (what: string) => new ApiError(404, 'not_found', what);
const postNotFound = () => notFound('Такого поста нет');

// ---------- Курсор «откуда продолжать»: время и идентификатор последней показанной записи ----------

const cursorSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z_[0-9a-f-]{36}$/);

const encodeCursor = (row: { createdAt: Date; id: string }) => `${row.createdAt.toISOString()}_${row.id}`;

function decodeCursor(raw: string | undefined): { createdAt: Date; id: string } | null {
  if (raw === undefined) return null;
  const parsed = cursorSchema.safeParse(raw);
  if (!parsed.success) throw new ApiError(400, 'validation_error', 'Некорректный запрос');
  const [iso, id] = parsed.data.split('_') as [string, string];
  return { createdAt: new Date(iso), id };
}

// ---------- Сборка ответа ----------

async function loadAuthors(db: Db, profileIds: string[]): Promise<Map<string, Author>> {
  if (profileIds.length === 0) return new Map();
  const rows = await db
    .select({ id: profiles.id, displayName: profiles.displayName, avatarMediaId: profiles.avatarMediaId, role: accounts.role })
    .from(profiles)
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(inArray(profiles.id, [...new Set(profileIds)]));
  return new Map(
    rows.map((row) => [
      row.id,
      {
        profileId: row.id,
        displayName: row.displayName,
        avatarUrl: row.avatarMediaId ? mediaPath(row.avatarMediaId) : null,
        role: row.role,
      },
    ]),
  );
}

async function toPosts(db: Db, rows: PostRow[], viewerProfileId: string | null): Promise<Post[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.id);
  const count = sql<number>`count(*)::int`;

  const [authors, photos, likes, mine] = await Promise.all([
    loadAuthors(db, rows.map((row) => row.authorProfileId)),
    db
      .select({ postId: postPhotos.postId, mediaId: postPhotos.mediaId, width: mediaFiles.width, height: mediaFiles.height })
      .from(postPhotos)
      .innerJoin(mediaFiles, eq(mediaFiles.id, postPhotos.mediaId))
      .where(inArray(postPhotos.postId, ids))
      .orderBy(asc(postPhotos.position)),
    db.select({ postId: postLikes.postId, count }).from(postLikes).where(inArray(postLikes.postId, ids)).groupBy(postLikes.postId),
    viewerProfileId
      ? db
          .select({ postId: postLikes.postId })
          .from(postLikes)
          .where(and(inArray(postLikes.postId, ids), eq(postLikes.profileId, viewerProfileId)))
      : Promise.resolve([]),
  ]);

  const likeCounts = new Map(likes.map((row) => [row.postId, row.count]));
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
    commentCount: row.commentCount,
    createdAt: row.createdAt.toISOString(),
    canDelete: row.authorProfileId === viewerProfileId,
  }));
}

async function loadPostRow(db: Db, postId: string): Promise<PostRow> {
  const [row] = await db.select().from(posts).where(eq(posts.id, postId));
  if (!row) throw postNotFound();
  return row;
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
      throw new ApiError(400, 'validation_error', 'Не получилось найти загруженные фото. Выберите их ещё раз');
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
  return (await toPosts(db, [await loadPostRow(db, postId)], viewerProfileId))[0]!;
}

export async function deletePost(deps: MediaDeps, me: ProfileRef, postId: string): Promise<void> {
  const row = await loadPostRow(deps.db, postId);
  if (row.authorProfileId !== me.profileId) throw new ApiError(403, 'forbidden', 'Удалить можно только свой пост');
  const photos = await deps.db.select({ mediaId: postPhotos.mediaId }).from(postPhotos).where(eq(postPhotos.postId, postId));
  await deps.db.delete(posts).where(eq(posts.id, postId));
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
  return pageOfPosts(db, olderThan(decodeCursor(before)), viewerProfileId);
}

export async function listProfilePosts(
  db: Db,
  profileId: string,
  before: string | undefined,
  viewerProfileId: string | null,
): Promise<PostsPage> {
  const [profile] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.id, profileId));
  if (!profile) throw notFound('Такого профиля нет');
  return pageOfPosts(db, and(eq(posts.authorProfileId, profileId), olderThan(decodeCursor(before))), viewerProfileId);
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

export async function setLike(db: Db, me: ProfileRef, postId: string, liked: boolean): Promise<LikeResponse> {
  await loadPostRow(db, postId);
  if (liked) {
    await db.insert(postLikes).values({ postId, profileId: me.profileId, createdAt: new Date() }).onConflictDoNothing();
  } else {
    await db.delete(postLikes).where(and(eq(postLikes.postId, postId), eq(postLikes.profileId, me.profileId)));
  }
  return likeState(db, postId, me.profileId);
}

// ---------- Комментарии ----------

const commentNotFound = () => notFound('Такого комментария нет');

async function toComments(db: Db, rows: CommentRow[], postAuthorId: string, viewerProfileId: string | null): Promise<Comment[]> {
  if (rows.length === 0) return [];
  // Авторы родителей: чтобы показать, кому ответили
  const known = new Map(rows.map((row) => [row.id, row.authorProfileId]));
  const missing = [...new Set(rows.flatMap((row) => (row.parentId && !known.has(row.parentId) ? [row.parentId] : [])))];
  if (missing.length > 0) {
    const parents = await db
      .select({ id: postComments.id, authorProfileId: postComments.authorProfileId })
      .from(postComments)
      .where(inArray(postComments.id, missing));
    for (const parent of parents) known.set(parent.id, parent.authorProfileId);
  }
  const authors = await loadAuthors(db, [...known.values()].flatMap((id) => (id ? [id] : [])));

  return rows.map((row) => {
    const deleted = row.deletedAt !== null || row.authorProfileId === null;
    const parentAuthor = row.parentId ? authors.get(known.get(row.parentId) ?? '') : undefined;
    return {
      commentId: row.id,
      postId: row.postId,
      parentId: row.parentId,
      rootId: row.rootId,
      author: deleted ? null : (authors.get(row.authorProfileId!) ?? null),
      text: deleted ? '' : row.text,
      gif: deleted ? null : (row.gif ?? null),
      createdAt: row.createdAt.toISOString(),
      canDelete: !deleted && viewerProfileId !== null && (row.authorProfileId === viewerProfileId || postAuthorId === viewerProfileId),
      deleted,
      replyCount: row.replyCount,
      isPostAuthor: !deleted && row.authorProfileId === postAuthorId,
      replyTo: parentAuthor ? { profileId: parentAuthor.profileId, displayName: parentAuthor.displayName } : null,
    };
  });
}

function newerThan(cursor: { createdAt: Date; id: string } | null): SQL | undefined {
  if (!cursor) return undefined;
  return or(gt(postComments.createdAt, cursor.createdAt), and(eq(postComments.createdAt, cursor.createdAt), gt(postComments.id, cursor.id)));
}

// Верхние комментарии поста; у каждого — первые ответы его ветки
export async function listComments(
  db: Db,
  postId: string,
  after: string | undefined,
  viewerProfileId: string | null,
): Promise<CommentsPage> {
  const post = await loadPostRow(db, postId);
  const rows = await db
    .select()
    .from(postComments)
    .where(and(eq(postComments.postId, postId), isNull(postComments.parentId), newerThan(decodeCursor(after))))
    .orderBy(asc(postComments.createdAt), asc(postComments.id))
    .limit(COMMENTS_PAGE_SIZE + 1);
  const roots = rows.slice(0, COMMENTS_PAGE_SIZE);
  const nextCursor = rows.length > COMMENTS_PAGE_SIZE ? encodeCursor(roots.at(-1)!) : null;
  if (roots.length === 0) return { comments: [], nextCursor };

  // Первые ответы каждой ветки одним запросом: нумеруем ответы внутри ветки по времени. Берём на один больше,
  // чтобы знать, есть ли продолжение
  const ranked = db
    .select({
      id: postComments.id,
      position: sql<number>`row_number() over (partition by ${postComments.rootId} order by ${postComments.createdAt}, ${postComments.id})`.as('position'),
    })
    .from(postComments)
    .where(inArray(postComments.rootId, roots.map((root) => root.id)))
    .as('ranked');
  const picked = await db.select({ id: ranked.id }).from(ranked).where(lte(ranked.position, COMMENT_REPLIES_PREVIEW + 1));
  const replyRows = picked.length
    ? await db
        .select()
        .from(postComments)
        .where(inArray(postComments.id, picked.map((row) => row.id)))
        .orderBy(asc(postComments.createdAt), asc(postComments.id))
    : [];

  const previews = new Map<string, CommentRow[]>();
  const hasMore = new Set<string>();
  for (const row of replyRows) {
    const list = previews.get(row.rootId!) ?? [];
    if (list.length < COMMENT_REPLIES_PREVIEW) list.push(row);
    else hasMore.add(row.rootId!);
    previews.set(row.rootId!, list);
  }

  const shown = [...roots, ...[...previews.values()].flat()];
  const byId = new Map((await toComments(db, shown, post.authorProfileId, viewerProfileId)).map((comment) => [comment.commentId, comment]));
  return {
    comments: roots.map((root) => {
      const preview = previews.get(root.id) ?? [];
      return {
        ...byId.get(root.id)!,
        replies: preview.map((row) => byId.get(row.id)!),
        repliesCursor: hasMore.has(root.id) ? encodeCursor(preview.at(-1)!) : null,
      };
    }),
    nextCursor,
  };
}

// «Показать ещё»: ответы ветки (все уровни) от старых к новым. Годится номер любого комментария ветки
export async function listReplies(
  db: Db,
  commentId: string,
  after: string | undefined,
  viewerProfileId: string | null,
): Promise<CommentRepliesPage> {
  const [comment] = await db
    .select({ id: postComments.id, rootId: postComments.rootId, postId: postComments.postId })
    .from(postComments)
    .where(eq(postComments.id, commentId));
  if (!comment) throw commentNotFound();
  const post = await loadPostRow(db, comment.postId);
  const rows = await db
    .select()
    .from(postComments)
    .where(and(eq(postComments.rootId, comment.rootId ?? comment.id), newerThan(decodeCursor(after))))
    .orderBy(asc(postComments.createdAt), asc(postComments.id))
    .limit(COMMENT_REPLIES_PAGE_SIZE + 1);
  const page = rows.slice(0, COMMENT_REPLIES_PAGE_SIZE);
  return {
    comments: await toComments(db, page, post.authorProfileId, viewerProfileId),
    nextCursor: rows.length > COMMENT_REPLIES_PAGE_SIZE ? encodeCursor(page.at(-1)!) : null,
  };
}

// Заблокировал ли кто-то из пары другого (в любую сторону)
async function isBlockedPair(db: Db, me: string, others: string[]): Promise<boolean> {
  const ids = others.filter((id) => id !== me);
  if (ids.length === 0) return false;
  const [found] = await db
    .select({ blocker: profileBlocks.blockerProfileId })
    .from(profileBlocks)
    .where(
      or(
        and(eq(profileBlocks.blockerProfileId, me), inArray(profileBlocks.blockedProfileId, ids)),
        and(eq(profileBlocks.blockedProfileId, me), inArray(profileBlocks.blockerProfileId, ids)),
      ),
    )
    .limit(1);
  return Boolean(found);
}

// Кому сообщить о новом комментарии: автору родителя — «Вам ответили», автору поста — «Новый комментарий».
// Себе не сообщаем; если автор поста и есть автор родителя — одно сообщение
export type CommentNotice = { profileId: string; kind: 'reply' | 'comment' };

export async function addComment(
  db: Db,
  me: ProfileRef,
  postId: string,
  input: { text: string; gif?: Gif; parentId?: string },
): Promise<{ comment: Comment; notices: CommentNotice[]; postAuthorId: string }> {
  const post = await loadPostRow(db, postId);
  let parent: CommentRow | null = null;
  if (input.parentId) {
    const [found] = await db.select().from(postComments).where(eq(postComments.id, input.parentId));
    if (!found || found.deletedAt !== null) throw notFound('Комментарий, на который вы отвечаете, удалён');
    if (found.postId !== postId) throw new ApiError(400, 'validation_error', 'Этот комментарий относится к другому посту');
    parent = found;
  }
  const others = [post.authorProfileId, ...(parent?.authorProfileId ? [parent.authorProfileId] : [])];
  if (await isBlockedPair(db, me.profileId, others)) {
    throw new ApiError(403, 'user_blocked', 'Вы не можете комментировать: один из вас заблокировал другого');
  }

  const row = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(postComments)
      .values({
        postId,
        authorProfileId: me.profileId,
        parentId: parent?.id ?? null,
        rootId: parent ? (parent.rootId ?? parent.id) : null,
        text: input.text,
        gif: input.gif ?? null,
        createdAt: new Date(),
      })
      .returning();
    if (parent) {
      await tx
        .update(postComments)
        .set({ replyCount: sql`${postComments.replyCount} + 1` })
        .where(eq(postComments.id, parent.id));
    }
    await tx
      .update(posts)
      .set({ commentCount: sql`${posts.commentCount} + 1` })
      .where(eq(posts.id, postId));
    return created!;
  });

  const notices: CommentNotice[] = [];
  if (parent?.authorProfileId && parent.authorProfileId !== me.profileId) notices.push({ profileId: parent.authorProfileId, kind: 'reply' });
  if (post.authorProfileId !== me.profileId && post.authorProfileId !== parent?.authorProfileId) {
    notices.push({ profileId: post.authorProfileId, kind: 'comment' });
  }
  return { comment: (await toComments(db, [row], post.authorProfileId, me.profileId))[0]!, notices, postAuthorId: post.authorProfileId };
}

export async function deleteComment(db: Db, me: ProfileRef, commentId: string): Promise<{ postId: string; postAuthorId: string }> {
  const [found] = await db
    .select({ authorProfileId: postComments.authorProfileId, deletedAt: postComments.deletedAt, postId: postComments.postId, postAuthorId: posts.authorProfileId })
    .from(postComments)
    .innerJoin(posts, eq(posts.id, postComments.postId))
    .where(eq(postComments.id, commentId));
  if (!found || found.deletedAt !== null) throw commentNotFound();
  // Удалить может автор комментария и автор поста, под которым он оставлен
  if (found.authorProfileId !== me.profileId && found.postAuthorId !== me.profileId) {
    throw new ApiError(403, 'forbidden', 'Этот комментарий удалить нельзя');
  }
  // Если есть ответы, комментарий остаётся в ветке как «Комментарий удалён»
  await db.transaction((tx) => removeComment(tx, commentId, new Date()));
  return { postId: found.postId, postAuthorId: found.postAuthorId };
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
  // Удалённый комментарий-«заглушка» остался без автора: жаловаться уже не на что
  if (!exists || exists.authorProfileId === null) throw notFound(target.type === 'post' ? 'Такого поста нет' : 'Такого комментария нет');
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
