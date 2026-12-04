import { hasLongWord } from '../../ui/components';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRightIcon } from '../../ui/icons';
import { IOSSwitch } from '../../ui/IOSSwitch';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { type, useColors } from '../../ui/theme';

// Общие кусочки экранов настроек: заголовок группы, строка с переключателем, строка-переход, примечание

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      {title ? (
        <Text accessibilityRole="header" style={[type.footnote, styles.sectionTitle, { color: colors.muted }]}>
          {title}
        </Text>
      ) : null}
      <View style={styles.rows}>{children}</View>
    </View>
  );
}

export function ToggleRow({ title, note, value, onChange, last = false }: { title: string; note?: string; value: boolean; onChange: (value: boolean) => void; last?: boolean }) {
  const colors = useColors();
  return (
    <View style={[styles.row, !last && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <View style={styles.rowText}>
        <Text style={[type.body, { color: colors.text }]}>{title}</Text>
        {note ? <Text style={[type.footnote, { color: colors.muted }]}>{note}</Text> : null}
      </View>
      <IOSSwitch value={value} onValueChange={onChange} accessibilityLabel={title} />
    </View>
  );
}

// Строка-переход: название, серое значение и стрелка; danger — красным без стрелки
export function NavRow({ title, value, onPress, danger = false, last = false }: { title: string; value?: string; onPress: () => void; danger?: boolean; last?: boolean }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${title}: ${value}` : title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, !last && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Text style={[type.body, styles.rowText, { color: danger ? colors.danger : colors.text }]}>{title}</Text>
      {value ? (
        <Text numberOfLines={1} style={[type.subhead, styles.value, { color: colors.muted }]}>
          {value}
        </Text>
      ) : null}
      {danger ? null : <ChevronRightIcon color={colors.muted} />}
    </Pressable>
  );
}

// Строка выбора одного значения: название слева, выбранное серым справа; список открывается всплывающим меню от значения
export function PickRow<T extends string>({ title, value, options, onChange, last = false, size = 'menu' }: { title: string; value: T; options: readonly { value: T; label: string }[]; onChange: (value: T) => void; last?: boolean; size?: 'menu' | 'large' }) {
  const colors = useColors();
  const anchor = useAnchor();
  const [at, setAt] = useState<Rect | null>(null);
  const shown = options.find((item) => item.value === value)?.label ?? '';
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${shown}`}
        onPress={() => anchor.measure(setAt)}
        style={({ pressed }) => [styles.row, !last && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Text style={[type.body, styles.rowText, { color: colors.text }]}>{title}</Text>
        <View ref={anchor.ref} collapsable={false} style={styles.pickValue}>
          <Text numberOfLines={1} style={[type.subhead, { color: colors.muted }]}>
            {shown}
          </Text>
          <ChevronRightIcon color={colors.muted} />
        </View>
      </Pressable>
      <Popover visible={at !== null} anchor={at} onClose={() => setAt(null)} size={size}>
        {options.map((item, index) => (
          <PopoverItem
            key={item.value}
            compact={size === 'large'}
            first={index === 0}
            title={item.label}
            selected={item.value === value}
            onPress={() => {
              setAt(null);
              onChange(item.value);
            }}
          />
        ))}
      </Popover>
    </>
  );
}

export function Note({ children }: { children: ReactNode }) {
  const colors = useColors();
  return <Text style={[type.footnote, styles.note, { color: colors.muted }]}>{children}</Text>;
}

// Пустое состояние: короткий серый текст по центру
export function EmptyState({ text }: { text: string }) {
  const colors = useColors();
  return <Text style={[type.body, styles.empty, { color: colors.muted }]}>{text}</Text>;
}

const styles = StyleSheet.create({
  section: { gap: 6, marginTop: 20 },
  sectionTitle: { fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  rows: { marginHorizontal: -20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 20, paddingVertical: 8 },
  rowText: { flex: 1, gap: 2 },
  value: { maxWidth: '50%' },
  pickValue: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '55%' },
  note: { marginTop: 8 },
  empty: { textAlign: 'center', paddingVertical: 48 },
});

// Заголовок экрана настроек: крупный, а длинные названия («Конфиденциальность и безопасность») — размером поменьше, чтобы слова не рвались
export function PageTitle({ children }: { children: string }) {
  const colors = useColors();
  return (
    <Text accessibilityRole="header" style={[children.length > 20 || hasLongWord(children) ? type.title : type.largeTitle, { color: colors.text }]}>
      {children}
    </Text>
  );
}
