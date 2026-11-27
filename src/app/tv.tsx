import { useRef } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { ContentCard } from '@/components/content-card';
import { HeroCard } from '@/components/hero-card';
import { LivePlayer } from '@/components/live-player';
import { PillButton } from '@/components/pill-button';
import type { RefreshablePlayer } from '@/components/refreshable-player';
import { ThemedView } from '@/components/themed-view';
import { BRAND_TAGLINE } from '@/constants/brand';
import { screenStyles } from '@/constants/screen-styles';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Onglet TV : héro, lecteur du direct, puis carte vers la dernière vidéo (libellé
// fixe, sans données). Actualiser recharge le direct dans le même lecteur (jamais
// un nouveau lecteur, voir `RefreshablePlayer`) : s'il jouait, il reprend au
// direct ; sinon, il attend Lecture. Le cadre du lecteur est une vue sans `key`.
export default function TvScreen() {
  const playerRef = useRef<RefreshablePlayer>(null);
  const { refreshing, onRefresh } = usePullToRefresh({ settleImmediately: true });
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
        <ContentCard title="La dernière vidéo publiée">
          <PillButton href="/video" label="Dernière vidéo" showArrow />
        </ContentCard>
      </ScrollView>
    </ThemedView>
  );
}
