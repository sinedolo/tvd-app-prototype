import { Link, type Href } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View, type PressableStateCallbackType } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Pressed, Radius, Spacing } from '@/constants/theme';

type TileProps = {
  icon: SymbolViewProps['name'];
  title: string;
  subtitle: string;
  // Tuile sur toute la largeur de la grille (sinon, une demi-largeur).
  wide?: boolean;
  // Annonce du lecteur d'écran ; par défaut, le libellé et le sous-libellé.
  accessibilityLabel?: string;
} & ({ href: Href; onPress?: never } | { onPress: () => void; href?: never });

// Tuile : pastille d'icône, libellé et sous-libellé. Avec `href`, elle ouvre un
// écran ; avec `onPress`, elle lance une action (ouvrir un PDF, par exemple).
//
// Le style du `Pressable` est un objet fixe, sans fonction ni tableau : sous
// `Link asChild`, le `Slot` d'Expo Router (Radix) fusionne les styles par
// décomposition d'objet, ce qui efface un style fonction (code d'`expo-router`
// 58.0.32 et de `@radix-ui/react-slot` lu le 26.11.2026). L'état « appuyé »
// passe donc par les enfants en fonction, sur la vue intérieure.
export function Tile({
  icon,
  title,
  subtitle,
  wide = false,
  accessibilityLabel,
  ...action
}: TileProps) {
  const label = accessibilityLabel ?? `${title}, ${subtitle}`;
  const body = ({ pressed }: PressableStateCallbackType) => (
    <View style={[styles.body, pressed && Pressed]}>
      <View style={styles.badge}>
        <SymbolView name={icon} tintColor={Colors.onPrimary} size={24} />
      </View>
      <View style={styles.text}>
        <ThemedText type="smallBold" style={styles.centered}>
          {title}
        </ThemedText>
        <ThemedText type="small" style={styles.centered}>
          {subtitle}
        </ThemedText>
      </View>
    </View>
  );
  const outer = wide ? styles.wide : styles.half;

  if (action.href !== undefined) {
    // `Link asChild` transmet la navigation au `Pressable`, qui gère l'appui.
    return (
      <Link href={action.href} asChild>
        <Pressable accessibilityRole="button" accessibilityLabel={label} style={outer}>
          {body}
        </Pressable>
      </Link>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={action.onPress}
      style={outer}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Demi-largeur : deux tuiles par ligne, séparées par l'écart de la grille.
  half: {
    flexBasis: '40%',
    flexGrow: 1,
  },
  wide: {
    flexBasis: '100%',
  },
  body: {
    minHeight: 144,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.tileBorder,
    borderRadius: Radius.card,
  },
  badge: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: Radius.image,
  },
  text: {
    alignItems: 'center',
  },
  centered: {
    textAlign: 'center',
  },
});
