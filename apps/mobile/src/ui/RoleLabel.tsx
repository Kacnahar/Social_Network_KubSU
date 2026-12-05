import type { Role } from '@app/shared';
import { t } from '../i18n';
import { StyleSheet, Text, View } from 'react-native';
import { RoleBadge, roleName } from './RoleBadge';
import { type, useColors } from './theme';
import { isVerifiedStudent } from './verification';

// Надпись роли рядом с именем. Студент: неподтверждённый — обычный серый текст без рамки,
// подтверждённый — тот же текст в тонкой рамке цвета `verified` (синий). Преподаватель и гость — прежний значок RoleBadge.
// Один компонент, чтобы вид был одинаковым везде
export function RoleLabel({ role, displayName, isGraduate = false }: { role: Role; displayName: string | null | undefined; isGraduate?: boolean }) {
  const colors = useColors();
  if (role !== 'student') return <RoleBadge role={role} />;
  const verified = isVerifiedStudent(displayName);
  // Выпускник — тоже студент, но в надписи вместо «Студент» стоит «Выпускник»
  const name = isGraduate ? t('profile.graduate') : roleName(role);
  return (
    <View
      accessibilityLabel={verified ? t('profile.roleVerified', { role: name }) : name}
      style={[styles.box, verified && { borderWidth: 1, borderColor: colors.verified, paddingHorizontal: 6, paddingVertical: 2 }]}
    >
      <Text numberOfLines={1} style={[type.caption, styles.text, { color: verified ? colors.verified : colors.textSecondary }]}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // У неподтверждённого рамки нет, но те же размеры нужны, чтобы строка не прыгала при подтверждении
  box: { alignSelf: 'flex-start', borderRadius: 6, borderCurve: 'continuous', borderWidth: 1, borderColor: 'transparent', paddingHorizontal: 6, paddingVertical: 2 },
  text: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
});
