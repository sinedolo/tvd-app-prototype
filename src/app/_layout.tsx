import { DefaultTheme, Tabs, ThemeProvider, type Theme } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Text, type ColorValue } from 'react-native';

import { BackToHomeButton } from '@/components/back-to-home-button';
import { PlaybackCoordinatorProvider } from '@/components/playback-coordinator';
import { Icons } from '@/constants/icons';
import { Colors, Typography } from '@/constants/theme';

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

// Palette unique : le thème de navigation est toujours le thème clair, aux
// couleurs de la palette, quel que soit le thème du téléphone.
const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
    card: Colors.background,
    text: Colors.text,
    border: Colors.hairline,
  },
};

// Options communes : en-tête au fond de la page, sans ombre, titre de 24 px en
// gras ; pied de page `primary`, onglet actif blanc et en demi-gras, onglets
// inactifs blancs à 85 %.
const screenOptions = {
  headerStyle: { backgroundColor: Colors.background },
  headerShadowVisible: false,
  headerTitleAlign: 'left',
  headerTitleStyle: { fontSize: Typography.title.fontSize, fontWeight: 700 },
  headerTintColor: Colors.text,
  sceneStyle: { backgroundColor: Colors.background },
  tabBarStyle: {
    backgroundColor: Colors.primary,
    borderTopColor: Colors.hairline,
    borderTopWidth: 2,
  },
  tabBarActiveTintColor: Colors.onPrimary,
  tabBarInactiveTintColor: Colors.tabInactive,
  tabBarLabel: TabLabel,
} as const;

// Libellé d'un onglet du pied de page : demi-gras pour l'onglet actif.
function TabLabel({
  focused,
  color,
  children,
}: {
  focused: boolean;
  color: ColorValue;
  children: string;
}) {
  return (
    <Text style={{ ...Typography.caption, color, fontWeight: focused ? 600 : 400 }}>
      {children}
    </Text>
  );
}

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
  return (
    <ThemeProvider value={navigationTheme}>
      {/* Texte foncé dans la barre d'état, sur le fond clair de la page. */}
      <StatusBar style="dark" />
      <PlaybackCoordinatorProvider>
        <Tabs
          // React Activity masquerait les onglets quittés en exécutant le nettoyage
          // de leurs effets, ce qui libérerait les lecteurs et couperait le son.
          // Désactivé par défaut au SDK 58 ; écrit ici pour ne pas en dépendre.
          activityEnabled={false}
          // Retour Android : vers l'accueil (premier écran déclaré), puis sortie de
          // l'application.
          backBehavior="firstRoute"
          screenOptions={screenOptions}
        >
          {/* `title` : libellé de l'onglet et nom de l'écran ; `headerTitle` : texte
              de l'en-tête. L'accueil porte son titre dans la page. */}
          <Tabs.Screen
            name="index"
            options={{
              title: 'Accueil',
              headerTitle: '',
              tabBarIcon: tabIcon(Icons.home),
            }}
          />
          <Tabs.Screen
            name="tv"
            options={{
              title: 'TV',
              headerTitle: 'TV',
              headerLeft: BackToHomeButton,
              tabBarIcon: tabIcon(Icons.tv),
            }}
          />
          <Tabs.Screen
            name="radio"
            options={{
              title: 'Radio',
              headerTitle: 'RADIO',
              headerLeft: BackToHomeButton,
              tabBarIcon: tabIcon(Icons.radio),
            }}
          />
          <Tabs.Screen
            name="video"
            options={{ ...contentScreenOptions, title: 'Vidéo', headerTitle: 'VIDÉO' }}
          />
          <Tabs.Screen
            name="podcast"
            options={{ ...contentScreenOptions, title: 'Podcast', headerTitle: 'PODCAST' }}
          />
          <Tabs.Screen
            name="article"
            options={{ ...contentScreenOptions, title: 'Magazine', headerTitle: 'MAGAZINE' }}
          />
        </Tabs>
      </PlaybackCoordinatorProvider>
    </ThemeProvider>
  );
}
