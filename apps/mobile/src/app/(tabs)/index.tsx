import { can } from '@app/shared';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { NotificationsButton } from '../../features/notifications/NotificationsButton';
import { FeedList } from '../../features/feed/FeedList';
import { useSignedIn } from '../../lib/session';
import { ListScreen, Title } from '../../ui/components';
import { MessagesButton } from '../../ui/MessagesButton';
import { PlusButton } from '../../ui/PlusButton';
import { showToast } from '../../ui/toastStore';
import { useColors } from '../../ui/theme';
import { t } from '../../i18n';

// Главный экран: шапка с «+» и сообщениями, истории и лента. Про голосовые комнаты здесь ничего нет — они во вкладке «Войс»
export default function FeedScreen() {
  const router = useRouter();
  const colors = useColors();
  const { account } = useSignedIn();
  return (
    <ListScreen>
      <FeedList
        header={
          <View style={styles.header}>
            <Title>{t('common.tabs.feed')}</Title>
            {/* Справа: сообщения (самолётик со счётчиком; гостю — предложение зарегистрироваться) и «+» (новый пост, выезжает снизу; гостю его нет) */}
            <View style={styles.actions}>
              <MessagesButton onPress={() => (account.role === 'guest' ? showToast(t('feed.list.guestMessages')) : router.push('/messages'))} />
              <NotificationsButton onPress={() => router.push('/notifications')} />
              {can(account.role, 'publish') ? <PlusButton label={t('feed.list.newPost')} onPress={() => router.push('/compose')} /> : null}
            </View>
          </View>
        }
      />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actions: { flexDirection: 'row', alignItems: 'center' },
});
