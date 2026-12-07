import { MicOff } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { t } from '../../i18n';
import { formatRemaining } from '../../mocks/voice';
import { type, useColors, useReduceMotion } from '../../ui/theme';
import { ParticipantActions } from './ParticipantActions';
import { useNow } from './useNow';
import type { CallParticipant } from './voiceTypes';

const MAX_STAGE = 360;
const SPRING = { damping: 18, stiffness: 170, mass: 0.9 };
const WAVE_MS = 1800;
const SATELLITE_MS = 24_000;
const BREATH_MS = 5200;

// Волна от говорящего: тонкое кольцо растёт и гаснет. Две волны идут со сдвигом в полпериода
function Wave({ size, delay, color }: { size: number; delay: number; color: string }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(delay, withRepeat(withTiming(1, { duration: WAVE_MS, easing: Easing.out(Easing.quad) }), -1, false));
    return () => cancelAnimation(progress);
  }, [delay, progress]);
  const style = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - progress.value), transform: [{ scale: 1 + 0.75 * progress.value }] }));
  return <Animated.View pointerEvents="none" style={[styles.abs, { width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: color }, style]} />;
}

type NodeProps = { participant: CallParticipant; size: number; labelWidth: number; x: number; y: number; selected: boolean; onPress: () => void };

// Участник — точка на орбите: кружок с первой буквой ника и ник под ним. Никаких фото и настоящих имён.
// Появляется пружиной, на новое место переезжает плавно; пока говорит — от него расходятся волны
function Node({ participant, size, labelWidth, x, y, selected, onPress }: NodeProps) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const { name, isMe, isSpeaking, isMuted, isLocallyMuted } = participant;
  const appear = useSharedValue(reduceMotion ? 1 : 0);
  const left = useSharedValue(x);
  const top = useSharedValue(y);
  const glow = useSharedValue(0);

  useEffect(() => {
    appear.value = reduceMotion ? 1 : withSpring(1, SPRING);
  }, [appear, reduceMotion]);
  useEffect(() => {
    left.value = reduceMotion ? x : withSpring(x, SPRING);
    top.value = reduceMotion ? y : withSpring(y, SPRING);
  }, [x, y, left, top, reduceMotion]);
  useEffect(() => {
    glow.value = withTiming(isSpeaking ? 1 : 0, { duration: 220 });
  }, [isSpeaking, glow]);

  const place = useAnimatedStyle(() => ({ left: left.value, top: top.value, opacity: appear.value, transform: [{ scale: 0.6 + 0.4 * appear.value }] }));
  const ring = useAnimatedStyle(() => ({ opacity: glow.value }));

  const state = isSpeaking ? t('rooms.participant.speaking') : isMuted ? t('rooms.participant.listening') : t('rooms.participant.online');
  const label = [name, isMe ? t('rooms.participant.you') : null, state, isLocallyMuted ? t('rooms.participant.mutedByYou') : null].filter(Boolean).join(', ');
  const border = isMe || selected ? colors.text : colors.border;

  return (
    <Animated.View style={[styles.node, { width: labelWidth, marginLeft: -labelWidth / 2, marginTop: -size / 2 }, place]}>
      <Pressable
        accessibilityRole={isMe ? 'text' : 'button'}
        accessibilityLabel={isMe ? label : `${label}. ${t('rooms.participant.actions', { name })}`}
        accessibilityState={isMe ? undefined : { expanded: selected }}
        disabled={isMe}
        hitSlop={6}
        onPress={onPress}
        style={({ pressed }) => [styles.avatarWrap, { width: size, height: size, opacity: pressed ? 0.7 : 1 }]}
      >
        {isSpeaking && !reduceMotion ? (
          <>
            <Wave size={size} delay={0} color={colors.text} />
            <Wave size={size} delay={WAVE_MS / 2} color={colors.text} />
          </>
        ) : null}
        <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, borderColor: border, backgroundColor: selected ? colors.accentTint : colors.background, opacity: isLocallyMuted ? 0.4 : 1 }]}>
          <Text style={[styles.letter, { color: colors.text, fontSize: size * 0.36, lineHeight: size * 0.46 }]}>{name.charAt(0).toUpperCase()}</Text>
        </View>
        {/* Яркое кольцо говорящего проявляется поверх тонкой рамки */}
        <Animated.View pointerEvents="none" style={[styles.abs, { width: size, height: size, borderRadius: size / 2, borderWidth: 1.5, borderColor: colors.text }, ring]} />
        {isMuted || isLocallyMuted ? (
          <View style={[styles.badge, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <MicOff color={colors.muted} size={11} strokeWidth={1.75} />
          </View>
        ) : null}
      </Pressable>
      <Text numberOfLines={1} style={[styles.name, { color: isSpeaking || isMe ? colors.text : colors.muted }]}>
        {name}
      </Text>
    </Animated.View>
  );
}

// Тонкие кольца сцены медленно «дышат», по орбите бежит спутник — точка света
function Stage({ size, radius }: { size: number; radius: number }) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const breath = useSharedValue(0);
  const turn = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    breath.value = withRepeat(withTiming(1, { duration: BREATH_MS, easing: Easing.inOut(Easing.sin) }), -1, true);
    turn.value = withRepeat(withTiming(1, { duration: SATELLITE_MS, easing: Easing.linear }), -1, false);
    return () => {
      cancelAnimation(breath);
      cancelAnimation(turn);
    };
  }, [breath, turn, reduceMotion]);
  const inner = useAnimatedStyle(() => ({ opacity: 0.35 + 0.3 * breath.value, transform: [{ scale: 0.97 + 0.06 * breath.value }] }));
  const outer = useAnimatedStyle(() => ({ opacity: 0.5 - 0.25 * breath.value, transform: [{ scale: 1.02 - 0.04 * breath.value }] }));
  const satellite = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 360}deg` }] }));
  const orbit = radius * 2;
  const core = radius * 1.05;
  const halo = Math.min(size, orbit + 56);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.centered]}>
      <Animated.View style={[styles.abs, { width: halo, height: halo, borderRadius: halo / 2, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }, outer]} />
      <View style={[styles.abs, { width: orbit, height: orbit, borderRadius: radius, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }]} />
      <Animated.View style={[styles.abs, { width: core, height: core, borderRadius: core / 2, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }, inner]} />
      {reduceMotion ? null : (
        <Animated.View style={[styles.abs, { width: orbit, height: orbit, alignItems: 'center' }, satellite]}>
          <View style={[styles.satellite, { backgroundColor: colors.text, shadowColor: colors.text }]} />
        </Animated.View>
      )}
    </View>
  );
}

type Props = {
  participants: CallParticipant[];
  roomId: string;
  token: string;
  voteActive: boolean;
  // Когда комната закроется — для таймера в центре
  endsAt: string;
  onChanged: () => void;
  onUnauthorized: () => void;
};

// Участники стоят на орбите вокруг таймера (в комнате до 10 человек). Действия с участником (заглушить для себя,
// голосование, жалоба) — по нажатию на его кружок: панель открывается под сценой
export function ParticipantList({ participants, roomId, token, voteActive, endsAt, onChanged, onUnauthorized }: Props) {
  const colors = useColors();
  const now = useNow();
  const [width, setWidth] = useState(0);
  // Раскрыта только одна панель; если человек вышел, панель пропадает сама
  const [openId, setOpenId] = useState<string | null>(null);
  const open = participants.find((participant) => !participant.isMe && participant.id === openId) ?? null;

  const size = Math.min(width, MAX_STAGE);
  const count = participants.length;
  const avatar = count <= 4 ? 68 : count <= 7 ? 58 : 50;
  // Запас снизу — под ник нижнего участника
  const radius = Math.max(0, size / 2 - avatar / 2 - 26);
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return (
    <View style={styles.wrap} onLayout={onLayout}>
      {size > 0 ? (
        <View style={[styles.stage, { width: size, height: size }]}>
          <Stage size={size} radius={radius} />
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.centered]}>
            <Text accessibilityRole="timer" style={[styles.timer, { color: colors.text }]}>
              {formatRemaining(new Date(endsAt).getTime() - now.getTime())}
            </Text>
            <Text style={[styles.count, { color: colors.muted }]}>{t('rooms.home.online', { count })}</Text>
          </View>
          {participants.map((participant, index) => {
            // Я — сверху, остальные по часовой стрелке через равные углы
            const angle = -Math.PI / 2 + (2 * Math.PI * index) / Math.max(count, 1);
            return (
              <Node
                key={participant.id}
                participant={participant}
                size={avatar}
                // Когда людей много, соседи стоят тесно — подпись уже, чтобы ники не наезжали друг на друга
                labelWidth={count > 7 ? avatar + 22 : avatar + 44}
                x={size / 2 + radius * Math.cos(angle)}
                y={size / 2 + radius * Math.sin(angle)}
                selected={open?.id === participant.id}
                onPress={() => setOpenId(open?.id === participant.id ? null : participant.id)}
              />
            );
          })}
        </View>
      ) : null}
      {open ? (
        <View style={[styles.panel, { borderColor: colors.border }]}>
          <Text style={[type.headline, { color: colors.text }]}>{open.name}</Text>
          <ParticipantActions
            participant={open}
            roomId={roomId}
            token={token}
            total={participants.length}
            voteActive={voteActive}
            onChanged={onChanged}
            onUnauthorized={onUnauthorized}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 20, width: '100%' },
  stage: { alignSelf: 'center' },
  centered: { alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
  node: { position: 'absolute', alignItems: 'center', gap: 6 },
  avatarWrap: { alignItems: 'center', justifyContent: 'center' },
  avatar: { alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
  letter: { fontWeight: '300' },
  badge: { position: 'absolute', right: -2, bottom: -2, width: 20, height: 20, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 12, lineHeight: 16, letterSpacing: 0.2, maxWidth: '100%' },
  satellite: { width: 5, height: 5, borderRadius: 2.5, marginTop: -2.5, shadowOpacity: 0.9, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
  timer: { fontSize: 40, lineHeight: 46, fontWeight: '200', letterSpacing: 1, fontVariant: ['tabular-nums'] },
  count: { fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
  panel: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 10 },
});
