import { useRef } from 'react';
import { RefreshControl, ScrollView } from 'react-native';

import { AudioPlayer } from '@/components/audio-player';
import { ContentCard } from '@/components/content-card';
import { HeroCard } from '@/components/hero-card';
import { PillButton } from '@/components/pill-button';
import type { RefreshablePlayer } from '@/components/refreshable-player';
import { ThemedView } from '@/components/themed-view';
import { TEST_RADIO_URL } from '@/constants/audio-sources';
import { BRAND_TAGLINE } from '@/constants/brand';
import { screenStyles } from '@/constants/screen-styles';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Onglet Radio : héro, lecteur de la webradio, puis carte vers le dernier podcast
// (libellé fixe, sans données). Actualiser recharge le flux dans le même lecteur
// (jamais un nouveau lecteur, voir `RefreshablePlayer`) : s'il jouait, il reprend
// au direct ; sinon, il attend Lecture.
export default function RadioScreen() {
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
        <HeroCard title="RADIO DÉCOUVERTE EN DIRECT" lines={[BRAND_TAGLINE]} />
        <AudioPlayer
          ref={playerRef}
          source={TEST_RADIO_URL}
          title="Radio de test (Radio Mast)"
          live
        />
        <ContentCard title="Le dernier podcast publié">
          <PillButton href="/podcast" label="Dernier podcast" showArrow />
        </ContentCard>
      </ScrollView>
    </ThemedView>
  );
}
