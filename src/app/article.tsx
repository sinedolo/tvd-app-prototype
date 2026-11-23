import { RefreshControl, ScrollView } from 'react-native';

import { LatestArticle } from '@/components/latest-article';
import { ThemedView } from '@/components/themed-view';
import { screenStyles } from '@/constants/screen-styles';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

// Écran « Dernier article » (onglet masqué, ouvert depuis l'accueil).
export default function ArticleScreen() {
  const { refreshKey, refreshing, onRefresh, onSettled } = usePullToRefresh();
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <LatestArticle key={`article-${refreshKey}`} onSettled={onSettled} />
      </ScrollView>
    </ThemedView>
  );
}
