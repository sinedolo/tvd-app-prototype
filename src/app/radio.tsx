import { useRef } from 'react';
import { RefreshControl, ScrollView } from 'react-native';

import { AudioPlayer } from '@/components/audio-player';
import { HeroCard } from '@/components/hero-card';
import { LatestPodcastCard } from '@/components/latest-podcast-card';
import type { RefreshablePlayer } from '@/components/refreshable-player';
import { ThemedView } from '@/components/themed-view';
import { TEST_RADIO_URL } from '@/constants/audio-sources';
import { BRAND_TAGLINE } from '@/constants/brand';
import { screenStyles } from '@/constants/screen-styles';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Onglet Radio : héro, lecteur de la webradio, puis carte du dernier podcast
// (titre et date). Actualiser recharge le flux dans le même lecteur (jamais un
// nouveau lecteur, voir `RefreshablePlayer`) : s'il jouait, il reprend au direct ;
// sinon, il attend Lecture. La carte, sans lecteur, est remontée par sa `key` et
// recharge ses données.
export default function RadioScreen() {
  const playerRef = useRef<RefreshablePlayer>(null);
  const { refreshKey, refreshing, onRefresh } = usePullToRefresh({ settleImmediately: true });
  const handleRefresh = () => {
    onRefresh();
    playerRef.current?.refresh();
  };
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView
        contentContainerStyle={screenStyles.page}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <HeroCard title="RADIO DÉCOUVERTE EN DIRECT" lines={[BRAND_TAGLINE]} />
        <AudioPlayer
          ref={playerRef}
          source={TEST_RADIO_URL}
          title="Radio de test (Radio Mast)"
          live
        />
        <LatestPodcastCard key={`latest-card-${refreshKey}`} />
      </ScrollView>
    </ThemedView>
  );
}
