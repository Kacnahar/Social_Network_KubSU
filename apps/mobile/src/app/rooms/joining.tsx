import { useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '../../ui/BackButton';
import { t } from '../../i18n';
import { type, useColors } from '../../ui/theme';

// Заглушка входа в комнату: настоящее подключение (LiveKit) к этому экрану ещё не подключено
export default function JoiningScreen() {
  const router = useRouter();
  const colors = useColors();
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill}>
        <View style={styles.bar}>
          <BackButton inline onPress={() => (router.canGoBack() ? router.back() : router.replace('/voice'))} />
        </View>
        <View style={styles.center}>
          <ActivityIndicator color={colors.text} size="large" />
          <Text style={[type.body, { color: colors.muted }]}>{t('rooms.joining.text')}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { flexDirection: 'row', paddingHorizontal: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingBottom: 80 },
});
