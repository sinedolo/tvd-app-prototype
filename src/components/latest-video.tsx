import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { ContentError, ContentLoading } from '@/components/content-state';
import { ThemedText } from '@/components/themed-text';
import { YoutubeBridgePlayer } from '@/components/youtube-bridge-player';
import { Spacing } from '@/constants/theme';
import { YOUTUBE_CHANNEL_ID } from '@/constants/youtube-feed';
import { useLatestVideo } from '@/hooks/use-latest-video';
import { formatDateFr } from '@/utils/format-date-fr';

// Dernière vidéo de la chaîne : chargement, erreur avec « Réessayer », ou lecteur
// (react-native-youtube-bridge) accompagné du titre et de la date.
type LatestVideoProps = {
  // Appelé quand le chargement du flux se termine (succès ou erreur).
  onSettled?: () => void;
};

export function LatestVideo({ onSettled }: LatestVideoProps) {
  const { state, reload } = useLatestVideo(YOUTUBE_CHANNEL_ID);

  useEffect(() => {
    if (state.status !== 'loading') onSettled?.();
  }, [state.status, onSettled]);

  if (state.status === 'loading') {
    return <ContentLoading />;
  }

  if (state.status === 'error') {
    return <ContentError message={state.message} onRetry={reload} />;
  }

  const { video } = state;
  return (
    <View>
      <YoutubeBridgePlayer videoId={video.id} />
      <View style={styles.info}>
        <ThemedText type="smallBold">{video.title}</ThemedText>
        <ThemedText type="small">{formatDateFr(new Date(video.publishedAt))}</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  info: {
    padding: Spacing.three,
    gap: Spacing.one,
  },
});
