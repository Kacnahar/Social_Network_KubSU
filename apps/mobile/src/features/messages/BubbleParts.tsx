import type { MessageAttachment, MessageGif, ShareCard } from '@app/shared';
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { mediaUrl } from '../../lib/api';
import { Avatar } from '../../ui/Avatar';
import { CalendarIcon } from '../../ui/icons';
import { RoleLabel } from '../../ui/RoleLabel';
import { rounded, type, useColors } from '../../ui/theme';
import { formatPrice } from '../ads/ads';
import { eventDay, eventTime } from '../events/eventsView';
import { AdShareCard } from './AdShareParts';
import { GifPreview } from '../gif/GifPicker';
import { STORY_BG_COLORS, storyTextColor } from '../stories/storyBackgrounds';
import { BubbleAttachments } from '../forum/AttachmentParts';
import type { Attachment } from '../forum/attachments';
import { t } from '../../i18n';

// Части пузыря сообщения: фото и файлы, GIF, карточка «поделился» (публикация, профиль, событие Афиши, объявление),
// «Ответ на историю» (маленькое превью истории над текстом)

// Адрес фото: с сервера — путь /v1/media/…, у ещё не отправленного — адрес на устройстве
export const photoUri = (url: string): string => (url.startsWith('/') ? (mediaUrl(url) ?? url) : url);

export const toAttachments = (items: readonly MessageAttachment[]): Attachment[] =>
  items.map((item) => (item.kind === 'photo' ? { id: item.mediaId, kind: 'image', uri: photoUri(item.url), name: '', size: 0 } : { id: item.fileId, kind: 'file', uri: '', name: item.name, size: item.size }));

export function AttachmentsBlock({ items, mine, onOpenPhoto, onOpenFile }: { items: readonly MessageAttachment[]; mine: boolean; onOpenPhoto: (index: number) => void; onOpenFile: (fileId: string, name: string) => void }) {
  return <BubbleAttachments items={toAttachments(items)} tone={mine ? 'onPrimary' : 'normal'} onOpenImage={onOpenPhoto} onOpenFile={(item) => onOpenFile(item.id, item.name)} />;
}

export function GifBlock({ gif }: { gif: MessageGif }) {
  const width = 190;
  return (
    <View style={styles.gif}>
      <GifPreview gif={gif} width={width} />
      <View style={styles.gifTag}>
        <Text style={[type.caption, { color: '#FFFFFF', fontWeight: '800', letterSpacing: 0.4 }]}>GIF</Text>
      </View>
    </View>
  );
}

// Карточка «поделился»: нажатие открывает публикацию, профиль или событие. Удалённое или скрытое — серая надпись
export function ShareBlock({ share, color, soft, border, bubble }: { share: ShareCard; color: string; soft: string; border: string; bubble: string }) {
  const router = useRouter();
  const colors = useColors();
  // Объявление — своя карточка (фото, название, цена); удалённое — «Объявление удалено»
  if (share.type === 'ad') {
    return (
      <AdShareCard
        available={share.available}
        photoUrl={share.photoUrl ? photoUri(share.photoUrl) : null}
        title={share.title}
        price={share.adType === 'job' && share.price === null ? null : formatPrice(share.price)}
        color={color}
        soft={soft}
        border={border}
        onPress={() => router.push({ pathname: '/ad/[adId]', params: { adId: share.id } })}
      />
    );
  }
  // «Ответ на историю»: подпись и маленькое превью (фото или цветной фон с текстом); нажатие открывает историю.
  // Истекла, удалена или скрыта — «История недоступна»
  if (share.type === 'story') {
    if (!share.available || !share.authorProfileId) {
      return (
        <View style={[styles.card, { borderColor: border }]}>
          <Text style={[type.footnote, { color: soft }]}>{t('messages.share.storyGone')}</Text>
        </View>
      );
    }
    const authorId = share.authorProfileId;
    const photo = share.photoUrl ? photoUri(share.photoUrl) : null;
    return (
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t('messages.share.openStory')}
        onPress={() => router.push({ pathname: '/stories/[profileId]', params: { profileId: authorId } })}
        style={({ pressed }) => [styles.story, { opacity: pressed ? 0.8 : 1 }]}
      >
        <Text style={[type.caption, { color: soft }]}>{t('messages.share.storyReply')}</Text>
        {photo ? (
          <Image source={{ uri: photo }} style={[styles.storyThumb, { backgroundColor: colors.fill }]} />
        ) : (
          <View style={[styles.storyThumb, styles.storyText, { backgroundColor: share.textBg ? STORY_BG_COLORS[share.textBg] : colors.fill }]}>
            <Text numberOfLines={5} style={[styles.storyTextLabel, { color: share.textBg ? storyTextColor(share.textBg) : color }]}>
              {share.text}
            </Text>
          </View>
        )}
      </Pressable>
    );
  }
  if (!share.available) {
    return (
      <View style={[styles.card, { borderColor: border }]}>
        <Text style={[type.footnote, { color: soft }]}>{share.type === 'post' ? t('messages.share.postGone') : share.type === 'profile' ? t('messages.share.profileGone') : t('messages.share.eventGone')}</Text>
      </View>
    );
  }
  const open = () => {
    if (share.type === 'post') router.push({ pathname: '/posts/[postId]', params: { postId: share.id } });
    else if (share.type === 'profile') router.push({ pathname: '/profiles/[profileId]', params: { profileId: share.id } });
    else router.push({ pathname: '/catalog/events', params: { eventId: share.id } });
  };

  if (share.type === 'post') {
    const photo = share.photoUrl ? photoUri(share.photoUrl) : null;
    return (
      <Pressable accessibilityRole="link" accessibilityLabel={t('messages.share.openPost', { name: share.authorName ?? '' })} onPress={open} style={({ pressed }) => [styles.card, styles.post, { borderColor: border, opacity: pressed ? 0.8 : 1 }]}>
        <View style={styles.postAuthor}>
          <Avatar avatarUrl={share.authorAvatarUrl} name={share.authorName ?? '?'} size={22} />
          <Text numberOfLines={1} style={[type.footnote, styles.bold, { color, flexShrink: 1 }]}>
            {share.authorName}
          </Text>
        </View>
        {photo ? <Image source={{ uri: photo }} style={[styles.postPhoto, { backgroundColor: colors.fill }]} /> : null}
        {share.text ? (
          <Text numberOfLines={3} style={[type.footnote, { color }]}>
            {share.text}
          </Text>
        ) : null}
        <Text style={[type.caption, { color: soft }]}>{t('messages.share.post')}</Text>
      </Pressable>
    );
  }
  if (share.type === 'profile') {
    return (
      <Pressable accessibilityRole="link" accessibilityLabel={t('messages.bubble.profile', { name: share.displayName ?? '' })} onPress={open} style={({ pressed }) => [styles.card, styles.row, { borderColor: border, opacity: pressed ? 0.8 : 1 }]}>
        <Avatar avatarUrl={share.avatarUrl} name={share.displayName ?? '?'} size={40} />
        <View style={styles.text}>
          <View style={styles.nameLine}>
            <Text numberOfLines={1} style={[type.subhead, styles.bold, { color, flexShrink: 1 }]}>
              {share.displayName}
            </Text>
            {share.role === 'teacher' ? <RoleLabel role={share.role} displayName={share.displayName ?? ''} /> : null}
          </View>
          <Text numberOfLines={1} style={[type.caption, { color: soft }]}>
            {share.username ? `@${share.username}` : t('messages.share.profile')}
          </Text>
        </View>
      </Pressable>
    );
  }
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={t('messages.share.openEvent', { title: share.title ?? '' })} onPress={open} style={({ pressed }) => [styles.card, styles.row, { borderColor: border, opacity: pressed ? 0.8 : 1 }]}>
      <View style={[styles.eventIcon, { backgroundColor: color }]}>
        <CalendarIcon color={bubble} />
      </View>
      <View style={styles.text}>
        <Text numberOfLines={2} style={[type.subhead, styles.bold, { color }]}>
          {share.title}
        </Text>
        <Text numberOfLines={1} style={[type.caption, { color: soft }]}>
          {[share.startsAt ? `${eventDay(share.startsAt)} · ${eventTime(share.startsAt)}` : null, share.place].filter(Boolean).join(' · ')}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gif: { ...rounded('md'), overflow: 'hidden', alignSelf: 'flex-start' },
  gifTag: { position: 'absolute', left: 6, top: 6, backgroundColor: 'rgba(0,0,0,0.45)', ...rounded('xs'), paddingHorizontal: 5, paddingVertical: 1 },
  card: { borderWidth: 1, ...rounded('md'), padding: 8, maxWidth: 250 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  post: { gap: 6, width: 240 },
  postAuthor: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  postPhoto: { width: '100%', height: 140, ...rounded('sm') },
  text: { flexShrink: 1, minWidth: 0 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bold: { fontWeight: '700' },
  story: { gap: 4, alignSelf: 'flex-start' },
  storyThumb: { width: 72, height: 128, ...rounded('sm') },
  storyText: { alignItems: 'center', justifyContent: 'center', padding: 6 },
  storyTextLabel: { fontSize: 9, lineHeight: 12, fontWeight: '600', textAlign: 'center' },
  eventIcon: { width: 36, height: 36, ...rounded('sm'), alignItems: 'center', justifyContent: 'center' },
});
