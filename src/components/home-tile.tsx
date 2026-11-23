import { Link, type Href } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type HomeTileProps = {
  href: Href;
  icon: SymbolViewProps['name'];
  title: string;
  subtitle: string;
  // Tuile sur toute la largeur de la grille (sinon, une demi-largeur).
  wide?: boolean;
};

// Tuile de l'accueil : icône, libellé et sous-titre, qui ouvre un écran.
// `Link asChild` transmet la navigation au `Pressable`, qui gère l'appui.
export function HomeTile({ href, icon, title, subtitle, wide = false }: HomeTileProps) {
  const theme = useTheme();
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.tile,
          wide && styles.wide,
          { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
        ]}
      >
        <SymbolView name={icon} tintColor={theme.text} size={32} />
        <View style={styles.text}>
          <ThemedText type="smallBold">{title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  // Demi-largeur : deux tuiles par ligne, séparées par l'écart de la grille.
  tile: {
    flexBasis: '45%',
    flexGrow: 1,
    minHeight: 120,
    padding: Spacing.three,
    gap: Spacing.two,
    borderRadius: Spacing.three,
    justifyContent: 'space-between',
  },
  wide: {
    flexBasis: '100%',
  },
  text: {
    gap: Spacing.half,
  },
});
