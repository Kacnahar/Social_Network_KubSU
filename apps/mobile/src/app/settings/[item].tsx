import { can } from '@app/shared';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { t, useLanguage } from '../../i18n';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AboutBody } from '../../features/settings/AboutBody';
import { AccountBody } from '../../features/settings/AccountPages';
import { BlockedBody } from '../../features/settings/BlockedBody';
import { HelpBody } from '../../features/settings/HelpBody';
import { LanguageBody } from '../../features/settings/LanguageBody';
import { LikedScreen } from '../../features/likes/LikedScreen';
import { NotificationsBody } from '../../features/settings/NotificationsBody';
import { PrivacyBody } from '../../features/settings/PrivacyBody';
import { TranslateBody } from '../../features/settings/TranslateBody';
import { PageTitle } from '../../features/settings/parts';
import { useSignedIn } from '../../lib/session';
import { BackButton } from '../../ui/BackButton';
import { Screen } from '../../ui/components';
import { CheckIcon } from '../../ui/icons';
import { THEME_CHOICES } from '../../ui/themeChoice';
import { setThemeChoice, useThemeChoice } from '../../ui/themeStore';
import { type, useColors } from '../../ui/theme';

const TITLES: Record<string, () => string> = {
  account: () => t('settings.items.account'),
  translate: () => t('settings.items.translate'),
  liked: () => t('settings.items.liked'),
  notifications: () => t('settings.items.notifications'),
  privacy: () => t('settings.items.privacy'),
  blocked: () => t('settings.items.blocked'),
  language: () => t('settings.language'),
  theme: () => t('settings.items.theme'),
  help: () => t('settings.items.help'),
  about: () => t('settings.items.about'),
};

// У гостя из всех пунктов только язык и тема
const GUEST_ITEMS = ['language', 'theme'];

// Один экран на каждый пункт настроек; содержимое — в `features/settings/`, тексты и тестовые данные — в `settingsContent.ts`
export default function SettingsItemScreen() {
  const router = useRouter();
  const { item } = useLocalSearchParams<{ item?: string }>();
  const { account } = useSignedIn();
  // Заголовок считается здесь, поэтому экран должен перерисоваться сразу после смены языка
  useLanguage();
  const title = item ? TITLES[item]?.() : undefined;
  if (!item || !title) return <Redirect href="/settings" />;
  if (!can(account.role, 'publish') && !GUEST_ITEMS.includes(item)) return <Redirect href="/settings" />;

  const back = () => (router.canGoBack() ? router.back() : router.replace('/settings'));

  // «Мне нравится» — длинный список со своей шапкой
  if (item === 'liked') return <LikedScreen onBack={back} />;

  return (
    <Screen align="top">
      <BackButton onPress={back} />
      <PageTitle>{title}</PageTitle>
      <ItemBody item={item} />
    </Screen>
  );
}

function ItemBody({ item }: { item: string }) {
  if (item === 'theme') return <ThemeBody />;
  if (item === 'language') return <LanguageBody />;
  if (item === 'account') return <AccountBody />;
  if (item === 'translate') return <TranslateBody />;
  if (item === 'notifications') return <NotificationsBody />;
  if (item === 'privacy') return <PrivacyBody />;
  if (item === 'blocked') return <BlockedBody />;
  if (item === 'help') return <HelpBody />;
  if (item === 'about') return <AboutBody />;
  return null;
}

// Тема работает по-настоящему: светлая, тёмная или как в системе (не менялась)
function ThemeBody() {
  const colors = useColors();
  const choice = useThemeChoice();
  return (
    <View accessibilityRole="radiogroup" style={styles.list}>
      {THEME_CHOICES.map((item) => (
        <Pressable
          key={item.value}
          accessibilityRole="radio"
          accessibilityLabel={item.label}
          accessibilityState={{ selected: choice === item.value, checked: choice === item.value }}
          onPress={() => setThemeChoice(item.value)}
          style={({ pressed }) => [styles.choice, { borderBottomColor: colors.border, opacity: pressed ? 0.6 : 1 }]}
        >
          <Text style={[type.body, styles.choiceText, { color: colors.text }]}>{item.label}</Text>
          {choice === item.value ? <CheckIcon color={colors.accent} /> : null}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginHorizontal: -20 },
  choice: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth },
  choiceText: { flex: 1 },
});
