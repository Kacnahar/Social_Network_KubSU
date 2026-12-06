import type { SaveAdRequest } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ApiError } from '../../lib/api';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { showToast } from '../../ui/toastStore';
import { savePrivacy } from '../settings/privacyApi';
import type { Ad } from './ads';
import { useAd, useAdActions } from './store';
import { t } from '../../i18n';

// Что форма отправляет (без фото): характеристики проверяет сервер по схеме своего типа
type Body = { type: SaveAdRequest['type']; title: string; description: string; price: number | null; details: object; contact: SaveAdRequest['contact'] };

// Общая часть четырёх форм объявления: новое или правка (?adId=…), отправка на сервер с загрузкой фото
// и окно «Вам сейчас нельзя написать»: если в «Кто может писать мне» не «Все», а телефона нет, сервер не публикует —
// человек выбирает «Разрешить сообщения» (настройка меняется на «Все», публикуем снова) или «Указать телефон»
export function usePublishAd<D>(fill: (ad: Ad) => D | null, setDraft: (draft: D) => void) {
  const router = useRouter();
  const { token } = useSignedIn();
  const fail = useFail();
  const actions = useAdActions();
  const { adId } = useLocalSearchParams<{ adId?: string }>();
  const editing = useAd(adId);
  const existing = adId ? editing.ad : null;
  const [busy, setBusy] = useState(false);
  const [askContact, setAskContact] = useState(false);
  const pending = useRef<{ body: Body; photos: readonly string[] } | null>(null);
  const filled = useRef(false);

  // Форма правки заполняется один раз, когда объявление пришло с сервера
  useEffect(() => {
    if (!existing || filled.current) return;
    const draft = fill(existing);
    if (draft) {
      filled.current = true;
      setDraft(draft);
    }
  }, [existing, fill, setDraft]);

  const send = async (body: Body, photos: readonly string[]) => {
    setBusy(true);
    try {
      const saved = await actions.save(body, photos, existing);
      showToast(existing ? t('ads.publish.saved') : t('ads.publish.published'));
      // Правка — назад на страницу объявления; новое — в «Объявления» мимо выбора категории
      if (existing) {
        if (router.canGoBack()) router.back();
        else router.replace({ pathname: '/ad/[adId]', params: { adId: saved.adId } });
      }
      else router.dismissTo({ pathname: '/catalog/[section]', params: { section: 'ads' } });
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'ad_contact_required') {
        pending.current = { body, photos };
        setAskContact(true);
        return;
      }
      const text = await fail(caught);
      if (text) showToast(text);
    } finally {
      setBusy(false);
    }
  };

  const allowMessages = async () => {
    setAskContact(false);
    const retry = pending.current;
    if (!retry) return;
    setBusy(true);
    try {
      await savePrivacy(token, { messages: 'all' });
    } catch (caught) {
      setBusy(false);
      const text = await fail(caught);
      if (text) showToast(text);
      return;
    }
    await send(retry.body, retry.photos);
  };

  const dialog: ReactNode = (
    <ConfirmDialog
      visible={askContact}
      title={t('ads.publish.contactTitle')}
      message={t('ads.publish.contactText')}
      confirmTitle={t('ads.publish.allowMessages')}
      cancelTitle={t('ads.publish.addPhone')}
      onConfirm={() => void allowMessages()}
      onCancel={() => {
        setAskContact(false);
        showToast(t('ads.publish.addPhoneHint'));
      }}
    />
  );

  return {
    // Правка: объявление ещё грузится (или его нет) — форму не показываем пустой
    editing: adId !== undefined,
    waiting: adId !== undefined && !existing,
    existing,
    busy,
    publish: (body: Body, photos: readonly string[]) => {
      if (!busy) void send(body, photos);
    },
    dialog,
  };
}
