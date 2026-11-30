// Curseur de position d'un lecteur audio. Version par défaut (iOS, web) : rien
// n'est affiché. Sur Android, Metro choisit `seek-slider.android.tsx` (extension
// par plateforme), qui rend le `Slider` Jetpack Compose d'`@expo/ui`.
// À remplacer au feu vert iOS (Décision 04).

export type SeekSliderProps = {
  // Position affichée, en secondes.
  value: number;
  // Fin de la plage, en secondes (durée du fichier).
  max: number;
  disabled: boolean;
  // Appelé en continu pendant le glissement, avec la position du doigt.
  onChange: (seconds: number) => void;
  // Appelé au relâchement (sans valeur : la dernière reçue par `onChange` fait foi).
  onRelease: () => void;
  // Annonce de TalkBack.
  accessibilityLabel: string;
};

export function SeekSlider(_props: SeekSliderProps) {
  return null;
}
