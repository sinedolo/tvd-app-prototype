import { Link } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { screenStyles } from '@/constants/screen-styles';
import { Spacing } from '@/constants/theme';

// Accueil (provisoire, phase 1) : liens vers chaque écran. Remplacé par la grille
// de tuiles à la phase 2.
export default function HomeScreen() {
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView contentContainerStyle={styles.list}>
        <Link href="/tv">
          <ThemedText type="linkPrimary">Live</ThemedText>
        </Link>
        <Link href="/video">
          <ThemedText type="linkPrimary">Dernière vidéo</ThemedText>
        </Link>
        <Link href="/radio">
          <ThemedText type="linkPrimary">Webradio</ThemedText>
        </Link>
        <Link href="/podcast">
          <ThemedText type="linkPrimary">Dernier podcast</ThemedText>
        </Link>
        <Link href="/article">
          <ThemedText type="linkPrimary">Dernier article</ThemedText>
        </Link>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
});
