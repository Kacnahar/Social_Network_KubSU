import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { BackButton } from '../../ui/BackButton';
import { Screen, Title } from '../../ui/components';
import { type, useColors } from '../../ui/theme';

// «Подтверждение» статуса студента: пока пустой экран-заглушка. TODO: сам процесс подтверждения (факультет и курс придут из него)
export default function VerifyScreen() {
  const router = useRouter();
  const colors = useColors();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  return (
    <Screen align="top">
      <BackButton onPress={back} />
      <Title>Подтверждение</Title>
      <View style={styles.box}>
        <Text style={[type.body, { color: colors.muted, lineHeight: 24 }]}>Здесь появится подтверждение статуса студента. После него в профиле будут ваши факультет и курс.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: { paddingTop: 12 },
});
