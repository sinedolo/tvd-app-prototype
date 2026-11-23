import { ScrollView } from 'react-native';

import { LivePlayer } from '@/components/live-player';
import { ThemedView } from '@/components/themed-view';
import { screenStyles } from '@/constants/screen-styles';

// Onglet TV : le lecteur du direct, seul. Pas de « tirer pour actualiser » : il
// remonterait le lecteur et couperait le son.
export default function TvScreen() {
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView>
        <LivePlayer />
      </ScrollView>
    </ThemedView>
  );
}
