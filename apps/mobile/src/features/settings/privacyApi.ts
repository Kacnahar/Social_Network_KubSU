// «Конфиденциальность и безопасность»: запросы к серверу
import { endSessionsResponseSchema, loginHistorySchema, privacyResponseSchema, type LoginEvent, type ProfilePrivacy, type UpdatePrivacyRequest } from '@app/shared';
import { request } from '../../lib/api';

export const savePrivacy = (token: string, body: UpdatePrivacyRequest): Promise<ProfilePrivacy> =>
  request('/profile/privacy', privacyResponseSchema, { method: 'PUT', token, body }).then((response) => response.privacy);

export const getLoginHistory = (token: string): Promise<LoginEvent[]> => request('/account/logins', loginHistorySchema, { token }).then((response) => response.logins);

export const endOtherSessions = (token: string): Promise<number> =>
  request('/account/sessions/end-others', endSessionsResponseSchema, { method: 'POST', token }).then((response) => response.ended);
