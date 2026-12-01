import { useSyncExternalStore } from 'react';
import { testPhotos } from '../ads/testPhotos';
import type { Attachment } from './attachments';

// Форум: темы студентов и ответы на них. Сервера для него пока нет: всё на тестовых данных и живёт в памяти приложения.

export type ForumCategory = 'study' | 'dorm' | 'faculty' | 'questions' | 'jobs' | 'offtopic';

export const FORUM_CATEGORIES: readonly { value: ForumCategory; label: string }[] = [
  { value: 'study', label: 'Учёба' },
  { value: 'dorm', label: 'Общежитие' },
  { value: 'faculty', label: 'Факультеты' },
  { value: 'questions', label: 'Вопросы' },
  { value: 'jobs', label: 'Работа и стажировки' },
  { value: 'offtopic', label: 'Офтоп' },
];

export const categoryLabel = (category: ForumCategory): string => FORUM_CATEGORIES.find((item) => item.value === category)?.label ?? '';

export const TOPIC_TITLE_MAX = 100;
export const TOPIC_TEXT_MAX = 1000;
export const TOPIC_PHOTOS_MAX = 4;
export const REPLY_TEXT_MAX = 500;

export type ForumRole = 'student' | 'teacher';

export type Topic = {
  topicId: string;
  category: ForumCategory;
  title: string;
  text: string;
  author: string;
  authorId: string;
  authorRole: ForumRole;
  photos: string[];
  pinned: boolean;
  // Вопрос: автор может отметить лучший ответ
  isQuestion: boolean;
  bestReplyId: string | null;
  likes: number;
  replies: number;
  createdAt: string;
};

export type Reply = {
  replyId: string;
  topicId: string;
  // null — ответ на саму тему; иначе на другой ответ
  parentId: string | null;
  author: string;
  authorId: string;
  authorRole: ForumRole;
  text: string;
  likes: number;
  // Фото и файлы сообщения (пока только в памяти приложения)
  attachments?: Attachment[];
  createdAt: string;
};

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

type Seed = Partial<Topic> & Pick<Topic, 'topicId' | 'category' | 'title' | 'text' | 'author' | 'createdAt'>;
const topic = (seed: Seed): Topic => ({
  authorId: `u-${seed.author}`,
  authorRole: 'student',
  photos: [],
  pinned: false,
  isQuestion: false,
  bestReplyId: null,
  likes: 0,
  replies: 0,
  ...seed,
});

const reply = (replyId: string, topicId: string, parentId: string | null, author: string, text: string, hours: number, likes = 0, authorRole: ForumRole = 'student', attachments: Attachment[] = []): Reply => ({
  replyId,
  topicId,
  parentId,
  author,
  authorId: `u-${author}`,
  authorRole,
  text,
  likes,
  ...(attachments.length > 0 ? { attachments } : {}),
  createdAt: hoursAgo(hours),
});

const SEED_REPLIES: Reply[] = [
  reply('r1', 'f1', null, 'Дарья Ким', 'Во вторник и четверг с 14:00 в аудитории 215, список на двери.', 0.1, 4),
  reply('r2', 'f1', 'r1', 'Марк Соколов', 'Спасибо! А до какого числа последний срок?', 0.1),
  reply('r3', 'f1', 'r2', 'Дарья Ким', 'До 20 декабря, потом только на пересдаче.', 0.1, 1),
  reply('r4', 'f1', null, 'Елена Викторовна Лебедева', 'Работы принимаю по записи, напишите мне на кафедру.', 0.15, 6, 'teacher'),

  reply('r10', 'f2', null, 'Игорь Лебедев', 'У нас на этаже написали, что с 10 до 16.', 1.2, 2),
  reply('r11', 'f2', null, 'Анна Иванова', 'Набирайте воду заранее, в прошлый раз отключали на весь день.', 1.1, 5),
  reply('r12', 'f2', 'r11', 'Дарья Ким', 'Уже набрала, спасибо.', 1),

  // Живая переписка студентов в теме f3 (27 сообщений за двое суток); parentId — на какое сообщение отвечают (цитата)
  reply('c1', 'f3', null, 'Софья Власова', 'Я начала с производных и пределов, на них строится почти всё', 45.5),
  reply('c2', 'f3', null, 'Игорь Лебедев', 'Мне помогли задачи прошлых лет, они почти все повторяются', 45.4),
  reply('c3', 'f3', 'c2', 'Максим Орлов', 'А где их взять?', 45.3),
  reply('c4', 'f3', 'c3', 'Игорь Лебедев', 'У старосты в общем чате, пинг в закрепе', 45.1),
  reply('c5', 'f3', null, 'Максим Орлов', 'Нашёл, спасибо!', 45),
  reply('c6', 'f3', null, 'Алина Громова', 'Кто-нибудь ходил на консультацию? Там разбирают билеты?', 29.5),
  reply('c7', 'f3', 'c6', 'Дарья Ким', 'Ходила в четверг, разбирали теоремы по рядам', 29.3),
  reply('c8', 'f3', null, 'Елена Викторовна Лебедева', 'Начните с определений и теорем: на экзамене я спрашиваю именно их. Доказательства по желанию, но за них будет бонус.', 29, 0, 'teacher'),
  reply('c9', 'f3', 'c8', 'Максим Орлов', 'Спасибо, Елена Викторовна! А примеры нужно знать?', 28.8),
  reply('c10', 'f3', 'c9', 'Елена Викторовна Лебедева', 'Да, по одному на каждую теорему', 28.6, 0, 'teacher'),
  reply('c11', 'f3', null, 'Олег Белов', 'Конспект первых двух глав выложил в облако, ссылка в профиле', 28.4),
  reply('c12', 'f3', 'c11', 'Мария Орлова', 'Скинь, пожалуйста, мне не открывается', 28),
  reply('c13', 'f3', 'c12', 'Олег Белов', 'Проверь ещё раз, открыл доступ всем', 27.8),
  reply('c14', 'f3', null, 'Софья Власова', 'Кто идёт сегодня в библиотеку готовиться? Можно сесть вместе', 8),
  reply('c15', 'f3', 'c14', 'Алина Громова', 'Я иду к трём', 7.9),
  reply('c16', 'f3', 'c14', 'Дарья Ким', 'И я, займу места у окна', 7.8),
  reply('c17', 'f3', null, 'Максим Орлов', 'Беру с собой задачник, будем решать вслух', 7.6),
  reply('c17b', 'f3', null, 'Максим Орлов', 'Вот что у нас получилось с задачами по рядам', 7.55, 0, 'student', [
    { id: 'p1', kind: 'image', uri: testPhotos(5, 1)[0] as string, name: 'Фото', size: 0 },
    { id: 'p2', kind: 'image', uri: testPhotos(6, 1)[0] as string, name: 'Фото', size: 0 },
    { id: 'p3', kind: 'image', uri: testPhotos(7, 1)[0] as string, name: 'Фото', size: 0 },
  ]),
  reply('c18', 'f3', null, 'Игорь Лебедев', 'Помогает объяснять тему другу вслух', 6),
  reply('c18b', 'f3', null, 'Игорь Лебедев', 'Проверено на себе, правда', 5.95),
  reply('c19', 'f3', 'c18', 'Мария Орлова', 'Согласна, так сразу видно, где пробелы', 5.5),
  reply('c20', 'f3', null, 'Олег Белов', 'Кстати, на кафедре повесили список вопросов к экзамену', 3),
  reply('c20b', 'f3', null, 'Олег Белов', 'Сохранил список и конспект, держите', 2.9, 0, 'student', [
    { id: 'f1', kind: 'file', uri: 'test://exam-questions.pdf', name: 'Вопросы к экзамену.pdf', size: 482 * 1024 },
    { id: 'f2', kind: 'file', uri: 'test://notes.docx', name: 'Конспект, главы 1–2.docx', size: Math.round(1.4 * 1024 * 1024) },
  ]),
  reply('c21', 'f3', 'c20', 'Софья Власова', 'Спасибо, сейчас сфоткаю и пришлю в чат', 2.8),
  reply('c22', 'f3', null, 'Дарья Ким', 'Там тридцать вопросов, из них половина доказательства', 1.5),
  reply('c23', 'f3', 'c22', 'Алина Громова', 'Значит, учим теоремы, как и говорила Елена Викторовна', 1.2),
  reply('c24', 'f3', null, 'Максим Орлов', 'Всем спасибо, составил план на две недели', 0.6),
  reply('c25', 'f3', 'c24', 'Игорь Лебедев', 'Покажешь план? Хочу свериться', 0.4),
  reply('c26', 'f3', 'c25', 'Максим Орлов', 'Конечно, скину вечером', 0.3),

  reply('r30', 'f4', null, 'Олег Белов', 'Я бэкендер, пиши в личку, обсудим.', 8, 1),
  reply('r31', 'f4', null, 'Мария Орлова', 'Могу сделать интерфейс, портфолио пришлю.', 7.5, 2),

  reply('r40', 'f5', null, 'Сергей Ильич Петров', 'Пекарня за углом — выпечка от 60 рублей.', 26, 7),
  reply('r41', 'f5', null, 'Дарья Ким', 'Бизнес-ланч в кафе на соседней улице до 15:00.', 25, 4),
  reply('r42', 'f5', 'r41', 'Игорь Лебедев', 'А сколько там по цене?', 24.5),
  reply('r43', 'f5', 'r42', 'Дарья Ким', 'Около 250 рублей, суп и второе.', 24),

  reply('r50', 'f6', null, 'Анна Иванова', 'Паспорт, справка из медпункта и два фото 3×4.', 50, 3),

  reply('r60', 'f7', null, 'Дарья Ким', 'Приходите на кафедру в среду, там расскажут про выбор профиля.', 5, 2),
  reply('r61', 'f7', null, 'Игорь Лебедев', 'Я выбрал по предметам, которые больше нравятся, не жалею.', 4.5, 1),

  reply('r70', 'f8', null, 'Мария Орлова', 'Берите справку онлайн через личный кабинет, готовят за день.', 3, 5),
  reply('r71', 'f8', 'r70', 'Алина Громова', 'Сработало, спасибо!', 2.5),
  reply('r72', 'f8', null, 'Елена Викторовна Лебедева', 'Также можно забрать в деканате, но там очередь.', 2, 3, 'teacher'),

  reply('r80', 'f9', null, 'Олег Белов', 'Подавайте до 1 декабря, иначе места разберут.', 2, 1),
];

const SEED_TOPICS: Topic[] = [
  topic({ topicId: 'f0', category: 'study', title: 'Правила форума: прочитайте перед первой темой', text: 'Будьте вежливы, не размещайте чужие данные и не публикуйте рекламу. Если вопрос про учёбу — выбирайте раздел «Учёба», про заселение — «Общежитие».', author: 'Модератор', authorRole: 'teacher', pinned: true, likes: 21, createdAt: hoursAgo(300) }),
  topic({ topicId: 'f1', category: 'study', title: 'Где сдавать лабораторные по ЭВМ?', text: 'Подскажите, в какой аудитории и до какого числа принимают. На сайте кафедры ничего нет.', author: 'Марк Соколов', isQuestion: true, bestReplyId: 'r1', likes: 3, replies: 4, createdAt: hoursAgo(0.2) }),
  topic({ topicId: 'f2', category: 'dorm', title: 'Кто в общежитии №4 — когда отключат воду?', text: 'Сегодня объявили, но без времени. Кто знает точнее?', author: 'Дарья Ким', isQuestion: true, likes: 8, createdAt: hoursAgo(1.5) }),
  topic({ topicId: 'f3', category: 'study', title: 'Как готовиться к экзамену по матанализу', text: 'Делитесь конспектами и советами. Экзамен через две недели, а я только дошёл до рядов. Особенно тяжело даются пределы и производные сложных функций.', author: 'Максим Орлов', photos: testPhotos(2, 2), isQuestion: true, bestReplyId: 'c8', likes: 24, createdAt: hoursAgo(46) }),
  topic({ topicId: 'f4', category: 'offtopic', title: 'Ищу компанию на хакатон в декабре', text: 'Нужны дизайнер и бэкендер. Идея — приложение для поиска попутчиков между общежитием и университетом.', author: 'Алина Громова', likes: 11, createdAt: hoursAgo(9) }),
  topic({ topicId: 'f5', category: 'offtopic', title: 'Где поесть недорого рядом с главным корпусом?', text: 'Хочется чего-то кроме столовой.', author: 'Игорь Лебедев', likes: 17, createdAt: hoursAgo(27) }),
  topic({ topicId: 'f6', category: 'dorm', title: 'Правила заселения в новом семестре', text: 'Кто уже узнавал, что нужно с собой?', author: 'Сергей Ильич Петров', isQuestion: true, bestReplyId: 'r50', likes: 2, createdAt: hoursAgo(52) }),
  topic({ topicId: 'f7', category: 'faculty', title: 'Как выбрать профиль на втором курсе?', text: 'Не могу определиться между двумя направлениями. Что советуют старшекурсники?', author: 'Максим Орлов', isQuestion: true, likes: 4, createdAt: hoursAgo(6) }),
  topic({ topicId: 'f8', category: 'questions', title: 'Как получить справку об обучении?', text: 'Нужна для военкомата, срочно. Куда обращаться и сколько ждать?', author: 'Алина Громова', isQuestion: true, bestReplyId: 'r70', likes: 6, createdAt: hoursAgo(4) }),
  topic({ topicId: 'f9', category: 'jobs', title: 'Стажировка для первокурсников — реально?', text: 'Слышал, что есть программы с четвёртого семестра. Есть ли что-то раньше?', author: 'Олег Белов', likes: 5, createdAt: hoursAgo(3) }),
  topic({ topicId: 'f10', category: 'questions', title: 'Можно ли пересдать зачёт без допуска?', text: 'Пропустил практику по болезни, справка есть.', author: 'Софья Власова', isQuestion: true, likes: 0, createdAt: hoursAgo(0.6) }),
  topic({ topicId: 'f11', category: 'faculty', title: 'Расписание консультаций юридического факультета', text: 'Выкладываем сюда актуальные часы консультаций, чтобы не искать по сайту.', author: 'Мария Орлова', likes: 9, createdAt: hoursAgo(40) }),
];

// Число ответов считаем по самим ответам, чтобы тестовые данные не расходились
const state = { topics: SEED_TOPICS.map((item) => ({ ...item, replies: SEED_REPLIES.filter((r) => r.topicId === item.topicId).length })), replies: SEED_REPLIES };

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const emit = () => listeners.forEach((listener) => listener());

export const useTopics = (): Topic[] => useSyncExternalStore(subscribe, () => state.topics, () => state.topics);
export const useReplies = (): Reply[] => useSyncExternalStore(subscribe, () => state.replies, () => state.replies);

export function addTopic(input: Pick<Topic, 'category' | 'title' | 'text' | 'author'> & Partial<Pick<Topic, 'authorId' | 'authorRole' | 'photos' | 'isQuestion'>>): Topic {
  const created = topic({ ...input, topicId: `local-${Date.now()}`, createdAt: new Date().toISOString() });
  state.topics = [created, ...state.topics];
  emit();
  return created;
}

export function addReply(input: Pick<Reply, 'topicId' | 'parentId' | 'author' | 'authorId' | 'authorRole' | 'text'> & Partial<Pick<Reply, 'attachments'>>): Reply {
  const created: Reply = { ...input, replyId: `lr-${Date.now()}`, likes: 0, createdAt: new Date().toISOString() };
  state.replies = [...state.replies, created];
  state.topics = state.topics.map((item) => (item.topicId === input.topicId ? { ...item, replies: item.replies + 1 } : item));
  emit();
  return created;
}

// Автор вопроса отмечает лучший ответ; повторное нажатие на тот же — снимает отметку
export function toggleBestReply(topicId: string, replyId: string) {
  state.topics = state.topics.map((item) => (item.topicId === topicId ? { ...item, bestReplyId: item.bestReplyId === replyId ? null : replyId } : item));
  emit();
}

// ——— Списки и поиск ———

export type TopicSort = 'new' | 'popular' | 'unanswered' | 'solved';

export const TOPIC_SORTS: readonly { value: TopicSort; label: string }[] = [
  { value: 'new', label: 'Новые' },
  { value: 'popular', label: 'Популярные' },
  { value: 'unanswered', label: 'Без ответа' },
  { value: 'solved', label: 'Решённые' },
];

// Поиск по заголовку и тексту (слова в любом порядке, без учёта регистра)
export function searchTopics(list: readonly Topic[], query: string): Topic[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((item) => {
    const text = `${item.title} ${item.text}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

// Старое имя из каталога: категория (null — все) и поиск
export function filterTopics(list: readonly Topic[], category: ForumCategory | null, query: string): Topic[] {
  return searchTopics(category ? list.filter((item) => item.category === category) : list, query);
}

export const isSolved = (item: Topic): boolean => item.bestReplyId !== null;
const time = (item: Topic) => new Date(item.createdAt).getTime();
const heat = (item: Topic) => item.replies * 2 + item.likes;

// Раздел: закреплённые сверху, дальше по выбранному порядку; фильтры «Без ответа» и «Решённые» ещё и отбирают темы
export function sectionTopics(list: readonly Topic[], category: ForumCategory | null, query: string, sort: TopicSort): Topic[] {
  let items = filterTopics(list, category, query);
  if (sort === 'unanswered') items = items.filter((item) => item.replies === 0);
  if (sort === 'solved') items = items.filter(isSolved);
  const by = sort === 'popular' ? (a: Topic, b: Topic) => heat(b) - heat(a) : (a: Topic, b: Topic) => time(b) - time(a);
  return [...items].sort((a, b) => Number(b.pinned) - Number(a.pinned) || by(a, b));
}

// «Популярное сегодня»: самые обсуждаемые темы за последние двое суток
export function popularToday(list: readonly Topic[], now: Date, limit = 4): Topic[] {
  const since = now.getTime() - 48 * 3_600_000;
  return list
    .filter((item) => !item.pinned && time(item) >= since)
    .sort((a, b) => heat(b) - heat(a))
    .slice(0, limit);
}

export const topicCount = (list: readonly Topic[], category: ForumCategory): number => list.filter((item) => item.category === category).length;

// «248 тем»
export function topicsLabel(count: number): string {
  const rest = count % 100;
  if (rest >= 11 && rest <= 14) return `${count} тем`;
  const last = count % 10;
  if (last === 1) return `${count} тема`;
  if (last >= 2 && last <= 4) return `${count} темы`;
  return `${count} тем`;
}

// Точка «есть новое»: в разделе есть тема не старше суток, а раздел в этот запуск ещё не открывали
const visited = new Set<ForumCategory>();
export const markVisited = (category: ForumCategory) => visited.add(category);
export function hasNew(list: readonly Topic[], category: ForumCategory, now: Date): boolean {
  if (visited.has(category)) return false;
  const since = now.getTime() - 24 * 3_600_000;
  return list.some((item) => item.category === category && !item.pinned && time(item) >= since);
}

// «1 ответ», «2 ответа», «5 ответов»
export function repliesLabel(count: number): string {
  const rest = count % 100;
  if (rest >= 11 && rest <= 14) return `${count} ответов`;
  const last = count % 10;
  if (last === 1) return `${count} ответ`;
  if (last >= 2 && last <= 4) return `${count} ответа`;
  return `${count} ответов`;
}

// Тестовые темы подписаны именами тестовых аккаунтов, поэтому «моё» узнаём и по имени
export const isMe = (me: { id?: string; name?: string }, authorId: string, author: string): boolean => (me.id !== undefined && authorId === me.id) || (me.name !== undefined && me.name !== '' && author === me.name);

export const topicById = (list: readonly Topic[], topicId: string): Topic | undefined => list.find((item) => item.topicId === topicId);

// Реакции на сообщения чата (в памяти, сервера нет): заготовленные и мои
export const REACTIONS = ['👍', '❤️', '😂', '😮', '🔥'] as const;
const REACTION_SEED: Record<string, Record<string, number>> = {
  c4: { '👍': 3 },
  c8: { '👍': 5, '❤️': 2 },
  c11: { '🔥': 2, '👍': 1 },
  c13: { '😂': 1 },
  c24: { '👍': 4 },
};
const myReactions = new Map<string, Set<string>>();

export type ReactionChip = { emoji: string; count: number; mine: boolean };
export function reactionsOf(replyId: string): ReactionChip[] {
  const base = REACTION_SEED[replyId] ?? {};
  const mine = myReactions.get(replyId) ?? new Set<string>();
  const emojis = [...new Set([...Object.keys(base), ...mine])];
  return emojis.map((emoji) => ({ emoji, count: (base[emoji] ?? 0) + (mine.has(emoji) ? 1 : 0), mine: mine.has(emoji) })).filter((chip) => chip.count > 0);
}
export function toggleReaction(replyId: string, emoji: string) {
  const mine = myReactions.get(replyId) ?? new Set<string>();
  if (!mine.delete(emoji)) mine.add(emoji);
  myReactions.set(replyId, mine);
  // Новая ссылка на список — чтобы экран перерисовался
  state.replies = [...state.replies];
  emit();
}

// «Живая» переписка для демонстрации: по очереди «печатают» и присылают сообщения (только у тем с большой перепиской)
export const LIVE_SCRIPT: readonly { author: string; text: string; quoteLast?: boolean }[] = [
  { author: 'Дарья Ким', text: 'Кто-нибудь знает, переносят ли консультацию на пятницу?' },
  { author: 'Олег Белов', text: 'Вроде да, на 15:00 в 215-й', quoteLast: true },
  { author: 'Софья Власова', text: 'Спасибо, приду' },
  { author: 'Игорь Лебедев', text: 'Я тоже, займите мне место))' },
];
export const isLiveTopic = (item: Topic): boolean => item.replies >= 20;

// Лайки темы и ответов живут в памяти (сервера нет)
const likedIds = new Set<string>();
export const isForumLiked = (id: string) => likedIds.has(id);
export function toggleForumLike(id: string) {
  if (!likedIds.delete(id)) likedIds.add(id);
}
