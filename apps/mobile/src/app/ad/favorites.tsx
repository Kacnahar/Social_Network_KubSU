import { useRouter } from 'expo-router';
import { FavoritesScreen } from '../../features/ads/FavoritesScreen';
import { useFavoriteAds } from '../../features/ads/store';

// «Избранное»: объявления, отмеченные ♡ (хранит сервер)
export default function FavoritesRoute() {
  const router = useRouter();
  const data = useFavoriteAds();
  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/catalog/[section]', params: { section: 'ads' } }));
  return <FavoritesScreen data={data} onBack={back} onOpen={(adId) => router.push({ pathname: '/ad/[adId]', params: { adId } })} />;
}
