import type { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar } from '../../ui/Avatar';
import { useColors } from '../../ui/theme';
import { mockProfileId, PEOPLE } from '../../mocks/messages';
import { t } from '../../i18n';

type Router = ReturnType<typeof useRouter>;

// Переходы из сообщений: профиль человека и его истории (экраны те же, что у настоящих людей; данные из mocks/messages.ts)
export const openProfile = (router: Router, personId: string) => {
  if (PEOPLE[personId]) router.push({ pathname: '/profiles/[profileId]', params: { profileId: mockProfileId(personId) } });
};
export const openStories = (router: Router, personId: string) => {
  if (PEOPLE[personId]) router.push({ pathname: '/stories/[profileId]', params: { profileId: mockProfileId(personId) } });
};

// Аватарка с кольцом истории: непросмотренная — тёмное кольцо, просмотренная — серое; без истории колец нет
export function RingAvatar({ personId, name, size, onPress, label }: { personId?: string; name: string; size: number; onPress?: () => void; label?: string }) {
  const colors = useColors();
  const story = personId ? PEOPLE[personId]?.story : undefined;
  const outer = story ? size + 8 : size;
  const body = (
    <View style={[styles.ring, { width: outer, height: outer, borderRadius: outer / 2 }, story && { borderWidth: 2, borderColor: story === 'unseen' ? colors.primary : colors.border }]}>
      <Avatar avatarUrl={null} name={name} size={size} />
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
