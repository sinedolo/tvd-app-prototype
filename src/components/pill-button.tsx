import { Link, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View, type PressableStateCallbackType } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icons } from '@/constants/icons';
import { Colors, Pressed, Radius, Shadow, Spacing } from '@/constants/theme';

type PillButtonProps = {
  label: string;
  // Flèche après le libellé (pilules de navigation).
  showArrow?: boolean;
  // Annonce du lecteur d'écran ; par défaut, le libellé.
  accessibilityLabel?: string;
} & ({ href: Href; onPress?: never } | { onPress: () => void; href?: never });

// Bouton pilule : ouvre un écran (`href`) ou lance une action (`onPress`).
//
// Comme pour `Tile`, le style du `Pressable` est un objet fixe : sous
// `Link asChild`, un style fonction serait effacé par la fusion des styles du
// `Slot` d'Expo Router. L'apparence et l'état « appuyé » sont sur la vue
// intérieure.
export function PillButton({
  label,
  showArrow = false,
  accessibilityLabel,
  ...action
}: PillButtonProps) {
  const body = ({ pressed }: PressableStateCallbackType) => (
    <View style={[styles.pill, pressed && Pressed]}>
      <ThemedText type="bodyBold" themeColor="onPrimary">
        {label}
      </ThemedText>
      {showArrow && <SymbolView name={Icons.forward} tintColor={Colors.onPrimary} size={24} />}
    </View>
  );
  const a11yLabel = accessibilityLabel ?? label;

  if (action.href !== undefined) {
    return (
      <Link href={action.href} asChild>
        <Pressable accessibilityRole="button" accessibilityLabel={a11yLabel} style={styles.outer}>
          {body}
        </Pressable>
      </Link>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      onPress={action.onPress}
      style={styles.outer}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignSelf: 'stretch',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    backgroundColor: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderRadius: Radius.pill,
    boxShadow: Shadow.pill,
  },
});
