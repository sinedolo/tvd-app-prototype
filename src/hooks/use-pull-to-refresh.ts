import { useCallback, useEffect, useState } from 'react';

// Durée maximale de l'indicateur de rafraîchissement : filet de sécurité si la fin
// du chargement n'est jamais signalée.
const REFRESH_TIMEOUT_MS = 15_000;

// « Tirer pour actualiser » d'un écran de contenu. Tirer vers le bas change
// `refreshKey` : les composants portant cette valeur dans leur `key` sont
// remontés, donc repartent de zéro (y compris depuis un état d'erreur).
// `onSettled` est à transmettre au composant qui signale la fin de son chargement ;
// le minuteur masque l'indicateur si ce signal n'arrive pas.
export function usePullToRefresh() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setRefreshKey((n) => n + 1);
  }, []);

  const onSettled = useCallback(() => setRefreshing(false), []);

  useEffect(() => {
    if (!refreshing) return;
    const timer = setTimeout(() => setRefreshing(false), REFRESH_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [refreshing]);

  return { refreshKey, refreshing, onRefresh, onSettled };
}
