import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { t } from '../../i18n';
import { useSession } from '../../lib/session';
import { ConfirmDialog } from '../../ui/ConfirmDialog';

// Гость на форуме только смотрит: на «+», лайк и ответ ему показывается приглашение зарегистрироваться
export function useGuestInvite() {
  const router = useRouter();
  const { signOut } = useSession();
  const [open, setOpen] = useState(false);
  const ask = useCallback(() => setOpen(true), []);
  const dialog = (
    <ConfirmDialog
      visible={open}
      title={t('catalog.forum.guest.title')}
      message={t('catalog.forum.guest.message')}
      confirmTitle={t('catalog.forum.guest.register')}
      cancelTitle={t('catalog.forum.guest.later')}
      onCancel={() => setOpen(false)}
      onConfirm={async () => {
        setOpen(false);
        await signOut();
        router.replace('/signup');
      }}
    />
  );
  return { ask, dialog };
}
