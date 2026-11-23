import { ScrollView } from 'react-native';

import { AudioPlayer } from '@/components/audio-player';
import { ThemedView } from '@/components/themed-view';
import { TEST_RADIO_URL } from '@/constants/audio-sources';
import { screenStyles } from '@/constants/screen-styles';

// Onglet Radio : le lecteur de la webradio, seul. Pas de « tirer pour actualiser » :
// il remonterait le lecteur et couperait le son.
export default function RadioScreen() {
  return (
    <ThemedView style={screenStyles.container}>
      <ScrollView contentContainerStyle={screenStyles.content}>
        <AudioPlayer source={TEST_RADIO_URL} title="Radio de test (Radio Mast)" live />
      </ScrollView>
    </ThemedView>
  );
}
