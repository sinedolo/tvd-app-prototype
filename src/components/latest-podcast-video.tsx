import { StyleSheet, View } from 'react-native';

import { ContentError, ContentLoading } from '@/components/content-state';
import { ThemedText } from '@/components/themed-text';
import { YoutubeBridgePlayer } from '@/components/youtube-bridge-player';
import { screenStyles } from '@/constants/screen-styles';
import { Spacing } from '@/constants/theme';
import { YOUTUBE_RADIO_CHANNEL_ID } from '@/constants/youtube-feed';
import { useLatestVideo } from '@/hooks/use-latest-video';
import { formatDateFr } from '@/utils/format-date-fr';

// Dernière vidéo de la chaîne radio : chargement, erreur avec « Réessayer », ou
// lecteur (react-native-youtube-bridge) dans son cadre, suivi du titre et de la
// date. Affichée dans une carte de l'écran Podcast.
// Son propre appel du hook : états et flux indépendants de l'écran « Dernière vidéo ».
export function LatestPodcastVideo() {
  const { state, reload } = useLatestVideo(YOUTUBE_RADIO_CHANNEL_ID);

  if (state.status === 'loading') {
    return <ContentLoading />;
  }

  if (state.status === 'error') {
    return <ContentError message={state.message} onRetry={reload} />;
  }

  const { video } = state;
  return (
    <View style={styles.content}>
      <View style={screenStyles.playerFrame}>
        <YoutubeBridgePlayer videoId={video.id} />
      </View>
      <View style={styles.info}>
        <ThemedText type="smallBold">{video.title}</ThemedText>
        <ThemedText type="small">{formatDateFr(new Date(video.publishedAt))}</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.three,
  },
  info: {
    gap: Spacing.one,
  },
});
