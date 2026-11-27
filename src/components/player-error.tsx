import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Palette, Pressed, Radius, Spacing } from '@/constants/theme';

type PlayerErrorProps = {
  message: string;
  onRetry: () => void;
  // Lecteur audio : cadre de hauteur réduite, aux couleurs de la palette, au
  // lieu du cadre 16/9 noir des lecteurs vidéo.
  compact?: boolean;
};

// Zone d'erreur d'un lecteur : message court et « Réessayer », sur le même cadre
// 16/9 noir que le lecteur vidéo qu'elle remplace (ou compacte pour l'audio).
export function PlayerError({ message, onRetry, compact = false }: PlayerErrorProps) {
  return (
    <View style={[styles.container, compact && styles.compact]}>
      <ThemedText style={[styles.text, compact && styles.compactText]}>{message}</ThemedText>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          compact && styles.compactButton,
          pressed && Pressed,
        ]}
      >
        <ThemedText type="smallBold" style={[styles.text, compact && styles.compactButtonText]}>
          Réessayer
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: Palette.black,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.three,
    gap: Spacing.two,
  },
  compact: {
    aspectRatio: undefined,
    backgroundColor: Colors.surface,
    borderRadius: Radius.card,
  },
  // Fond noir : texte blanc, quel que soit le thème.
  text: {
    color: Palette.white,
    textAlign: 'center',
  },
  compactText: {
    color: Colors.text,
  },
  // Pilule à bordure blanche sur le fond noir des lecteurs vidéo.
  button: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderWidth: 1,
    borderColor: Palette.white,
    borderRadius: Radius.pill,
  },
  // Lecteur audio : pilule pleine `primary`, comme les autres boutons.
  compactButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.hairline,
  },
  compactButtonText: {
    color: Colors.onPrimary,
  },
});
