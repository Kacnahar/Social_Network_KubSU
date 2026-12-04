import type { Profile, Role, StoryGroup } from '@app/shared';

// Тестовые данные макета личных сообщений. Только в памяти приложения: ни сервера, ни таблиц.
// TODO backend: настоящие переписки появятся вместе с модулем сообщений (сейчас его нет в плане, жёсткое правило 8)

export type Person = {
  id: string;
  name: string;
  role: Role;
  // Есть активная история: непросмотренная (кольцо) или уже просмотренная (серое кольцо)
  story?: 'unseen' | 'seen';
  faculty?: string;
  course?: number;
  about?: string;
};

export type MessageBody = {
  text?: string;
  // Ответ на другое сообщение этого чата
  replyTo?: string;
  // «Переслано от …»
  forwardedFrom?: string;
  // Фото: одно или три (сеткой); цвета — заглушки вместо картинок
  photos?: 1 | 3;
  gif?: string;
  voice?: { seconds: number };
  file?: { name: string; size: string };
  // Ответ на историю собеседника: подпись истории и цвет её превью
  storyReply?: { caption: string; tint: string };
  // Карточка события из Афиши
  event?: { title: string; when: string; place: string };
  reactions?: string[];
};

export type Message = MessageBody & { id: string; from: string; at: string; read?: boolean };

export type Chat = {
  id: string;
  kind: 'direct' | 'group' | 'support';
  title: string;
  // Собеседник (у группы и поддержки — нет)
  personId?: string;
  members?: number;
  pinned?: boolean;
  muted?: boolean;
  unread: number;
  // online — в сети; иначе «был(а) … назад»
  online?: boolean;
  lastSeen?: string;
  // Кто печатает (в группе — имя, в личном чате пусто)
  typing?: boolean;
  typingBy?: string;
  messages: Message[];
};

export const ME = 'me';

export const PEOPLE: Record<string, Person> = {
  anna: { id: 'anna', name: 'Анна Смирнова', role: 'student', story: 'unseen', faculty: 'ФКТиПМ', course: 2, about: 'Учусь на прикладной математике. Люблю хакатоны и кофе.' },
  ivan: { id: 'ivan', name: 'Иван Петров', role: 'teacher', faculty: 'ФКТиПМ', about: 'Доцент кафедры. Базы данных и теория вероятностей.' },
  maxim: { id: 'maxim', name: 'Максим Орлов', role: 'student', faculty: 'ФМиКН', course: 3, about: 'Фото, велосипед и немного кода.' },
  dmitry: { id: 'dmitry', name: 'Дмитрий Кузнецов', role: 'student', story: 'seen', faculty: 'ФТФ', course: 2, about: 'Физтех. По вечерам в библиотеке.' },
  olga: { id: 'olga', name: 'Ольга Власова', role: 'student', faculty: 'ФКТиПМ', course: 2 },
  pavel: { id: 'pavel', name: 'Павел Громов', role: 'student', faculty: 'ФКТиПМ', course: 2, about: 'Староста группы.' },
  support: { id: 'support', name: 'Поддержка KubSU Rooms', role: 'teacher', about: 'Отвечаем на вопросы о приложении.' },
};

// Участники группового чата (всего в группе 12, здесь показаны известные)
export const GROUP_MEMBER_IDS = ['olga', 'pavel', 'anna', 'maxim', 'dmitry'] as const;

// Профили и истории из моков открываются теми же экранами, что настоящие: у них особый id «mock-…»
export const mockProfileId = (personId: string) => `mock-${personId}`;
export const isMockProfileId = (profileId: string) => profileId.startsWith('mock-');
const personOf = (profileId: string): Person | undefined => PEOPLE[profileId.replace(/^mock-/, '')];

export function mockProfile(profileId: string): Profile | null {
  const person = personOf(profileId);
  if (!person) return null;
  // Тестовый ID: 8 цифр, у каждого человека свой и постоянный
  const publicId = String(10_000_000 + (Object.keys(PEOPLE).indexOf(person.id) + 1) * 4_137_913);
  return { profileId, publicId, displayName: person.name, avatarUrl: null, faculty: person.faculty ?? null, course: person.course ?? null, about: person.about ?? null, role: person.role, isGraduate: false, username: null, department: null, links: [], birthDate: null, isPrivate: false, locked: false, blockedByMe: false, friendCount: null, friendship: 'none', lastSeen: { state: 'recently', at: null } };
}

// История человека для просмотрщика: две короткие текстовые истории
export function mockStoryGroup(profileId: string): StoryGroup | null {
  const person = personOf(profileId);
  if (!person || !person.story) return null;
  const base = { visibility: 'all' as const, mediaType: 'text' as const, photo: null, overlay: null, viewCount: null, canDelete: false, viewedByMe: person.story === 'seen' };
  const created = Date.now() - 2 * 60 * 60_000;
  const story = (n: number, caption: string, textBg: 'sand' | 'sky' | 'sage') => ({ ...base, storyId: `mock-story-${person.id}-${n}`, textBg, caption, createdAt: new Date(created + n * 600_000).toISOString(), expiresAt: new Date(created + 24 * 60 * 60_000).toISOString() });
  return {
    author: { profileId, displayName: person.name, avatarUrl: null, role: person.role },
    isMine: false,
    hasUnseen: person.story === 'unseen',
    stories: [story(1, 'Сегодня сдала лабу! 🎉', 'sand'), story(2, 'Кто на хакатон в субботу?', 'sky')],
  };
}

const now = Date.now();
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const ago = (ms: number) => new Date(now - ms).toISOString();

let seq = 0;
const m = (from: string, at: number, body: MessageBody & { read?: boolean; id?: string }): Message => ({ id: body.id ?? `m${(seq += 1)}`, from, at: ago(at), ...body });

const LONG =
  'Слушай, пока не забыла: в четверг на кафедре будут раздавать темы курсовых. Если хочешь взять тему по базам данных, лучше прийти до начала, потому что их разбирают очень быстро. Я уже написала Ивану Сергеевичу, он сказал, что оставит нам две. Можем взять одну на двоих, если ты не против!';

export const CHATS: Chat[] = [
  {
    id: 'support',
    kind: 'support',
    title: 'Поддержка KubSU Rooms',
    personId: 'support',
    pinned: true,
    unread: 0,
    messages: [
      m('support', 3 * DAY, { text: 'Здравствуйте! Это поддержка KubSU Rooms. Если что-то работает не так, напишите сюда.' }),
      m(ME, 3 * DAY - 5 * MIN, { text: 'Привет! А как подтвердить, что я студент?', read: true }),
      m('support', 3 * DAY - 12 * MIN, { text: 'В профиле нажмите «Подтвердить»: после проверки у вас появится синяя рамка рядом со словом «Студент».', reactions: ['👍'] }),
    ],
  },
  {
    id: 'anna',
    kind: 'direct',
    title: 'Анна Смирнова',
    personId: 'anna',
    unread: 2,
    online: true,
    typing: true,
    messages: [
      m('anna', DAY + 3 * HOUR, { text: 'Привет! Ты сегодня на паре по матану?' }),
      m(ME, DAY + 3 * HOUR - 2 * MIN, { text: 'Да, буду. Занимай мне место рядом.', read: true }),
      m('anna', DAY + 3 * HOUR - 3 * MIN, { text: 'Ок 🙂', reactions: ['❤️'] }),
      m('anna', 5 * HOUR, { id: 'long', text: LONG }),
      m(ME, 5 * HOUR - 4 * MIN, { text: 'Конечно не против! Спасибо, что договорилась.', replyTo: 'long', read: true }),
      m('anna', 4 * HOUR, { photos: 1, text: 'Вот конспект с прошлой лекции' }),
      m(ME, 4 * HOUR - MIN, { photos: 3, text: 'А это с моей', read: true }),
      m('anna', 3 * HOUR, { file: { name: 'Шпаргалка по матану.pdf', size: '1,2 МБ' } }),
      m('anna', 3 * HOUR - MIN, { forwardedFrom: 'Иван Петров', text: 'Пересылаю, чтобы не потерять: консультация перед экзаменом в четверг, ауд. 133' }),
      m(ME, 2 * HOUR, { gif: 'Ура!', read: true }),
      m('anna', 2 * HOUR - 3 * MIN, { voice: { seconds: 14 } }),
      m(ME, HOUR, { event: { title: 'Хакатон «Весна 2026»', when: 'Сб, 18:00', place: 'Главный корпус, ауд. 201' }, text: 'Пойдём?', read: true }),
      m('anna', 18 * MIN, { text: 'Давай! Я уже записалась' }),
      m('anna', 6 * MIN, { text: 'Напиши, во сколько встретимся' }),
    ],
  },
  {
    id: 'ivan',
    kind: 'direct',
    title: 'Иван Петров',
    personId: 'ivan',
    unread: 0,
    lastSeen: 'был(а) 5 мин назад',
    messages: [
      m(ME, DAY + 2 * HOUR, { text: 'Иван Сергеевич, здравствуйте! Можно сдать лабораторную в четверг?', read: true }),
      m('ivan', DAY + HOUR, { text: 'Здравствуйте. Да, в четверг после пары.' }),
      m('ivan', 40 * MIN, { text: 'Завтра пара в 231' }),
      m(ME, 35 * MIN, { text: 'Принято, спасибо!', read: true }),
    ],
  },
  {
    id: 'group',
    kind: 'group',
    title: 'ФКТиПМ 2 курс',
    members: 12,
    unread: 0,
    muted: true,
    typing: true,
    typingBy: 'Анна',
    messages: [
      m('olga', 2 * DAY, { text: 'Ребята, кто-нибудь знает, когда пересдача по физике?' }),
      m('pavel', 2 * DAY - 10 * MIN, { id: 'pav1', text: 'В пятницу в 10:00, я видел расписание' }),
      m(ME, 2 * DAY - 15 * MIN, { text: 'Спасибо, Паша!', replyTo: 'pav1', read: true }),
      m('olga', 2 * DAY - 16 * MIN, { text: 'Классно, тогда готовимся вместе', reactions: ['🔥', '👍'] }),
      m('anna', 6 * HOUR, { photos: 3, text: 'Фото с субботника' }),
      m('pavel', 90 * MIN, { text: 'Кто едет на хакатон?' }),
    ],
  },
  {
    id: 'maxim',
    kind: 'direct',
    title: 'Максим Орлов',
    personId: 'maxim',
    unread: 1,
    lastSeen: 'был(а) вчера',
    messages: [
      m('maxim', 20 * MIN, { storyReply: { caption: 'Сегодня сдала лабу!', tint: '#8FB3A8' }, text: 'Поздравляю! Как прошла защита?' }),
    ],
  },
  {
    id: 'dmitry',
    kind: 'direct',
    title: 'Дмитрий Кузнецов',
    personId: 'dmitry',
    unread: 0,
    lastSeen: 'был(а) 2 часа назад',
    messages: [
      m('dmitry', 3 * HOUR, { photos: 1, text: 'Смотри, что нашёл в библиотеке' }),
      m(ME, 3 * HOUR - 10 * MIN, { text: 'Огонь! Возьми мне такую же', read: true }),
      m('dmitry', 2 * HOUR + 30 * MIN, { voice: { seconds: 37 } }),
    ],
  },
];

export const REACTION_CHOICES = ['👍', '❤️', '😂', '🔥', '😮', '🙏'] as const;

export const unreadTotal = (): number => CHATS.reduce((sum, chat) => sum + (chat.muted ? 0 : chat.unread), 0);
