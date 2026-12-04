import { t, useLanguage } from '../../i18n';
import { languageInfo } from '../../i18n/languages';
import { can } from '@app/shared';
import { useRouter, type Href } from 'expo-router';
import { useState, type ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSession, useSignedIn } from '../../lib/session';
import { BackButton } from '../../ui/BackButton';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Button, Screen, Title } from '../../ui/components';
import { BellIcon, BlockIcon, GlobeIcon, HeartIcon, LockIcon, MarkIcon, ProfileIcon, ThemeIcon, TranslateIcon } from '../../ui/icons';
import { SettingsGroup, SettingsRow } from '../../ui/SettingsList';
import { themeChoiceLabel } from '../../ui/themeChoice';
import { useThemeChoice } from '../../ui/themeStore';
import { useColors } from '../../ui/theme';

// Тестовые аккаунты — только в режиме разработки. require внутри условия: в настоящей сборке __DEV__ ложно,
// и сборщик выбрасывает этот код целиком (его там вообще нет)
const TestAccounts: ComponentType | null = __DEV__ ? (require('../../features/devAccounts/TestAccountsSwitcher') as { TestAccountsSwitcher: ComponentType }).TestAccountsSwitcher : null;

// Настройки: список с тонкими иконками. У гостя только «Язык» и «Тема»
export default function SettingsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { signOut } = useSession();
  const { account } = useSignedIn();
  const theme = useThemeChoice();
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const full = can(account.role, 'publish');
  const open = (item: string) => router.push({ pathname: '/settings/[item]', params: { item } });
  const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  const icon = colors.text;

  const leave = async () => {
    setLeaving(true);
    await signOut();
  };

  return (
    <Screen align="top">
      <BackButton onPress={back} />
      <Title>{t('settings.title')}</Title>

      {full && account.isAdmin ? (
        <SettingsGroup>
          <SettingsRow title={t('settings.items.admin')} icon={<MarkIcon color={icon} mark="A" />} onPress={() => router.push('/admin')} />
        </SettingsGroup>
      ) : null}

      {full ? (
        <SettingsGroup>
          <SettingsRow title={t('settings.items.account')} icon={<ProfileIcon color={icon} />} onPress={() => open('account')} />
          <SettingsRow title={t('settings.items.translate')} icon={<TranslateIcon color={icon} />} onPress={() => open('translate')} />
          <SettingsRow title={t('settings.items.liked')} icon={<HeartIcon color={icon} background={colors.background} size={20} />} onPress={() => open('liked')} />
          <SettingsRow title={t('settings.items.notifications')} icon={<BellIcon color={icon} />} onPress={() => open('notifications')} />
          <SettingsRow title={t('settings.items.privacy')} icon={<LockIcon color={icon} />} onPress={() => open('privacy')} />
          <SettingsRow title={t('settings.items.blocked')} icon={<BlockIcon color={icon} />} onPress={() => open('blocked')} />
        </SettingsGroup>
      ) : null}

      <SettingsGroup>
        <SettingsRow title={t('settings.language')} value={languageInfo(useLanguage()).name} icon={<GlobeIcon color={icon} />} onPress={() => open('language')} />
        <SettingsRow title={t('settings.items.theme')} value={themeChoiceLabel(theme)} icon={<ThemeIcon color={icon} />} onPress={() => open('theme')} />
      </SettingsGroup>

      {full ? (
        <SettingsGroup>
          <SettingsRow title={t('settings.items.help')} icon={<MarkIcon color={icon} mark="?" />} onPress={() => open('help')} />
          <SettingsRow title={t('settings.items.about')} icon={<MarkIcon color={icon} mark="i" />} onPress={() => open('about')} />
        </SettingsGroup>
      ) : null}

      {TestAccounts ? <TestAccounts /> : null}

      {/* Выход — отдельно, с отступом, красным текстом по центру, без рамки */}
      {full ? (
        <View style={styles.leaveWrap}>
          <Button title={t('settings.signOut')} variant="plainDanger" onPress={() => setConfirming(true)} />
        </View>
      ) : null}

      <ConfirmDialog
        visible={confirming}
        title={t('settings.signOutTitle')}
        message={t('settings.signOutMessage')}
        confirmTitle={t('settings.signOutConfirm')}
        danger
        loading={leaving}
        onConfirm={() => void leave()}
        onCancel={() => setConfirming(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  leaveWrap: { paddingTop: 28, paddingBottom: 12, alignItems: 'center' },
});
