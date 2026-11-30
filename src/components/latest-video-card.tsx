import { ContentCard } from '@/components/content-card';
import { ContentSummary } from '@/components/content-summary';
import { PillButton } from '@/components/pill-button';
import { YOUTUBE_CHANNEL_ID } from '@/constants/youtube-feed';
import { useLatestVideo } from '@/hooks/use-latest-video';
import { formatDateFr } from '@/utils/format-date-fr';

// Carte « La dernière vidéo publiée » de l'onglet TV : titre et date de la
// dernière vidéo de la chaîne principale, puis pilule vers l'écran vidéo. En
// chargement ou en erreur, la place du titre et de la date reste vide ; la pilule
// est toujours là. Requête propre à la carte (le hook n'a pas de cache).
export function LatestVideoCard() {
  const { state } = useLatestVideo(YOUTUBE_CHANNEL_ID);
  const video = state.status === 'success' ? state.video : null;

  return (
    <ContentCard title="La dernière vidéo publiée">
      <ContentSummary
        title={video?.title}
        date={video ? formatDateFr(new Date(video.publishedAt)) : undefined}
      />
      <PillButton href="/video" label="Dernière vidéo" showArrow />
    </ContentCard>
  );
}
