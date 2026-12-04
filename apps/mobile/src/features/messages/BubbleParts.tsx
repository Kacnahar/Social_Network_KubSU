import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CalendarIcon } from '../../ui/icons';
import { type, useColors } from '../../ui/theme';
import { FileIcon, PictureIcon, PlayIcon } from './MessageIcons';
import { t } from '../../i18n';

// Части пузыря сообщения: фото, GIF, голосовое, файл, ответ на историю, карточка события. Картинок нет — вместо них тонированные плитки

const TINTS = ['#9DB4C0', '#C7B9A6', '#A7BBA3', '#B8A9C9', '#D1A9A0', '#9FB7B3'];

// «Фото»: одно или сетка из трёх (одно большое слева и два справа)
export function PhotoBlock({ count, seed }: { count: 1 | 3; seed: number }) {
  const colors = useColors();
  const tile = (index: number, style: object) => (
    <View key={index} style={[styles.tile, style, { backgroundColor: TINTS[(seed + index) % TINTS.length] }]}>
      <PictureIcon color="rgba(255,255,255,0.85)" size={count === 1 ? 34 : 24} />
    </View>
  );
  if (count === 1) return <View style={styles.photoWrap}>{tile(0, { width: 220, height: 160 })}</View>;
  return (
    <View style={[styles.photoWrap, styles.grid]}>
      {tile(0, { width: 128, height: 164 })}
      <View style={{ gap: 2 }}>
        {tile(1, { width: 90, height: 81 })}
        {tile(2, { width: 90, height: 81 })}
      </View>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }]} />
    </View>
  );
}

export function GifBlock({ title }: { title: string }) {
  return (
    <View style={[styles.tile, styles.gif, { backgroundColor: '#8E9AAF' }]}>
      <Text style={[type.title, { color: '#FFFFFF', fontWeight: '800' }]}>{title}</Text>
      <View style={styles.gifTag}>
        <Text style={[type.caption, { color: '#FFFFFF', fontWeight: '800', letterSpacing: 0.4 }]}>GIF</Text>
      </View>
    </View>
  );
}

const fmt = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

// Голосовое: кнопка «играть», волна и длительность (звука нет — только вид)
export function VoiceBlock({ seconds, color, soft, bubble }: { seconds: number; color: string; soft: string; bubble: string }) {
  const bars = useMemo(() => Array.from({ length: 28 }, (_, i) => 5 + Math.round(Math.abs(Math.sin(i * 1.7 + seconds)) * 17)), [seconds]);
  return (
    <View style={styles.voice}>
      <View style={[styles.play, { backgroundColor: color }]}>
        <PlayIcon color={bubble} />
      </View>
      <View style={styles.wave}>
        {bars.map((height, i) => (
          <View key={i} style={{ width: 2.5, height, borderRadius: 1.5, backgroundColor: i < 9 ? color : soft, opacity: i < 9 ? 1 : 0.55 }} />
        ))}
      </View>
      <Text style={[type.caption, { color }]}>{fmt(seconds)}</Text>
    </View>
  );
}

// Файл: значок документа, имя и размер
export function FileBlock({ name, size, color, soft, bubble }: { name: string; size: string; color: string; soft: string; bubble: string }) {
  const extension = name.split('.').pop()?.toUpperCase().slice(0, 4) ?? 'FILE';
  return (
    <View style={styles.file}>
      <View style={[styles.fileIcon, { backgroundColor: color }]}>
        <FileIcon color={bubble} size={20} />
      </View>
      <View style={{ flexShrink: 1 }}>
        <Text numberOfLines={1} style={[type.subhead, { color, fontWeight: '600' }]}>
          {name}
        </Text>
        <Text style={[type.caption, { color: soft }]}>
          {extension} · {size}
        </Text>
      </View>
    </View>
  );
}

// Ответ на историю: маленькое превью истории и подпись «Ответ на вашу историю»
export function StoryReplyBlock({ caption, tint, mine, color, soft }: { caption: string; tint: string; mine: boolean; color: string; soft: string }) {
  return (
    <View style={styles.story}>
      <View style={[styles.storyThumb, { backgroundColor: tint }]}>
        <Text numberOfLines={3} style={[type.caption, { color: '#FFFFFF', fontWeight: '700', textAlign: 'center' }]}>
          {caption}
        </Text>
      </View>
      <View style={{ flexShrink: 1 }}>
        <Text style={[type.footnote, { color, fontWeight: '700' }]}>{mine ? t('messages.bubble.storyMine') : t('messages.bubble.storyTheir')}</Text>
        <Text numberOfLines={2} style={[type.footnote, { color: soft }]}>
          {caption}
        </Text>
      </View>
    </View>
  );
}

// Карточка события из Афиши внутри пузыря
export function EventBlock({ title, when, place, color, soft, border, bubble }: { title: string; when: string; place: string; color: string; soft: string; border: string; bubble: string }) {
  return (
    <View style={[styles.event, { borderColor: border }]}>
      <View style={[styles.eventIcon, { backgroundColor: color }]}>
        <CalendarIcon color={bubble} />
      </View>
      <View style={{ flexShrink: 1 }}>
        <Text numberOfLines={2} style={[type.subhead, { color, fontWeight: '700' }]}>
          {title}
        </Text>
        <Text numberOfLines={1} style={[type.caption, { color: soft }]}>
          {when} · {place}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photoWrap: { borderRadius: 10, overflow: 'hidden', alignSelf: 'flex-start' },
  grid: { flexDirection: 'row', gap: 2 },
  tile: { alignItems: 'center', justifyContent: 'center' },
  gif: { width: 190, height: 120, borderRadius: 10, overflow: 'hidden' },
  gifTag: { position: 'absolute', left: 6, top: 6, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 5, paddingHorizontal: 5, paddingVertical: 1 },
  voice: { flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 200 },
  play: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', paddingLeft: 2 },
  wave: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 2, height: 24 },
  file: { flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 190 },
  fileIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  story: { flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: 240 },
  storyThumb: { width: 38, height: 58, borderRadius: 8, alignItems: 'center', justifyContent: 'center', padding: 3 },
  event: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 10, padding: 8, maxWidth: 250 },
  eventIcon: { width: 36, height: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
});
