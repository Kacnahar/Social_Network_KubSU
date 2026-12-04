import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { AdsIcon, ChevronRightIcon, FeedIcon, LockIcon, MessageIcon, ProfileIcon, VoiceIcon } from '../../ui/icons';
import { SearchField } from '../../ui/SearchField';
import { showToast } from '../../ui/toastStore';
import { radius, type, useColors, useReduceMotion } from '../../ui/theme';
import { Collapsible } from '../ads/Collapsible';
import { EmptyState, NavRow, Note, Section } from './parts';
import { FAQ, HELP_TOPICS, SUPPORT_EMAIL, supportReplyTime, SUPPORT_TELEGRAM, SUPPORT_TELEGRAM_NAME, type HelpTopic } from './settingsContent';

export async function openLink(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    showToast(t('settings.linkError'));
  }
}

const TOPIC_ICON: Record<HelpTopic, (color: string) => ReactNode> = {
  account: (color) => <ProfileIcon color={color} />,
  posts: (color) => <FeedIcon color={color} />,
  forum: (color) => <MessageIcon color={color} size={22} />,
  ads: (color) => <AdsIcon color={color} />,
  voice: (color) => <VoiceIcon color={color} size={22} />,
  security: (color) => <LockIcon color={color} />,
};

// Вопрос-ответ: нажатие плавно раскрывает ответ, стрелка поворачивается
function FaqItem({ q, a, last }: { q: string; a: string; last: boolean }) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const [open, setOpen] = useState(false);
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) turn.setValue(open ? 1 : 0);
    else Animated.timing(turn, { toValue: open ? 1 : 0, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [open, turn, reduceMotion]);
  return (
    <View style={!last && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((value) => !value)} style={({ pressed }) => [styles.faqHead, { opacity: pressed ? 0.6 : 1 }]}>
        <Text style={[type.body, styles.faqQ, { color: colors.text }]}>{q}</Text>
        <Animated.View style={{ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }) }] }}>
          <ChevronRightIcon color={colors.muted} />
        </Animated.View>
      </Pressable>
      <Collapsible show={open}>
        <Text style={[type.subhead, styles.faqA, { color: colors.textSecondary }]}>{a}</Text>
      </Collapsible>
    </View>
  );
}

// «Помощь и поддержка»: поиск, частые вопросы, темы, связь с нами
export function HelpBody() {
  const router = useRouter();
  const colors = useColors();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<HelpTopic | null>(null);
  const words = query.trim().toLowerCase();
  const items = FAQ.filter((item) => (!topic || item.topic === topic) && (!words || `${item.q} ${item.a}`.toLowerCase().includes(words)));
  const open = (page: string) => router.push({ pathname: '/settings/more/[page]', params: { page } });

  return (
    <View style={styles.page}>
      <SearchField value={query} onChangeText={setQuery} placeholder={t('settings.help.search')} />

      <Section title={topic ? t('settings.help.faqTopic', { topic: HELP_TOPICS.find((item) => item.key === topic)?.label }) : t('settings.help.faq')}>
        {items.length === 0 ? <EmptyState text={t('settings.help.empty')} /> : items.map((item, index) => <FaqItem key={item.id} q={item.q} a={item.a} last={index === items.length - 1} />)}
      </Section>

      <Section title={t('settings.help.topics')}>
        <View style={styles.tiles}>
          {HELP_TOPICS.map((item) => {
            const selected = topic === item.key;
            const fg = selected ? colors.onPrimary : colors.textPrimary;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={t('settings.help.topicLabel', { name: item.label })}
                onPress={() => setTopic(selected ? null : item.key)}
                style={({ pressed }) => [styles.tile, { backgroundColor: selected ? colors.primary : colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
              >
                {TOPIC_ICON[item.key](fg)}
                <Text style={[type.subhead, styles.tileText, { color: fg }]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title={t('settings.help.contact')}>
        <NavRow title={t('settings.pages.support')} onPress={() => open('support')} />
        <NavRow title={t('settings.help.email')} value={SUPPORT_EMAIL} onPress={() => void openLink(`mailto:${SUPPORT_EMAIL}`)} />
        <NavRow title="Telegram" value={SUPPORT_TELEGRAM_NAME} onPress={() => void openLink(SUPPORT_TELEGRAM)} />
        <NavRow title={t('settings.pages.report')} onPress={() => open('report')} last />
      </Section>
      <Note>{supportReplyTime()}</Note>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingTop: 4 },
  faqHead: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 20, paddingVertical: 10 },
  faqQ: { flex: 1, fontWeight: '600' },
  faqA: { paddingHorizontal: 20, paddingBottom: 14, lineHeight: 21 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 20 },
  tile: { width: '48%', flexGrow: 1, minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, borderRadius: radius.field, borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth },
  tileText: { flex: 1, fontWeight: '600' },
});
