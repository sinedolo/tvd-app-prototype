import { RefreshControl, ScrollView } from 'react-native';

import { LatestVideo } from '@/components/latest-video';
import { PillButton } from '@/components/pill-button';
import { ThemedView } from '@/components/themed-view';
import { screenStyles } from '@/constants/screen-styles';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Écran « Dernière vidéo » (onglet masqué, ouvert depuis l'accueil) : héro et
// lecteur (`LatestVideo`), puis pilule vers le direct TV.
export default function VideoScreen() {
  const { refreshKey, refreshing, onRefresh, onSettled } = usePullToRefresh();
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView
        contentContainerStyle={screenStyles.page}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <LatestVideo key={`latest-${refreshKey}`} onSettled={onSettled} />
        <PillButton href="/tv" label="Regarder la TV" showArrow />
      </ScrollView>
    </ThemedView>
  );
}
