import { can } from '@app/shared';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { useTabBarSpace } from '../../ui/components';
import { SlidersHorizontal } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { checkVoiceNick, cycleVoiceMode, formatClock, formatCountdown, formatRemaining, useVoiceMode, voiceState } from '../../mocks/voice';
import { usePref } from '../settings/prefs';
import { NickEditor } from './NickEditor';
import { useNow } from './useNow';
import { VoiceMic } from './VoiceMic';

const buzz = (style: Haptics.ImpactFeedbackStyle) => {
  if (Platform.OS !== 'web') void Haptics.impactAsync(style).catch(() => undefined);
};

// Вкладка «Войс» (макет на мок-данных, mocks/voice.ts): шапка без фона, большая кнопка микрофона по центру, надпись над нижним меню.
// Преподавателю и гостю вместо кнопки — «Войс доступен только студентам»
export function VoiceHome() {
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const space = useTabBarSpace();
  const { account } = useSignedIn();
  const student = can(account.role, 'rooms');
  const now = useNow();
  const mode = useVoiceMode();
  const state = voiceState(now, mode);
  const open = state.status === 'open';
  const [nick, setNick] = usePref<string>('voice.nickname', '');
  const hasNick = nick.trim() !== '';
  const [asking, setAsking] = useState(false);
  const [draft, setDraft] = useState('');

  const join = () => router.push('/rooms/joining');

  const turn = useSharedValue(0);
  const sliders = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 90}deg` }] }));
  const openSettings = () => {
    turn.value = withSpring(1, { damping: 14, stiffness: 260 });
    setTimeout(() => {
      router.push('/rooms/settings');
      // Возвращаем иконку на место, пока открывается новый экран
      setTimeout(() => (turn.value = 0), 400);
    }, 170);
  };

  const onMic = () => {
    if (!open) {
      buzz(Haptics.ImpactFeedbackStyle.Light);
      showToast(t('rooms.home.opensAt', { time: formatClock(state.startsAt) }));
      return;
    }
    // Ника нет — сначала окно выбора ника, потом вход
    if (!hasNick) {
      setDraft('');
      setAsking(true);
      return;
    }
    join();
  };

  const bottom = !student ? null : open ? t('rooms.home.tapToJoin') : state.status === 'ended' ? t('rooms.home.endedToday', { time: formatClock(state.startsAt) }) : t('rooms.home.opensIn', { countdown: formatCountdown(state.startsAt.getTime() - now.getTime()) });
  const draftError = draft === '' ? t('rooms.home.enterNick') : checkVoiceNick(draft);

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      {/* Шапка без фона: слева таймер и онлайн, по центру ник, справа шестерёнка */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('rooms.home.stateLabel')} disabled={!__DEV__} onPress={cycleVoiceMode} style={styles.zone}>
          <Text style={[styles.small, { color: colors.muted }]}>{open ? `⏱ ${formatRemaining(state.endsAt.getTime() - now.getTime())}` : t('rooms.home.closed')}</Text>
          <Text style={[styles.small, { color: colors.muted }]}>
            <Text style={{ color: open ? colors.success : colors.muted }}>●</Text> {t('rooms.home.online', { count: state.online })}
          </Text>
        </Pressable>

        <View style={styles.center}>
          {student ? (
            <Pressable accessibilityRole="button" accessibilityLabel={hasNick ? t('rooms.home.nickLabel', { nick }) : t('rooms.home.chooseNick')} onPress={() => router.push({ pathname: '/rooms/settings', params: { focus: 'nick' } })} style={styles.nickButton}>
              <Text numberOfLines={1} style={[styles.nick, { color: colors.text, opacity: hasNick ? 1 : 0.35 }]}>{hasNick ? nick : t('rooms.home.chooseNick')}</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={[styles.zone, styles.right]}>
          {student ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t('rooms.home.settingsLabel')} onPress={openSettings} style={({ pressed }) => [styles.gear, { opacity: pressed ? 0.5 : 1 }]}>
              {/* Тонкая иконка «ползунки» (lucide); при нажатии поворачивается на 90°, затем открываются настройки */}
              <Animated.View style={sliders}>
                <SlidersHorizontal color={colors.text} size={23} strokeWidth={1.6} />
              </Animated.View>
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.middle}>
        {student ? <VoiceMic active={open} onPress={onMic} onTap={() => buzz(Haptics.ImpactFeedbackStyle.Heavy)} disabledLabel={t('rooms.home.opensAt', { time: formatClock(state.startsAt) })} /> : <Text style={[type.body, styles.only, { color: colors.muted }]}>{t('rooms.home.studentsOnly')}</Text>}
      </View>

      <Text accessibilityLiveRegion="polite" style={[styles.bottom, { color: colors.muted, paddingBottom: space + 6 }]}>
        {bottom ?? ''}
      </Text>

      {/* Окно выбора ника при первом входе */}
      <Modal visible={asking} transparent animationType="fade" onRequestClose={() => setAsking(false)}>
        <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} style={StyleSheet.absoluteFill} onPress={() => setAsking(false)} />
          <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[type.title, { color: colors.text }]}>{t('rooms.home.chooseNick')}</Text>
            <Text style={[type.subhead, { color: colors.muted }]}>{t('rooms.home.nickPrompt')}</Text>
            <NickEditor value={draft} onChange={setDraft} autoFocus />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('rooms.home.saveAndJoin')}
              disabled={draftError !== null}
              onPress={() => {
                setNick(draft.trim());
                setAsking(false);
                join();
              }}
              style={[styles.save, { backgroundColor: colors.primary, opacity: draftError ? 0.4 : 1 }]}
            >
              <Text style={[styles.saveText, { color: colors.onPrimary }]}>{t('rooms.home.saveAndJoin')}</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, minHeight: 56 + 8 },
  zone: { width: 96, minHeight: 44, justifyContent: 'center', gap: 2 },
  right: { alignItems: 'flex-end' },
  small: { fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] },
  center: { flex: 1, alignItems: 'center' },
  nickButton: { minHeight: 44, justifyContent: 'center' },
  nick: { fontSize: 16, lineHeight: 22, fontWeight: '700', maxWidth: 160 },
  gear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -10 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  only: { textAlign: 'center' },
  bottom: { fontSize: 13, lineHeight: 18, textAlign: 'center', paddingHorizontal: 24 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', paddingHorizontal: 20 },
  sheet: { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, padding: 20, gap: 12, width: '100%', maxWidth: 420, alignSelf: 'center' },
  save: { minHeight: 50, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 16, fontWeight: '600' },
});
