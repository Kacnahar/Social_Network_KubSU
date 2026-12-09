// Обращения в поддержку и «Сообщить о проблеме»: тема, текст, кто, когда, до 3 скриншотов.
// Скриншоты — фото, заранее загруженные этим же аккаунтом с purpose = 'support'. Читать обращения будет админ

import type { SupportRequest } from '@app/shared';
import { supportRequestSchema } from '@app/shared';
import type { Db } from '../../db/client';
import { supportRequestMedia, supportRequests } from '../../db/schema';
import { ApiError } from '../errors';
import { findOwnMedia } from '../media/service';

export async function createSupportRequest(db: Db, accountId: string, raw: SupportRequest): Promise<void> {
  const input = supportRequestSchema.parse(raw);
  const mediaIds = [...new Set(input.mediaIds)];
  for (const mediaId of mediaIds) {
    if (!(await findOwnMedia(db, accountId, mediaId, 'support'))) throw new ApiError(400, 'validation_error', 'Скриншот не найден. Прикрепите его ещё раз', 'support.shotNotFound');
  }
  await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(supportRequests)
      .values({ accountId, kind: input.kind, subject: input.subject, text: input.text, createdAt: new Date() })
      .returning({ id: supportRequests.id });
    if (mediaIds.length > 0) {
      await tx.insert(supportRequestMedia).values(mediaIds.map((mediaId, position) => ({ requestId: row!.id, mediaId, position })));
    }
  });
}
