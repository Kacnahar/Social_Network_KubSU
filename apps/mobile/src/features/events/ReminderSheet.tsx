import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { BottomSheet } from '../../ui/BottomSheet';
import { Button } from '../../ui/components';
import { CheckIcon } from '../../ui/icons';
import { type, useColors } from '../../ui/theme';
import { TimeWheels, clampTime } from './TimeWheels';

// Окно «Когда напомнить?» снизу: «За 30 минут», «За 2 часа», «За 1 день», «Своё время» (колёсики день · часы · минуты).
// У выбранного варианта галочка; вариант, время которого прошло, бледный с подписью «Уже прошло» и не нажимается.
// Если напоминание уже стоит — внизу «Отменить напоминание». Само окно ничего не сохраняет: выбор уходит наверх

export type ReminderSheetOption = { preset: string; label: string; passed: boolean };

type Props = {
  visible: boolean;
  options: readonly ReminderSheetOption[];
  // Выбранный сейчас вариант; null — напоминания нет
  selected: string | null;
  // Своё время: с чего начать колёсики и в каких пределах (обычно «сейчас» … начало события)
  customValue: Date | null;
  customMin: Date;
  customMax: Date;
  busy?: boolean;
  onPick: (preset: string) => void;
  onPickCustom: (at: Date) => void;
  onRemove: () => void;
  onClose: () => void;
};

const CUSTOM = 'custom';

export function ReminderSheet({ visible, options, selected, customValue, customMin, customMax, busy = false, onPick, onPickCustom, onRemove, onClose }: Props) {
  const colors = useColors();
  const [customOpen, setCustomOpen] = useState(false);
  const [draft, setDraft] = useState(() => clampTime(customValue ?? customMax, customMin, customMax));

  // При каждом открытии: колёсики — на выбранное своё время (или за час до начала), раздел «Своё время» раскрыт, если выбрано оно
  useEffect(() => {
    if (!visible) return;
    setCustomOpen(selected === CUSTOM);
    setDraft(clampTime(customValue ?? new Date(customMax.getTime() - 3_600_000), customMin, customMax));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('catalog.events.reminder.title')} height={0.68}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.list, { borderColor: colors.border }]}>
          {options.map((option, index) => {
            const isCustom = option.preset === CUSTOM;
            const chosen = selected === option.preset;
            return (
              <Pressable
                key={option.preset}
                accessibilityRole="button"
                accessibilityState={{ selected: chosen, disabled: option.passed || busy, expanded: isCustom ? customOpen : undefined }}
                disabled={option.passed || busy}
                onPress={() => (isCustom ? setCustomOpen((open) => !open) : onPick(option.preset))}
                style={({ pressed }) => [styles.row, index > 0 && { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth }, { opacity: option.passed ? 0.4 : pressed ? 0.6 : 1 }]}
              >
                <Text style={[type.body, styles.rowText, { color: colors.text }]}>{option.label}</Text>
                {option.passed ? (
                  <Text style={[type.footnote, { color: colors.muted }]}>{t('catalog.events.reminder.passed')}</Text>
                ) : chosen ? (
                  <CheckIcon color={colors.textPrimary} />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {customOpen ? (
          <View style={styles.custom}>
            <Text style={[type.footnote, { color: colors.muted }]}>{t('catalog.events.reminder.customHint')}</Text>
            <TimeWheels value={draft} min={customMin} max={customMax} onChange={setDraft} />
            <Button title={t('catalog.events.reminder.save')} loading={busy} onPress={() => onPickCustom(draft)} />
          </View>
        ) : null}

        {selected !== null ? <Button variant="plainDanger" title={t('catalog.events.reminder.remove')} disabled={busy} onPress={onRemove} /> : null}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24, gap: 16 },
  list: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, borderCurve: 'continuous', overflow: 'hidden' },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  rowText: { flex: 1 },
  custom: { gap: 12 },
});
