import { RefreshControl, ScrollView, StyleSheet } from 'react-native';

import { LatestPodcast } from '@/components/latest-podcast';
import { LatestPodcastVideo } from '@/components/latest-podcast-video';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { screenStyles } from '@/constants/screen-styles';
import { Spacing } from '@/constants/theme';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Écran « Dernier podcast » (onglet masqué, ouvert depuis l'accueil) : le MP3 du
// site, puis la vidéo YouTube de la chaîne radio. Actualiser remonte aussi le
// lecteur MP3, donc arrête son son : c'est un geste volontaire.
export default function PodcastScreen() {
  const { refreshKey, refreshing, onRefresh, onSettled } = usePullToRefresh();
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView
        contentContainerStyle={screenStyles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <LatestPodcast key={`podcast-${refreshKey}`} onSettled={onSettled} />
        <ThemedText type="subtitle" style={styles.title}>
          En vidéo
        </ThemedText>
        <LatestPodcastVideo key={`podcast-video-${refreshKey}`} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  title: {
    padding: Spacing.three,
  },
});
