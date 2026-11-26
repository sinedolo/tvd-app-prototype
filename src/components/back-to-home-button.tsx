import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, type ColorValue } from 'react-native';

import { Icons } from '@/constants/icons';
import { Pressed, Spacing } from '@/constants/theme';

type BackToHomeButtonProps = {
  // Couleur fournie par l'en-tête des onglets (`headerLeft`).
  tintColor?: ColorValue;
};

// Bouton retour de l'en-tête des écrans autres que l'accueil (TV, Radio et
// écrans de contenu) : revient à l'accueil. Un onglet n'a pas de bouton retour
// automatique, contrairement à une pile.
export function BackToHomeButton({ tintColor }: BackToHomeButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Retour à l'accueil"
      hitSlop={Spacing.two}
      onPress={() => router.navigate('/')}
      style={({ pressed }) => [styles.button, pressed && Pressed]}
    >
      <SymbolView name={Icons.back} tintColor={tintColor} size={24} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: Spacing.three,
  },
});
