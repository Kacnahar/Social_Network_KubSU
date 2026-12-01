import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { useReduceMotion } from '../../ui/theme';

const native = Platform.OS !== 'web';

// Три бегущие точки рядом с «печатает» в шапке чата (без анимации при «Уменьшении движения»)
export function TypingDots({ color }: { color: string }) {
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
    <View style={styles.row} accessibilityElementsHidden>
      {dots.map((dot, index) => (
        <Animated.View key={index} style={[styles.dot, { backgroundColor: color, opacity: reduceMotion ? 0.7 : dot }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 3, paddingTop: 3 },
  dot: { width: 4, height: 4, borderRadius: 2 },
});
