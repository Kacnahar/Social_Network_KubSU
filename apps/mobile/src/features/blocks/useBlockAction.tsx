import { useCallback, useState, type ReactNode } from 'react';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { showToast } from '../../ui/toastStore';
import { blockUser } from './api';
import { markBlocked } from './store';

type Target = { profileId: string; displayName: string };

// Блокировка с подтверждением: ask(человек) открывает окно, dialog кладём в разметку экрана
export function useBlockAction(onBlocked?: (profileId: string) => void): { ask: (target: Target) => void; dialog: ReactNode } {
  const { token } = useSignedIn();
  const fail = useFail();
  const [target, setTarget] = useState<Target | null>(null);
  const [busy, setBusy] = useState(false);

  const ask = useCallback((next: Target) => setTarget(next), []);

  const confirm = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await blockUser(token, target.profileId);
      markBlocked(target.profileId);
      showToast(t('profile.block.done'));
      onBlocked?.(target.profileId);
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    } finally {
      setBusy(false);
      setTarget(null);
    }
  };

  const dialog = (
    <ConfirmDialog
      visible={target !== null}
      title={t('profile.block.title', { name: target?.displayName ?? '' })}
      message={t('profile.block.message')}
      confirmTitle={t('profile.block.confirm')}
      danger
      loading={busy}
      onConfirm={() => void confirm()}
      onCancel={() => setTarget(null)}
    />
  );
  return { ask, dialog };
}
