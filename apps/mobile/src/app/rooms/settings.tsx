import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NickEditor } from '../../features/rooms/NickEditor';
import { usePref } from '../../features/settings/prefs';
import { t } from '../../i18n';
import { Screen, Title } from '../../ui/components';
import { BackButton } from '../../ui/BackButton';
import { IOSSwitch } from '../../ui/IOSSwitch';
import { type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { checkVoiceNick } from '../../mocks/voice';
import type { InputHandle } from '../../features/auth/FormKit';

// Правила комнат — тестовый текст (макет, без сервера); функция, чтобы тексты брались при показе, а не при загрузке файла
const rules = () => [
  t('rooms.settings.ruleAnon'),
  t('rooms.settings.ruleRespect'),
  t('rooms.settings.ruleNoRecord'),
  t('rooms.settings.ruleReport'),
];

// Настройки Войса: ник (хранится на устройстве), микрофон по умолчанию выключен, звук входа, правила
export default function VoiceSettingsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { focus } = useLocalSearchParams<{ focus?: string }>();
  const [nick, setNick] = usePref<string>('voice.nickname', '');
  const [micOff, setMicOff] = usePref<boolean>('voice.micOffByDefault', true);
  const [joinSound, setJoinSound] = usePref<boolean>('voice.joinSound', true);
  const [draft, setDraft] = useState(nick);
  const [rulesOpen, setRulesOpen] = useState(false);
  const input = useRef<InputHandle>(null);

  // Пришли «выбрать ник» с вкладки — ставим курсор в поле
  useEffect(() => {
    if (focus === 'nick') setTimeout(() => input.current?.focus(), 350);
  }, [focus]);

  const dirty = draft.trim() !== nick.trim();
  const valid = checkVoiceNick(draft) === null;
  const save = () => {
    if (!valid) return;
    setNick(draft.trim());
    showToast(t('common.saved'));
  };
  const back = () => (router.canGoBack() ? router.back() : router.replace('/voice'));

  return (
    <Screen align="top">
      <View style={styles.bar}>
        <BackButton inline onPress={back} />
      </View>
      <Title>{t('rooms.settings.title')}</Title>

      <View style={styles.section}>
        <NickEditor value={draft} onChange={setDraft} inputRef={input} />
        {dirty ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t('rooms.settings.saveNick')} disabled={!valid} onPress={save} style={[styles.save, { backgroundColor: colors.primary, opacity: valid ? 1 : 0.4 }]}>
            <Text style={[styles.saveText, { color: colors.onPrimary }]}>{t('common.save')}</Text>
          </Pressable>
        ) : null}
        <Text style={[type.footnote, { color: colors.muted }]}>{t('rooms.settings.seenByNick')}</Text>
      </View>

      <View style={[styles.list, { borderColor: colors.border }]}>
        <View style={[styles.row, { borderBottomColor: colors.border }]}>
          <View style={styles.rowText}>
            <Text style={[type.body, { color: colors.text }]}>{t('rooms.settings.micOff')}</Text>
            <Text style={[type.footnote, { color: colors.muted }]}>{t('rooms.settings.micOffHint')}</Text>
          </View>
          <IOSSwitch value={micOff} onValueChange={setMicOff} accessibilityLabel={t('rooms.settings.micOff')} />
        </View>
        <View style={[styles.row, { borderBottomColor: colors.border }]}>
          <View style={styles.rowText}>
            <Text style={[type.body, { color: colors.text }]}>{t('rooms.settings.joinSound')}</Text>
            <Text style={[type.footnote, { color: colors.muted }]}>{t('rooms.settings.joinSoundHint')}</Text>
          </View>
          <IOSSwitch value={joinSound} onValueChange={setJoinSound} accessibilityLabel={t('rooms.settings.joinSound')} />
        </View>

        <Pressable accessibilityRole="button" accessibilityState={{ expanded: rulesOpen }} onPress={() => setRulesOpen((open) => !open)} style={[styles.row, { borderBottomColor: colors.border }]}>
          <Text style={[type.body, styles.rowText, { color: colors.text }]}>{t('rooms.settings.rules')}</Text>
          <Text style={[type.body, { color: colors.muted }]}>{rulesOpen ? '˄' : '˅'}</Text>
        </Pressable>
        {rulesOpen ? (
          <View style={[styles.more, { borderBottomColor: colors.border }]}>
            {rules().map((rule) => (
              <Text key={rule} style={[type.subhead, { color: colors.muted }]}>• {rule}</Text>
            ))}
          </View>
        ) : null}

      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', marginBottom: -4 },
  section: { gap: 10 },
  save: { minHeight: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 16, fontWeight: '600' },
  list: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  rowText: { flex: 1, gap: 2 },
  more: { gap: 10, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
});
