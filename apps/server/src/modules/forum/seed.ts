// ТОЛЬКО для разработки: несколько тем, чтобы форум не был пустым. Авторы — тестовые профили, какие уже есть.

import { asc, ne, eq } from 'drizzle-orm';
import type { Db } from '../../db/client';
import { accounts, forumMessages, forumTopics, profiles } from '../../db/schema';

const TOPICS = [
  { category: 'study', title: 'Где сдавать лабораторные по ЭВМ?', text: 'Подскажите, в какой аудитории и до какого числа принимают.', isQuestion: true, messages: ['Во вторник и четверг с 14:00 в аудитории 215, список на двери.', 'До 20 декабря, потом только на пересдаче.'] },
  { category: 'dorm', title: 'Когда отключат воду в общежитии?', text: 'Объявили, но без времени. Кто знает точнее?', isQuestion: true, messages: ['На этаже написали, что с 10 до 16.', 'Набирайте воду заранее.'] },
  { category: 'offtopic', title: 'Ищу компанию на хакатон в декабре', text: 'Нужны дизайнер и бэкендер.', isQuestion: false, messages: ['Могу сделать интерфейс, портфолио пришлю.'] },
] as const;

export async function seedDevForum(db: Db, now: Date): Promise<void> {
  const [existing] = await db.select({ id: forumTopics.id }).from(forumTopics).limit(1);
  if (existing) return;
  const authors = await db
    .select({ id: profiles.id })
    .from(profiles)
    .innerJoin(accounts, eq(accounts.id, profiles.accountId))
    .where(ne(accounts.role, 'guest'))
    .orderBy(asc(profiles.createdAt))
    .limit(3);
  if (authors.length === 0) return;
  const authorAt = (index: number) => authors[index % authors.length]!.id;
  for (const [index, topic] of TOPICS.entries()) {
    const started = now.getTime() - (index + 1) * 3 * 3_600_000;
    const [created] = await db
      .insert(forumTopics)
      .values({ authorProfileId: authorAt(index), category: topic.category, title: topic.title, text: topic.text, isQuestion: topic.isQuestion, createdAt: new Date(started) })
      .returning();
    await db
      .insert(forumMessages)
      .values(topic.messages.map((text, n) => ({ topicId: created!.id, authorProfileId: authorAt(index + n + 1), text, createdAt: new Date(started + (n + 1) * 600_000) })));
  }
}
