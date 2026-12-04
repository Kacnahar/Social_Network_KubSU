import { Pressable, StyleSheet, Text, View } from 'react-native';
import { type, useColors } from './theme';

type UnderlineTabsProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

// Вкладки внутри экрана: текст в ряд, выбранная подчёркнута акцентной линией; под рядом тонкая линия на всю ширину
export function UnderlineTabs<T extends string>({ options, value, onChange }: UnderlineTabsProps<T>) {
  const colors = useColors();
  // Длинные подписи (на некоторых языках слова длиннее русских) — шрифтом поменьше, чтобы вкладки не наезжали друг на друга
  const perTab = 30 / Math.max(1, options.length);
  const long = options.some((option) => option.label.length > perTab);
  return (
    <View accessibilityRole="tablist" style={[styles.row, { borderBottomColor: colors.border }]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [styles.tab, long && styles.tabFit, { opacity: pressed && !selected ? 0.6 : 1 }]}
          >
            <Text numberOfLines={1} style={[long ? styles.small : type.headline, { color: selected ? colors.text : colors.muted }]}>
              {option.label}
            </Text>
            <View style={[styles.line, { backgroundColor: selected ? colors.accent : 'transparent' }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginHorizontal: -20, paddingHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, minWidth: 0, alignItems: 'center', paddingTop: 10, gap: 10, paddingHorizontal: 2 },
  // Длинные подписи: ширина вкладки по тексту, а не поровну
  tabFit: { flexBasis: 'auto', flexGrow: 1, flexShrink: 1 },
  small: { ...type.footnote, fontWeight: '600' },
  line: { height: 2, width: '60%', borderRadius: 1 },
});
