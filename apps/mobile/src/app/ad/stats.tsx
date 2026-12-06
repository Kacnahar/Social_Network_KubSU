import type { AdStatsPeriod } from '@app/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { AdStatsScreen } from '../../features/ads/stats/AdStatsScreen';
import { useAd, useAdStats } from '../../features/ads/store';

// Статистика объявления — только автору: просмотры, «написали», избранное; графики за 7 или 30 дней
export default function AdStatsRoute() {
  const router = useRouter();
  const { adId } = useLocalSearchParams<{ adId: string }>();
  const { ad } = useAd(adId);
  const [period, setPeriod] = useState<AdStatsPeriod>(7);
  const { stats, loading, error, retry } = useAdStats(adId, period);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/ad/mine'));
  return <AdStatsScreen title={ad?.title ?? null} period={period} onPeriod={setPeriod} stats={stats} loading={loading} error={error} onRetry={retry} onBack={back} />;
}
