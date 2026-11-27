import { ScrollView, StyleSheet, View } from 'react-native';

import { HeroCard } from '@/components/hero-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Tile } from '@/components/tile';
import { BRAND_TAGLINE } from '@/constants/brand';
import { Icons } from '@/constants/icons';
import { screenStyles } from '@/constants/screen-styles';
import { Spacing } from '@/constants/theme';

// Accueil : en-tête de page, carte héro, puis grille de tuiles statiques. TV et
// Radio ouvrent les onglets ; les autres tuiles ouvrent un écran de contenu.
// Pas de « tirer pour actualiser » : rien n'est chargé ici. La barre d'en-tête
// des onglets reste, sans titre : le titre est dans la page.
export default function HomeScreen() {
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView contentContainerStyle={screenStyles.page}>
        <View style={styles.pageHeader}>
          <ThemedText type="caption">Prototype 1.0</ThemedText>
          <ThemedText type="title" accessibilityRole="header" style={styles.brand}>
            TV DÉCOUVERTE
          </ThemedText>
          <ThemedText type="small">Créativité et imagination</ThemedText>
        </View>
        <HeroCard
          variant="display"
          title="L’esprit d’ouverture et de découverte"
          lines={[BRAND_TAGLINE]}
        />
        <View style={styles.grid}>
          <Tile href="/tv" icon={Icons.tv} title="TV" subtitle="Direct TV" />
          <Tile href="/video" icon={Icons.video} title="VIDÉO" subtitle="Dernière vidéo publiée" />
          <Tile href="/radio" icon={Icons.radio} title="RADIO" subtitle="Webradio" />
          <Tile
            href="/podcast"
            icon={Icons.podcast}
            title="PODCAST"
            subtitle="Dernier podcast publié"
          />
          <Tile
            href="/article"
            icon={Icons.article}
            title="MAGAZINE"
            subtitle="Dernier article publié"
            wide
          />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  pageHeader: {
    alignItems: 'center',
    gap: Spacing.one,
  },
  // Titre de marque : graisse normale et lettres espacées, comme la maquette.
  brand: {
    fontWeight: 400,
    letterSpacing: 0.6,
    marginTop: Spacing.three,
  },
  // Tuiles en lignes qui passent à la ligne : deux par ligne, la dernière pleine largeur.
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
});
