import { CHATS } from './messages';

// Тестовые медиафайлы чатов для экрана «Медиафайлы» (макет, без сервера).
// TODO backend: настоящие вложения придут вместе с модулем сообщений

export type MediaPhoto = { id: string; at: string; tint: string; videoSeconds?: number };
export type MediaFile = { id: string; at: string; name: string; size: string };
export type MediaLink = { id: string; at: string; title: string; domain: string; tint: string };
export type MediaVoice = { id: string; at: string; seconds: number; from: string };
export type ChatMedia = { photos: MediaPhoto[]; files: MediaFile[]; links: MediaLink[]; voices: MediaVoice[] };

const DAY = 24 * 60 * 60_000;
const now = Date.now();
const at = (days: number) => new Date(now - days * DAY).toISOString();
const TINTS = ['#9DB4C0', '#C7B9A6', '#A7BBA3', '#B8A9C9', '#D1A9A0', '#9FB7B3'];

const FILES: [string, string][] = [
  ['Шпаргалка по матану.pdf', '1,2 МБ'],
  ['Лабораторная №3.docx', '340 КБ'],
  ['Расписание сессии.xlsx', '88 КБ'],
  ['Конспект лекции 5.pdf', '2,4 МБ'],
  ['Презентация к докладу.pptx', '5,1 МБ'],
  ['Материалы.zip', '12 МБ'],
];
const LINKS: [string, string][] = [
  ['Расписание занятий на неделю', 'timetable.example.edu'],
  ['Методичка по теории вероятностей', 'library.example.edu'],
  ['Хакатон «Весна 2026»: регистрация', 'events.example.org'],
  ['Как оформить курсовую по ГОСТ', 'help.example.edu'],
  ['Запись лекции по базам данных', 'video.example.org'],
  ['Группа курса — чат и объявления', 'kubsu-rooms.example'],
];

// Чаты разные по наполнению: у Поддержки только ссылки (остальные вкладки пустые), у остальных по 6–10 элементов
export function mediaOf(chatId: string): ChatMedia {
  const chat = CHATS.find((item) => item.id === chatId);
  if (!chat) return { photos: [], files: [], links: [], voices: [] };
  const seed = chatId.length;
  const links = LINKS.map(([title, domain], i) => ({ id: `l${i}`, at: at(2 + i * 9), title, domain, tint: TINTS[(seed + i) % TINTS.length]! }));
  if (chat.kind === 'support') return { photos: [], files: [], links: links.slice(0, 2), voices: [] };
  const photos: MediaPhoto[] = Array.from({ length: 10 }, (_, i) => ({ id: `p${i}`, at: at(i * 4), tint: TINTS[(seed + i) % TINTS.length]!, ...(i % 4 === 3 ? { videoSeconds: 8 + i * 7 } : {}) }));
  const files: MediaFile[] = FILES.map(([name, size], i) => ({ id: `f${i}`, at: at(i * 7 + 1), name, size }));
  const people = chat.kind === 'group' ? ['olga', 'pavel', 'anna'] : [chat.personId ?? 'me', 'me'];
  const voices: MediaVoice[] = Array.from({ length: 7 }, (_, i) => ({ id: `v${i}`, at: at(i * 5 + 1), seconds: 6 + ((i * 13) % 50), from: people[i % people.length]! }));
  return { photos, files, links, voices };
}
