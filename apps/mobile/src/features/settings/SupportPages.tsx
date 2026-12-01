import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Field } from '../../ui/components';
import { showToast } from '../../ui/toastStore';
import { radius, type, useColors } from '../../ui/theme';
import { PressRemove } from './PressRemove';
import { Note, PickRow, Section } from './parts';
import { SUPPORT_REPLY_TIME, SUPPORT_SUBJECTS } from './settingsContent';

const MAX_SHOTS = 3;

// Форма обращения: тема (всплывающее меню), текст, скриншоты, «Отправить». TODO backend: отправка пока только показывает уведомление
export function SupportForm({ kind }: { kind: 'support' | 'report' }) {
  const router = useRouter();
  const colors = useColors();
  const [subject, setSubject] = useState('account');
  const [text, setText] = useState('');
  const [shots, setShots] = useState<string[]>([]);

  const attach = async () => {
    if (shots.length >= MAX_SHOTS) return showToast(`Можно прикрепить не больше ${MAX_SHOTS}`);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: MAX_SHOTS - shots.length, quality: 0.8 });
      if (result.canceled) return;
      setShots((current) => [...current, ...result.assets.map((asset) => asset.uri)].slice(0, MAX_SHOTS));
    } catch {
      showToast('Не получилось открыть фото');
    }
  };

  return (
    <View style={styles.form}>
      <Text style={[type.body, { color: colors.textSecondary, lineHeight: 23 }]}>{kind === 'report' ? 'Опишите, что пошло не так: что вы делали и что увидели на экране.' : 'Расскажите, чем помочь. Чем подробнее, тем быстрее ответим.'}</Text>
      <Section>
        <PickRow title="Тема" value={subject} options={SUPPORT_SUBJECTS} onChange={setSubject} last />
      </Section>
      <Field label={kind === 'report' ? 'Что случилось' : 'Сообщение'} value={text} onChangeText={setText} multiline numberOfLines={6} textAlignVertical="top" style={styles.area} maxLength={1000} />
      <View style={styles.shots}>
        {shots.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shotRow}>
            {shots.map((uri) => (
              <View key={uri}>
                <Image source={{ uri }} accessibilityLabel="Скриншот" style={[styles.shot, { backgroundColor: colors.fill }]} />
                <PressRemove label="Убрать скриншот" onPress={() => setShots((current) => current.filter((item) => item !== uri))} />
              </View>
            ))}
          </ScrollView>
        ) : null}
        <Button variant="secondary" size="compact" square title="Прикрепить скриншот" onPress={() => void attach()} />
      </View>
      <Button
        title="Отправить"
        disabled={text.trim() === ''}
        onPress={() => {
          // TODO backend: здесь будет отправка обращения на сервер
          showToast('Сообщение отправлено');
          router.back();
        }}
      />
      <Note>{SUPPORT_REPLY_TIME}</Note>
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
