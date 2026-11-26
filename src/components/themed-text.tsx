import { Text, type TextProps } from 'react-native';

import { Colors, Typography, type ColorRole } from '@/constants/theme';

// Anciens types, gardés le temps du lot 10 : retirés quand plus aucun écran ne
// s'en sert.
const LegacyTypes = {
  subtitle: { ...Typography.heading },
  linkPrimary: { ...Typography.smallBold, color: Colors.primary },
} as const;

const TextTypes = { ...Typography, ...LegacyTypes };

export type ThemedTextProps = TextProps & {
  type?: keyof typeof TextTypes;
  themeColor?: ColorRole;
};

// Texte aux couleurs et tailles des jetons de design (`src/constants/theme.ts`).
export function ThemedText({ style, type = 'body', themeColor, ...rest }: ThemedTextProps) {
  return (
    <Text style={[{ color: Colors[themeColor ?? 'text'] }, TextTypes[type], style]} {...rest} />
  );
}
