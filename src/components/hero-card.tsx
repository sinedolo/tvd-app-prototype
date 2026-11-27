import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Radius, Spacing } from '@/constants/theme';

type HeroCardProps = {
  title: string;
  // Lignes de petit texte sous le titre (devise, titre d'un contenu, date).
  lines?: string[];
  // `display` : grand titre de l'accueil ; `heading` : titre des autres écrans.
  variant?: 'display' | 'heading';
};

// Carte héro : bandeau `primary` en haut d'un écran, titre et lignes en blanc.
export function HeroCard({ title, lines = [], variant = 'heading' }: HeroCardProps) {
  return (
    <View style={[styles.card, variant === 'display' && styles.cardDisplay]}>
      <ThemedText type={variant} themeColor="onPrimary" accessibilityRole="header">
        {title}
      </ThemedText>
      {lines.length > 0 && (
        <View style={[styles.lines, variant === 'display' && styles.linesDisplay]}>
          {lines.map((line, index) => (
            <ThemedText key={index} type="caption" themeColor="onPrimary">
              {line}
            </ThemedText>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    backgroundColor: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderRadius: Radius.card,
  },
  cardDisplay: {
    paddingVertical: Spacing.four,
  },
  lines: {
    marginTop: Spacing.two,
    gap: Spacing.one,
  },
  linesDisplay: {
    marginTop: Spacing.three,
  },
});
