import { useRef } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { HeroCard } from '@/components/hero-card';
import { LatestVideoCard } from '@/components/latest-video-card';
import { LivePlayer } from '@/components/live-player';
import type { RefreshablePlayer } from '@/components/refreshable-player';
import { ThemedView } from '@/components/themed-view';
import { BRAND_TAGLINE } from '@/constants/brand';
import { screenStyles } from '@/constants/screen-styles';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Onglet TV : héro, lecteur du direct, puis carte de la dernière vidéo (titre et
// date). Actualiser recharge le direct dans le même lecteur (jamais un nouveau
// lecteur, voir `RefreshablePlayer`) : s'il jouait, il reprend au direct ; sinon,
// il attend Lecture. Le cadre du lecteur est une vue sans `key`. La carte, sans
// lecteur, est remontée par sa `key` et recharge ses données.
export default function TvScreen() {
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
        <HeroCard title="TV DÉCOUVERTE EN DIRECT" lines={[BRAND_TAGLINE]} />
        <View style={screenStyles.playerFrame}>
          <LivePlayer ref={playerRef} />
        </View>
        <LatestVideoCard key={`latest-card-${refreshKey}`} />
      </ScrollView>
    </ThemedView>
  );
}
