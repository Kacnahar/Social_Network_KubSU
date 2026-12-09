import { ApiError, TOO_OFTEN } from './errors';

// ---------- Лимиты частоты действий: защита от спама. Все числа — здесь ----------
// Счёт ведётся по аккаунту в памяти сервера: перезапуск обнуляет, а у нескольких копий сервера счёт свой.
// Перед запуском — перенести счётчики в Redis (docs/PRE_LAUNCH.md).
// Сверх этого действует общий предел на все запросы (RATE_LIMIT_PER_MINUTE) и отдельные пределы входа, сообщений и др.

const MINUTE = 60_000;

export const ACTION_LIMITS = {
  post: { max: 3, windowMs: MINUTE },
  comment: { max: 10, windowMs: MINUTE },
  // Жалобы любого вида: посты, комментарии, профили, объявления, форум
  report: { max: 5, windowMs: MINUTE },
  story: { max: 5, windowMs: MINUTE },
  forumTopic: { max: 2, windowMs: MINUTE },
  // Лайки и их снятие — общий счёт: посты, комментарии, темы и сообщения форума
  like: { max: 15, windowMs: MINUTE },
  // Ответы на истории (каждый — сообщение автору и уведомление)
  storyReply: { max: 10, windowMs: MINUTE },
  // Поиск по переписке (приложение спрашивает с паузой после ввода)
  chatSearch: { max: 30, windowMs: MINUTE },
  // Загрузка фото (POST /v1/media) — аватар, посты, истории, объявления, форум, скриншоты поддержки
  mediaUpload: { max: 15, windowMs: MINUTE },
  support: { max: 2, windowMs: 10 * MINUTE },
} as const satisfies Record<string, { max: number; windowMs: number }>;

export type LimitedAction = keyof typeof ACTION_LIMITS;

// Автотесты создают много записей подряд — для них лимиты выключены (ACTION_LIMITS=false в createTestContext);
// тест самих лимитов включает их явно
let enabled = true;
export function setActionLimitsEnabled(value: boolean): void {
  enabled = value;
}

const windows = new Map<string, { startedAt: number; count: number }>();

// Засчитать действие; сверх предела — ошибка 429 «Слишком часто, попробуйте позже»
export function hitLimit(action: LimitedAction, accountKey: string): void {
  if (!enabled) return;
  const { max, windowMs } = ACTION_LIMITS[action];
  const now = Date.now();
  if (windows.size > 50_000) for (const [k, value] of windows) if (now - value.startedAt >= 10 * MINUTE) windows.delete(k);
  const key = `${action}:${accountKey}`;
  const current = windows.get(key);
  const window = current && now - current.startedAt < windowMs ? current : { startedAt: now, count: 0 };
  if (window.count >= max) {
    const minutes = Math.max(1, Math.ceil((windowMs - (now - window.startedAt)) / MINUTE));
    throw new ApiError(429, 'too_many_requests', TOO_OFTEN.message, TOO_OFTEN.key, { minutes });
  }
  window.count += 1;
  windows.set(key, window);
}
