import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../ui/Avatar';
import { BackButton } from '../../ui/BackButton';
import { RoleLabel } from '../../ui/RoleLabel';
import { plural } from '../../ui/plural';
import { type, useColors } from '../../ui/theme';
import { CHATS, GROUP_MEMBER_IDS, PEOPLE } from '../../mocks/messages';
import { openProfile, openStories, RingAvatar } from './people';

// «Информация о группе» (макет, только вид): аватарка, название, число участников и список; тап по участнику открывает его профиль
export function GroupInfoScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const router = useRouter();
  const colors = useColors();
  const chat = CHATS.find((item) => item.id === chatId);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/messages'));
  if (!chat) return null;
  const total = chat.members ?? GROUP_MEMBER_IDS.length;
  const more = total - GROUP_MEMBER_IDS.length - 1;

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.fill} edges={['top']}>
        <View style={styles.bar}>
          <BackButton inline onPress={back} />
          <Text accessibilityRole="header" style={[type.headline, styles.title, { color: colors.textPrimary }]}>Информация о группе</Text>
          <View style={styles.space} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.head}>
            <Avatar avatarUrl={null} name={chat.title} size={96} />
            <Text style={[type.title, { color: colors.textPrimary, textAlign: 'center' }]}>{chat.title}</Text>
            <Text style={[type.subhead, { color: colors.textSecondary }]}>{`${total} ${plural(total, 'участник', 'участника', 'участников')}`}</Text>
          </View>

          <Text style={[type.footnote, styles.section, { color: colors.textSecondary }]}>Участники</Text>
          {GROUP_MEMBER_IDS.map((id) => {
            const person = PEOPLE[id]!;
            return (
              <Pressable key={id} accessibilityRole="button" accessibilityLabel={`Профиль: ${person.name}`} onPress={() => openProfile(router, id)} style={({ pressed }) => [styles.member, { backgroundColor: pressed ? colors.surfaceSecondary : 'transparent' }]}>
                <RingAvatar personId={id} name={person.name} size={person.story ? 38 : 44} onPress={person.story ? () => openStories(router, id) : undefined} />
                <View style={styles.memberBody}>
                  <View style={styles.nameLine}>
                    <Text numberOfLines={1} style={[type.body, { color: colors.textPrimary, flexShrink: 1 }]}>{person.name}</Text>
                    {person.role === 'teacher' ? <RoleLabel role={person.role} displayName={person.name} /> : null}
                  </View>
                  <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>{[person.faculty, person.course ? `${person.course} курс` : null].filter(Boolean).join(' · ')}</Text>
                </View>
              </Pressable>
            );
          })}
          <View style={styles.member}>
            <Avatar avatarUrl={null} name="Вы" size={44} />
            <View style={styles.memberBody}>
              <Text style={[type.body, { color: colors.textPrimary }]}>Вы</Text>
            </View>
          </View>
          {more > 0 ? <Text style={[type.subhead, styles.more, { color: colors.textSecondary }]}>{`и ещё ${more}`}</Text> : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingRight: 8 },
  title: { flex: 1, textAlign: 'center' },
  space: { width: 44 },
  content: { paddingBottom: 40 },
  head: { alignItems: 'center', gap: 6, paddingVertical: 20, paddingHorizontal: 24 },
  section: { paddingHorizontal: 16, paddingBottom: 6 },
  member: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  memberBody: { flex: 1, minWidth: 0 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  more: { paddingHorizontal: 16, paddingVertical: 10 },
});
