// Fonctions qu'un lecteur expose à son écran par une `ref` (`useImperativeHandle`).
//
// `refresh` recharge la source dans le même lecteur : s'il jouait, il reprend
// seul (au direct pour un flux continu, au début pour un fichier) ; sinon, il
// attend Lecture. Le lecteur n'est jamais recréé : au SDK 58, libérer un lecteur
// qui a eu une notification peut laisser cette notification à l'écran
// (constaté pour expo-video le 23.11.2026, voir CLAUDE.md).
export type RefreshablePlayer = {
  refresh: () => void;
};
