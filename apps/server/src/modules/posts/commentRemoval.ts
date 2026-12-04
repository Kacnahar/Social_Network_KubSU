// Удаление комментария с учётом ветки и счётчика ответов. Единственное место, где комментарии удаляются поштучно:
// им пользуются запросы модуля, админка и удаление аккаунта. Зависит только от таблиц.

import { and, desc, eq, isNull, ne, sql } from 'drizzle-orm';
import type { DbOrTx } from '../../db/client';
import { commentLikes, postComments, posts, profiles } from '../../db/schema';

// Удаляет комментарий. Если у него есть ответы — оставляет в ветке «заглушку» без текста, GIF и автора.
// false — такого комментария нет или он уже удалён
export async function removeComment(db: DbOrTx, commentId: string, now: Date): Promise<boolean> {
  const [row] = await db.select().from(postComments).where(eq(postComments.id, commentId));
  if (!row || row.deletedAt !== null) return false;

  if (row.replyCount > 0) {
    // У «заглушки» не остаётся ни текста, ни лайков
    await db.delete(commentLikes).where(eq(commentLikes.commentId, commentId));
    await db
      .update(postComments)
      .set({ deletedAt: now, text: '', gif: null, authorProfileId: null })
      .where(eq(postComments.id, commentId));
    return true;
  }

  await db.delete(postComments).where(eq(postComments.id, commentId));
  // Вверх по ветке: у родителя стало на ответ меньше; опустевшая «заглушка» больше не нужна
  let parentId = row.parentId;
  while (parentId) {
    const [parent] = await db
      .update(postComments)
      .set({ replyCount: sql`greatest(${postComments.replyCount} - 1, 0)` })
      .where(eq(postComments.id, parentId))
      .returning({ replyCount: postComments.replyCount, deletedAt: postComments.deletedAt, parentId: postComments.parentId });
    if (!parent || parent.deletedAt === null || parent.replyCount > 0) break;
    await db.delete(postComments).where(eq(postComments.id, parentId));
    parentId = parent.parentId;
  }
  return true;
}

// Перед удалением аккаунта: убрать комментарии человека под чужими постами так, чтобы чужие ответы и счётчики уцелели.
// Комментарии под его собственными постами исчезнут вместе с постами
export async function removeCommentsOfAccount(db: DbOrTx, accountId: string, now: Date): Promise<void> {
  const [profile] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.accountId, accountId));
  if (!profile) return;
  const rows = await db
    .select({ id: postComments.id })
    .from(postComments)
    .innerJoin(posts, eq(posts.id, postComments.postId))
    .where(and(eq(postComments.authorProfileId, profile.id), isNull(postComments.deletedAt), ne(posts.authorProfileId, profile.id)))
    // Сначала новые: ответ всегда новее своего родителя, поэтому ветка из одних своих комментариев удалится целиком
    .orderBy(desc(postComments.createdAt), desc(postComments.id));
  for (const row of rows) await removeComment(db, row.id, now);
}
