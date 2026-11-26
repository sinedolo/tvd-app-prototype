import { View, type ViewProps } from 'react-native';

import { Colors, type ColorRole } from '@/constants/theme';

export type ThemedViewProps = ViewProps & {
  type?: ColorRole;
};

// Vue au fond de la palette (`src/constants/theme.ts`), fond de page par défaut.
export function ThemedView({ style, type, ...otherProps }: ThemedViewProps) {
  return (
    <View style={[{ backgroundColor: Colors[type ?? 'background'] }, style]} {...otherProps} />
  );
}
