/**
 * Jetons de design de l'application : couleurs, typographie, rayons, ombres,
 * espacements. Les composants n'utilisent que ces valeurs, sans couleur ni taille
 * en dur (seule exception : le noir et le blanc des lecteurs vidéo).
 *
 * Palette unique : l'apparence est la même en thème clair et en thème sombre du
 * téléphone (thème de navigation et barre d'état forcés dans `src/app/_layout.tsx`).
 * Police système : aucune `fontFamily`.
 */

import '@/global.css';

import { Platform } from 'react-native';

// Couleurs brutes, d'après la maquette (palette TV Découverte).
export const Palette = {
  aliceBlue: '#dbe9ee',
  paleSky: '#c0d6df',
  blueSlate: '#4f6d7a',
  // Même teinte que `blueSlate`, plus foncée : contraste 4,70 sur `paleSky` et
  // 5,70 sur `aliceBlue` (WCAG AA, 4,5 pour un texte courant).
  blueSlateDeep: '#435c67',
  ink: '#171717',
  // Texte secondaire : contraste 5,18 sur `paleSky`, 6,29 sur `aliceBlue`.
  inkMuted: '#525252',
  white: '#ffffff',
  black: '#000000',
} as const;

// Couleurs par rôle.
export const Colors = {
  background: Palette.aliceBlue,
  text: Palette.ink,
  textSecondary: Palette.inkMuted,
  // Fond des tuiles et des cartes.
  surface: Palette.paleSky,
  // Héros, pilules, pastilles d'icône, pied de page.
  primary: Palette.blueSlate,
  // Texte et icônes sur `primary`.
  onPrimary: Palette.white,
  // Titre d'une carte, sur `surface`.
  cardTitle: Palette.blueSlateDeep,
  // Bordure des tuiles : `blueSlate` à 60 %.
  tileBorder: 'rgba(79, 109, 122, 0.6)',
  // Filets clairs : bordure des héros et des pilules, haut du pied de page.
  hairline: Palette.paleSky,
  // Cadre des lecteurs vidéo.
  frame: Palette.ink,
  // Onglet inactif du pied de page : blanc à 85 %, contraste 4,52 sur `primary`.
  tabInactive: 'rgba(255, 255, 255, 0.85)',
} as const;

export type ColorRole = keyof typeof Colors;

// Tailles de texte et interlignes (en dp), d'après l'échelle de la maquette.
export const Typography = {
  caption: { fontSize: 12, lineHeight: 16, fontWeight: 400 },
  small: { fontSize: 14, lineHeight: 20, fontWeight: 400 },
  smallBold: { fontSize: 14, lineHeight: 20, fontWeight: 700 },
  body: { fontSize: 16, lineHeight: 24, fontWeight: 400 },
  bodyBold: { fontSize: 16, lineHeight: 24, fontWeight: 700 },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: 700 },
  title: { fontSize: 24, lineHeight: 32, fontWeight: 700 },
  display: { fontSize: 24, lineHeight: 33, fontWeight: 600 },
} as const;

export const Radius = {
  image: 12,
  card: 16,
  panel: 24,
  pill: 9999,
} as const;

// Ombres, en syntaxe CSS de `boxShadow` (Nouvelle architecture, toujours active
// depuis le SDK 55 ; ombre externe à partir d'Android 9). Sources :
// reactnative.dev/docs/view-style-props et docs.expo.dev/guides/new-architecture,
// consultées le 26.11.2026.
export const Shadow = {
  pill: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
} as const;

// Style « appuyé », le même pour tout ce qui se touche.
export const Pressed = { opacity: 0.7 } as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
