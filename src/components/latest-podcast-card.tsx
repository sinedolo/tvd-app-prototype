import { ContentCard } from '@/components/content-card';
import { ContentSummary } from '@/components/content-summary';
import { PillButton } from '@/components/pill-button';
import { useLatestPodcast } from '@/hooks/use-latest-podcast';
import { formatDateFr } from '@/utils/format-date-fr';

// Carte « Le dernier podcast publié » de l'onglet Radio : titre et date du dernier
// épisode (`wp/v2/emissions`), puis pilule vers l'écran podcast. En chargement ou
// en erreur, la place du titre et de la date reste vide ; la pilule est toujours
// là. Le hook cherche aussi le MP3, sans usage ici : si cette seconde requête
// échoue au premier chargement, le hook passe en erreur et la carte reste sans
// titre ni date (limite acceptée, hook inchangé).
export function LatestPodcastCard() {
  const { state } = useLatestPodcast();
  const episode = state.status === 'success' ? state.episode : null;

  return (
    <ContentCard title="Le dernier podcast publié">
      <ContentSummary
        title={episode?.title}
        date={episode ? formatDateFr(new Date(episode.publishedAt)) : undefined}
      />
      <PillButton href="/podcast" label="Dernier podcast" showArrow />
    </ContentCard>
  );
}
