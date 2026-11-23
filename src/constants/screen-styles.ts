import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';

// Styles communs aux écrans. Les zones sûres sont gérées par l'en-tête (haut) et
// le pied de page (bas) des onglets : pas de `SafeAreaView` dans les écrans.
export const screenStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Marge verticale autour du contenu défilant.
  content: {
    paddingVertical: Spacing.three,
  },
  // Espacement entre deux blocs d'un même écran.
  section: {
    marginTop: Spacing.four,
  },
});
