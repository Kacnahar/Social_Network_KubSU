import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { type, useColors } from '../../ui/theme';
import { checkVoiceNick, randomNick } from '../../mocks/voice';
import { LabeledField, type InputHandle } from '../auth/FormKit';

// Поле ника комнат и кнопка «Случайный ник». Макет: значение хранит вызывающий (на устройстве), сервера нет
export function NickEditor({ value, onChange, autoFocus = false, inputRef }: { value: string; onChange: (value: string) => void; autoFocus?: boolean; inputRef?: React.Ref<InputHandle> }) {
  const colors = useColors();
  const [touched, setTouched] = useState(false);
  const problem = value === '' ? null : checkVoiceNick(value);
  return (
    <View style={styles.wrap}>
      <LabeledField label="Ник в комнатах" value={value} onChangeText={onChange} onBlur={() => setTouched(true)} autoFocus={autoFocus} inputRef={inputRef} autoCapitalize="sentences" maxLength={24} placeholder="Например, Тихий лис" error={touched && problem ? problem : undefined} />
      <Pressable accessibilityRole="button" accessibilityLabel="Случайный ник" onPress={() => { onChange(randomNick()); setTouched(false); }} hitSlop={8} style={({ pressed }) => [styles.random, { opacity: pressed ? 0.5 : 1 }]}>
        <Text style={[type.subhead, { color: colors.text, fontWeight: '600' }]}>Случайный ник</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  random: { alignSelf: 'flex-start', minHeight: 36, justifyContent: 'center' },
});
