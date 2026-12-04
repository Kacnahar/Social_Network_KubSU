import type { Profile } from '@app/shared';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ProfileReplies } from '../features/posts/ProfileReplies';
import { ProfilePosts } from '../features/posts/ProfilePosts';
import { t } from '../i18n';
import { isMockProfileId } from '../mocks/messages';
import type { Rect } from './Popover';
import { LockIcon } from './icons';
import { ProfileView } from './ProfileView';
import { type, useColors } from './theme';
import { UnderlineTabs } from './UnderlineTabs';

type Tab = 'posts' | 'photos' | 'replies';
const TABS = [
  { value: 'posts', get label() { return t('profile.tabs.posts'); } },
  { value: 'replies', get label() { return t('profile.tabs.replies'); } },
  { value: 'photos', get label() { return t('profile.tabs.photos'); } },
] as const;

type ProfileBodyProps = {
  profile: Profile;
  isMine: boolean;
  onPlus?: (rect: Rect) => void;
  // Фото сейчас загружается: на аватарке крутится индикатор
  photoBusy?: boolean;
  // Кнопки под шапкой: свои у своего и у чужого профиля
  actions: ReactNode;
};

// Общая часть своего и чужого профиля: шапка, кнопки, «Актуальное», вкладки Посты · Фото · Ответы
export function ProfileBody({ profile, isMine, onPlus, photoBusy, actions }: ProfileBodyProps) {
  const colors = useColors();
  const [tab, setTab] = useState<Tab>('posts');

  return (
    <View style={styles.wrap}>
      <ProfileView profile={profile} isMine={isMine} onPlus={onPlus} photoBusy={photoBusy} />
      {actions}

      {profile.locked ? (
        // Закрытый аккаунт, я не друг: вместо вкладок замок (сервер и сам не отдаёт посты)
        <View style={[styles.locked, { borderTopColor: colors.border }]}>
          <View style={[styles.lockCircle, { borderColor: colors.border }]}>
            <LockIcon color={colors.text} />
          </View>
          <Text style={[type.headline, styles.center, { color: colors.text }]}>{profile.blockedByMe ? t('profile.blockedByMe') : t('profile.privateAccount')}</Text>
          {profile.blockedByMe ? null : <Text style={[type.subhead, styles.center, { color: colors.muted }]}>{t('profile.privateHint')}</Text>}
        </View>
      ) : (
      <View>
        <UnderlineTabs options={TABS} value={tab} onChange={setTab} />
        {isMockProfileId(profile.profileId) ? (
          // У людей из макета сообщений постов на сервере нет
          <Text style={[type.body, styles.empty, { color: colors.muted }]}>{tab === 'replies' ? t('profile.noReplies') : t('profile.emptyHere')}</Text>
        ) : tab === 'replies' ? (
          <ProfileReplies profileId={profile.profileId} isMine={isMine} />
        ) : (
          <ProfilePosts profileId={profile.profileId} view={tab} />
        )}
      </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 18 },
  empty: { textAlign: 'center', paddingVertical: 36 },
  locked: { alignItems: 'center', gap: 8, paddingTop: 36, paddingHorizontal: 24, borderTopWidth: StyleSheet.hairlineWidth },
  lockCircle: { width: 64, height: 64, borderRadius: 32, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  center: { textAlign: 'center' },
});
