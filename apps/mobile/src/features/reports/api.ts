// Жалобы на профиль, объявление, тему и сообщение форума. Повторная жалоба на то же самое сервер не дублирует
import { okResponseSchema, type ContentReportRequest } from '@app/shared';
import { request } from '../../lib/api';

export type ReportTarget = { kind: 'profile' | 'ad' | 'forumTopic' | 'forumMessage'; id: string };

const PATH: Record<ReportTarget['kind'], (id: string) => string> = {
  profile: (id) => `/profiles/${id}/report`,
  ad: (id) => `/ads/${id}/report`,
  forumTopic: (id) => `/forum/topics/${id}/report`,
  forumMessage: (id) => `/forum/messages/${id}/report`,
};

export const sendReport = (token: string, target: ReportTarget, body: ContentReportRequest): Promise<void> =>
  request(PATH[target.kind](target.id), okResponseSchema, { method: 'POST', token, body }).then(() => undefined);
