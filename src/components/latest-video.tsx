import { useEffect } from 'react';
import { View } from 'react-native';

import { ContentError, ContentLoading } from '@/components/content-state';
import { HeroCard } from '@/components/hero-card';
import { YoutubeBridgePlayer } from '@/components/youtube-bridge-player';
import { screenStyles } from '@/constants/screen-styles';
import { YOUTUBE_CHANNEL_ID } from '@/constants/youtube-feed';
import { useLatestVideo } from '@/hooks/use-latest-video';
import { formatDateFr } from '@/utils/format-date-fr';

const HERO_TITLE = 'LA DERNIÈRE VIDÉO PUBLIÉE';

type LatestVideoProps = {
  // Appelé quand le chargement du flux se termine (succès ou erreur).
  onSettled?: () => void;
};

// Dernière vidéo de la chaîne : héro, puis chargement, erreur avec « Réessayer »,
// ou lecteur (react-native-youtube-bridge) dans son cadre. Une fois la vidéo
// chargée, le héro porte son titre et sa date. Le fragment rend deux blocs de
// l'écran, répartis sur la hauteur avec les autres.
export function LatestVideo({ onSettled }: LatestVideoProps) {
  const { state, reload } = useLatestVideo(YOUTUBE_CHANNEL_ID);

  useEffect(() => {
    if (state.status !== 'loading') onSettled?.();
  }, [state.status, onSettled]);

  if (state.status === 'loading') {
    return (
      <>
        <HeroCard title={HERO_TITLE} />
        <ContentLoading />
      </>
    );
  }

  if (state.status === 'error') {
    return (
      <>
        <HeroCard title={HERO_TITLE} />
        <ContentError message={state.message} onRetry={reload} />
      </>
    );
  }

  const { video } = state;
  return (
    <>
      <HeroCard
        title={HERO_TITLE}
        lines={[video.title, formatDateFr(new Date(video.publishedAt))]}
      />
      <View style={screenStyles.playerFrame}>
        <YoutubeBridgePlayer videoId={video.id} />
      </View>
    </>
  );
}
