import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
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
      title="Станьте частью соцсети"
      message="Зарегистрируйтесь, чтобы создавать темы, отвечать и ставить лайки"
      confirmTitle="Регистрация"
      cancelTitle="Позже"
      onCancel={() => setOpen(false)}
      onConfirm={async () => {
        setOpen(false);
        await signOut();
        router.replace('/register');
      }}
    />
  );
  return { ask, dialog };
}
