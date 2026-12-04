// Заглушка для iOS и Android: звонки в приложении появятся позже, пока работает только веб
import { t } from '../../i18n';
import type { Call } from './voiceTypes';

export const voiceSupported = false;

const noop = () => undefined;

const call: Call = {
  status: 'error',
  // Геттер: текст берётся при чтении, а не при загрузке файла, чтобы учитывался язык
  get error() {
    return t('rooms.call.unsupported');
  },
  participants: [],
  micEnabled: false,
  micBusy: false,
  micError: null,
  needsAudioUnlock: false,
  toggleMic: noop,
  unlockAudio: noop,
  setLocallyMuted: noop,
  hangUp: noop,
};

export function useCall(_connection: { voiceUrl: string; voiceToken: string } | null): Call {
  return call;
}
