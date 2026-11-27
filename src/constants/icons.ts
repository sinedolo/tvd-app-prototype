import type { SymbolViewProps } from 'expo-symbols';

// Icônes de l'application, partagées par le pied de page, les tuiles et l'en-tête.
// `SymbolView` (expo-symbols) affiche un SF Symbol sur iOS et un Material Symbol
// sur Android et le web, d'où un nom par plateforme. Noms : application SF Symbols
// d'Apple et https://fonts.google.com/icons.
type IconName = SymbolViewProps['name'];

export const Icons = {
  home: { ios: 'house', android: 'home', web: 'home' },
  // Tuiles et onglets : les plus proches des icônes de la maquette (téléviseur,
  // clap de cinéma, poste de radio, casque, journal).
  tv: { ios: 'tv', android: 'tv', web: 'tv' },
  radio: { ios: 'radio', android: 'radio', web: 'radio' },
  video: { ios: 'movieclapper', android: 'movie', web: 'movie' },
  podcast: { ios: 'headphones', android: 'headphones', web: 'headphones' },
  article: { ios: 'newspaper', android: 'newspaper', web: 'newspaper' },
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
  forward: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  browser: { ios: 'safari', android: 'open_in_browser', web: 'open_in_browser' },
  pdf: { ios: 'doc.richtext', android: 'picture_as_pdf', web: 'picture_as_pdf' },
} as const satisfies Record<string, IconName>;
