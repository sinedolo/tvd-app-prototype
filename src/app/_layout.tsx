import { DarkTheme, DefaultTheme, Tabs, ThemeProvider } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useColorScheme, type ColorValue } from 'react-native';

import { BackToHomeButton } from '@/components/back-to-home-button';
import { PlaybackCoordinatorProvider } from '@/components/playback-coordinator';
import { Icons } from '@/constants/icons';

// Mise en page racine : elle enveloppe tous les écrans de l'application.
// Le coordinateur de lecture est ici, à la racine : il sert tous les écrans.
//
// Navigation par onglets (pied de page) : Accueil, TV, Radio. Les écrans de
// contenu (vidéo, podcast, article) sont des onglets dont le bouton est masqué :
// pas d'entrée dans le pied de page, mais, comme tout onglet, ils restent montés
// une fois visités. C'est ce qui garantit que le son du direct, de la webradio et
// du podcast continue quand on change d'écran ; un écran empilé (`Stack`), lui,
// serait démonté au retour.
//
// Depuis le SDK 58, seuls les écrans déclarés ici apparaissent dans la navigation :
// toute nouvelle route doit avoir son `Tabs.Screen`.

// Options d'un écran de contenu. Le bouton de l'onglet est masqué sans masquer
// l'écran : ne pas utiliser `href: null`, qui, au SDK 58, marque l'écran comme
// caché, et Expo Router redirige alors vers l'accueil toute navigation vers cet
// écran. L'en-tête porte un bouton retour vers l'accueil.
const contentScreenOptions = {
  tabBarItemStyle: { display: 'none' },
  headerLeft: BackToHomeButton,
} as const;

// Icône d'un onglet du pied de page, aux couleur et taille fournies par la barre.
function tabIcon(name: SymbolViewProps['name']) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <SymbolView name={name} tintColor={color} size={size} />;
  };
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <PlaybackCoordinatorProvider>
        <Tabs
          // React Activity masquerait les onglets quittés en exécutant le nettoyage
          // de leurs effets, ce qui libérerait les lecteurs et couperait le son.
          // Désactivé par défaut au SDK 58 ; écrit ici pour ne pas en dépendre.
          activityEnabled={false}
          // Retour Android : vers l'accueil (premier écran déclaré), puis sortie de
          // l'application.
          backBehavior="firstRoute"
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Accueil',
              headerTitle: 'TV Découverte',
              tabBarIcon: tabIcon(Icons.home),
            }}
          />
          <Tabs.Screen
            name="tv"
            options={{
              title: 'TV',
              headerTitle: 'TV en direct',
              headerLeft: BackToHomeButton,
              tabBarIcon: tabIcon(Icons.tv),
            }}
          />
          <Tabs.Screen
            name="radio"
            options={{
              title: 'Radio',
              headerLeft: BackToHomeButton,
              tabBarIcon: tabIcon(Icons.radio),
            }}
          />
          <Tabs.Screen
            name="video"
            options={{ ...contentScreenOptions, title: 'Dernière vidéo' }}
          />
          <Tabs.Screen
            name="podcast"
            options={{ ...contentScreenOptions, title: 'Dernier podcast' }}
          />
          <Tabs.Screen
            name="article"
            options={{ ...contentScreenOptions, title: 'Dernier article' }}
          />
        </Tabs>
      </PlaybackCoordinatorProvider>
    </ThemeProvider>
  );
}
