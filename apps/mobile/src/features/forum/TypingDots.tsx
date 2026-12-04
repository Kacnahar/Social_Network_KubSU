import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { type, useColors, useReduceMotion } from '../../ui/theme';

const native = Platform.OS !== 'web';

// «Дарья печатает…» с тремя бегущими точками (без анимации при «Уменьшении движения»)
export function TypingIndicator({ name }: { name: string }) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const dots = useRef([0, 1, 2].map(() => new Animated.Value(0.3))).current;
  useEffect(() => {
    if (reduceMotion) return;
    const loops = dots.map((dot, index) =>
      Animated.loop(Animated.sequence([Animated.delay(index * 160), Animated.timing(dot, { toValue: 1, duration: 300, easing: Easing.inOut(Easing.quad), useNativeDriver: native }), Animated.timing(dot, { toValue: 0.3, duration: 300, easing: Easing.inOut(Easing.quad), useNativeDriver: native }), Animated.delay(320 - index * 160)])),
    );
    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [dots, reduceMotion]);
  return (
    <View accessibilityLiveRegion="polite" accessibilityLabel={t('catalog.forum.typing', { name })} style={styles.row}>
      <Text style={[type.footnote, { color: colors.textSecondary }]}>{t('catalog.forum.typing', { name })}</Text>
      <View style={styles.dots}>
        {dots.map((dot, index) => (
          <Animated.View key={index} style={[styles.dot, { backgroundColor: colors.textSecondary, opacity: reduceMotion ? 0.6 : dot }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 38, paddingTop: 8, minHeight: 28 },
  dots: { flexDirection: 'row', gap: 3, paddingTop: 3 },
  dot: { width: 4, height: 4, borderRadius: 2 },
});
