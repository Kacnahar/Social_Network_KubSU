import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../i18n';
import { type, useColors } from './theme';

const LINES = 2;

// «О себе»: до двух строк; если текст в них не помещается — серое «… ещё» в конце второй строки,
// нажатие раскрывает весь текст, под ним серое «Свернуть».
// Обрезан ли текст, определяем по высоте скрытой копии без ограничения строк (onTextLayout в вебе ненадёжен).
export function AboutText({ text }: { text: string }) {
  const colors = useColors();
  const [fullHeight, setFullHeight] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const limit = type.body.lineHeight * LINES;
  const truncated = fullHeight > limit + 2;

  return (
    <View>
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        onLayout={(event) => setFullHeight(event.nativeEvent.layout.height)}
        style={[type.body, styles.measure]}
      >
        {text}
      </Text>
      {expanded && truncated ? (
        <>
          <Text style={[type.body, { color: colors.text }]}>{text}</Text>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setExpanded(false)} style={({ pressed }) => [styles.less, { opacity: pressed ? 0.5 : 1 }]}>
            <Text style={[type.body, { color: colors.muted }]}>{t('profile.aboutLess')}</Text>
          </Pressable>
        </>
      ) : (
        <View>
          <Text numberOfLines={LINES} style={[type.body, { color: colors.text }]}>
            {text}
          </Text>
          {truncated ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('profile.aboutMore')}
              onPress={() => setExpanded(true)}
              style={[styles.more, { backgroundColor: colors.background }]}
            >
              <Text style={[type.body, { color: colors.muted }]}>… {t('profile.aboutMore')}</Text>
            </Pressable>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  measure: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0 },
  // Закрывает конец второй строки сплошным фоном, чтобы вместо обрезанного хвоста стояло «… ещё»
  more: { position: 'absolute', right: 0, bottom: 0, height: type.body.lineHeight, justifyContent: 'center', paddingLeft: 6 },
  less: { alignSelf: 'flex-start', marginTop: 2 },
});
