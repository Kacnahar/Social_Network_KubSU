import type { LastSeen } from '@app/shared';
import { t } from '../i18n';
import { formatPostTime } from '../lib/relativeTime';

// «в сети», «был(а) 5 минут назад», «был(а) недавно». Пол в профиле не хранится, поэтому «был(а)»
export function lastSeenLabel(lastSeen: LastSeen, now: Date): string {
  if (lastSeen.state === 'online') return t('profile.lastSeen.online');
  if (lastSeen.state === 'recently' || lastSeen.at === null) return t('profile.lastSeen.recently');
  const when = formatPostTime(new Date(lastSeen.at), now);
  return t('profile.lastSeen.at', { when });
}
