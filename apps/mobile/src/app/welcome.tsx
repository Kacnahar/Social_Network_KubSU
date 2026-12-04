import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WelcomeCorner } from '../features/auth/WelcomeCorner';
import { authGuest } from '../lib/api';
import { useSession } from '../lib/session';
import { Button, ErrorText, ListScreen, RectButtons } from '../ui/components';
import { Emblem } from '../ui/Emblem';
import { type, useColors } from '../ui/theme';
import { t } from '../i18n';

// Стартовый экран до входа: знак и название сверху, действия — внизу, под большой палец
export default function WelcomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { signIn } = useSession();
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Гость входит без почты: сервер выдаёт сессию «только просмотр»
  const enterAsGuest = async () => {
    setError(null);
    setGuestLoading(true);
    try {
      await signIn(await authGuest());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('common.somethingWrong'));
      setGuestLoading(false);
    }
  };

  return (
    <ListScreen>
      <RectButtons>
      <View style={styles.page}>
        <View style={styles.hero}>
          <Emblem />
          <Text accessibilityRole="header" style={[type.largeTitle, styles.center, { color: colors.text }]}>
            {t('auth.tagline')}
          </Text>
          <Text style={[type.body, styles.center, { color: colors.muted }]}>
            {t('auth.taglineText')}
          </Text>
        </View>

        <View style={styles.actions}>
          <ErrorText>{error}</ErrorText>
          <Button title={t('auth.signup')} onPress={() => router.push('/signup')} />
          <Button variant="outline" title={t('auth.haveAccount')} onPress={() => router.push('/login')} />
          <Button variant="plain" title={t('auth.continueAsGuest')} onPress={() => void enterAsGuest()} loading={guestLoading} />
        </View>
      </View>
      </RectButtons>
      <WelcomeCorner />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingTop: 28, paddingBottom: 12 },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  center: { textAlign: 'center' },
  actions: { gap: 12 },
});
