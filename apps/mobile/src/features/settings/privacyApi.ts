// «Конфиденциальность и безопасность»: запросы к серверу
import { accountSessionsResponseSchema, endSessionsResponseSchema, loginHistorySchema, okResponseSchema, type AccountSession, privacyResponseSchema, type LoginEvent, type ProfilePrivacy, type UpdatePrivacyRequest } from '@app/shared';
import { request } from '../../lib/api';

export const savePrivacy = (token: string, body: UpdatePrivacyRequest): Promise<ProfilePrivacy> =>
  request('/profile/privacy', privacyResponseSchema, { method: 'PUT', token, body }).then((response) => response.privacy);

export const getLoginHistory = (token: string): Promise<LoginEvent[]> => request('/account/logins', loginHistorySchema, { token }).then((response) => response.logins);

export const endOtherSessions = (token: string): Promise<number> =>
  request('/account/sessions/end-others', endSessionsResponseSchema, { method: 'POST', token }).then((response) => response.ended);

// «Активные сеансы»: мои устройства (это — первым) и «Завершить» для каждого другого
export const getSessions = (token: string): Promise<AccountSession[]> => request('/account/sessions', accountSessionsResponseSchema, { token }).then((response) => response.sessions);

export const endSessionById = (token: string, sessionId: string): Promise<void> =>
  request(`/account/sessions/${sessionId}`, okResponseSchema, { method: 'DELETE', token }).then(() => undefined);
