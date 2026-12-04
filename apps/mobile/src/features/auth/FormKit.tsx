import { passwordStrength } from '@app/shared';
import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { BackButton } from '../../ui/BackButton';
import { noOutline } from '../../ui/components';
import { type, useColors } from '../../ui/theme';
import { BirthDatePicker, type Ymd } from './BirthDatePicker';
import { t } from '../../i18n';

// Элементы анкеты в стиле «А»: подпись над каждым полем, поля одинаковые (высота 50, скругление 10, обводка 1 px),
// при фокусе обводка primary 1,5 px, при ошибке — цвета ошибки и текст под полем

// Тип «ручки» поля ввода (для переключения фокуса кнопкой «Далее»)
export type InputHandle = ComponentRef<typeof TextInput>;

const FIELD_H = 50;
const RADIUS = 10;

// ———— Каркас экрана ————
export function AuthFormScreen({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  const colors = useColors();
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill}>
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView style={styles.fill} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
            {/* Тап по пустому месту закрывает клавиатуру. Нажимаемый слой лежит ПОД полями и не оборачивает их: иначе на телефоне
                Pressable-обёртка получает касание по полю и сразу прячет клавиатуру, и печатать не получается */}
            <View style={styles.column}>
              <Pressable accessible={false} onPress={Keyboard.dismiss} style={StyleSheet.absoluteFill} />
              <View pointerEvents="box-none" style={styles.back}>
                <BackButton inline onPress={onBack} />
              </View>
              <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
                {title}
              </Text>
              <View pointerEvents="box-none" style={styles.fields}>
                {children}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// ———— Поле с подписью сверху ————
type FieldProps = Omit<TextInputProps, 'style'> & { label: string; error?: string | undefined; right?: ReactNode; hint?: ReactNode; editable?: boolean; inputRef?: Ref<InputHandle> };

export function LabeledField({ label, error, right, hint, editable = true, inputRef, onFocus, onBlur, ...input }: FieldProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const border = error ? colors.danger : focused ? colors.primary : colors.border;
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
      <View style={[styles.box, { borderColor: border, borderWidth: focused || error ? 1.5 : 1, backgroundColor: colors.card, opacity: editable ? 1 : 0.5 }]}>
        <TextInput
          ref={inputRef}
          accessibilityLabel={label}
          editable={editable}
          placeholderTextColor={colors.muted}
          selectionColor={colors.text}
          autoCorrect={false}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, noOutline, { color: colors.text }]}
          {...input}
        />
        {right}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
          {error}
        </Text>
      ) : (
        hint
      )}
    </View>
  );
}

// ———— Глаз «показать / скрыть пароль» ————
function EyeToggle({ shown, onPress }: { shown: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={shown ? t('auth.hidePassword') : t('auth.showPassword')} hitSlop={8} onPress={onPress} style={styles.eye}>
      <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" stroke={colors.muted} strokeWidth={1.8} fill="none" strokeLinejoin="round" />
        <Path d="M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z" stroke={colors.muted} strokeWidth={1.8} fill="none" />
        {shown ? null : <Path d="M4 4l16 16" stroke={colors.muted} strokeWidth={1.8} strokeLinecap="round" />}
      </Svg>
    </Pressable>
  );
}

export function PasswordField({ label, value, onChangeText, error, onBlur, hint, autoComplete = 'new-password', ...rest }: { label: string; value: string; onChangeText: (value: string) => void; error?: string | undefined; onBlur?: () => void; hint?: ReactNode; autoComplete?: TextInputProps['autoComplete']; inputRef?: Ref<InputHandle>; returnKeyType?: TextInputProps['returnKeyType']; onSubmitEditing?: TextInputProps['onSubmitEditing']; blurOnSubmit?: boolean }) {
  const [shown, setShown] = useState(false);
  return (
    <LabeledField
      label={label}
      value={value}
      onChangeText={onChangeText}
      onBlur={onBlur}
      secureTextEntry={!shown}
      autoCapitalize="none"
      autoComplete={autoComplete}
      textContentType={autoComplete === 'current-password' ? 'password' : 'newPassword'}
      error={error}
      hint={hint}
      {...rest}
      right={<EyeToggle shown={shown} onPress={() => setShown((value) => !value)} />}
    />
  );
}

// ———— Полоска надёжности из 4 сегментов: серый → красный → жёлтый → зелёный ————
export function StrengthMeter({ password }: { password: string }) {
  const colors = useColors();
  const level = passwordStrength(password);
  const tone = level <= 1 ? colors.danger : level === 2 ? colors.warning : colors.success;
  const label = [null, t('auth.strength.weak'), t('auth.strength.medium'), t('auth.strength.good'), t('auth.strength.strong')][level] ?? '';
  return (
    <View style={styles.strength}>
      <View style={styles.segments} accessibilityLabel={label || t('auth.strength.title')}>
        {[1, 2, 3, 4].map((n) => (
          <View key={n} style={[styles.segment, { backgroundColor: n <= level ? tone : colors.border }]} />
        ))}
      </View>
      <Text style={[styles.hint, { color: colors.muted }]}>{label ? `${label}. ${t('auth.strength.hint')}` : t('auth.strength.hint')}</Text>
    </View>
  );
}

// ———— Пол: два прямоугольных сегмента ————
export function GenderSegments<T extends string>({ label, options, value, onChange, error }: { label: string; options: readonly { value: T; label: string }[]; value: T | null; onChange: (value: T) => void; error?: string | undefined }) {
  const colors = useColors();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
      <View style={styles.genderRow}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{ selected }} onPress={() => onChange(option.value)} style={({ pressed }) => [styles.gender, { backgroundColor: selected ? colors.primary : 'transparent', borderColor: selected ? colors.primary : colors.border, opacity: pressed ? 0.75 : 1 }]}>
              <Text style={[type.body, { color: selected ? colors.onPrimary : colors.text, fontWeight: selected ? '600' : '400' }]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
}

// ———— Чекбокс: квадрат 20 px, скругление 4, обводка text; отмечен — заливка primary с галочкой ————
export function CheckLine({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  const colors = useColors();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} accessibilityLabel={label} onPress={() => onChange(!checked)} hitSlop={6} style={({ pressed }) => [styles.checkRow, { opacity: pressed ? 0.6 : 1 }]}>
      <View style={[styles.check, { borderColor: colors.text, backgroundColor: checked ? colors.primary : 'transparent' }]}>
        {checked ? (
          <Svg width={12} height={12} viewBox="0 0 24 24">
            <Path d="M5 12.5 10 17.5 19 7" stroke={colors.onPrimary} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        ) : null}
      </View>
      <Text style={[type.body, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

// ———— Главная кнопка формы ————
export function SubmitButton({ title, onPress, loading, disabled }: { title: string; onPress: () => void; loading: boolean; disabled: boolean }) {
  const colors = useColors();
  const inactive = disabled || loading;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ disabled: inactive, busy: loading }} disabled={inactive} onPress={onPress} style={({ pressed }) => [styles.submit, { backgroundColor: colors.primary, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }]}>
      {loading ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={[styles.submitText, { color: colors.onPrimary }]}>{title}</Text>}
    </Pressable>
  );
}

// ———— Дата рождения: поле-кнопка со значком календаря, нативный выбор даты ————
export type { Ymd };
const pad = (n: number) => String(n).padStart(2, '0');
export const formatBirth = (value: Ymd) => `${pad(value.day)}.${pad(value.month)}.${value.year}`;

function CalendarGlyph({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Rect x={4} y={5.5} width={16} height={14.5} rx={2.5} stroke={color} strokeWidth={1.8} fill="none" />
      <Path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" stroke={color} strokeWidth={1.8} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function BirthDateField({ label, value, onChange, error, minAge, onBlur }: { label: string; value: Ymd | null; onChange: (value: Ymd) => void; error?: string | undefined; minAge: number; onBlur?: () => void }) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const border = error ? colors.danger : open ? colors.primary : colors.border;

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
      {/* Нажимается всё поле целиком; поверх него ничего не лежит. С клавиатуры дату не вводят — только через окно с колёсиками */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? t('auth.birth.change', { label, value: formatBirth(value) }) : t('auth.birth.choose', { label })}
        onPress={() => setOpen(true)}
        style={[styles.box, { borderColor: border, borderWidth: open || error ? 1.5 : 1, backgroundColor: colors.card }]}
      >
        <Text style={[styles.input, styles.dateText, { color: value ? colors.text : colors.muted }]}>{value ? formatBirth(value) : t('auth.birth.placeholder')}</Text>
        <View pointerEvents="none" style={styles.eye}>
          <CalendarGlyph color={colors.muted} />
        </View>
      </Pressable>
      {error ? <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
      <BirthDatePicker
        visible={open}
        value={value}
        minAge={minAge}
        onCancel={() => {
          setOpen(false);
          onBlur?.();
        }}
        onDone={(next) => {
          setOpen(false);
          onChange(next);
          onBlur?.();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 32 },
  column: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20 },
  back: { flexDirection: 'row', marginLeft: -12, marginTop: 4 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', marginTop: 4, marginBottom: 20 },
  fields: { gap: 14 },
  field: { gap: 6 },
  label: { fontSize: 13, lineHeight: 18 },
  box: { minHeight: FIELD_H, borderRadius: RADIUS, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 6 },
  input: { flex: 1, minWidth: 0, minHeight: FIELD_H - 2, fontSize: 16, paddingVertical: 0, paddingRight: 8 },
  dateText: { textAlignVertical: 'center', lineHeight: FIELD_H - 2 },
  eye: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  error: { fontSize: 12, lineHeight: 16 },
  hint: { fontSize: 13, lineHeight: 18 },
  strength: { gap: 6 },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 4, borderRadius: 2 },
  genderRow: { flexDirection: 'row', gap: 10 },
  gender: { flex: 1, height: 46, borderRadius: RADIUS, borderCurve: 'continuous', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 32 },
  check: { width: 20, height: 20, borderRadius: 4, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  submit: { minHeight: 50, borderRadius: RADIUS, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  submitText: { fontSize: 16, fontWeight: '600' },
});
