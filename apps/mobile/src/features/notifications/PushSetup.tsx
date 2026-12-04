import { useEffect, useState } from 'react';
import { Linking, Platform } from 'react-native';
import { t } from '../../i18n';
import { enablePush, getPushStatus, isPushPermissionGranted } from '../../lib/push';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { showToast } from '../../ui/toastStore';
import { readDevice, sessionMark, writeDevice } from './deviceStore';
import { usePushTaps } from './usePushTaps';

// Невидимая часть для вошедших (не гостей): тихо регистрирует устройство, если разрешение уже есть, и один раз
// после входа спрашивает, включать ли уведомления. Нажатие на push открывает нужный экран
export function PushSetup({ token }: { token: string }) {
  usePushTaps();
  const [asking, setAsking] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const status = await getPushStatus();
      if (!active) return;
      // Уже включено — просто обновляем запись на сервере (подписка могла устареть)
      if (status === 'on') return void enablePush(token).catch(() => undefined);
      if (status !== 'off') return;
      // Этим сеансом уже занимались: человек мог выключить push сам, второй раз не трогаем
      const mark = sessionMark(token);
      if ((await readDevice('handled')) === mark) return;
      await writeDevice('handled', mark);
      if (await isPushPermissionGranted()) return void enablePush(token).catch(() => undefined);
      // Вопрос — один раз на устройстве
      if ((await readDevice('asked')) !== null) return;
      await writeDevice('asked', '1');
      if (active) setAsking(true);
    })().catch(() => undefined);
    return () => {
      active = false;
    };
  }, [token]);

  const enable = async () => {
    setBusy(true);
    try {
      const status = await enablePush(token);
      setAsking(false);
      if (status === 'blocked') setBlocked(true);
      else if (status === 'unavailable') showToast(t('ui.push.unavailable'));
    } catch (caught) {
      setAsking(false);
      showToast(caught instanceof Error ? caught.message : t('common.somethingWrong'));
    } finally {
      setBusy(false);
    }
  };

  const native = Platform.OS !== 'web';
  return (
    <>
      <ConfirmDialog
        visible={asking}
        title={t('ui.push.askTitle')}
        message={t('ui.push.askMessage')}
        confirmTitle={t('ui.push.askEnable')}
        cancelTitle={t('ui.push.askLater')}
        loading={busy}
        onConfirm={() => void enable()}
        onCancel={() => setAsking(false)}
      />
      <ConfirmDialog
        visible={blocked}
        title={t('ui.push.blockedTitle')}
        message={native ? t('ui.push.blockedApp') : t('ui.push.blockedWeb')}
        confirmTitle={native ? t('ui.push.openSettings') : t('ui.push.gotIt')}
        cancelTitle={native ? t('ui.push.gotIt') : t('common.close')}
        onConfirm={() => {
          setBlocked(false);
          if (native) void Linking.openSettings().catch(() => undefined);
        }}
        onCancel={() => setBlocked(false)}
      />
    </>
  );
}
