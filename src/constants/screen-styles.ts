import { StyleSheet } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

// Styles communs aux écrans. Les zones sûres sont gérées par l'en-tête (haut) et
// le pied de page (bas) des onglets : pas de `SafeAreaView` dans les écrans.
export const screenStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Contenu défilant d'un écran, réparti sur toute la hauteur visible
  // (`contentContainerStyle` du `ScrollView`). `flexGrow: 1` étire le contenu à
  // la hauteur de l'écran ; `space-between` répartit l'espace libre entre les
  // blocs (le premier en haut, le dernier en bas) ; `gap` fixe l'écart minimal.
  // Si les blocs ne tiennent pas, le `ScrollView` défile.
  page: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  // Cadre d'un lecteur vidéo. À poser sur une vue sans `key` autour du lecteur.
  playerFrame: {
    borderWidth: 2,
    borderColor: Colors.frame,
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
