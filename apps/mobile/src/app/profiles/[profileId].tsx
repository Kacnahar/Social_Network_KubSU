import { t } from '../../i18n';
import { can, type Friendship, type Profile } from '@app/shared';
import { Redirect, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { rememberProfile } from '../../features/profile/profileCache';
import { ApiError, getProfileById } from '../../lib/api';
import { useSession, useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { addFriend, removeFriend } from '../../features/friends/api';
import { unblockUser } from '../../features/blocks/api';
import { openConversation } from '../../features/messages/api';
import { openShare } from '../../features/messages/sharePicker';
import { markUnblocked } from '../../features/blocks/store';
import { useBlockAction } from '../../features/blocks/useBlockAction';
import { useReport } from '../../features/reports/useReport';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { showToast } from '../../ui/toastStore';
import { Body, Button, LoadingScreen, Screen, Title } from '../../ui/components';
import { BackButton } from '../../ui/BackButton';
import { BlockIcon, FlagIcon, ShareIcon } from '../../ui/icons';
import { MoreButton } from '../../ui/MoreButton';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { ProfileBody } from '../../ui/ProfileBody';
import { type, useColors } from '../../ui/theme';

type LoadState =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'error'; message: string }
  | { status: 'ready'; profile: Profile };

const FRIEND_TITLE: Record<Friendship, string> = {
  self: '',
  get none() { return t('profile.friendButton.none'); },
  get outgoing() { return t('profile.friendButton.outgoing'); },
  get incoming() { return t('profile.friendButton.incoming'); },
  get friends() { return t('profile.friendButton.friends'); },
};

// Кнопка дружбы: добавить → заявка отправлена (нажатие отменяет) → в друзьях (нажатие спрашивает, удалить ли)
function FriendButton({ profile, onChange }: { profile: Profile; onChange: (friendship: Friendship) => void }) {
  const { token } = useSignedIn();
  const fail = useFail();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const run = async (work: () => Promise<Friendship>) => {
    setBusy(true);
    try {
      onChange(await work());
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  };
  const press = () => {
    if (profile.friendship === 'friends') return setConfirm(true);
    if (profile.friendship === 'outgoing') return void run(() => removeFriend(token, profile.profileId));
    void run(() => addFriend(token, profile.profileId));
  };
  const active = profile.friendship === 'none' || profile.friendship === 'incoming';
  return (
    <>
      <Button size="thin" variant={active ? 'primary' : 'secondary'} title={FRIEND_TITLE[profile.friendship]} loading={busy} onPress={press} />
      <ConfirmDialog
        visible={confirm}
        title={t('profile.friends.removeTitle')}
        message={profile.isPrivate ? t('profile.view.removePrivate') : t('profile.view.removePublic')}
        confirmTitle={t('common.delete')}
        danger
        loading={busy}
        onConfirm={() => void run(() => removeFriend(token, profile.profileId))}
        onCancel={() => setConfirm(false)}
      />
    </>
  );
}

// Я заблокировал этого человека: одна кнопка «Разблокировать» с вопросом
function UnblockButton({ profile, onDone }: { profile: Profile; onDone: () => void }) {
  const { token } = useSignedIn();
  const fail = useFail();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await unblockUser(token, profile.profileId);
      markUnblocked(profile.profileId);
      showToast(t('profile.view.unblocked'));
      onDone();
    } catch (caught) {
      const message = await fail(caught);
      if (message !== null) showToast(message);
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  };
  return (
    <>
      <Button size="thin" variant="secondary" title={t('profile.view.unblock')} onPress={() => setConfirm(true)} />
      <ConfirmDialog
        visible={confirm}
        title={t('profile.view.unblockTitle', { name: profile.displayName })}
        message={t('profile.view.unblockMessage')}
        confirmTitle={t('profile.view.unblock')}
        loading={busy}
        onConfirm={() => void run()}
        onCancel={() => setConfirm(false)}
      />
    </>
  );
}

export default function ProfileByIdScreen() {
  const router = useRouter();
  const { profileId } = useLocalSearchParams<{ profileId: string }>();
  const { forgetSession } = useSession();
  const colors = useColors();
  const { token, profile: mine, account } = useSignedIn();
  const fail = useFail();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  // Меню «⋯» открывается от кнопки, как меню «+» у аватарки в своём профиле
  const menuAnchor = useAnchor();
  const [menuAt, setMenuAt] = useState<Rect | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const isMine = mine !== null && mine.profileId === profileId;
  const block = useBlockAction(() => void load(true));
  const report = useReport();

  // silent — тихо обновить уже открытый профиль, без экрана загрузки
  const load = useCallback(async (silent = false) => {
    if (!silent) setState({ status: 'loading' });
    try {
      const profile = await getProfileById(token, profileId);
      // Никнейм, ссылки и дату рождения шапка профиля читает из хранилища на устройстве
      rememberProfile(profile, null);
      setState({ status: 'ready', profile });
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'unauthorized') await forgetSession();
      else if (caught instanceof ApiError && caught.code === 'not_found') setState({ status: 'missing' });
      else setState({ status: 'error', message: caught instanceof Error ? caught.message : t('common.somethingWrong') });
    }
  }, [token, profileId, forgetSession]);

  useEffect(() => {
    if (!isMine) void load();
  }, [isMine, load]);
  const shown = useRef(false);
  // Дружбу, закрытость и статус могли поменять, пока экран был скрыт
  useFocusEffect(
    useCallback(() => {
      if (!isMine && shown.current) void load(true);
      shown.current = true;
    }, [isMine, load]),
  );

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Свой профиль — это вкладка «Профиль»
  if (isMine) return <Redirect href="/profile" />;
  if (state.status === 'loading') return <LoadingScreen />;
  if (state.status === 'ready') {
    const profile = state.profile;
    // Гость только смотрит: дружить и писать он не может
    const canAct = can(account.role, 'react');

    const share = async () => {
      setNote(null);
      openShare({ type: 'profile', id: profile.profileId }, t('profile.view.shareMessage', { name: profile.displayName }));
    };
    // «Написать»: открыть (или создать) переписку. Нельзя (блокировка, «только друзья», «никто») — понятный текст под кнопкой
    const write = async () => {
      setNote(null);
      try {
        const conversation = await openConversation(token, profile.profileId);
        router.push({ pathname: '/messages/[chatId]', params: { chatId: conversation.conversationId } });
      } catch (caught) {
        const message = await fail(caught);
        if (message !== null) setNote(message);
      }
    };
    const canWrite = can(account.role, 'message') && profile.role !== 'guest';

    return (
      <Screen align="top">
        <View style={styles.bar}>
          <BackButton inline onPress={back} />
          <MoreButton label={t('profile.view.moreActions')} anchorRef={menuAnchor.ref} onPress={() => menuAnchor.measure(setMenuAt)} />
        </View>
        <Popover visible={menuAt !== null} anchor={menuAt} onClose={() => setMenuAt(null)}>
          <PopoverItem
            first
            title={t('common.share')}
            icon={<ShareIcon color={colors.textPrimary} />}
            onPress={() => {
              setMenuAt(null);
              void share();
            }}
          />
          {canAct ? (
            <PopoverItem
              danger
              title={t('common.report')}
              icon={<FlagIcon color={colors.danger} />}
              onPress={() => {
                setMenuAt(null);
                report.open({ kind: 'profile', id: profile.profileId });
              }}
            />
          ) : null}
          {canAct && !profile.blockedByMe ? (
            <PopoverItem
              danger
              title={t('profile.block.confirm')}
              icon={<BlockIcon color={colors.danger} />}
              onPress={() => {
                setMenuAt(null);
                block.ask({ profileId: profile.profileId, displayName: profile.displayName });
              }}
            />
          ) : null}
        </Popover>
        {block.dialog}
        {report.dialog}

        <ProfileBody
          profile={profile}
          isMine={false}
          actions={
            <View style={styles.actionsWrap}>
              {canAct && profile.blockedByMe ? (
                <View style={styles.actions}>
                  <View style={styles.action}>
                    <UnblockButton profile={profile} onDone={() => void load(true)} />
                  </View>
                </View>
              ) : canAct ? (
                <View style={styles.actions}>
                  <View style={styles.action}>
                    <FriendButton profile={profile} onChange={(friendship) => (friendship === 'friends' || profile.friendship === 'friends' ? void load(true) : setState({ status: 'ready', profile: { ...profile, friendship } }))} />
                  </View>
                  {canWrite ? (
                    <View style={styles.actionSmall}>
                      <Button size="thin" variant="secondary" title={t('profile.friends.write')} onPress={() => void write()} />
                    </View>
                  ) : null}
                </View>
              ) : null}
              {note ? (
                <Text accessibilityLiveRegion="polite" style={[type.footnote, { color: colors.muted }]}>
                  {note}
                </Text>
              ) : null}
            </View>
          }
        />
      </Screen>
    );
  }
  return (
    <Screen>
      <Title>{state.status === 'missing' ? t('profile.view.notFound') : t('profile.view.loadFailed')}</Title>
      {state.status === 'error' ? <Body muted>{state.message}</Body> : null}
      {state.status === 'error' ? <Button title={t('common.tryAgain')} onPress={() => void load()} /> : null}
      <Button variant={state.status === 'error' ? 'plain' : 'primary'} title={t('common.back')} onPress={back} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: -4 },
  actionsWrap: { gap: 8 },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 2 },
  actionSmall: { flex: 1 },
});
