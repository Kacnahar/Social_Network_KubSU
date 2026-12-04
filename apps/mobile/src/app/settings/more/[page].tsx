import { can } from '@app/shared';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { settingsPage } from '../../../features/settings/pages';
import { PageTitle } from '../../../features/settings/parts';
import { useSignedIn } from '../../../lib/session';
import { BackButton } from '../../../ui/BackButton';
import { Screen } from '../../../ui/components';

// Вложенный экран настроек (смена почты, пароль, сеансы, документы и т. д.): заголовок и содержимое берутся из `features/settings/pages.tsx`
export default function SettingsPageScreen() {
  const router = useRouter();
  const { page } = useLocalSearchParams<{ page?: string }>();
  const { account } = useSignedIn();
  const def = settingsPage(page);
  if (!def || !can(account.role, 'publish')) return <Redirect href="/settings" />;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/settings'));
  return (
    <Screen align="top">
      <BackButton onPress={back} />
      <PageTitle>{def.title}</PageTitle>
      {def.render()}
    </Screen>
  );
}
