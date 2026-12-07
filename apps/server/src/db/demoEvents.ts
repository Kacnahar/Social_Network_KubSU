// `pnpm events:demo` — ТОЛЬКО для разработки: добавляет в Афишу 5 событий с обложками от имени админа
// обычными запросами к работающему серверу разработки (http://127.0.0.1:3000), как это делал бы админ через API.
// Сам сервер события больше не добавляет: команду запускает человек, когда хочет проверить Афишу.
//
// Админ при разработке — admin@example.com (см. ADMIN_EMAILS в config.ts). Если такого аккаунта ещё нет, команда
// регистрирует его (роль «преподаватель», пароль ниже — только для локальной базы) и входит по коду разработки.

import sharp from 'sharp';
import { loadConfig } from '../config';

const config = loadConfig();
if (config.env !== 'development') {
  console.error('Команда только для разработки. Ничего не изменено.');
  process.exit(1);
}

const BASE = `http://127.0.0.1:${config.port}/v1`;
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'Admin0000';

type Json = Record<string, unknown>;
async function api(path: string, init: { method?: string; token?: string; json?: unknown; body?: Buffer; type?: string } = {}): Promise<Json> {
  const headers: Record<string, string> = {};
  if (init.token) headers.authorization = `Bearer ${init.token}`;
  if (init.json !== undefined) headers['content-type'] = 'application/json';
  if (init.type) headers['content-type'] = init.type;
  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, { method: init.method ?? 'GET', headers, body: init.json !== undefined ? JSON.stringify(init.json) : init.body ? new Uint8Array(init.body) : undefined });
  } catch {
    console.error(`Сервер разработки не отвечает на ${BASE}. Запустите его: pnpm dev:server`);
    process.exit(1);
  }
  const data = (await response.json().catch(() => ({}))) as Json;
  if (!response.ok) throw new Error(`${init.method ?? 'GET'} ${path}: ${response.status} ${JSON.stringify(data.error ?? data)}`);
  return data;
}

async function adminToken(): Promise<string> {
  try {
    return (await api('/auth/login', { method: 'POST', json: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } })).token as string;
  } catch {
    // Аккаунта ещё нет (или он без пароля): регистрация с анкетой, код берём из ответа сервера разработки
    const started = await api('/auth/start', {
      method: 'POST',
      json: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD, signup: { role: 'teacher', lastName: 'Афиши', firstName: 'Админ', patronymic: null, staffId: 'ADMIN-1' } },
    });
    if (typeof started.devCode !== 'string') throw new Error('Сервер не выдал код разработки — он запущен не в режиме разработки?');
    return (await api('/auth/verify', { method: 'POST', json: { email: ADMIN_EMAIL, code: started.devCode } })).token as string;
  }
}

// Обложка: спокойный цветной фон с крупным названием (рисуем сами, без сторонних сервисов)
async function cover(title: string, from: string, to: string): Promise<Buffer> {
  const safe = title.replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
    <rect width="1200" height="800" fill="url(#g)"/>
    <circle cx="980" cy="160" r="220" fill="#ffffff" fill-opacity="0.08"/>
    <circle cx="160" cy="700" r="300" fill="#000000" fill-opacity="0.08"/>
    <text x="80" y="700" font-family="Helvetica, Arial, sans-serif" font-size="72" font-weight="700" fill="#ffffff">${safe}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toBuffer();
}

const HOUR = 3_600_000;
const at = (days: number, hour: number, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date;
};
const soon = new Date(Date.now() + 45 * 60_000);
soon.setSeconds(0, 0);

const DEMO: { title: string; category: string; startsAt: Date; hours: number; place: string; organizer: string; description: string; colors: [string, string] }[] = [
  {
    title: 'Встреча IT-клуба',
    category: 'career',
    // Через 45 минут: удобно проверить напоминание «за 30 минут» — оно придёт через 15 минут
    startsAt: soon,
    hours: 2,
    place: 'Корпус ФКТиПМ, ауд. 133',
    organizer: 'Студенческий IT-клуб',
    description: 'Короткие доклады участников клуба и обсуждение идей для весеннего хакатона. Приходите со своими проектами.',
    colors: ['#1F2937', '#4B5563'],
  },
  {
    title: 'Открытая тренировка по волейболу',
    category: 'sport',
    startsAt: at(1, 19),
    hours: 2,
    place: 'Спорткомплекс университета',
    organizer: 'Спортивный клуб',
    description: 'Играем смешанными командами, мячи на месте. Подходит любой уровень подготовки.',
    colors: ['#0F766E', '#134E4A'],
  },
  {
    title: 'КВН: игра факультетов',
    category: 'culture',
    startsAt: at(3, 18),
    hours: 3,
    place: 'Актовый зал, корпус А',
    organizer: 'Студенческий совет',
    description: 'Первая игра сезона: пять команд, жюри из выпускников и неожиданный гость.',
    colors: ['#9A3412', '#7C2D12'],
  },
  {
    title: 'Киноклуб: вечер короткого метра',
    category: 'cinema',
    startsAt: at(6, 20),
    hours: 2,
    place: 'Библиотека, малый зал',
    organizer: 'Киноклуб',
    description: 'Показываем студенческие короткометражки и обсуждаем их с авторами за чаем.',
    colors: ['#312E81', '#1E1B4B'],
  },
  {
    title: 'Ярмарка стажировок',
    category: 'career',
    startsAt: at(12, 11),
    hours: 5,
    place: 'Главный корпус, холл',
    organizer: 'Центр карьеры',
    description: 'Компании города рассказывают о стажировках и первой работе для студентов. Возьмите резюме.',
    colors: ['#3F3F46', '#18181B'],
  },
];

const token = await adminToken();
for (const item of DEMO) {
  const photo = await cover(item.title, item.colors[0], item.colors[1]);
  const media = await api('/media?purpose=event', { method: 'POST', token, body: photo, type: 'image/jpeg' });
  await api('/events', {
    method: 'POST',
    token,
    json: {
      title: item.title,
      category: item.category,
      coverMediaId: media.mediaId,
      startsAt: item.startsAt.toISOString(),
      endsAt: new Date(item.startsAt.getTime() + item.hours * HOUR).toISOString(),
      place: item.place,
      organizer: item.organizer,
      description: item.description,
    },
  });
  console.log(`Добавлено: ${item.title} — ${item.startsAt.toLocaleString('ru-RU')}`);
}
console.log('Готово. Откройте Каталог → Афиша.');
