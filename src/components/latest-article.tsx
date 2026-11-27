import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import { Image, Linking, StyleSheet, View } from 'react-native';

import { ContentCard } from '@/components/content-card';
import { ContentError, ContentLoading } from '@/components/content-state';
import { HeroCard } from '@/components/hero-card';
import { ThemedText } from '@/components/themed-text';
import { Tile } from '@/components/tile';
import { Icons } from '@/constants/icons';
import { Radius, Spacing } from '@/constants/theme';
import { useLatestArticle } from '@/hooks/use-latest-article';
import { formatDateFr } from '@/utils/format-date-fr';
import { isTrustedUrl } from '@/utils/trusted-url';

// Ouvre la page de l'article dans le navigateur intégré (onglet Chrome sur Android).
async function openArticle(url: string) {
  if (!isTrustedUrl(url)) {
    console.info('Adresse refusée (pas en HTTPS sur tvdecouverte.ch) :', url);
    return;
  }
  try {
    // Android : `createTask: false` ouvre l'onglet dans la même tâche que
    // l'application. Par défaut (`createTask: true` avec `useProxyActivity`), il
    // s'ouvre dans une tâche séparée, visible dans les récents, et la croix ne
    // ramenait pas à l'application dans Expo Go (constaté le 17.11.2026).
    // Source : docs.expo.dev/versions/v58.0.0/sdk/webbrowser, consultée le 17.11.2026.
    // Contrepartie : l'onglet peut se fermer si l'application passe en arrière-plan.
    await WebBrowser.openBrowserAsync(url, { createTask: false });
  } catch (error) {
    console.info('Ouverture de l’article impossible', error);
  }
}

// Ouvre le PDF par le système. Un seul endroit à changer si les tests montrent que
// `WebBrowser.openBrowserAsync` convient mieux.
async function openPdf(url: string) {
  if (!isTrustedUrl(url)) {
    console.info('Adresse refusée (pas en HTTPS sur tvdecouverte.ch) :', url);
    return;
  }
  try {
    await Linking.openURL(url);
  } catch (error) {
    console.info('Ouverture du PDF impossible', error);
  }
}

const HERO_TITLE = 'LE DERNIER ARTICLE PUBLIÉ';

type LatestArticleProps = {
  // Appelé quand le chargement de l'article se termine (succès ou erreur).
  onSettled?: () => void;
};

// Dernier article du magazine : héro, puis chargement, erreur avec « Réessayer »,
// ou aperçu : image, résumé dans une carte, tuile « NAVIGATEUR » et, seulement si
// un PDF a été trouvé, tuile « PDF ». Une fois l'article chargé, le héro porte
// son titre et sa date. Le fragment rend des blocs de l'écran, répartis sur la
// hauteur.
export function LatestArticle({ onSettled }: LatestArticleProps) {
  const { state, reload } = useLatestArticle();

  useEffect(() => {
    if (state.status !== 'loading') onSettled?.();
  }, [state.status, onSettled]);

  if (state.status === 'loading') {
    return (
      <>
        <HeroCard title={HERO_TITLE} />
        <ContentLoading />
      </>
    );
  }

  if (state.status === 'error') {
    return (
      <>
        <HeroCard title={HERO_TITLE} />
        <ContentError message={state.message} onRetry={reload} />
      </>
    );
  }

  const { article, pdfUrl } = state;
  // Résumé affiché seulement s'il reste du texte après retrait des espaces.
  const excerpt = article.excerpt.trim();
  return (
    <>
      <HeroCard
        title={HERO_TITLE}
        lines={[article.title, formatDateFr(new Date(article.publishedAt))]}
      />
      {article.image && (
        <Image
          source={{ uri: article.image.url }}
          style={[styles.image, { aspectRatio: article.image.width / article.image.height }]}
          resizeMode="cover"
          accessible={article.image.alt !== ''}
          accessibilityLabel={article.image.alt || undefined}
        />
      )}
      {excerpt !== '' && (
        <ContentCard>
          <ThemedText type="small" numberOfLines={5}>
            {excerpt}
          </ThemedText>
        </ContentCard>
      )}
      <View style={styles.tiles}>
        <Tile
          icon={Icons.browser}
          title="NAVIGATEUR"
          subtitle="Lire dans le navigateur"
          accessibilityLabel={`Lire l’article : ${article.title}`}
          onPress={() => openArticle(article.link)}
        />
        {pdfUrl && (
          <Tile
            icon={Icons.pdf}
            title="PDF"
            subtitle="Lire en PDF"
            accessibilityLabel={`Lire le PDF : ${article.title}`}
            onPress={() => openPdf(pdfUrl)}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    borderRadius: Radius.image,
  },
  // Une ou deux tuiles sur une seule ligne, sans retour à la ligne : les tuiles
  // en demi-largeur s'étirent (`flexGrow`) ; NAVIGATEUR seule occupe toute la
  // largeur, et se partage la ligne avec PDF quand il arrive. Aucun style ne
  // change à l'arrivée du PDF (seul un enfant s'ajoute) : passer NAVIGATEUR de
  // `wide` à la demi-largeur après le premier affichage laissait les tuiles l'une
  // sous l'autre (constaté sur le Pixel le 27.11.2026, cause non démontrée).
  tiles: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
});
