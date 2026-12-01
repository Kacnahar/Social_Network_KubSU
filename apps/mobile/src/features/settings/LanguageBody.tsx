import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckIcon } from '../../ui/icons';
import { showToast } from '../../ui/toastStore';
import { type, useColors } from '../../ui/theme';
import { LANGUAGE_SOON_HINT, UI_LANGUAGES } from './settingsContent';

// «Язык»: пока доступен только русский; остальные серые с подписью «Скоро», по нажатию — подсказка
export function LanguageBody() {
  const colors = useColors();
  return (
    <View accessibilityRole="radiogroup" style={styles.list}>
      {UI_LANGUAGES.map((item, index) => {
        const selected = item.code === 'ru';
        return (
          <Pressable
            key={item.code}
            accessibilityRole="radio"
            accessibilityLabel={item.available ? item.name : `${item.name}. Скоро`}
            accessibilityState={{ selected, checked: selected, disabled: !item.available }}
            onPress={() => {
              if (!item.available) showToast(LANGUAGE_SOON_HINT);
            }}
            style={({ pressed }) => [styles.row, index < UI_LANGUAGES.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }, { opacity: item.available ? (pressed ? 0.6 : 1) : 0.45 }]}
          >
            <Text style={[type.body, styles.name, { color: colors.text }]}>{item.name}</Text>
            {!item.available ? <Text style={[type.footnote, { color: colors.muted }]}>Скоро</Text> : null}
            {selected ? <CheckIcon color={colors.accent} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginHorizontal: -20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 20 },
  name: { flex: 1 },
});
