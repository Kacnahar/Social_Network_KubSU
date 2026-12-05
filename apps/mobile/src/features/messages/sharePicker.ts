import type { ShareType } from '@app/shared';
import { useSyncExternalStore } from 'react';
import { Share } from 'react-native';

// Окно выбора получателя: «Поделиться» (публикация, профиль, событие), «Переслать» и «Новое сообщение».
// Одно окно на всё приложение (ShareHost). Гостю (ему писать нельзя) окно не смонтировано —
// тогда «Поделиться» сразу открывает системное меню телефона.

export type PickerRequest =
  | { mode: 'share'; share: { type: ShareType; id: string }; systemText: string }
  | { mode: 'forward'; messageId: string }
  | { mode: 'write' };

let current: PickerRequest | null = null;
let hostMounted = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((sub) => sub());

const subscribe = (sub: () => void) => {
  subs.add(sub);
  return () => {
    subs.delete(sub);
  };
};

export const usePickerRequest = (): PickerRequest | null => useSyncExternalStore(subscribe, () => current, () => current);

export function closePicker(): void {
  current = null;
  emit();
}

export function markPickerHost(mounted: boolean): void {
  hostMounted += mounted ? 1 : -1;
}

const systemShare = (text: string) => Share.share({ message: text }).then(() => undefined).catch(() => undefined);

// «Поделиться»: окно получателей, если личные сообщения доступны; иначе — системное меню
export function openShare(share: { type: ShareType; id: string }, systemText: string): void {
  if (hostMounted <= 0) {
    void systemShare(systemText);
    return;
  }
  current = { mode: 'share', share, systemText };
  emit();
}

// «Переслать» сообщение из переписки другому человеку
export function openForward(messageId: string): void {
  if (hostMounted <= 0) return;
  current = { mode: 'forward', messageId };
  emit();
}

export function openNewMessage(): void {
  if (hostMounted <= 0) return;
  current = { mode: 'write' };
  emit();
}

export const shareToOtherApps = systemShare;
