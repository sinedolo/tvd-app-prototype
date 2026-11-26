import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PillButton } from '@/components/pill-button';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

// États communs aux écrans de contenu (vidéo, podcast, article) : chargement, et
// erreur avec « Réessayer ».

export function ContentLoading() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={Colors.primary} />
      <ThemedText type="small">Chargement…</ThemedText>
    </View>
  );
}

type ContentErrorProps = {
  message: string;
  onRetry: () => void;
};

export function ContentError({ message, onRetry }: ContentErrorProps) {
  return (
    <View style={styles.error}>
      <ThemedText style={styles.centered}>{message}</ThemedText>
      <PillButton label="Réessayer" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
  },
  error: {
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
  },
  centered: {
    textAlign: 'center',
  },
});
