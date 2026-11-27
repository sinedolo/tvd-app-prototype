import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Radius, Spacing } from '@/constants/theme';

type ContentCardProps = {
  title?: string;
  children?: ReactNode;
};

// Carte de contenu : fond `surface`, bordure épaisse `primary`, titre
// `cardTitle` (contraste AA sur `surface`).
export function ContentCard({ title, children }: ContentCardProps) {
  return (
    <View style={styles.card}>
      {title !== undefined && (
        <ThemedText type="smallBold" themeColor="cardTitle" accessibilityRole="header">
          {title}
        </ThemedText>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
    padding: Spacing.four,
    backgroundColor: Colors.surface,
    borderWidth: 4,
    borderColor: Colors.primary,
    borderRadius: Radius.panel,
  },
});
