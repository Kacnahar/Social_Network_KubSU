import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { t } from '../../i18n';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { Button, ErrorText, Field } from '../../ui/components';
import { showToast } from '../../ui/toastStore';
import { radius, type, useColors } from '../../ui/theme';
import { PressRemove } from './PressRemove';
import { Note, PickRow, Section } from './parts';
import { supportReplyTime, SUPPORT_SUBJECTS } from './settingsContent';
import { sendSupportRequest } from './supportApi';

const MAX_SHOTS = 3;

// Форма обращения: тема (всплывающее меню), текст, скриншоты, «Отправить». Обращение сохраняет сервер;
// «Отправлено» — только после его ответа, ошибка (в том числе «Слишком часто, попробуйте позже») — под кнопкой
export function SupportForm({ kind }: { kind: 'support' | 'report' }) {
  const router = useRouter();
  const colors = useColors();
  const [subject, setSubject] = useState('account');
  const [text, setText] = useState('');
  const [shots, setShots] = useState<string[]>([]);
  const { token } = useSignedIn();
  const fail = useFail();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setError(null);
    setSending(true);
    try {
      await sendSupportRequest(token, { kind: kind === 'report' ? 'problem' : 'support', subject, text: text.trim() }, shots);
      showToast(t('settings.support.sent'));
      if (router.canGoBack()) router.back();
      else router.replace('/settings');
    } catch (caught) {
      setError(await fail(caught));
      setSending(false);
    }
  };

  const attach = async () => {
    if (shots.length >= MAX_SHOTS) return showToast(t('settings.support.maxShots', { max: MAX_SHOTS }));
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: MAX_SHOTS - shots.length, quality: 0.8 });
      if (result.canceled) return;
      setShots((current) => [...current, ...result.assets.map((asset) => asset.uri)].slice(0, MAX_SHOTS));
    } catch {
      showToast(t('settings.support.photoError'));
    }
  };

  return (
    <View style={styles.form}>
      <Text style={[type.body, { color: colors.textSecondary, lineHeight: 23 }]}>{kind === 'report' ? t('settings.support.reportHint') : t('settings.support.supportHint')}</Text>
      <Section>
        <PickRow title={t('settings.support.subject')} value={subject} options={SUPPORT_SUBJECTS} onChange={setSubject} last />
      </Section>
      <Field label={kind === 'report' ? t('settings.support.whatHappened') : t('settings.support.message')} value={text} onChangeText={setText} multiline numberOfLines={6} textAlignVertical="top" style={styles.area} maxLength={1000} />
      <View style={styles.shots}>
        {shots.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shotRow}>
            {shots.map((uri) => (
              <View key={uri}>
                <Image source={{ uri }} accessibilityLabel={t('settings.support.screenshot')} style={[styles.shot, { backgroundColor: colors.fill }]} />
                <PressRemove label={t('settings.support.removeScreenshot')} onPress={() => setShots((current) => current.filter((item) => item !== uri))} />
              </View>
            ))}
          </ScrollView>
        ) : null}
        <Button variant="secondary" size="compact" square title={t('settings.support.attach')} onPress={() => void attach()} />
      </View>
      {error ? <ErrorText>{error}</ErrorText> : null}
      <Button title={t('common.send')} disabled={text.trim() === ''} loading={sending} onPress={() => void send()} />
      <Note>{supportReplyTime()}</Note>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 14, paddingTop: 8 },
  area: { minHeight: 130 },
  shots: { gap: 10, alignItems: 'flex-start' },
  shotRow: { gap: 10, paddingTop: 6, paddingRight: 6 },
  shot: { width: 64, height: 64, borderRadius: radius.control + 1 },
});
