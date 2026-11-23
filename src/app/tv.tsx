import { useRef } from 'react';
import { RefreshControl, ScrollView } from 'react-native';

import { LivePlayer } from '@/components/live-player';
import type { RefreshablePlayer } from '@/components/refreshable-player';
import { ThemedView } from '@/components/themed-view';
import { screenStyles } from '@/constants/screen-styles';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Onglet TV : le lecteur du direct, seul. Actualiser recharge le direct dans le
// même lecteur (jamais un nouveau lecteur, voir `RefreshablePlayer`) : s'il
// jouait, il reprend au direct ; sinon, il attend Lecture.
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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <LivePlayer ref={playerRef} />
      </ScrollView>
    </ThemedView>
  );
}
