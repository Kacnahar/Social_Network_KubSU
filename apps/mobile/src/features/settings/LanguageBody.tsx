import { Pressable, StyleSheet, Text, View } from 'react-native';
import { setLanguage, t, useLanguage } from '../../i18n';
import { LANGUAGES } from '../../i18n/languages';
import { CheckIcon } from '../../ui/icons';
import { showToast } from '../../ui/toastStore';
import { type, useColors } from '../../ui/theme';

// «Язык»: названия языков — на самих языках. Готовые переключаются сразу; остальные серые с подписью «Скоро»
export function LanguageBody() {
  const colors = useColors();
  const current = useLanguage();
  return (
    <View accessibilityRole="radiogroup" style={styles.list}>
      {LANGUAGES.map((item, index) => {
        const selected = item.code === current;
        return (
          <Pressable
            key={item.code}
            accessibilityRole="radio"
            accessibilityLabel={item.ready ? item.name : `${item.name}. ${t('common.soon')}`}
            accessibilityState={{ selected, checked: selected, disabled: !item.ready }}
            onPress={() => (item.ready ? setLanguage(item.code) : showToast(t('settings.languageSoon')))}
            style={({ pressed }) => [styles.row, index < LANGUAGES.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }, { opacity: item.ready ? (pressed ? 0.6 : 1) : 0.7 }]}
          >
            <Text style={[type.body, styles.name, { color: colors.text }]}>{item.name}</Text>
            {!item.ready ? <Text style={[type.footnote, { color: colors.muted }]}>{t('common.soon')}</Text> : null}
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
