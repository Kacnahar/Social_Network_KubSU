import { z } from 'zod';

// ---------- Жалобы на профиль, объявление, тему и сообщение форума ----------
// Причина — короткая строка («Спам», «Оскорбления»), details — свой текст (по желанию).
// Повторная жалоба на то же самое от того же человека не создаёт новую запись (ответ тот же — ok)

export const REPORT_REASON_TEXT_MAX = 100;
export const REPORT_DETAILS_MAX = 500;

export const contentReportRequestSchema = z.object({
  reason: z.string().trim().min(1).max(REPORT_REASON_TEXT_MAX),
  details: z.string().trim().max(REPORT_DETAILS_MAX).optional(),
});
export type ContentReportRequest = z.infer<typeof contentReportRequestSchema>;

// ---------- Поддержка ----------
// kind: support — «Написать в поддержку», problem — «Сообщить о проблеме»

export const SUPPORT_TEXT_MAX = 1000;
export const SUPPORT_SUBJECT_MAX = 40;
export const SUPPORT_SHOTS_MAX = 3;

export const supportRequestSchema = z.object({
  kind: z.enum(['support', 'problem']),
  subject: z.string().trim().min(1).max(SUPPORT_SUBJECT_MAX),
  text: z.string().trim().min(1).max(SUPPORT_TEXT_MAX),
  // Скриншоты: заранее загруженные фото с purpose = 'support'
  mediaIds: z.array(z.uuid()).max(SUPPORT_SHOTS_MAX).default([]),
});
export type SupportRequest = z.input<typeof supportRequestSchema>;
