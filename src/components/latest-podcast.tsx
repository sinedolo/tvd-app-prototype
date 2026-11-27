import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { AudioPlayer } from '@/components/audio-player';
import { ContentCard } from '@/components/content-card';
import { ContentError, ContentLoading } from '@/components/content-state';
import { HeroCard } from '@/components/hero-card';
import type { RefreshablePlayer } from '@/components/refreshable-player';
import { ThemedText } from '@/components/themed-text';
import { useLatestPodcast } from '@/hooks/use-latest-podcast';
import { formatDateFr } from '@/utils/format-date-fr';

const HERO_TITLE = 'LE DERNIER PODCAST PUBLIÉ';

type LatestPodcastProps = {
  // Appelé quand le chargement de l'épisode se termine (succès ou erreur).
  onSettled?: () => void;
  // Change à chaque « tirer pour actualiser » de l'écran. Pas de `key` sur ce
  // composant : le remonter démonterait le lecteur (voir `RefreshablePlayer`).
  refreshKey?: number;
};

// Dernier podcast du site : héro, puis chargement, erreur avec « Réessayer », ou
// lecteur (ou un message si aucun MP3 n'a été trouvé). Le héro porte la date de
// l'épisode, et son titre s'il n'y a pas de MP3.
export function LatestPodcast({ onSettled, refreshKey = 0 }: LatestPodcastProps) {
  const { state, reload, refresh, refreshResult } = useLatestPodcast();
  const audioRef = useRef<RefreshablePlayer>(null);

  useEffect(() => {
    if (state.status !== 'loading') onSettled?.();
  }, [state.status, onSettled]);

  // Actualisation demandée par l'écran (pas au premier affichage).
  useEffect(() => {
    if (refreshKey !== 0) refresh();
  }, [refreshKey, refresh]);

  // Fin d'une actualisation silencieuse. Si l'épisode a été mis à jour, le lecteur
  // recharge sa source (à jour à ce stade : l'effet suit le rendu) ; s'il jouait,
  // il reprend au début de l'épisode. En cas d'échec, rien ne change.
  useEffect(() => {
    if (refreshResult === null) return;
    if (refreshResult.ok) audioRef.current?.refresh();
    onSettled?.();
  }, [refreshResult, onSettled]);

  // Rendu : toujours un fragment de deux blocs, sans `key` (React les compare par
  // position). Position 0 : le héro. Position 1 : l'état, ou l'enveloppe
  // `playerSlot` du lecteur. Une fois monté (premier succès avec MP3), le lecteur
  // reste à la même position, dans la même enveloppe : `refresh` est silencieuse
  // et le hook ne publie jamais un épisode sans MP3 tant qu'un MP3 est affiché,
  // donc l'état ne quitte plus « succès avec MP3 » et le lecteur n'est jamais
  // démonté (voir `useLatestPodcast` et `RefreshablePlayer`).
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

  const { episode, audioUrl } = state;
  const date = formatDateFr(new Date(episode.publishedAt));

  // Avec un MP3, `AudioPlayer` affiche déjà le titre : le héro ne porte que la date.
  if (audioUrl) {
    return (
      <>
        <HeroCard title={HERO_TITLE} lines={[date]} />
        <View style={styles.playerSlot}>
          <AudioPlayer ref={audioRef} source={audioUrl} title={episode.title} />
        </View>
      </>
    );
  }

  return (
    <>
      <HeroCard title={HERO_TITLE} lines={[episode.title, date]} />
      <ContentCard>
        <ThemedText type="small">Aucun fichier audio trouvé pour le dernier épisode</ThemedText>
      </ContentCard>
    </>
  );
}

const styles = StyleSheet.create({
  // Enveloppe fixe du lecteur : même type et même position à chaque rendu.
  playerSlot: {
    alignSelf: 'stretch',
  },
});
