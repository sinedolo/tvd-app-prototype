import { DarkTheme, DefaultTheme, Tabs, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { PlaybackCoordinatorProvider } from '@/components/playback-coordinator';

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

// Masque le bouton d'un onglet sans masquer l'écran. Ne pas utiliser
// `href: null` : au SDK 58, il marque l'écran comme caché, et Expo Router
// redirige alors vers l'accueil toute navigation vers cet écran.
const withoutTabButton = { tabBarItemStyle: { display: 'none' } } as const;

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
          <Tabs.Screen name="index" options={{ title: 'Accueil', headerTitle: 'TV Découverte' }} />
          <Tabs.Screen name="tv" options={{ title: 'TV', headerTitle: 'TV en direct' }} />
          <Tabs.Screen name="radio" options={{ title: 'Radio' }} />
          <Tabs.Screen name="video" options={{ ...withoutTabButton, title: 'Dernière vidéo' }} />
          <Tabs.Screen name="podcast" options={{ ...withoutTabButton, title: 'Dernier podcast' }} />
          <Tabs.Screen name="article" options={{ ...withoutTabButton, title: 'Dernier article' }} />
        </Tabs>
      </PlaybackCoordinatorProvider>
    </ThemeProvider>
  );
}
