import { StyleSheet, Text, View } from 'react-native';
import { type, useColors } from './theme';
import { facultyBadgeFor } from './verification';

// Плашка факультета рядом с именем подтверждённого студента: маленький прямоугольный ярлык, без иконок и галочек.
// У неподтверждённых ничего не рисуется. Плашку сжимать нельзя: если имя длинное, обрезается имя, а не плашка
export function FacultyBadge({ displayName }: { displayName: string | null | undefined }) {
  const colors = useColors();
  const faculty = facultyBadgeFor(displayName);
  if (!faculty) return null;
  return (
    <View accessibilityLabel={`Факультет: ${faculty}`} style={[styles.badge, { backgroundColor: colors.surfaceSecondary }]}>
      <Text numberOfLines={1} style={[type.caption, styles.text, { color: colors.textPrimary }]}>
        {faculty}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexShrink: 0, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, borderCurve: 'continuous' },
  text: { fontSize: 11, lineHeight: 14, fontWeight: '700' },
});
