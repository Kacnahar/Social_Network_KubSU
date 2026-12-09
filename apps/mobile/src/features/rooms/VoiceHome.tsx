import { can } from '@app/shared';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../../i18n';
import { ApiError } from '../../lib/api';
import { useSession, useSignedIn } from '../../lib/session';
import { useTabBarSpace } from '../../ui/components';
import { SlidersHorizontal } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { type, useColors, rounded } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { checkVoiceNick, formatClock, formatCountdown, formatRemaining } from '../../mocks/voice';
import { setNickname } from './api';
import { describeRooms } from './roomStatus';
import { usePersona } from './usePersona';
import { useSlots } from './useSlots';
import { NickEditor } from './NickEditor';
import { useNow } from './useNow';
import { VoiceMic } from './VoiceMic';

const buzz = (style: Haptics.ImpactFeedbackStyle) => {
  if (Platform.OS !== 'web') void Haptics.impactAsync(style).catch(() => undefined);
};

// Вкладка «Войс»: шапка без фона, большая кнопка микрофона по центру, надпись над нижним меню.
// Состояние, время и число онлайн берутся из расписания слотов сервера, ник — из персоны комнат, вход ведёт в настоящую комнату.
// Преподавателю и гостю вместо кнопки — «Войс доступен только студентам», запросы комнат у них не уходят
export function VoiceHome() {
  const { account } = useSignedIn();
  if (can(account.role, 'rooms')) return <StudentVoice />;
  return <VoiceView student={false} open={false} startsAt={null} endsAt={null} online={0} nick={null} onMic={() => undefined} />;
}

// Студенческая часть: хуки сервера вызываются только здесь, поэтому у других ролей запросов нет
function StudentVoice() {
  const router = useRouter();
  const { forgetSession } = useSession();
  const { token } = useSignedIn();
  const { state: slots, reload } = useSlots(token, () => void forgetSession());
  const { persona, status: personaStatus, reload: reloadPersona, setPersona } = usePersona(token, () => void forgetSession());
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState('');

  // Вернулись на вкладку (например, с настроек) — обновляем ник
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) firstFocus.current = false;
      else reloadPersona();
    }, [reloadPersona]),
  );

  const { kind, next } = describeRooms(slots);
  const open = kind === 'open' || kind === 'live';
  const startsAt = next ? new Date(next.startsAt) : null;
  const endsAt = next ? new Date(next.startsAt).getTime() + next.durationMinutes * 60_000 : null;
  const nick = persona?.nickname ?? null;

  const join = () => {
    if (next) router.push({ pathname: '/rooms/call', params: { slotId: next.id } });
  };

  const onMic = () => {
    if (!open) {
      buzz(Haptics.ImpactFeedbackStyle.Light);
      if (startsAt) showToast(t('rooms.home.opensAt', { time: formatClock(startsAt) }));
      else if (slots.status === 'error') reload();
      return;
    }
    // Персона ещё не загрузилась — ник неизвестен, пробуем снова
    if (!persona) {
      if (personaStatus === 'error') reloadPersona();
      return;
    }
    // Ника нет — сначала окно выбора ника, потом вход
    if (persona.nickname === null) {
      setDraft('');
      setAsking(true);
      return;
    }
    join();
  };

  const saveAndJoin = async () => {
    setSaving(true);
    try {
      setPersona(await setNickname(token, draft));
      setAsking(false);
      join();
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'unauthorized') {
        await forgetSession();
        return;
      }
      showToast(caught instanceof Error ? caught.message : t('common.somethingWrong'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <VoiceView student open={open} startsAt={open ? null : startsAt} endsAt={open && endsAt !== null ? new Date(endsAt) : null} online={next?.online ?? 0} nick={nick} onMic={onMic}>
      {/* Окно выбора ника при первом входе */}
      <NickModal visible={asking} draft={draft} setDraft={setDraft} saving={saving} onClose={() => setAsking(false)} onSave={() => void saveAndJoin()} />
    </VoiceView>
  );
}

type ViewProps = {
  student: boolean;
  open: boolean;
  // Начало ближайшей комнаты, если вход закрыт и она известна
  startsAt: Date | null;
  // Конец идущей комнаты, если вход открыт
  endsAt: Date | null;
  online: number;
  nick: string | null;
  onMic: () => void;
  children?: ReactNode;
};

function VoiceView({ student, open, startsAt, endsAt, online, nick, onMic, children }: ViewProps) {
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const space = useTabBarSpace();
  const now = useNow();
  const hasNick = nick !== null && nick.trim() !== '';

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

  const bottom = !student ? null : open ? t('rooms.home.tapToJoin') : startsAt ? t('rooms.home.opensIn', { countdown: formatCountdown(startsAt.getTime() - now.getTime()) }) : null;

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      {/* Шапка без фона: слева таймер и онлайн, по центру ник, справа шестерёнка */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('rooms.home.stateLabel')} disabled style={styles.zone}>
          <Text style={[styles.small, { color: colors.muted }]}>{open && endsAt ? `⏱ ${formatRemaining(endsAt.getTime() - now.getTime())}` : t('rooms.home.closed')}</Text>
          <Text style={[styles.small, { color: colors.muted }]}>
            <Text style={{ color: open ? colors.success : colors.muted }}>●</Text> {t('rooms.home.online', { count: online })}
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
        {student ? <VoiceMic active={open} onPress={onMic} onTap={() => buzz(Haptics.ImpactFeedbackStyle.Heavy)} disabledLabel={startsAt ? t('rooms.home.opensAt', { time: formatClock(startsAt) }) : undefined} /> : <Text style={[type.body, styles.only, { color: colors.muted }]}>{t('rooms.home.studentsOnly')}</Text>}
      </View>

      <Text accessibilityLiveRegion="polite" style={[styles.bottom, { color: colors.muted, paddingBottom: space + 6 }]}>
        {bottom ?? ''}
      </Text>

      {children}
    </View>
  );
}

function NickModal({ visible, draft, setDraft, saving, onClose, onSave }: { visible: boolean; draft: string; setDraft: (value: string) => void; saving: boolean; onClose: () => void; onSave: () => void }) {
  const colors = useColors();
  const draftError = draft === '' ? t('rooms.home.enterNick') : checkVoiceNick(draft);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => onClose()}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.close')} style={StyleSheet.absoluteFill} onPress={() => onClose()} />
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[type.title, { color: colors.text }]}>{t('rooms.home.chooseNick')}</Text>
          <Text style={[type.subhead, { color: colors.muted }]}>{t('rooms.home.nickPrompt')}</Text>
          <NickEditor value={draft} onChange={setDraft} autoFocus />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('rooms.home.saveAndJoin')}
            disabled={draftError !== null || saving}
            onPress={onSave}
            style={[styles.save, { backgroundColor: colors.primary, opacity: draftError ? 0.4 : 1 }]}
          >
            <Text style={[styles.saveText, { color: colors.onPrimary }]}>{t('rooms.home.saveAndJoin')}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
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
  sheet: { ...rounded('xl'), borderWidth: StyleSheet.hairlineWidth, padding: 20, gap: 12, width: '100%', maxWidth: 420, alignSelf: 'center' },
  save: { minHeight: 50, ...rounded('lg'), alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 16, fontWeight: '600' },
});
