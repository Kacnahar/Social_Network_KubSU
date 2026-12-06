import { can } from '@app/shared';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { CheckLine, ChoiceRow, DescriptionField, FieldHint, FormScreen, PhotoSection } from '../../features/ads/FormParts';
import { FloatingField } from '../../features/ads/FloatingField';
import type { ForumLifetime } from '@app/shared';
import { DEFAULT_LIFETIME, FORUM_CATEGORIES, LIFETIME_OPTIONS, TOPIC_PHOTOS_MAX, TOPIC_TEXT_MAX, TOPIC_TITLE_MAX, type ForumCategory } from '../../features/forum/forum';
import { useForumActions } from '../../features/forum/store';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { Checkbox } from '../../ui/Checkbox';

// Новая тема форума: раздел, заголовок, «Удалить через …» (по умолчанию 7 дней), текст, до 4 фото, «Это вопрос».
// «Опубликовать» неактивна, пока нет заголовка. Создать тему может подтверждённый студент, преподаватель или админ — проверяет сервер.
export default function NewTopicScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();
  const { account } = useSignedIn();
  const actions = useForumActions();
  const [publishing, setPublishing] = useState(false);
  const [category, setCategory] = useState<ForumCategory>(() => (FORUM_CATEGORIES.some((item) => item.value === params.category) ? (params.category as ForumCategory) : 'study'));
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [question, setQuestion] = useState(false);
  const [lifetime, setLifetime] = useState<ForumLifetime>(DEFAULT_LIFETIME);

  // Гость темы не создаёт
  if (!can(account.role, 'publish')) return <Redirect href="/catalog/forum" />;

  const ready = title.trim() !== '' && !publishing;
  const publish = async () => {
    if (!ready) return;
    setPublishing(true);
    const ok = await actions.publishTopic({ category, title: title.trim(), text: text.trim(), photos, isQuestion: question, lifetime });
    if (ok) router.dismissTo({ pathname: '/catalog/forum-section', params: { category } });
    else setPublishing(false);
  };

  return (
    <FormScreen title={t('catalog.forum.new.title')} ready={ready} touched={title !== '' || text !== '' || photos.length > 0 || question} onPublish={() => void publish()}>
      <PhotoSection photos={photos} onChange={setPhotos} max={TOPIC_PHOTOS_MAX} caption={t('catalog.forum.new.noPhoto')} />
      <View>
        <ChoiceRow label={t('catalog.forum.new.section')} value={category} options={FORUM_CATEGORIES} onChange={setCategory} />
        <FloatingField label={t('catalog.forum.new.titleField')} value={title} onChangeText={(value) => setTitle(value.slice(0, TOPIC_TITLE_MAX))} maxLength={TOPIC_TITLE_MAX} autoCapitalize="sentences" />
        <ChoiceRow label={t('catalog.forum.new.lifetime')} value={lifetime} options={LIFETIME_OPTIONS} onChange={setLifetime} />
        <CheckLine>
          <Checkbox compact label={t('catalog.forum.new.isQuestion')} checked={question} onChange={setQuestion} />
        </CheckLine>
        <FieldHint>{question ? t('catalog.forum.new.hintQuestion') : t('catalog.forum.new.hintNoQuestion')}</FieldHint>
        <FieldHint>{t('catalog.forum.new.lifetimeHint')}</FieldHint>
      </View>
      <DescriptionField value={text} onChange={setText} placeholder={t('catalog.forum.new.placeholder')} max={TOPIC_TEXT_MAX} />
    </FormScreen>
  );
}
