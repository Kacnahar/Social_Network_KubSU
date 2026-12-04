import type { Conversation, PersonItem } from '@app/shared';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { BottomSheet } from '../../ui/BottomSheet';
import { ShareIcon } from '../../ui/icons';
import { RoleLabel } from '../../ui/RoleLabel';
import { SearchField } from '../../ui/SearchField';
import { type, useColors } from '../../ui/theme';
import { showToast } from '../../ui/toastStore';
import { searchPeople } from '../search/api';
import { getConversations, openConversation, sendMessage } from './api';
import { RingAvatar } from './people';
import { closePicker, markPickerHost, shareToOtherApps, usePickerRequest } from './sharePicker';
import { newClientId } from './thread';

type Person = Pick<PersonItem, 'profileId' | 'displayName' | 'avatarUrl' | 'role' | 'username'>;
type SendState = 'sending' | 'sent' | 'failed';

const fromConversation = (conversation: Conversation): Person => conversation.peer;

// Окно получателей: сверху поиск, без запроса — недавние переписки, с запросом — люди из поиска (пауза 300 мс).
// «Поделиться»: у каждого кнопка «Отправить» → «Отправлено», сверху «Другие приложения» (меню телефона).
// «Новое сообщение»: нажатие на человека открывает переписку с ним.
export function ShareHost() {
  const request = usePickerRequest();
  const router = useRouter();
  const colors = useColors();
  const fail = useFail();
  const { token, profile } = useSignedIn();
  const myId = profile?.profileId ?? '';
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<Person[] | null>(null);
  const [found, setFound] = useState<Person[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<Record<string, SendState>>({});
  const run = useRef(0);
  const visible = request !== null;

  useEffect(() => {
    markPickerHost(true);
    return () => markPickerHost(false);
  }, []);

  // Окно открылось — чистый поиск и свежие недавние переписки
  useEffect(() => {
    if (!visible) return;
    setText('');
    setQuery('');
    setSent({});
    setError(null);
    setRecent(null);
    getConversations(token)
      .then((page) => setRecent(page.conversations.filter((item) => item.canWrite).map(fromConversation)))
      .catch(async (caught) => {
        const message = await fail(caught);
        if (message !== null) setError(message);
        setRecent([]);
      });
  }, [visible, token, fail]);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  useEffect(() => {
    const id = ++run.current;
    if (query.replace(/^[#@]/, '').length < 2) {
      setFound(null);
      return;
    }
    setFound(null);
    searchPeople(token, query)
      .then((page) => {
        if (id === run.current) setFound(page.people.filter((person) => person.profileId !== myId && person.role !== 'guest'));
      })
      .catch(async (caught) => {
        if (id !== run.current) return;
        const message = await fail(caught);
        if (message !== null) setError(message);
        setFound([]);
      });
  }, [query, token, myId, fail]);

  const close = () => closePicker();

  const pick = async (person: Person) => {
    if (!request) return;
    if (request.mode === 'write') {
      try {
        const conversation = await openConversation(token, person.profileId);
        close();
        router.push({ pathname: '/messages/[chatId]', params: { chatId: conversation.conversationId } });
      } catch (caught) {
        const message = await fail(caught);
        if (message !== null) showToast(message);
      }
      return;
    }
    if (sent[person.profileId] === 'sending' || sent[person.profileId] === 'sent') return;
    setSent((current) => ({ ...current, [person.profileId]: 'sending' }));
    try {
      const conversation = await openConversation(token, person.profileId);
      await sendMessage(token, conversation.conversationId, request.mode === 'share' ? { clientId: newClientId(), share: request.share } : { clientId: newClientId(), forwardOf: request.messageId });
      setSent((current) => ({ ...current, [person.profileId]: 'sent' }));
    } catch (caught) {
      setSent((current) => ({ ...current, [person.profileId]: 'failed' }));
      const message = await fail(caught);
      if (message !== null) showToast(message);
    }
  };

  const searching = query.replace(/^[#@]/, '').length >= 2;
  const people = searching ? found : recent;
  // «Поделиться» и «Переслать» выглядят одинаково: у каждого «Отправить»
  const share = request?.mode === 'share' || request?.mode === 'forward';

  return (
    <BottomSheet visible={visible} onClose={close} title={request?.mode === 'forward' ? t('messages.picker.forwardTitle') : share ? t('messages.picker.shareTitle') : t('messages.list.new')} height={0.7} expandable>
      <View style={styles.search}>
        <SearchField value={text} onChangeText={setText} placeholder={t('messages.picker.search')} />
      </View>
      {request?.mode === 'share' ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            const systemText = request.systemText;
            close();
            void shareToOtherApps(systemText);
          }}
          style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
        >
          <View style={[styles.otherIcon, { backgroundColor: colors.fill }]}>
            <ShareIcon color={colors.textPrimary} />
          </View>
          <Text style={[type.body, { color: colors.textPrimary }]}>{t('messages.picker.otherApps')}</Text>
        </Pressable>
      ) : null}
      {!searching && people && people.length > 0 ? <Text style={[type.footnote, styles.section, { color: colors.textSecondary }]}>{t('messages.picker.recent')}</Text> : null}
      {people === null ? (
        <ActivityIndicator style={styles.state} color={colors.textSecondary} />
      ) : (
        <FlatList
          data={people}
          keyExtractor={(person) => person.profileId}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Text style={[type.subhead, styles.state, { color: colors.textSecondary }]}>{error ?? (searching ? t('common.nothingFound') : t('messages.picker.noRecent'))}</Text>}
          renderItem={({ item }) => {
            const state = sent[item.profileId];
            return (
              <Pressable accessibilityRole="button" accessibilityLabel={item.displayName} onPress={() => void pick(item)} style={({ pressed }) => [styles.row, { opacity: pressed && !share ? 0.6 : 1 }]}>
                <RingAvatar avatarUrl={item.avatarUrl} name={item.displayName} size={44} />
                <View style={styles.body}>
                  <View style={styles.nameLine}>
                    <Text numberOfLines={1} style={[type.headline, styles.name, { color: colors.textPrimary }]}>
                      {item.displayName}
                    </Text>
                    {item.role === 'teacher' ? <RoleLabel role={item.role} displayName={item.displayName} /> : null}
                  </View>
                  {item.username ? (
                    <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>
                      @{item.username}
                    </Text>
                  ) : null}
                </View>
                {share ? (
                  <View style={[styles.send, state === 'sent' ? { backgroundColor: colors.fill } : { backgroundColor: colors.primary }]}>
                    {state === 'sending' ? (
                      <ActivityIndicator size="small" color={colors.onPrimary} />
                    ) : (
                      <Text style={[type.footnote, styles.sendText, { color: state === 'sent' ? colors.textSecondary : colors.onPrimary }]}>
                        {state === 'sent' ? t('messages.picker.sent') : state === 'failed' ? t('common.retry') : t('common.send')}
                      </Text>
                    )}
                  </View>
                ) : null}
              </Pressable>
            );
          }}
        />
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  search: { paddingHorizontal: 16, paddingBottom: 8 },
  section: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8, minHeight: 56 },
  otherIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, minWidth: 0 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flexShrink: 1 },
  send: { minWidth: 96, height: 32, borderRadius: 9, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  sendText: { fontWeight: '600' },
  state: { textAlign: 'center', paddingVertical: 28 },
});
