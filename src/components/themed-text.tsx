import { Text, type TextProps } from 'react-native';

import { Colors, Typography, type ColorRole } from '@/constants/theme';

export type ThemedTextProps = TextProps & {
  type?: keyof typeof Typography;
  themeColor?: ColorRole;
};

// Texte aux couleurs et tailles des jetons de design (`src/constants/theme.ts`).
export function ThemedText({ style, type = 'body', themeColor, ...rest }: ThemedTextProps) {
  return (
    <Text style={[{ color: Colors[themeColor ?? 'text'] }, Typography[type], style]} {...rest} />
  );
}
