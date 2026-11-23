import { useCallback, useEffect, useRef, useState } from 'react';

import {
  LATEST_PODCAST_URL,
  podcastAudioUrl,
  WORDPRESS_TIMEOUT_MS,
} from '@/constants/wordpress-api';
import {
  parseAudioUrl,
  parsePodcastEpisode,
  type PodcastEpisode,
} from '@/utils/parse-wordpress-podcast';

export type LatestPodcastState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  // `audioUrl` vaut null si l'épisode n'a pas de MP3 exploitable.
  | { status: 'success'; episode: PodcastEpisode; audioUrl: string | null };

// Issue d'une actualisation silencieuse : `id` change à chaque fin d'actualisation,
// `ok` indique si un épisode à jour a été publié.
export type PodcastRefreshResult = { id: number; ok: boolean };

type UseLatestPodcast = {
  state: LatestPodcastState;
  // Nouvel essai complet, avec l'état `loading` (après une erreur).
  reload: () => void;
  // Actualisation silencieuse : l'épisode affiché reste à l'écran pendant les
  // requêtes, et le reste en cas d'échec. Sans épisode affiché, équivaut à `reload`.
  refresh: () => void;
  refreshResult: PodcastRefreshResult | null;
};

// Charge le dernier épisode, puis cherche son MP3. Le résultat n'est publié qu'une
// fois les deux requêtes terminées. Elles partagent un contrôleur et un délai de
// 15 s. Pas de cache : seuls `reload` et `refresh` relancent les requêtes.
//
// L'actualisation est silencieuse pour que le lecteur du MP3 ne soit jamais
// démonté (repasser par `loading` le démonterait, et sa notification peut alors
// rester, voir `RefreshablePlayer`).
export function useLatestPodcast(): UseLatestPodcast {
  const [state, setState] = useState<LatestPodcastState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [refreshResult, setRefreshResult] = useState<PodcastRefreshResult | null>(null);
  // Le prochain chargement est une actualisation silencieuse.
  const silentNext = useRef(false);
  // Un épisode est affiché, et son MP3 (null s'il n'y en a pas).
  const hasShownEpisode = useRef(false);
  const shownAudioUrl = useRef<string | null>(null);

  useEffect(() => {
    const silent = silentNext.current;
    silentNext.current = false;

    const controller = new AbortController();
    // Distingue le délai dépassé de l'annulation (démontage ou nouvel essai).
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, WORDPRESS_TIMEOUT_MS);

    async function getJson(url: string): Promise<unknown> {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    }

    function cause(error: unknown): string {
      if (timedOut) return `délai de ${WORDPRESS_TIMEOUT_MS / 1000} s dépassé`;
      return error instanceof Error ? error.message : String(error);
    }

    // Fin d'une actualisation silencieuse en échec : l'épisode affiché reste.
    function keepShown(reason: string) {
      console.info(`API WordPress : actualisation du podcast sans effet (${reason})`);
      setRefreshResult((previous) => ({ id: (previous?.id ?? 0) + 1, ok: false }));
    }

    async function load() {
      if (!silent) setState({ status: 'loading' });

      try {
        const episode = parsePodcastEpisode(await getJson(LATEST_PODCAST_URL));
        if (controller.signal.aborted) return;
        if (!episode) {
          console.info('API WordPress : réponse reçue mais aucun épisode exploitable');
          if (silent) {
            keepShown('aucun épisode exploitable');
            return;
          }
          setState({ status: 'error', message: 'Aucun épisode disponible pour le moment.' });
          return;
        }

        const audioUrl = parseAudioUrl(await getJson(podcastAudioUrl(episode.id)));
        if (controller.signal.aborted) return;
        if (!audioUrl) {
          console.info(`API WordPress : aucun MP3 exploitable pour l’épisode ${episode.id}`);
          // Publier un épisode sans MP3 démonterait le lecteur de l'épisode affiché.
          if (silent && shownAudioUrl.current !== null) {
            keepShown('nouvel épisode sans MP3, épisode affiché conservé');
            return;
          }
        }
        hasShownEpisode.current = true;
        shownAudioUrl.current = audioUrl;
        setState({ status: 'success', episode, audioUrl });
        if (silent) {
          setRefreshResult((previous) => ({ id: (previous?.id ?? 0) + 1, ok: true }));
        }
      } catch (error) {
        // Annulation par le démontage ou un nouvel essai : réponse ignorée.
        if (controller.signal.aborted && !timedOut) return;
        // `console.info` : visible dans le terminal de Metro, sans bandeau LogBox.
        console.info('API WordPress : échec du chargement du podcast', cause(error));
        if (silent) {
          keepShown('échec des requêtes');
          return;
        }
        setState({
          status: 'error',
          message: 'Impossible de charger le dernier podcast. Vérifiez votre connexion.',
        });
      } finally {
        clearTimeout(timer);
      }
    }

    load();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  // Silencieuse seulement si un épisode est affiché. Une fois affiché, un épisode
  // n'est plus jamais retiré (une actualisation en échec le garde).
  const refresh = useCallback(() => {
    silentNext.current = hasShownEpisode.current;
    setAttempt((n) => n + 1);
  }, []);

  return { state, reload, refresh, refreshResult };
}
