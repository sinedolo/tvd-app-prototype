import { useCallback, useEffect, useState } from 'react';

// Durée maximale de l'indicateur de rafraîchissement : filet de sécurité si la fin
// du chargement n'est jamais signalée.
const REFRESH_TIMEOUT_MS = 15_000;

type PullToRefreshOptions = {
  // Pour un écran sans signal de fin de chargement (lecteurs du direct et de la
  // webradio, qui affichent leur propre chargement) : l'indicateur disparaît dès
  // le relâchement. `RefreshControl` est contrôlé : si `refreshing` reste à false,
  // React Native le remet aussitôt à false côté natif.
  settleImmediately?: boolean;
};

// « Tirer pour actualiser » d'un écran. Tirer vers le bas change `refreshKey` :
// les composants portant cette valeur dans leur `key` sont remontés, donc
// repartent de zéro (y compris depuis un état d'erreur). Jamais de `key` sur un
// lecteur qui peut avoir une notification : il serait libéré, et sa notification
// peut rester (voir `RefreshablePlayer`) ; on appelle son `refresh` à la place.
// `onSettled` est à transmettre au composant qui signale la fin de son chargement ;
// le minuteur masque l'indicateur si ce signal n'arrive pas.
export function usePullToRefresh({ settleImmediately = false }: PullToRefreshOptions = {}) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    if (!settleImmediately) setRefreshing(true);
    setRefreshKey((n) => n + 1);
  }, [settleImmediately]);

  const onSettled = useCallback(() => setRefreshing(false), []);

  useEffect(() => {
    if (!refreshing) return;
    const timer = setTimeout(() => setRefreshing(false), REFRESH_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [refreshing]);

  return { refreshKey, refreshing, onRefresh, onSettled };
}
