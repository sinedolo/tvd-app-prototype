import { ScrollView, StyleSheet } from 'react-native';

import { HomeTile } from '@/components/home-tile';
import { ThemedView } from '@/components/themed-view';
import { Icons } from '@/constants/icons';
import { screenStyles } from '@/constants/screen-styles';
import { Spacing } from '@/constants/theme';

// Accueil : grille de tuiles statiques. Live et Webradio ouvrent les onglets TV et
// Radio ; les autres ouvrent un écran de contenu. Pas de « tirer pour actualiser » :
// rien n'est chargé ici.
export default function HomeScreen() {
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView contentContainerStyle={styles.grid}>
        <HomeTile href="/tv" icon={Icons.tv} title="Live" subtitle="Le direct TV" />
        <HomeTile href="/video" icon={Icons.video} title="Dernière vidéo" subtitle="Sur YouTube" />
        <HomeTile href="/radio" icon={Icons.radio} title="Webradio" subtitle="En continu" />
        <HomeTile
          href="/podcast"
          icon={Icons.podcast}
          title="Dernier podcast"
          subtitle="En audio et en vidéo"
        />
        <HomeTile
          href="/article"
          icon={Icons.article}
          title="Dernier article"
          subtitle="Le magazine"
          wide
        />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  // Tuiles en lignes qui passent à la ligne : deux par ligne, la dernière pleine largeur.
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    padding: Spacing.three,
  },
});
