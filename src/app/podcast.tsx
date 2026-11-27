import { RefreshControl, ScrollView } from 'react-native';

import { ContentCard } from '@/components/content-card';
import { LatestPodcast } from '@/components/latest-podcast';
import { LatestPodcastVideo } from '@/components/latest-podcast-video';
import { PillButton } from '@/components/pill-button';
import { ThemedView } from '@/components/themed-view';
import { screenStyles } from '@/constants/screen-styles';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Écran « Dernier podcast » (onglet masqué, ouvert depuis l'accueil) : héro et
// lecteur du MP3 du site, carte de la vidéo YouTube de la chaîne radio, puis
// pilule vers la radio. Actualiser recharge l'épisode sans démonter le lecteur du
// MP3 (`refreshKey`, pas de `key`) : s'il jouait, il reprend au début de
// l'épisode ; sinon, il attend Lecture. La vidéo YouTube, sans notification, est
// remontée et reste en attente.
//
// `LatestPodcast` est le premier enfant du `ScrollView`, sans condition ni `key` :
// rien ne le précède, sa position ne change jamais.
export default function PodcastScreen() {
  const { refreshKey, refreshing, onRefresh, onSettled } = usePullToRefresh();
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView
        contentContainerStyle={screenStyles.page}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <LatestPodcast refreshKey={refreshKey} onSettled={onSettled} />
        <ContentCard title="Dernier podcast en vidéo">
          <LatestPodcastVideo key={`podcast-video-${refreshKey}`} />
        </ContentCard>
        <PillButton href="/radio" label="Écouter la radio" showArrow />
      </ScrollView>
    </ThemedView>
  );
}
