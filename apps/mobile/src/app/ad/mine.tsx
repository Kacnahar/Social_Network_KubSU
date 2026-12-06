import { useRouter } from 'expo-router';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { can } from '@app/shared';
import { editPathOf } from '../../features/ads/editAd';
import { MyAdsScreen } from '../../features/ads/MyAdsScreen';
import { useAdActions, useMyAds } from '../../features/ads/store';
import { showToast } from '../../ui/toastStore';
import { t } from '../../i18n';

// «Мои объявления»: все мои (и с вышедшим сроком) с короткой статистикой; ⋯ — статистика, правка, продление, удаление
export default function MyAdsRoute() {
  const router = useRouter();
  const { account } = useSignedIn();
  const fail = useFail();
  const data = useMyAds();
  const actions = useAdActions();
  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/catalog/[section]', params: { section: 'ads' } }));
  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      showToast(done);
    } catch (caught) {
      const text = await fail(caught);
      if (text) showToast(text);
    }
  };
  return (
    <MyAdsScreen
      data={{ ...data, items: data.items.map((item) => ({ ad: item.ad, expiresAt: item.ad.expiresAt ?? null, ...item.stats })) }}
      onBack={back}
      onOpen={(adId) => router.push({ pathname: '/ad/[adId]', params: { adId } })}
      onStats={(adId) => router.push({ pathname: '/ad/stats', params: { adId } })}
      onEdit={(ad) => router.push({ pathname: editPathOf(ad), params: { adId: ad.adId } })}
      onRenew={(adId) => void run(() => actions.renew(adId), t('ads.detailScreen.renewed'))}
      onDelete={(adId) => void run(() => actions.remove(adId), t('ads.detailScreen.deleted'))}
      onCreate={can(account.role, 'publish') ? () => router.push('/ad/new') : null}
    />
  );
}
