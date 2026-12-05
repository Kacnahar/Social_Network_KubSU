import type { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSignedIn } from '../../lib/session';
import { Avatar } from '../../ui/Avatar';
import { useColors } from '../../ui/theme';
import { getStories } from '../stories/api';
import { t } from '../../i18n';

type Router = ReturnType<typeof useRouter>;
export type StoryRing = 'unseen' | 'seen';

// Переходы из сообщений: профиль человека и его истории — те же экраны, что везде
export const openProfile = (router: Router, profileId: string) => router.push({ pathname: '/profiles/[profileId]', params: { profileId } });
export const openStories = (router: Router, profileId: string) => router.push({ pathname: '/stories/[profileId]', params: { profileId } });

// У кого из людей есть активные истории (кольцо у аватарки): обновляется, когда экран снова на виду
export function useStoryRings(): ReadonlyMap<string, StoryRing> {
  const { token } = useSignedIn();
  const [rings, setRings] = useState<ReadonlyMap<string, StoryRing>>(new Map());
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      getStories(token)
        .then(({ groups }) => {
          if (!alive) return;
          setRings(new Map(groups.filter((group) => !group.isMine && group.stories.length > 0).map((group) => [group.author.profileId, group.hasUnseen ? 'unseen' : 'seen'] as const)));
        })
        .catch(() => undefined);
      return () => {
        alive = false;
      };
    }, [token]),
  );
  return rings;
}

// Аватарка с кольцом истории: непросмотренная — тёмное кольцо, просмотренная — серое; без истории колец нет
export function RingAvatar({ avatarUrl, name, size, story, onPress, label }: { avatarUrl: string | null; name: string; size: number; story?: StoryRing; onPress?: () => void; label?: string }) {
  const colors = useColors();
  const outer = story ? size + 8 : size;
  const body = (
    <View style={[styles.ring, { width: outer, height: outer, borderRadius: outer / 2 }, story && { borderWidth: 2, borderColor: story === 'unseen' ? colors.primary : colors.border }]}>
      <Avatar avatarUrl={avatarUrl} name={name} size={size} />
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? (story ? t('messages.bubble.story', { name }) : t('messages.bubble.profile', { name }))} onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center', justifyContent: 'center' },
});
