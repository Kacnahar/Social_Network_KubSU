import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { setLanguage, t, useLanguage } from '../../i18n';
import { LANGUAGES, languageInfo } from '../../i18n/languages';
import { showToast } from '../../ui/toastStore';
import { GlobeIcon } from '../../ui/icons';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { setThemeChoice } from '../../ui/themeStore';
import { type, useColors, useReduceMotion, useScheme } from '../../ui/theme';

// Две маленькие кнопки без фона в правом верхнем углу стартового экрана: язык («RU») и тема (солнце / луна).
// Язык — тот же список, что в «Настройки → Язык»; языки без готового перевода показаны с подписью «Скоро».

const line = (color: string) => ({ stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' });

function SunGlyph({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={4.2} {...line(color)} />
      <Path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" {...line(color)} />
    </Svg>
  );
}
function MoonGlyph({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" {...line(color)} />
    </Svg>
  );
}

export function WelcomeCorner() {
  const colors = useColors();
  const scheme = useScheme();
  const reduceMotion = useReduceMotion();
  const dark = scheme === 'dark';
  const progress = useSharedValue(dark ? 1 : 0);
  const lang = useLanguage();
  const anchor = useAnchor();
  const [menuAt, setMenuAt] = useState<Rect | null>(null);

  useEffect(() => {
    progress.value = reduceMotion ? (dark ? 1 : 0) : withTiming(dark ? 1 : 0, { duration: 320 });
  }, [dark, progress, reduceMotion]);

  // Поворот и исчезание: солнце уходит поворотом, луна приходит
  const sun = useAnimatedStyle(() => ({ opacity: 1 - progress.value, transform: [{ rotate: `${progress.value * 90}deg` }, { scale: 1 - progress.value * 0.3 }] }));
  const moon = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ rotate: `${(1 - progress.value) * -90}deg` }, { scale: 0.7 + progress.value * 0.3 }] }));
  const current = languageInfo(lang);

  return (
    <View pointerEvents="box-none" style={styles.corner}>
      <View ref={anchor.ref} collapsable={false}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${t('settings.language')}: ${current.name}`} onPress={() => anchor.measure(setMenuAt)} style={({ pressed }) => [styles.lang, { opacity: pressed ? 0.5 : 1 }]}>
          <GlobeIcon color={colors.textPrimary} />
          <Text style={[type.subhead, { color: colors.textPrimary, fontWeight: '700' }]}>{current.short}</Text>
        </Pressable>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={dark ? t('auth.lightTheme') : t('auth.darkTheme')} onPress={() => setThemeChoice(dark ? 'light' : 'dark')} style={({ pressed }) => [styles.theme, { opacity: pressed ? 0.5 : 1 }]}>
        <Animated.View style={[styles.layer, sun]}>
          <SunGlyph color={colors.textPrimary} />
        </Animated.View>
        <Animated.View style={[styles.layer, moon]}>
          <MoonGlyph color={colors.textPrimary} />
        </Animated.View>
      </Pressable>

      <Popover visible={menuAt !== null} anchor={menuAt} onClose={() => setMenuAt(null)}>
        {LANGUAGES.map((item, index) => (
          <PopoverItem
            key={item.code}
            first={index === 0}
            title={item.ready ? item.name : `${item.name} · ${t('common.soon')}`}
            selected={lang === item.code}
            onPress={() => {
              setMenuAt(null);
              if (item.ready) setLanguage(item.code);
              else showToast(t('settings.languageSoon'));
            }}
          />
        ))}
      </Popover>
    </View>
  );
}

const styles = StyleSheet.create({
  corner: { position: 'absolute', top: 6, right: 8, flexDirection: 'row', alignItems: 'center', zIndex: 20 },
  lang: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 },
  theme: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute', width: 24, height: 24 },
});
