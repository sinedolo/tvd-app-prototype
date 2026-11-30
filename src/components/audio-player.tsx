import {
  useAudioPlayer,
  useAudioPlayerStatus,
  type AudioPlayer as ExpoAudioPlayer,
} from 'expo-audio';
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { usePlaybackCoordinator } from '@/components/playback-coordinator';
import { PlayerError } from '@/components/player-error';
import type { RefreshablePlayer } from '@/components/refreshable-player';
import { SeekSlider } from '@/components/seek-slider';
import { ThemedText } from '@/components/themed-text';
import { NOTIFICATION_ARTIST } from '@/constants/notification';
import { Colors, Pressed, Radius, Spacing } from '@/constants/theme';

// Délai maximal d'attente sans réponse : chargement initial, ou déplacement dans
// le fichier (`seekTo`) qui ne se termine pas. Pas de minuteur pendant la lecture.
const LOADING_TIMEOUT_MS = 15_000;

// Saut des boutons de déplacement, en secondes.
const SKIP_SECONDS = 15;

// Flux continu : délai au-delà duquel une relance au direct non confirmée est
// abandonnée (son rétabli). À ajuster après essais.
const RELOAD_CONFIRM_TIMEOUT_MS = 5_000;

// Curseur : après le relâchement, la position du doigt reste affichée jusqu'à ce
// que le lecteur annonce une position à moins de `SEEK_SETTLE_TOLERANCE_S`, ou au
// plus `SEEK_SETTLE_TIMEOUT_MS`. Sur Android, `seekTo` répond sans attendre que
// la nouvelle position soit annoncée à JavaScript (code d'expo-audio lu) : sans
// cette attente, le pouce pourrait revenir brièvement à l'ancienne position.
const SEEK_SETTLE_TOLERANCE_S = 1;
const SEEK_SETTLE_TIMEOUT_MS = 2_000;

// Coupe ou rétablit le son. Hors du composant : le React Compiler interdit de
// modifier dans le composant l'objet renvoyé par un hook.
function setMuted(player: ExpoAudioPlayer, muted: boolean) {
  player.muted = muted;
}

type AudioPlayerProps = {
  // Adresse du flux ou du fichier audio.
  source: string;
  title: string;
  // Flux continu : pas de durée ni de déplacement, `currentTime` n'est pas utilisé.
  live?: boolean;
  // Permet à l'écran d'appeler `refresh` (tirer pour actualiser).
  ref?: Ref<RefreshablePlayer>;
};

// Secondes -> « m:ss » ou « h:mm:ss ».
function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

// Lecteur audio, qui continue en arrière-plan (mode audio réglé à la racine par le
// coordinateur). `useAudioPlayer` libère le lecteur natif au démontage ;
// « Réessayer » du parent passe par le remontage par clé.
export function AudioPlayer({ source, title, live = false, ref }: AudioPlayerProps) {
  // Source figée à la création : `useAudioPlayer` recrée le lecteur (donc le
  // libère) quand sa source change, et un lecteur libéré peut laisser sa
  // notification (voir `RefreshablePlayer`). Une nouvelle source (`source`) n'est
  // chargée, dans le même lecteur, que par `refresh`.
  const [initialSource] = useState(source);
  const player = useAudioPlayer(initialSource);
  // Source actuellement chargée dans le lecteur.
  const loadedSource = useRef(initialSource);
  const status = useAudioPlayerStatus(player);

  // Lecteur actuellement affiché sur l'écran verrouillé (et dans la notification).
  // Sur Android, cette activation est nécessaire pour que la lecture en arrière-plan
  // dure plus de quelques minutes.
  const lockScreenActive = useRef(false);

  const releaseLockScreen = useCallback(() => {
    if (!lockScreenActive.current) return;
    lockScreenActive.current = false;
    player.clearLockScreenControls();
  }, [player]);

  // Démarrage détecté sur l'état du lecteur (bouton de l'application ou commandes
  // de l'écran verrouillé) : les autres lecteurs se mettent en pause et rendent la
  // notification ; celui-ci la prend, avec le titre du lecteur, le nom de la chaîne
  // et sans image.
  const notifyStarted = usePlaybackCoordinator({
    pause: () => player.pause(),
    deactivate: releaseLockScreen,
  });
  // Flux continu (`live`) : après une pause, Lecture reprendrait là où le flux
  // s'était arrêté (en différé). On relance donc la source pour revenir au direct.
  // expo-audio (SDK 58) n'offre pas de retour au direct : mécanisme à remplacer si
  // une version future en propose un.
  // - `pausedSinceStart` : une pause a eu lieu depuis le dernier démarrage. Le son
  //   est coupé dès la pause : la reprise part en natif avant que ce code ne
  //   réagisse, l'ancien son reste ainsi inaudible jusqu'à la relance.
  // - `reloading` : relance en cours ; ses changements d'état ne comptent ni comme
  //   une pause ni comme un démarrage (pas de seconde mise en pause des autres).
  // - `sawUnload` : la nouvelle source a commencé à charger (`isLoaded` à false).
  // - `reloadTimer` : sécurité, si la relance n'est jamais confirmée.
  // - `countReloadAsStart` : la relance vient d'une actualisation ; sa
  //   confirmation compte comme un démarrage (passage par le coordinateur).
  const pausedSinceStart = useRef(false);
  const reloading = useRef(false);
  const sawUnload = useRef(false);
  const reloadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countReloadAsStart = useRef(false);

  // Fin de relance (confirmée, en erreur ou abandonnée) : son rétabli.
  const endReload = useCallback(() => {
    if (reloadTimer.current !== null) {
      clearTimeout(reloadTimer.current);
      reloadTimer.current = null;
    }
    reloading.current = false;
    sawUnload.current = false;
    countReloadAsStart.current = false;
    setMuted(player, false);
  }, [player]);

  // Relance au direct : nouvelle source dans le même lecteur, puis lecture.
  // Ses changements d'état sont ignorés jusqu'à la confirmation.
  const startLiveReload = useCallback(() => {
    reloading.current = true;
    sawUnload.current = false;
    reloadTimer.current = setTimeout(() => {
      reloadTimer.current = null;
      if (!reloading.current) return;
      console.info(`Audio « ${title} » : relance non confirmée, son rétabli`);
      endReload();
    }, RELOAD_CONFIRM_TIMEOUT_MS);
    player.replace(source);
    player.play();
  }, [player, source, title, endReload]);

  // Au démontage, aucun minuteur ne doit survivre.
  useEffect(
    () => () => {
      if (reloadTimer.current !== null) clearTimeout(reloadTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (reloading.current) return;
    if (!status.playing) {
      // Pause après un démarrage (une coupure réseau ne passe pas ici : pendant
      // une mise en mémoire tampon, expo-audio garde `playing` à true ; une erreur
      // est traitée par « Réessayer »).
      if (live && lockScreenActive.current && !status.error) {
        pausedSinceStart.current = true;
        setMuted(player, true);
      }
      return;
    }
    notifyStarted();
    if (!lockScreenActive.current) {
      lockScreenActive.current = true;
      player.setActiveForLockScreen(
        true,
        { title, artist: NOTIFICATION_ARTIST },
        { isLiveStream: live },
      );
    }
    if (!live || !pausedSinceStart.current) return;
    pausedSinceStart.current = false;
    console.info(`Audio « ${title} » : reprise après une pause, relance au direct`);
    startLiveReload();
  }, [status.playing, status.error, notifyStarted, player, title, live, startLiveReload]);

  // Relance confirmée : la nouvelle source a quitté puis retrouvé l'état chargé.
  // Après une actualisation, la reprise passe par le coordinateur, comme un appui
  // sur Lecture ; après une simple reprise, non (pas de seconde mise en pause).
  useEffect(() => {
    if (!reloading.current) return;
    if (!status.isLoaded) {
      sawUnload.current = true;
      return;
    }
    if (!sawUnload.current) return;
    const countAsStart = countReloadAsStart.current;
    endReload();
    if (countAsStart) notifyStarted();
  }, [status.isLoaded, endReload, notifyStarted]);

  // Au démontage (tirer vers le bas, « Réessayer » du parent), la notification
  // d'un lecteur actif est libérée explicitement. `useAudioPlayer` ne libère le
  // lecteur natif qu'après ces nettoyages : l'appel reste possible ici.
  useEffect(
    () => () => {
      try {
        releaseLockScreen();
      } catch (error) {
        console.info(`Audio « ${title} » : échec de la libération de la notification`, error);
      }
    },
    [releaseLockScreen, title],
  );

  // `stalled` : attente trop longue. `attempt` relance le minuteur même si l'état
  // du lecteur ne change pas d'un essai à l'autre. `seeking` : déplacement en cours.
  const [stalled, setStalled] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [seeking, setSeeking] = useState(false);

  const hasError = Boolean(status.error) || stalled;

  // Journalise la cause d'une erreur signalée par le lecteur. Une relance au direct
  // en échec (erreur ou attente trop longue) se termine ici : son rétabli, puis
  // message d'erreur et « Réessayer ».
  useEffect(() => {
    if (status.error) {
      console.info(`Audio « ${title} » : erreur du lecteur`, status.error);
    }
    if (hasError && reloading.current) endReload();
  }, [status.error, hasError, title, endReload]);

  // Minuteur : seulement tant que le chargement initial n'est pas terminé ou
  // qu'un déplacement n'a pas reçu de réponse. Une mise en mémoire tampon pendant
  // la lecture n'est jamais traitée comme une erreur.
  useEffect(() => {
    if (hasError) return;
    if (status.isLoaded && !seeking) return;
    const timer = setTimeout(() => {
      console.info(
        `Audio « ${title} » : ${seeking ? 'déplacement' : 'chargement'} sans réponse depuis plus de ${LOADING_TIMEOUT_MS / 1000} s`,
      );
      setStalled(true);
    }, LOADING_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [hasError, status.isLoaded, seeking, attempt, title]);

  // Renvoie false si le déplacement a échoué.
  const seekTo = async (seconds: number): Promise<boolean> => {
    setSeeking(true);
    try {
      await player.seekTo(seconds);
      return true;
    } catch (error) {
      console.info(`Audio « ${title} » : échec du déplacement`, error);
      return false;
    } finally {
      setSeeking(false);
    }
  };

  // Curseur (fichier seulement). `dragValue` : position du doigt, affichée à la
  // place de celle du lecteur pendant le glissement, puis jusqu'à confirmation
  // (voir `SEEK_SETTLE_TIMEOUT_MS`). `dragValueRef` : la même valeur, lisible au
  // relâchement, qui ne transmet pas de valeur et peut précéder le rendu suivant.
  // `stopSettle` : arrête l'attente de confirmation en cours.
  const [dragValue, setDragValue] = useState<number | null>(null);
  const dragValueRef = useRef<number | null>(null);
  const stopSettle = useRef<(() => void) | null>(null);

  const endDrag = useCallback(() => {
    stopSettle.current?.();
    stopSettle.current = null;
    dragValueRef.current = null;
    setDragValue(null);
  }, []);

  // Au démontage, ni minuteur ni abonnement ne doivent survivre.
  useEffect(() => () => stopSettle.current?.(), []);

  const onSliderChange = (seconds: number) => {
    // Nouveau glissement pendant une attente de confirmation : elle est abandonnée.
    stopSettle.current?.();
    stopSettle.current = null;
    dragValueRef.current = seconds;
    setDragValue(seconds);
  };

  // Relâchement : déplacement par le même chemin que ±15 s. L'abonnement est pris
  // avant `seekTo`, pour ne pas manquer l'annonce de la nouvelle position.
  const onSliderRelease = () => {
    const target = dragValueRef.current;
    if (target === null) return;
    stopSettle.current?.();
    const subscription = player.addListener('playbackStatusUpdate', (update) => {
      if (Math.abs(update.currentTime - target) < SEEK_SETTLE_TOLERANCE_S) endDrag();
    });
    const timer = setTimeout(() => {
      console.info(
        `Audio « ${title} » : position du curseur non confirmée après ${SEEK_SETTLE_TIMEOUT_MS / 1000} s`,
      );
      endDrag();
    }, SEEK_SETTLE_TIMEOUT_MS);
    stopSettle.current = () => {
      clearTimeout(timer);
      subscription.remove();
    };
    void seekTo(target).then((ok) => {
      if (!ok) endDrag();
    });
  };

  const seekBy = (delta: number) => {
    const target = Math.min(Math.max(status.currentTime + delta, 0), status.duration);
    void seekTo(target);
  };

  // En fin de fichier le lecteur reste en pause : retour au début avant de relancer.
  const atEnd = !live && status.duration > 0 && status.currentTime >= status.duration - 0.5;

  const togglePlay = async () => {
    if (status.playing) {
      player.pause();
      return;
    }
    if (atEnd) await seekTo(0);
    player.play();
  };

  // Aucun rechargement automatique : on remplace la source à la demande.
  // Le démarrage qui suit passe par le chemin normal (un seul `notifyStarted`).
  const retry = () => {
    setStalled(false);
    setSeeking(false);
    endDrag();
    setAttempt(0);
    pausedSinceStart.current = false;
    endReload();
    loadedSource.current = source;
    player.replace(source);
    player.play();
  };

  // Actualisation (tirer vers le bas), toujours dans le même lecteur, jamais dans
  // un nouveau (voir `RefreshablePlayer`). Flux continu : en lecture, relance au
  // direct ; à l'arrêt, rechargement, puis attente de Lecture. Fichier : retour
  // au début (même épisode) ou nouvelle source (nouvel épisode) ; il continue
  // s'il jouait, sinon il attend Lecture.
  const refresh = () => {
    const wasPlaying = player.playing;
    console.info(
      `Audio « ${title} » : actualisation (lecteur ${wasPlaying ? 'en lecture' : "à l'arrêt"}, état affiché ${status.playing ? 'lecture' : 'pause'})`,
    );
    setStalled(false);
    setSeeking(false);
    endDrag();
    setAttempt(0);
    pausedSinceStart.current = false;
    endReload();
    if (live) {
      if (wasPlaying) {
        startLiveReload();
        countReloadAsStart.current = true;
      } else {
        player.replace(source);
      }
      return;
    }
    // Fichier, même épisode : retour au début sans recharger. Un `replace`
    // retéléchargerait le fichier ; sur le Pixel, après un changement de réseau,
    // le lecteur est resté à l'arrêt au début (23.11.2026). En lecture, il
    // continue depuis le début ; à l'arrêt, il attend Lecture.
    if (source === loadedSource.current) {
      void seekTo(0);
      return;
    }
    // Nouvel épisode : nouvelle source dans le même lecteur, et titre de la
    // notification mis à jour.
    loadedSource.current = source;
    if (lockScreenActive.current) {
      player.updateLockScreenMetadata({ title, artist: NOTIFICATION_ARTIST });
    }
    player.replace(source);
    if (wasPlaying) player.play();
  };

  useImperativeHandle(ref, () => ({ refresh }));

  let stateLabel = 'En pause';
  if (!status.isLoaded) stateLabel = 'Chargement…';
  else if (status.isBuffering) stateLabel = 'Mise en mémoire…';
  else if (status.playing) stateLabel = 'Lecture';

  // Curseur désactivé tant que la durée est inconnue ; plage 0..1 en attendant
  // (une plage vide 0..0 est évitée côté Compose).
  const sliderDisabled = !status.isLoaded || !(status.duration > 0);
  const sliderMax = sliderDisabled ? 1 : status.duration;
  const sliderValue = sliderDisabled
    ? 0
    : Math.min(Math.max(dragValue ?? status.currentTime, 0), sliderMax);

  return (
    <View style={styles.container}>
      <ThemedText type="smallBold">{title}</ThemedText>
      {hasError ? (
        <PlayerError compact message="Impossible de lire ce son." onRetry={retry} />
      ) : (
        <View style={styles.panel}>
          <ThemedText type="small">
            {stateLabel}
            {live
              ? ' · Flux continu'
              : ` · ${formatTime(status.currentTime)} / ${formatTime(status.duration)}`}
          </ThemedText>
          {!live && (
            <SeekSlider
              value={sliderValue}
              max={sliderMax}
              disabled={sliderDisabled}
              onChange={onSliderChange}
              onRelease={onSliderRelease}
              accessibilityLabel="Position dans l'épisode"
            />
          )}
          <View style={styles.controls}>
            {!live && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Reculer de ${SKIP_SECONDS} secondes`}
                disabled={!status.isLoaded}
                onPress={() => seekBy(-SKIP_SECONDS)}
                style={({ pressed }) => [
                  styles.button,
                  pressed && Pressed,
                  !status.isLoaded && styles.disabled,
                ]}
              >
                <ThemedText type="smallBold">−{SKIP_SECONDS} s</ThemedText>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={togglePlay}
              style={({ pressed }) => [styles.button, styles.playButton, pressed && Pressed]}
            >
              <ThemedText type="smallBold" themeColor="onPrimary">
                {status.playing ? 'Pause' : 'Lecture'}
              </ThemedText>
            </Pressable>
            {!live && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Avancer de ${SKIP_SECONDS} secondes`}
                disabled={!status.isLoaded}
                onPress={() => seekBy(SKIP_SECONDS)}
                style={({ pressed }) => [
                  styles.button,
                  pressed && Pressed,
                  !status.isLoaded && styles.disabled,
                ]}
              >
                <ThemedText type="smallBold">+{SKIP_SECONDS} s</ThemedText>
              </Pressable>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
    gap: Spacing.two,
  },
  panel: {
    backgroundColor: Colors.surface,
    padding: Spacing.three,
    borderRadius: Radius.card,
    gap: Spacing.two,
  },
  controls: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  button: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  // Lecture/Pause : pilule pleine, texte blanc.
  playButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },
  disabled: {
    opacity: 0.4,
  },
});
