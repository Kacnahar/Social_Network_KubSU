import { can } from '@app/shared';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { CheckLine, ChoiceRow, DescriptionField, FieldHint, FormScreen, PhotoSection } from '../../features/ads/FormParts';
import { FloatingField } from '../../features/ads/FloatingField';
import { FORUM_CATEGORIES, TOPIC_PHOTOS_MAX, TOPIC_TEXT_MAX, TOPIC_TITLE_MAX, addTopic, type ForumCategory } from '../../features/forum/forum';
import { useSignedIn } from '../../lib/session';
import { Checkbox } from '../../ui/Checkbox';

// Новая тема форума: раздел, заголовок, текст, до 4 фото, «Это вопрос». «Опубликовать» неактивна, пока нет заголовка.
// Тема живёт в памяти приложения, пока у форума нет сервера
export default function NewTopicScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();
  const { account, profile } = useSignedIn();
  const [category, setCategory] = useState<ForumCategory>(() => (FORUM_CATEGORIES.some((item) => item.value === params.category) ? (params.category as ForumCategory) : 'study'));
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [question, setQuestion] = useState(false);

  // Гость темы не создаёт
  if (!can(account.role, 'publish')) return <Redirect href="/catalog/forum" />;

  const ready = title.trim() !== '';
  const publish = () => {
    if (!ready) return;
    addTopic({
      category,
      title: title.trim(),
      text: text.trim(),
      photos,
      isQuestion: question,
      author: profile?.displayName ?? 'Студент',
      authorId: profile?.profileId ?? 'me',
      authorRole: account.role === 'teacher' ? 'teacher' : 'student',
    });
    router.dismissTo({ pathname: '/catalog/forum-section', params: { category } });
  };

  return (
    <FormScreen title="Новая тема" ready={ready} touched={title !== '' || text !== '' || photos.length > 0 || question} onPublish={publish}>
      <PhotoSection photos={photos} onChange={setPhotos} max={TOPIC_PHOTOS_MAX} caption="Можно без фото" />
      <View>
        <ChoiceRow label="Раздел" value={category} options={FORUM_CATEGORIES} onChange={setCategory} />
        <FloatingField label="Заголовок" value={title} onChangeText={(value) => setTitle(value.slice(0, TOPIC_TITLE_MAX))} maxLength={TOPIC_TITLE_MAX} autoCapitalize="sentences" />
        <CheckLine>
          <Checkbox compact label="Это вопрос" checked={question} onChange={setQuestion} />
        </CheckLine>
        <FieldHint>{question ? 'Можно будет отметить лучший ответ' : 'Отметьте, если ждёте ответа'}</FieldHint>
      </View>
      <DescriptionField value={text} onChange={setText} placeholder="О чём хотите поговорить?" max={TOPIC_TEXT_MAX} />
    </FormScreen>
  );
}
