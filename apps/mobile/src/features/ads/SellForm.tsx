import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSignedIn } from '../../lib/session';
import { Checkbox } from '../../ui/Checkbox';
import { CategorySheet } from './CategorySheet';
import { FloatingField } from './FloatingField';
import { PhoneSection } from './PhoneSection';
import { contactFields } from './contact';
import { CheckLine, ChoiceRow, DescriptionField, FormScreen, PhotoSection, SelectRow } from './FormParts';
import { contactForServer, sellDraftOf } from './editAd';
import { usePublishAd } from './usePublishAd';
import { ITEM_CONDITIONS, MEETING_PLACES, SELL_DESCRIPTION_MAX, SELL_TITLE_MAX, categoryLabel, digitsOf, emptySellDraft, groupDigits, isSellReady, isSellTouched, type SellDraft } from './sell';
import { t } from '../../i18n';

// «Продать вещь»: одна страница — фото, название, цена или «Договорная», категория, состояние, место встречи, описание.
// «Опубликовать» отправляет объявление на сервер (usePublishAd); с ?adId=… та же форма правит объявление.
export function SellForm() {
  const router = useRouter();
  const { profile } = useSignedIn();
  const [draft, setDraft] = useState<SellDraft>(emptySellDraft);
  const [sheet, setSheet] = useState(false);

  const set = (patch: Partial<SellDraft>) => setDraft((current) => ({ ...current, ...patch }));
  const ready = isSellReady(draft);

  const form = usePublishAd(sellDraftOf, setDraft);

  const publish = () => {
    if (!ready) return;
    form.publish(
      { type: 'item', title: draft.title.trim(), description: draft.description.trim(), price: draft.negotiable ? null : Number(draft.price), details: { itemCategory: draft.category as NonNullable<SellDraft['category']>, itemSubcategory: draft.subcategory, condition: draft.condition, meetingPlace: draft.place }, contact: contactForServer(draft) },
      draft.photos,
    );
  };

  return (
    <FormScreen title={form.editing ? t('ads.publish.editTitle') : t('ads.newTitle.sell')} ready={ready} touched={isSellTouched(draft)} onPublish={publish} busy={form.busy} waiting={form.waiting} publishTitle={form.editing ? t('common.save') : t('common.publish')}>
      <PhotoSection photos={draft.photos} onChange={(photos) => set({ photos })} />

      <View>
        <FloatingField label={t('ads.form.name')} value={draft.title} onChangeText={(title) => set({ title })} maxLength={SELL_TITLE_MAX} autoCapitalize="sentences" />
        <FloatingField
          label={t('ads.form.price')}
          value={draft.negotiable ? '' : groupDigits(draft.price)}
          onChangeText={(text) => set({ price: digitsOf(text) })}
          keyboardType="number-pad"
          inputMode="numeric"
          editable={!draft.negotiable}
          suffix="₽"
        />
        <CheckLine>
          <Checkbox compact label={t('ads.price.negotiable')} checked={draft.negotiable} onChange={(negotiable) => set({ negotiable, price: negotiable ? '' : draft.price })} />
        </CheckLine>
        <SelectRow label={t('ads.filterSheet.category')} value={categoryLabel(draft.category, draft.subcategory)} onPress={() => setSheet(true)} />
        <ChoiceRow label={t('ads.filterSheet.condition')} value={draft.condition} options={ITEM_CONDITIONS} onChange={(condition) => set({ condition })} />
        <ChoiceRow label={t('ads.detail.specs.meetingPlace')} value={draft.place} options={MEETING_PLACES} onChange={(place) => set({ place })} empty={t('ads.form.specify')} last />
      </View>

      <PhoneSection phone={draft.phone} messengers={draft.messengers} onChange={(patch) => set(patch)} />

      <DescriptionField value={draft.description} onChange={(description) => set({ description })} placeholder={t('ads.sell.descriptionPlaceholder')} max={SELL_DESCRIPTION_MAX} />

      <CategorySheet
        visible={sheet}
        category={draft.category}
        subcategory={draft.subcategory}
        onPick={(category, subcategory) => {
          setSheet(false);
          set({ category, subcategory });
        }}
        onClose={() => setSheet(false)}
      />
      {form.dialog}
    </FormScreen>
  );
}
