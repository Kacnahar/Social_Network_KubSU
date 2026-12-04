import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { Collapsible } from '../ads/Collapsible';
import { CheckIcon } from '../../ui/icons';
import { SearchField } from '../../ui/SearchField';
import { radius, type, useColors, useReduceMotion } from '../../ui/theme';
import { NavRow, Note, Section, ToggleRow } from './parts';
import { usePref } from './prefs';
import { translateIntro, TRANSLATE_LANGUAGES, translateNote, translateSampleOriginal, type TranslateLanguage } from './settingsContent';
import { TRANSLATE_SAMPLES } from './translateSamples';

const DEFAULT_LANG = 'en';

// Текст примера: при смене языка плавно гаснет и проявляется уже новый (без мигания); арабский — справа налево
function SampleText({ text, rtl }: { text: string; rtl: boolean }) {
  const colors = useColors();
  const reduceMotion = useReduceMotion();
  const [shown, setShown] = useState(text);
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (text === shown) return;
    if (reduceMotion) {
      setShown(text);
      return;
    }
    Animated.timing(opacity, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => {
      setShown(text);
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    });
  }, [text, shown, opacity, reduceMotion]);
  return (
    <Animated.Text style={[type.body, { color: colors.text, opacity, writingDirection: rtl ? 'rtl' : 'ltr', textAlign: rtl ? 'right' : 'left' }]}>{shown}</Animated.Text>
  );
}
const NO_RECENT: string[] = [];
const languageOf = (code: string): TranslateLanguage => TRANSLATE_LANGUAGES.find((item) => item.code === code) ?? (TRANSLATE_LANGUAGES[0] as TranslateLanguage);

// Live Translate: описание, переключатель, язык перевода и показ оригинала. Сам перевод пока не подключён — сохраняется только выбор
export function TranslateBody() {
  const router = useRouter();
  const colors = useColors();
  const [on, setOn] = usePref('translateOn', false);
  const [code] = usePref('translateLang', DEFAULT_LANG);
  const [showOriginal, setShowOriginal] = usePref('translateOriginal', false);
  const [peek, setPeek] = useState(false);
  const language = languageOf(code);
  const original = showOriginal || peek;

  return (
    <View>
      <View style={[styles.intro, { backgroundColor: colors.fill }]}>
        <Text style={[type.subhead, styles.introText, { color: colors.text }]}>{translateIntro()}</Text>
      </View>
      <Section>
        <ToggleRow title={t('settings.translate.enable')} value={on} onChange={setOn} last />
      </Section>
      <Collapsible show={on}>
        <Section title={t('settings.translate.section')}>
          <NavRow title={t('settings.translate.language')} value={`${language.flag} ${language.native}`} onPress={() => router.push({ pathname: '/settings/more/[page]', params: { page: 'translate-language' } })} />
          <ToggleRow title={t('settings.translate.showOriginal')} note={t('settings.translate.showOriginalNote')} value={showOriginal} onChange={setShowOriginal} last />
        </Section>
        <Section title={t('settings.translate.preview')}>
          <View style={[styles.sample, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <SampleText text={TRANSLATE_SAMPLES[code]?.() ?? translateSampleOriginal()} rtl={code === 'ar'} />
            {original ? <Text style={[type.subhead, { color: colors.muted }]}>{translateSampleOriginal()}</Text> : null}
            {!showOriginal ? (
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setPeek((value) => !value)} style={styles.link}>
                <Text style={[type.footnote, styles.linkText, { color: colors.textSecondary }]}>{peek ? t('settings.translate.hideOriginal') : t('settings.translate.peekOriginal')}</Text>
              </Pressable>
            ) : null}
          </View>
        </Section>
      </Collapsible>
      <Note>{translateNote()}</Note>
    </View>
  );
}

// Выбор языка перевода: поиск, «Недавние» и список с флагом, названием на своём языке и по-русски
export function TranslateLanguagePage() {
  const router = useRouter();
  const colors = useColors();
  const [code, setCode] = usePref('translateLang', DEFAULT_LANG);
  const [recent, setRecent] = usePref('translateRecent', NO_RECENT);
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const found = TRANSLATE_LANGUAGES.filter((item) => !words || `${item.native} ${item.russian}`.toLowerCase().includes(words));
  const recents = recent.map(languageOf).filter((item) => !words || found.includes(item));

  const pick = (item: TranslateLanguage) => {
    setCode(item.code);
    setRecent([item.code, ...recent.filter((value) => value !== item.code)].slice(0, 3));
    router.back();
  };

  const row = (item: TranslateLanguage, last: boolean, keyPrefix: string) => (
    <Pressable
      key={`${keyPrefix}-${item.code}`}
      accessibilityRole="radio"
      accessibilityLabel={`${item.russian}, ${item.native}`}
      accessibilityState={{ selected: item.code === code, checked: item.code === code }}
      onPress={() => pick(item)}
      style={({ pressed }) => [styles.langRow, !last && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Text style={styles.flag}>{item.flag}</Text>
      {/* Название по-русски, а под ним мелко — на самом языке (отдельные надписи, чтобы арабский не переворачивал строку) */}
      <View style={styles.langText}>
        <Text style={[type.body, { color: colors.text }]}>{item.russian}</Text>
        <Text style={[type.footnote, styles.native, { color: colors.textSecondary }]}>{item.native}</Text>
      </View>
      {item.code === code ? <CheckIcon color={colors.textPrimary} /> : null}
    </Pressable>
  );

  return (
    <View style={styles.page}>
      <SearchField value={query} onChangeText={setQuery} placeholder={t('settings.translate.searchLanguage')} />
      {recents.length > 0 && !words ? <Section title={t('settings.translate.recent')}>{recents.map((item, index) => row(item, index === recents.length - 1, 'recent'))}</Section> : null}
      <Section title={words ? t('settings.translate.results') : t('settings.translate.allLanguages')}>
        {found.length === 0 ? <Text style={[type.body, styles.none, { color: colors.muted }]}>{t('settings.nothingFound')}</Text> : found.map((item, index) => row(item, index === found.length - 1, 'all'))}
      </Section>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { padding: 16, borderRadius: radius.field, borderCurve: 'continuous', marginTop: 4 },
  introText: { lineHeight: 21 },
  sample: { marginHorizontal: 20, padding: 14, gap: 8, borderRadius: radius.field, borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth },
  link: { alignSelf: 'flex-start', minHeight: 24, justifyContent: 'center' },
  linkText: { fontWeight: '600' },
  page: { gap: 4, paddingTop: 4 },
  langRow: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingHorizontal: 20, paddingVertical: 6 },
  flag: { fontSize: 26, lineHeight: 32 },
  langText: { flex: 1, gap: 1 },
  native: { textAlign: 'left' },
  none: { textAlign: 'center', paddingVertical: 32 },
});
