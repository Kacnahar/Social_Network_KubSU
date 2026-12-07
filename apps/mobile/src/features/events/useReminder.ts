import type { EventItem, SetEventReminderRequest } from '@app/shared';
import { useState } from 'react';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { showToast } from '../../ui/toastStore';
import { removeEventReminder, setEventReminder } from './api';
import { reminderLabel } from './reminder';

// «Напомнить»: отправить выбор на сервер, поменять или отменить. Ошибку сервера (например «Это время уже прошло»)
// показываем коротким уведомлением; ответ сервера — обновлённое событие
export function useReminder(onChanged: (event: EventItem) => void) {
  const { token } = useSignedIn();
  const fail = useFail();
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<{ event: EventItem }>, done: (event: EventItem) => string): Promise<boolean> => {
    if (busy) return false;
    setBusy(true);
    try {
      const { event } = await action();
      onChanged(event);
      showToast(done(event));
      return true;
    } catch (caught) {
      const message = await fail(caught);
      if (message) showToast(message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  return {
    busy,
    set: (eventId: string, body: SetEventReminderRequest) => run(() => setEventReminder(token, eventId, body), (event) => t('catalog.events.reminder.saved', { label: reminderLabel(event.myReminder) })),
    remove: (eventId: string) => run(() => removeEventReminder(token, eventId), () => t('catalog.events.reminder.removed')),
  };
}
