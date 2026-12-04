import { useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { radius, type, useColors, useReduceMotion, useScheme } from '../../ui/theme';
import { SectionIcon } from './ForumIcons';
import { FORUM_CATEGORIES, type ForumCategory } from './forum';

const native = Platform.OS !== 'web';

// Плитка раздела форума: тонкая иконка, название, мелко число тем; точка — есть новые темы с последнего захода
export function CategoryTile({ category, count, fresh, onPress }: { category: ForumCategory; count: number; fresh: boolean; onPress: () => void }) {
  const colors = useColors();
  const light = useScheme() === 'light';
  const reduceMotion = useReduceMotion();
  const press = useRef(new Animated.Value(1)).current;
  const label = FORUM_CATEGORIES.find((item) => item.value === category)?.label ?? '';
  const animate = (down: boolean) => {
    if (reduceMotion) return;
    Animated.timing(press, { toValue: down ? 0.97 : 1, duration: 120, useNativeDriver: native }).start();
  };
  return (
    <Animated.View style={[styles.cell, { transform: [{ scale: press }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[label, t('catalog.forum.topics', { count }), fresh ? t('catalog.forum.hasNew') : ''].filter(Boolean).join('. ')}
        onPress={onPress}
        onPressIn={() => animate(true)}
        onPressOut={() => animate(false)}
        style={[styles.tile, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: light ? 1 : StyleSheet.hairlineWidth, shadowColor: colors.shadow, shadowOpacity: light ? 1 : 0, elevation: light ? 1 : 0 }]}
      >
        <View style={[styles.icon, { backgroundColor: colors.fill }]}>
          <SectionIcon category={category} color={colors.textPrimary} />
        </View>
        <View style={styles.text}>
          <Text numberOfLines={2} style={[type.subhead, styles.name, { color: colors.textPrimary }]}>
            {label}
          </Text>
          <Text style={[type.caption, { color: colors.textSecondary }]}>{t('catalog.forum.topics', { count })}</Text>
        </View>
        {fresh ? <View accessibilityElementsHidden style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cell: { width: '48%' },
  tile: { flex: 1, minHeight: 104, padding: 14, gap: 12, justifyContent: 'space-between', borderRadius: radius.field, borderCurve: 'continuous', shadowOffset: { width: 0, height: 3 }, shadowRadius: 10 },
  icon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  text: { gap: 1 },
  name: { fontWeight: '700' },
  dot: { position: 'absolute', top: 14, right: 14, width: 8, height: 8, borderRadius: 4 },
});
