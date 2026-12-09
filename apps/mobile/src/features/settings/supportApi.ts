// «Написать в поддержку» и «Сообщить о проблеме»: скриншоты загружаются как фото (purpose = support), затем обращение
import { okResponseSchema, type SupportRequest } from '@app/shared';
import { request, uploadMedia } from '../../lib/api';
import { readPhoto } from '../../lib/photo';

export async function sendSupportRequest(token: string, input: Omit<SupportRequest, 'mediaIds'>, shots: string[]): Promise<void> {
  const mediaIds: string[] = [];
  for (const uri of shots) mediaIds.push((await uploadMedia(token, 'support', await readPhoto(uri))).mediaId);
  await request('/support', okResponseSchema, { method: 'POST', token, body: { ...input, mediaIds } });
}
