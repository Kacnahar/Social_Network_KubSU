import { useRouter } from 'expo-router';
import { Share, StyleSheet, Text, View } from 'react-native';
import { Emblem } from '../../ui/Emblem';
import { radius, type, useColors } from '../../ui/theme';
import { openLink } from './HelpBody';
import { NavRow, Section } from './parts';
import { APP_ABOUT, APP_BUILD, APP_MADE_FOR, APP_NAME, APP_RATE_URL, APP_RIGHTS, APP_SHARE_TEXT, APP_SLOGAN, APP_VERSION, DOCS, SOCIALS, WHATS_NEW } from './settingsContent';

// «О приложении»: логотип, название и версия по центру, карточка «О проекте», ссылки и документы
export function AboutBody() {
  const router = useRouter();
  const colors = useColors();
  const open = (page: string) => router.push({ pathname: '/settings/more/[page]', params: { page } });
  const share = async () => {
    try {
      await Share.share({ message: APP_SHARE_TEXT });
    } catch {
      // Закрыли меню «Поделиться» — ничего не делаем
    }
  };
  return (
    <View>
      <View style={styles.hero}>
        {/* TODO: заменить на настоящий логотип, когда он появится */}
        <Emblem size={112} />
        <Text accessibilityRole="header" style={[type.title, styles.center, { color: colors.text }]}>
          {APP_NAME}
        </Text>
        <Text style={[type.subhead, { color: colors.muted }]}>
          Версия {APP_VERSION} ({APP_BUILD})
        </Text>
        <Text style={[type.subhead, styles.center, { color: colors.textSecondary }]}>{APP_SLOGAN}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.fill }]}>
        <Text style={[type.headline, { color: colors.text }]}>О проекте</Text>
        {APP_ABOUT.map((line) => (
          <Text key={line} style={[type.subhead, { color: colors.textSecondary, lineHeight: 21 }]}>
            {line}
          </Text>
        ))}
      </View>

      <Section>
        <NavRow title="Что нового" value={WHATS_NEW[0]?.version} onPress={() => open('whats-new')} />
        <NavRow title="Оценить приложение" onPress={() => void openLink(APP_RATE_URL)} />
        <NavRow title="Поделиться приложением" onPress={() => void share()} />
        <NavRow title="Наши соцсети" value={String(SOCIALS.length)} onPress={() => open('socials')} last />
      </Section>

      <Section title="Документы">
        {Object.entries(DOCS).map(([id, doc], index, all) => (
          <NavRow key={id} title={doc.title} onPress={() => open(`doc-${id}`)} last={index === all.length - 1} />
        ))}
      </Section>

      <View style={styles.footer}>
        <Text style={[type.footnote, { color: colors.muted }]}>{APP_RIGHTS}</Text>
        <Text style={[type.footnote, { color: colors.muted }]}>{APP_MADE_FOR}</Text>
      </View>
    </View>
  );
}

export function WhatsNewPage() {
  const colors = useColors();
  return (
    <View style={styles.list}>
      {WHATS_NEW.map((release) => (
        <View key={release.version} style={[styles.release, { borderColor: colors.border }]}>
          <View style={styles.releaseHead}>
            <Text style={[type.headline, { color: colors.text }]}>Версия {release.version}</Text>
            <Text style={[type.footnote, { color: colors.muted }]}>{release.date}</Text>
          </View>
          {release.items.map((item) => (
            <Text key={item} style={[type.subhead, { color: colors.textSecondary, lineHeight: 21 }]}>
              • {item}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

export function SocialsPage() {
  return (
    <Section>
      {SOCIALS.map((item, index) => (
        <NavRow key={item.id} title={item.name} value={item.handle} onPress={() => void openLink(item.url)} last={index === SOCIALS.length - 1} />
      ))}
    </Section>
  );
}

export function DocPage({ id }: { id: string }) {
  const colors = useColors();
  const doc = DOCS[id];
  if (!doc) return null;
  return (
    <View style={styles.list}>
      <Text style={[type.footnote, { color: colors.muted }]}>{doc.updated}</Text>
      {doc.sections.map((section) => (
        <View key={section.heading} style={styles.docSection}>
          <Text style={[type.headline, { color: colors.text }]}>{section.heading}</Text>
          <Text style={[type.body, { color: colors.textSecondary, lineHeight: 24 }]}>{section.text}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 6, paddingTop: 8, paddingBottom: 20 },
  center: { textAlign: 'center' },
  card: { padding: 16, gap: 8, borderRadius: radius.field, borderCurve: 'continuous' },
  footer: { alignItems: 'center', gap: 2, paddingTop: 28, paddingBottom: 12 },
  list: { gap: 16, paddingTop: 8 },
  release: { gap: 6, padding: 14, borderRadius: radius.field, borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth },
  releaseHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  docSection: { gap: 6 },
});
