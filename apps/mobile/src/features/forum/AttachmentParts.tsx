import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { CloseIcon } from '../../ui/icons';
import { darkColors, radius, type, useColors } from '../../ui/theme';
import { FILE_KIND_LABEL, fileKind, formatSize, type Attachment } from './attachments';

// Значок файла по типу: плитка с подписью PDF / DOC / XLS / ZIP / FILE
export function FileBadge({ name, tone = 'normal' }: { name: string; tone?: 'normal' | 'onPrimary' }) {
  const colors = useColors();
  const label = FILE_KIND_LABEL[fileKind(name)];
  const on = tone === 'onPrimary';
  return (
    <View style={[styles.badge, { backgroundColor: on ? colors.onPrimary : colors.primary }]}>
      <Text style={[type.caption, styles.badgeText, { color: on ? colors.primary : colors.onPrimary }]}>{label}</Text>
    </View>
  );
}

// Карточка файла: значок, имя в одну строку, размер. В пузыре или в полоске перед отправкой
export function FileCard({ item, width, tone = 'normal', onPress, onRemove }: { item: Attachment; width: number; tone?: 'normal' | 'onPrimary'; onPress?: () => void; onRemove?: () => void }) {
  const colors = useColors();
  const on = tone === 'onPrimary';
  const size = formatSize(item.size);
  const body = (
    <View style={[styles.card, { width, backgroundColor: on ? 'transparent' : colors.fill, borderColor: on ? colors.onPrimary : colors.border }]}>
      <FileBadge name={item.name} tone={tone} />
      <View style={styles.cardText}>
        <Text numberOfLines={1} style={[type.subhead, styles.fileName, { color: on ? colors.onPrimary : colors.textPrimary }]}>
          {item.name}
        </Text>
        {size ? <Text style={[type.footnote, { color: on ? colors.onPrimary : colors.textSecondary }]}>{size}</Text> : null}
      </View>
    </View>
  );
  return (
    <View>
      {onPress ? (
        <Pressable accessibilityRole="button" accessibilityLabel={size ? t('catalog.forum.file.labelSize', { name: item.name, size }) : t('catalog.forum.file.label', { name: item.name })} onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
          {body}
        </Pressable>
      ) : (
        body
      )}
      {onRemove ? <RemoveButton label={t('catalog.forum.file.remove', { name: item.name })} onPress={onRemove} /> : null}
    </View>
  );
}

function RemoveButton({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={11} onPress={onPress} style={[styles.remove, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
      <CloseIcon color={colors.textPrimary} size={10} />
    </Pressable>
  );
}

// Полоска над строкой ввода: миниатюры фото и карточки файлов, у каждой крестик «убрать»
export function DraftStrip({ items, onRemove }: { items: readonly Attachment[]; onRemove: (id: string) => void }) {
  const colors = useColors();
  if (items.length === 0) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={styles.stripContent} keyboardShouldPersistTaps="handled">
      {items.map((item) =>
        item.kind === 'image' ? (
          <View key={item.id}>
            <Image source={{ uri: item.uri }} accessibilityLabel={t('catalog.forum.file.draftPhoto')} style={[styles.thumb, { backgroundColor: colors.fill }]} />
            <RemoveButton label={t('catalog.forum.file.removePhoto')} onPress={() => onRemove(item.id)} />
          </View>
        ) : (
          <FileCard key={item.id} item={item} width={190} onRemove={() => onRemove(item.id)} />
        ),
      )}
    </ScrollView>
  );
}

const GRID = 220;
const GAP = 3;

// Вложения в пузыре: фото сеткой (одно большое; 2–4 плиткой, больше четырёх — «+N» на последней), ниже карточки файлов
export function BubbleAttachments({ items, tone, onOpenImage, onOpenFile }: { items: readonly Attachment[]; tone: 'normal' | 'onPrimary'; onOpenImage: (index: number) => void; onOpenFile: (item: Attachment) => void }) {
  const colors = useColors();
  const images = items.filter((item) => item.kind === 'image');
  const files = items.filter((item) => item.kind === 'file');
  const shown = images.slice(0, 4);
  const extra = images.length - shown.length;
  const half = (GRID - GAP) / 2;

  // Размеры плиток: 1 — одна большая; 2 — две рядом; 3 — большая и две под ней; 4+ — четыре
  const boxes = (() => {
    if (shown.length === 1) return [{ w: GRID, h: 165 }];
    if (shown.length === 2) return [{ w: half, h: half }, { w: half, h: half }];
    if (shown.length === 3) return [{ w: GRID, h: 130 }, { w: half, h: 90 }, { w: half, h: 90 }];
    return shown.map(() => ({ w: half, h: half }));
  })();

  return (
    <View style={styles.bubbleWrap}>
      {shown.length > 0 ? (
        <View style={styles.grid}>
          {shown.map((item, index) => {
            const box = boxes[index] ?? { w: half, h: half };
            const last = index === shown.length - 1 && extra > 0;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="imagebutton"
                accessibilityLabel={t('catalog.forum.file.openPhoto', { n: index + 1, total: images.length })}
                onPress={() => onOpenImage(index)}
                style={({ pressed }) => [{ width: box.w, height: box.h, opacity: pressed ? 0.85 : 1 }, styles.tile, { backgroundColor: colors.fill }]}
              >
                <Image source={{ uri: item.uri }} style={styles.tileImage} />
                {last ? (
                  <View style={[styles.more, { backgroundColor: colors.scrim }]}>
                    <Text style={[type.title, { color: darkColors.textPrimary }]}>+{extra}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
      {files.map((item) => (
        <FileCard key={item.id} item={item} width={GRID} tone={tone} onPress={() => onOpenFile(item)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontWeight: '800', letterSpacing: 0.3 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: radius.field, borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth },
  cardText: { flex: 1, minWidth: 0 },
  fileName: { fontWeight: '600' },
  remove: { position: 'absolute', right: -5, top: -5, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 5, elevation: 2 },
  strip: { flexGrow: 0 },
  stripContent: { gap: 10, paddingTop: 8, paddingRight: 6, paddingLeft: 2, paddingBottom: 2 },
  thumb: { width: 56, height: 56, borderRadius: 10, borderCurve: 'continuous' },
  bubbleWrap: { gap: 4, width: GRID },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, borderRadius: 10, overflow: 'hidden' },
  tile: { overflow: 'hidden' },
  tileImage: { width: '100%', height: '100%' },
  more: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
