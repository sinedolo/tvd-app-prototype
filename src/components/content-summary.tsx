import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing, Typography } from '@/constants/theme';

// Nombre de lignes au plus : titre, puis date.
const TITLE_LINES = 2;
const DATE_LINES = 1;

type ContentSummaryProps = {
  // Absent pendant le chargement et en erreur : la place reste réservée.
  title?: string;
  date?: string;
};

// Titre et date d'un contenu dans une carte. La hauteur est réservée (deux lignes
// de titre, une de date) dès le premier affichage, pour que l'arrivée des données
// ne déplace pas les blocs voisins (l'écran répartit ses blocs sur la hauteur).
//
// Sur Android, l'interligne des textes grandit avec la taille de police du
// téléphone (conversion en SP, code de React Native lu) : la hauteur réservée est
// multipliée par `fontScale`. La taille d'affichage agit de même sur les textes
// et sur cette hauteur, en dp : rien à corriger.
export function ContentSummary({ title, date }: ContentSummaryProps) {
  const { fontScale } = useWindowDimensions();
  const minHeight =
    (TITLE_LINES * Typography.small.lineHeight + DATE_LINES * Typography.caption.lineHeight) *
      fontScale +
    Spacing.one;

  return (
    <View style={[styles.summary, { minHeight }]}>
      {title !== undefined && (
        <ThemedText type="small" numberOfLines={TITLE_LINES} ellipsizeMode="tail">
          {title}
        </ThemedText>
      )}
      {date !== undefined && (
        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={DATE_LINES}>
          {date}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  summary: {
    gap: Spacing.one,
  },
});
