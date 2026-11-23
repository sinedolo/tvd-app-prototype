import { RefreshControl, ScrollView } from 'react-native';

import { LatestVideo } from '@/components/latest-video';
import { ThemedView } from '@/components/themed-view';
import { screenStyles } from '@/constants/screen-styles';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Écran « Dernière vidéo » (onglet masqué, ouvert depuis l'accueil).
export default function VideoScreen() {
  const { refreshKey, refreshing, onRefresh, onSettled } = usePullToRefresh();
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <LatestVideo key={`latest-${refreshKey}`} onSettled={onSettled} />
      </ScrollView>
    </ThemedView>
  );
}
