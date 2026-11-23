import { useRef } from 'react';
import { RefreshControl, ScrollView } from 'react-native';

import { AudioPlayer } from '@/components/audio-player';
import type { RefreshablePlayer } from '@/components/refreshable-player';
import { ThemedView } from '@/components/themed-view';
import { TEST_RADIO_URL } from '@/constants/audio-sources';
import { screenStyles } from '@/constants/screen-styles';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Onglet Radio : le lecteur de la webradio, seul. Actualiser recharge le flux
// dans le même lecteur (jamais un nouveau lecteur, voir `RefreshablePlayer`) :
// s'il jouait, il reprend au direct ; sinon, il attend Lecture.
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
        contentContainerStyle={screenStyles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <AudioPlayer
          ref={playerRef}
          source={TEST_RADIO_URL}
          title="Radio de test (Radio Mast)"
          live
        />
      </ScrollView>
    </ThemedView>
  );
}
