import { Host, Slider } from '@expo/ui/jetpack-compose';
import { semantics } from '@expo/ui/jetpack-compose/modifiers';
import { StyleSheet } from 'react-native';

// Import de type seulement, effacé à la compilation : il ne renvoie pas vers ce
// fichier à l'exécution.
import type { SeekSliderProps } from '@/components/seek-slider';
import { Colors } from '@/constants/theme';

// Couleurs du curseur, fixées pour la palette unique : sans elles, Material 3
// suivrait le thème et le fond d'écran du téléphone (Material You).
const SLIDER_COLORS = {
  thumbColor: Colors.primary,
  activeTrackColor: Colors.primary,
  inactiveTrackColor: Colors.tileBorder,
  disabledThumbColor: Colors.tileBorder,
  disabledActiveTrackColor: Colors.tileBorder,
  disabledInactiveTrackColor: Colors.tileBorder,
};

// Curseur de position (Android) : `Slider` Material 3 d'`@expo/ui/jetpack-compose`,
// dans le `Host` obligatoire. Choisi plutôt que `@expo/ui/community/slider`, qui
// n'a pas de signal de relâchement au SDK 58 (`onSlidingComplete` « not yet
// supported », documentation consultée le 30.11.2026) ; ici,
// `onValueChangeFinished` le donne.
export function SeekSlider({
  value,
  max,
  disabled,
  onChange,
  onRelease,
  accessibilityLabel,
}: SeekSliderProps) {
  return (
    <Host matchContents={{ vertical: true }} colorScheme="light" style={styles.host}>
      <Slider
        value={value}
        min={0}
        max={max}
        enabled={!disabled}
        colors={SLIDER_COLORS}
        onValueChange={onChange}
        onValueChangeFinished={onRelease}
        modifiers={[semantics({ contentDescription: accessibilityLabel })]}
      />
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
  },
});
