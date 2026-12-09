// Жалобы на профиль, объявление, тему и сообщение форума (таблица content_reports).
// Модули сами проверяют, что запись есть и видна жалующемуся, и передают сюда автора записи.
// Повторная жалоба того же человека на то же самое не создаёт новую строку — ответ тот же

import { REPORT_TARGETS, contentReports } from '../../db/schema';
import type { DbOrTx } from '../../db/client';

export type ReportTarget = (typeof REPORT_TARGETS)[number];

export async function fileContentReport(
  db: DbOrTx,
  input: { reporterProfileId: string; targetType: ReportTarget; targetId: string; targetAuthorProfileId: string | null; reason: string; details?: string | undefined },
): Promise<void> {
  await db
    .insert(contentReports)
    .values({
      reporterProfileId: input.reporterProfileId,
      targetType: input.targetType,
      targetId: input.targetId,
      targetAuthorProfileId: input.targetAuthorProfileId,
      reason: input.reason,
      details: input.details ? input.details : null,
      createdAt: new Date(),
    })
    .onConflictDoNothing({ target: [contentReports.reporterProfileId, contentReports.targetType, contentReports.targetId] });
}
