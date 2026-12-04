import { t } from '../i18n';

// «1 друг», «2 друга», «5 друзей». Подписчиков в приложении нет — только друзья. Число приходит с сервера (friendCount)
export const friendsLabel = (count: number): string => t('profile.friendsCount', { count });
