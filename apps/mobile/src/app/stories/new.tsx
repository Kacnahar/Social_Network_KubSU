import { can } from '@app/shared';
import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { t } from '../../i18n';
import { StoryFlow } from '../../features/stories/StoryFlow';
import { pausedBodyText } from '../../lib/banText';
import { useSession, useSignedIn } from '../../lib/session';
import { Body, Screen } from '../../ui/components';
import { ScreenBar } from '../../ui/ScreenBar';

// Новая история: сразу камера на весь экран (фото, видео, текст), после съёмки простой редактор. Открывается кружком «Ваша история»
// в ленте и пунктом «Добавить историю» в меню «+» у аватарки в профиле. Гость историю не создаёт
export default function NewStoryScreen() {
  const router = useRouter();
  const { account } = useSignedIn();
  const { refreshAccount } = useSession();

  // Бан могли выдать, пока приложение открыто
  useFocusEffect(
    useCallback(() => {
      void refreshAccount();
    }, [refreshAccount]),
  );

  if (!can(account.role, 'publish')) return <Redirect href="/" />;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // На паузе камеры не нужно: показываем причину обычным экраном
  if (account.status === 'banned') {
    return (
      <Screen align="top">
        <ScreenBar title={t('stories.paused.title')} onBack={back} />
        <Body>{pausedBodyText(account.bannedUntil)}</Body>
        <Body muted>{t('stories.paused.mistake')}</Body>
      </Screen>
    );
  }
  return <StoryFlow />;
}
