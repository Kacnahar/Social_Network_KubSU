import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { disablePush, enablePush, getPushStatus, type PushStatus } from '../lib/push';
import { Body, Button, Card, CardTitle, ErrorText } from './components';
import { t } from '../i18n';

const unsupportedText = () => (Platform.OS === 'web' ? t('ui.push.unsupportedWeb') : t('ui.push.unsupportedApp'));

export function PushCard({ token, disabled = false }: { token: string; disabled?: boolean }) {
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getPushStatus().then((next) => {
      if (!active) return;
      setStatus(next);
      // Подписка в браузере могла остаться от другого аккаунта или пропасть на сервере — тихо записываем заново
      if (next === 'on') void enablePush(token).catch(() => undefined);
    });
    return () => {
      active = false;
    };
  }, [token]);

  const toggle = useCallback(
    async (enable: boolean) => {
      setError(null);
      setBusy(true);
      try {
        if (enable) setStatus(await enablePush(token));
        else {
          await disablePush(token);
          setStatus(await getPushStatus());
        }
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : t('common.somethingWrong'));
      } finally {
        setBusy(false);
      }
    },
    [token],
  );

  if (status === null) return null;
  return (
    <Card>
      <CardTitle>{t('ui.push.title')}</CardTitle>
      {status === 'on' && (
        <>
          <Body muted>{t('ui.push.on')}</Body>
          <Button variant="secondary" title={t('ui.push.turnOff')} onPress={() => void toggle(false)} loading={busy} disabled={disabled} />
        </>
      )}
      {status === 'off' && (
        <Button variant="secondary" title={t('ui.push.turnOn')} onPress={() => void toggle(true)} loading={busy} disabled={disabled} />
      )}
      {status === 'blocked' && (
        <Body muted>{t('ui.push.blocked')}</Body>
      )}
      {status === 'unsupported' && <Body muted>{unsupportedText()}</Body>}
      {status === 'unavailable' && <Body muted>{t('ui.push.unavailable')}</Body>}
      <ErrorText>{error}</ErrorText>
    </Card>
  );
}
