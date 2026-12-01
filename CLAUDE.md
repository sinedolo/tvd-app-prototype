@AGENTS.md

# tvd-app-prototype

Application mobile React Native + Expo, développée seul, destinée à un public
francophone. Android d'abord (Pixel 6 Pro et émulateur), iOS différé jusqu'au feu vert (Décision 04).
Fonctionnalités et destination de publication non définies.

Ce fichier est la seule copie faisant foi des conventions applicables au code.
Il complète `AGENTS.md`, fourni par Expo, qui ne se modifie pas : **en cas de
conflit, ce fichier prime.** En cas de divergence avec un document de décision,
signaler l'écart plutôt que de choisir.

## Accompagnement

- Le développeur vient du web (PHP/WordPress) et débute en JavaScript/TypeScript,
  React et développement mobile. Expliquer brièvement un concept nouveau avant de
  s'en servir.
- Répondre en français.
- Distinguer ce qui est vérifié de ce qui est supposé.

## Stack

- Expo SDK 58 (React Native 0.88, React 19.3), modèle `default`, TypeScript.
- Expo Router, racine `src/app/` ; React Compiler activé.
- Navigation par onglets JavaScript d'Expo Router (`Tabs`,
  `src/app/_layout.tsx`), lot 9 du 23.11.2026 : pied de page à 3 entrées
  (Accueil, TV, Radio) ; l'accueil est une grille de tuiles ; les écrans de
  contenu (`video`, `podcast`, `article`) s'ouvrent depuis les tuiles, sans
  entrée dans le pied de page. Règles dans « Navigation ».
- Icônes : `expo-symbols` (`src/constants/icons.ts`). Sur Android, `SymbolView`
  affiche une police Material Symbols chargée par `expo-font`, sans module
  natif, donc sans nouveau build (code d'`expo-symbols` 58.0.5 lu,
  documentation du SDK 58 consultée le 23.11.2026).
- Curseur de position du podcast : `Slider` d'`@expo/ui/jetpack-compose`, dans
  un `Host` (`src/components/seek-slider.android.tsx`), avec
  `onValueChangeFinished` au relâchement. Le curseur
  `@expo/ui/community/slider` n'a pas de signal de relâchement au SDK 58 :
  `onSlidingStart` et `onSlidingComplete` y sont « not yet supported »
  (documentation « Slider », drop-in replacements, SDK 58, consultée le
  30.11.2026). `@expo/ui` est en 58.0.30 dans le development build du
  30.11.2026 ; son module Compose a été constaté dans celui du 20.11.2026
  (Pixel, 30.11.2026).
- **Extensions par plateforme** : Metro choisit `nom.android.tsx` sur Android
  et `nom.tsx` ailleurs. TypeScript ne lit que `nom.tsx`, qui porte donc le
  type commun. `seek-slider.tsx` ne rend rien : **pas de curseur sur iOS ni sur
  le web**, à remplacer au feu vert iOS (Décision 04).
- Apparence : `StyleSheet` et jetons de design (`src/constants/theme.ts`), sans
  NativeWind ni bibliothèque de styles ; palette unique et police système
  (lot 10, 26 et 27.11.2026). Règles dans « Design ».
- Cible web gardée « en sommeil » (décision du 10.11.2026), avec
  `web.output: "single"` dans `app.json`. Aucun travail, test ni dépendance
  propres au web sans demande (hors contrôle d'affichage ponctuel, sur
  demande) ; le code reste couvert par lint et TypeScript. Pas de publication
  web. Ne pas revenir à `server` ou `static` sans décision.
- Lecteurs : `expo-video` pour le direct HLS ; pour YouTube,
  `react-native-youtube-bridge` (lecteur retenu le 16.11.2026), seul lecteur
  YouTube : la WebView simple a été retirée le 20.11.2026.
  `react-native-webview` reste installé (dépendance directe du projet).
- `expo-dev-client` est installé : le profil `development` d'EAS produit un
  development build (APK). Un build ne contient que les modules natifs installés
  **avant** sa construction : un paquet natif ajouté après la construction du
  build installé exige un nouveau build.
- Build installé sur le Pixel : le **build preview** du 01.12.2026 (commit
  `bc79194`, profil `preview`, APK autonome, sans Metro). Il a remplacé par-dessus
  (même identifiant Android, même keystore) le development build du 30.11.2026
  (commit `0514334`, empreinte EAS `7dd2e59`), qui contient notamment
  `expo-modules-core` 58.2.0, `@expo/ui` 58.0.30, `expo-video` 58.0.14,
  `expo-audio` 58.0.12 et `react-native-webview` 14.0.1. Pour reprendre le
  développement avec Metro, réinstaller l'APK d'un development build : celui du
  30.11.2026 tant que son artefact EAS est disponible, sinon en relancer un.
- Node : version fixée par `.nvmrc` (26), gestionnaire de paquets npm.
- EAS (Expo Application Services) pour les builds dans le cloud.

## Navigation

- **Chaque route de `src/app/` a son `Tabs.Screen`** : depuis le SDK 58, un
  écran non déclaré dans la mise en page n'apparaît pas dans la navigation
  (guide de migration 57 → 58, consulté le 23.11.2026).
- **Un écran sans entrée dans le pied de page** est un onglet dont le bouton
  est masqué (`tabBarItemStyle: { display: 'none' }`), **jamais
  `href: null`** : au SDK 58, `href: null` marque l'écran comme caché, et Expo
  Router renvoie vers l'accueil toute navigation vers lui (code
  d'`expo-router` 58.0.32 lu, constaté sur le Pixel le 23.11.2026). La
  documentation « Hiding a tab » ne reflète pas encore ce comportement.
- Supposé, non vérifié : un bouton masqué par `display: 'none'` pourrait
  rester annoncé par TalkBack. À vérifier avant une diffusion plus large.
- **Un écran qui joue du son est un onglet, jamais un écran empilé** : un
  onglet visité reste monté ; un écran empilé est démonté au retour, ce qui
  libérerait son lecteur.
- **`activityEnabled={false}` sur `Tabs`** : React Activity exécute le
  nettoyage des effets des écrans masqués (documentation « React Activity »,
  SDK 58), ce qui libérerait les lecteurs. Valeur déjà par défaut, écrite pour
  ne pas en dépendre.
- Retour Android : `backBehavior="firstRoute"` (vers l'accueil, puis sortie de
  l'application). Flèche de retour vers l'accueil (`BackToHomeButton`) dans
  l'en-tête de tous les écrans sauf l'accueil.
- Sur Android, les onglets quittés sont détachés de la fenêtre
  (`detachInactiveScreens`, `true` par défaut, code lu) sans être démontés.
  Établi (Pixel, 23.11.2026) : le son du direct, de la webradio et du podcast
  continue. Constaté, sans garantie : une vidéo YouTube se met alors en pause
  d'elle-même ; la pause explicite (« Lecture audio et vidéo ») reste la règle.
- Tirer pour actualiser (`usePullToRefresh`) : sur TV, Radio, vidéo, podcast et
  article, jamais sur l'accueil. `settleImmediately` pour les écrans sans
  signal de fin de chargement (TV et Radio, dont les lecteurs affichent leur
  propre chargement).

## Design

- **Jetons** dans `src/constants/theme.ts` : couleurs (`Palette`, et `Colors`
  par rôle), typographie (`Typography`), rayons (`Radius`), ombre (`Shadow`, en
  `boxShadow`) et style « appuyé » (`Pressed`). Aucune couleur ni taille en dur
  dans les composants, sauf le noir et le blanc des lecteurs vidéo et le voile
  du direct.
- **Palette unique** : même apparence quel que soit le thème du téléphone. Thème
  de navigation clair et barre d'état `dark` (`expo-status-bar`) forcés en
  JavaScript dans `src/app/_layout.tsx` ; aucun `useColorScheme`.
  `userInterfaceStyle: "light"` dans `app.json`, avec `expo-system-ui` (lot 12 ;
  configuration native, donc effet à partir du build suivant).
- **Police système** : aucune police chargée, aucune `fontFamily`.
- **Répartition sur la hauteur** : `contentContainerStyle={screenStyles.page}`
  (`flexGrow: 1`, `justifyContent: 'space-between'`, `gap`) sur le `ScrollView`
  existant de chaque écran. Les blocs occupent toute la hauteur ; le défilement
  n'intervient que si le contenu ne tient pas. Pas de marges fixes pour placer
  les blocs.
- **Hauteur réservée dans les cartes à données** (`ContentSummary`) : deux
  lignes de titre et une de date, aussi en chargement et en erreur. Calcul :
  `minHeight` à partir de `Typography` × `fontScale`. Sur Android, l'interligne
  suit la taille de police (conversion en SP, code de React Native 0.88 lu) ;
  la taille d'affichage agit de même sur les textes et sur cette hauteur.
  Raison : avec `space-between`, une carte qui grandit déplace le bloc voisin.
  Mesuré sur le Pixel (`onLayout`, 30.11.2026) : sans réservation, le lecteur
  remontait de 26 sur la TV et de 17,43 sur la Radio (deux fois par
  actualisation) ; avec réservation, l'écart est de 0,29 sur la TV et nul sur
  la Radio. Supposé, non vérifié : depuis Android 14, la mise à l'échelle non
  linéaire des polices laisserait un vide sous la date aux grandes tailles,
  sans déplacement.
- Limite de la carte « Le dernier podcast publié » (Radio) : `useLatestPodcast`
  cherche aussi le MP3. Si cette seconde requête échoue au premier chargement,
  le hook passe en erreur et la carte reste au libellé fixe, alors que
  l'épisode était trouvé. Accepté le 30.11.2026, hook inchangé.
- **Style « appuyé » unique** : `Pressed`, sur tout ce qui se touche.
- **Contraste AA** (4,5 pour le texte) : `cardTitle` (`#435c67`, 4,70 sur
  `surface`) et `tabInactive` (blanc à 85 %, 4,52 sur `primary`), calculés le
  26.11.2026 par la formule WCAG. Toute nouvelle couleur de texte se calcule de
  même.
- **`Link asChild`** (établi, code lu le 26.11.2026) : un style en fonction passé
  à l'enfant est effacé, par la fusion `mergeProps` de `@radix-ui/react-slot`,
  utilisée par le `Slot` d'`expo-router` 58.0.32 ; en développement, ce `Slot`
  refuse aussi un tableau de styles (`expo-router/build/ui/Slot.js`,
  `ShimSlotForReactNative`). Donner au `Pressable` un style **objet** fixe ;
  l'apparence et l'état appuyé vont sur une vue intérieure (enfants en fonction
  du `Pressable`), comme dans `Tile` et `PillButton`.
- Constat (Pixel, 27.11.2026), **cause non démontrée** : sur l'écran Magazine,
  une ligne `row` avec `flexWrap`, dont la première tuile passait de la pleine
  largeur à la demi-largeur à l'arrivée du PDF, laissait les tuiles l'une sous
  l'autre. Disposition retenue : ligne sans `flexWrap`, tuiles en demi-largeur
  avec `flexGrow`, sans changement de style après le premier affichage.
- **Maquette** : simple exemple de disposition, hors dépôt
  (`~/projets/tvd-app-prototype-design/`). Ses commentaires sur `expo-video`
  pour YouTube, les écrans empilés, `app/(tabs)/` et `lucide-react-native` ne
  sont pas à suivre. Le `CLAUDE.md` et le comportement existant priment.

## Environnement : WSL et Windows

Une seule machine de développement, YOGA-NUMA. **Toujours préciser où une
commande s'exécute** : WSL, Windows, téléphone ou cloud.

| Côté               | Contenu                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------ |
| WSL (Ubuntu 24.04) | Code, Git, Node (nvm), Metro, EAS CLI global, Claude Code                                  |
| Windows            | Android Studio, émulateur, serveur adb unique (`adb` dans WSL est un enrobage d'`adb.exe`) |

- Réseau WSL en mode miroir avec `hostAddressLoopback` ; règle de pare-feu
  Hyper-V `Metro8081` pour le port 8081.
- Ne jamais installer un second serveur adb ni le SDK Android dans WSL. Ne jamais
  modifier `.wslconfig`, les règles de pare-feu ni la configuration d'Android
  Studio : ces réglages relèvent du développeur.

### Relier un appareil à Metro

| Appareil                                                    | Chemin par défaut         | Repli                                                                              |
| ----------------------------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| Émulateur (lancé depuis Android Studio avant la touche `a`) | `npx expo start`          | `adb reverse tcp:8081 tcp:8081` puis `npx expo start --localhost`                  |
| Pixel 6 Pro                                                 | `npx expo start` en Wi-Fi | USB : `adb -s <série> reverse tcp:8081 tcp:8081` puis `npx expo start --localhost` |

`<série>` désigne le numéro de série du Pixel 6 Pro, donné par `adb devices`.
Le dépôt est public : ne pas l'y écrire.

`npx expo start` démarre en mode development build ; la touche `s` bascule vers
Expo Go. Si un appareil ne reçoit plus les modifications (par exemple après une
mise en veille de l'écran), la touche `r` du terminal de Metro recharge tous les
appareils reliés.

En Wi-Fi, l'application s'ouvre depuis l'appareil (QR code ou projet récent dans
Expo Go). La touche `a` et l'option `--android` passent par adb : sans câble USB
ni émulateur lancé, elles échouent par une `CommandError`
(`No Android connected device found`, `spawn …/emulator ENOENT`), ce qui est
attendu ; avec `--android`, Metro s'arrête. Ne pas les proposer pour un appareil
relié en Wi-Fi.

Si le Wi-Fi d'un nouveau lieu ne permet pas de joindre Metro alors que la règle
`Metro8081` est en place, suspecter le réseau (isolation des clients,
sous-réseaux distincts) avant la configuration : relever l'adresse annoncée par
Metro et celle du téléphone, puis passer au repli USB.

Fermer l'application (Expo Go ou development build) avant
`adb reverse --remove-all`, sinon la commande se bloque.

## Builds

- Les builds natifs, development builds compris, se font **par EAS, dans le
  cloud** (`eas build --profile development`).
- Pas de build natif local (`npx expo run:android`) : la chaîne de compilation
  Android n'est pas installée dans WSL. Ce repli ne s'envisage que si EAS échoue,
  sur décision du développeur : le proposer, ne jamais installer l'outillage de
  soi-même.
- `eas build` pose des questions (keystore, installation) : il est lancé par le
  développeur, jamais par Claude Code.
- `cli.requireCommit: true` (`eas.json`) : `eas build` et `eas update` exigent un
  arbre Git propre. S'il reste des modifications non committées, EAS CLI propose
  de les committer, et s'arrête en mode non interactif ; l'archive d'un build est
  un clone superficiel du dernier commit. Un `.easignore` s'appliquerait encore
  (documentation EAS « eas.json » et « Project upload », consultée le
  01.12.2026). Donc : committer et vérifier un `git status` propre avant
  `eas build`, sans laisser EAS CLI committer. La branche n'est fusionnée qu'une
  fois le build validé sur les appareils.
- EAS CLI ne peut pas installer un build sur l'émulateur depuis WSL (pas de
  programme `emulator`) : l'APK s'installe côté Windows, par le développeur. Ne
  proposer ni `eas build:run`, ni un enrobage `emulator`, ni aucun outil Android
  dans WSL.
- Le keystore Android du prototype est généré et conservé par EAS : aucun
  fichier de signature dans le dépôt.
- EAS CLI : utiliser le `eas` installé globalement, et non
  `npx eas-cli@latest` comme le suggère `AGENTS.md`.
- **Development build au quotidien.** Metro se lance par
  `npx expo start --dev-client` ; on ouvre l'application installée sur le Pixel
  (pas Expo Go). Si le build preview est installé, réinstaller d'abord un
  development build (« Stack »). Une modification JavaScript arrive par Metro,
  sans nouveau build. Une modification de plugin, de paquet natif ou de la
  configuration native d'`app.json` exige un nouveau build. Quota gratuit de 15
  builds Android par mois (vérifié le 10.11.2026, feuille de route) : compter
  chaque build lancé, et signaler tout build comme consommant le quota. Avant un
  build, `npx expo config --type introspect --json` montre permissions et
  services sans rien écrire.
- Variables d'environnement des builds : elles passent par EAS (`eas env`), pas
  par des fichiers `.env*`, ignorés par Git et donc absents des builds dans le
  cloud. Aucune valeur sensible dans une variable préfixée `EXPO_PUBLIC_` : sa
  valeur est intégrée au code de l'application.
- Signaler avant d'agir tout service payant (plan EAS, compte développeur Google
  ou Apple).
- Signaler tout ce qui exige un Mac (build iOS local, simulateur, signature
  Apple), pour que ces séances soient regroupées.
- Aucune configuration iOS sans décision du développeur : ni
  `ios.bundleIdentifier`, ni profil iOS dans `eas.json`, ni
  `eas build --platform ios`, ni connexion à un compte Apple.
- Avant de proposer un nouveau paquet, vérifier dans sa documentation qu'il
  prend en charge iOS et le SDK 58, et s'il fonctionne dans Expo Go ; signaler
  toute incompatibilité avant l'installation (Expo Go reste le moyen gratuit de
  montrer le natif sur iPhone ; la cible web et les vidéos d'écran sont les
  autres moyens). Signaler aussi la prise en charge du web par le paquet, sans
  que ce soit bloquant.
- Sur un iPhone physique, Expo Go n'ouvre le projet que si l'iPhone et Expo CLI
  utilisent le même compte Expo (`npx expo whoami` côté poste, dans WSL) ; pour
  le prototype, c'est le compte `sinedolo`. Ne jamais proposer de créer un autre
  compte.

### Build preview et distribution

- Profil `preview` : distribution interne, APK (`android.buildType: "apk"`),
  mêmes identifiants Android que le development build (keystore chez EAS).
- Distribution d'un APK de démonstration : une GitHub Release sur un tag annoté
  `v<versionName>-preview.N`, posé sur le commit qu'EAS a construit (pas sur le
  commit de fusion).
  - Fichier joint : `tvd-prototype-preview-N.apk`.
  - Case « pre-release » non cochée.
  - Lien donné aux testeurs :
    <https://github.com/sinedolo/tvd-app-prototype/releases/latest>.
  - La description de la release contient la fiche d'installation.
- Ne jamais committer d'APK dans Git.
- L'artefact d'un build EAS expire (14 jours, constatés sur la page du build
  preview) : garder l'APK de la release.

### Permissions et manifeste

Relevés sur le manifeste fusionné du build preview du 01.12.2026.

- Présentes : `INTERNET`, `FOREGROUND_SERVICE`,
  `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `MODIFY_AUDIO_SETTINGS`, `VIBRATE`,
  `ACCESS_NETWORK_STATE`, `WAKE_LOCK`, `READ_EXTERNAL_STORAGE` et
  `WRITE_EXTERNAL_STORAGE` (`maxSdkVersion` 32), `SYSTEM_ALERT_WINDOW`.
- Absentes : `RECORD_AUDIO`, `POST_NOTIFICATIONS`, permission « appareils à
  proximité ».
- `minSdkVersion` 24 (Android 7.0), `targetSdkVersion` 36.
- `SYSTEM_ALERT_WINDOW` et les permissions de stockage subsistent dans un build
  preview : elles ne viennent pas seulement du client de développement. Pour la
  vraie application, les retirer par `android.blockedPermissions`, seul moyen de
  retirer une permission ajoutée par un paquet (docs.expo.dev, guide
  « Permissions », consulté le 01.12.2026). Ne pas le faire dans le prototype.

### Limites connues du build preview

- `configChanges` de l'activité ne contient ni `density` ni `fontScale` : un
  changement de taille d'affichage ou de police recrée l'activité (lecteurs
  recréés, lecture interrompue). Même comportement que le development build.
  Consigne aux testeurs : ne pas changer ces réglages pendant une lecture.
  Piste, seulement si un vrai problème apparaît : déclarer `density` et
  `fontScale` dans `configChanges` (modification native, effet non vérifié).
- L'écran de démarrage (splash) et l'icône adaptative ne se jugent que sur le
  build preview : ils sont invisibles dans Expo Go et en development build.

## YouTube

- Une vidéo YouTube ne se lit que par le lecteur intégré de YouTube, sans
  modifier ni masquer ses fonctions ; `expo-video` ne lit pas YouTube.
- Le lecteur intégré exige l'identification de l'application, sinon erreur 153 :
  en-tête `Referer` (WebView simple) ou `origin` et `webViewUrl`
  (`react-native-youtube-bridge`) valant `https://<identifiant Android>`, sans
  barre finale. L'identifiant se lit par `expo-constants`
  (`Constants.expoConfig?.android?.package`), sans valeur de repli inventée.
- Le flux Atom de la chaîne (`/feeds/videos.xml`) est un service sans garantie :
  il peut répondre 404 pendant des heures (constaté le 16.11.2026). Un échec du
  flux n'est pas forcément une erreur du code : le vérifier par `curl` avant de
  corriger quoi que ce soit.
- **Taille minimale du lecteur intégré** : « Embedded players must have a
  viewport that is at least 200px by 200px » (page « YouTube Player API
  Reference for iframe Embeds », developers.google.com, consultée le
  26.11.2026). Hauteur = max(largeur × 9/16, 200), calculée à partir de la
  largeur mesurée (`onLayout`) ; la largeur reste celle du cadre. Jamais
  `aspectRatio` combiné à `minHeight` : le lecteur déborde alors de l'écran
  (constaté sur le Pixel le 27.11.2026, à partir du cran 3 sur 5 de la taille
  d'affichage) ; cause supposée : Yoga recalcule la largeur depuis la hauteur
  minimale.
- Limite : dans la carte « Dernier podcast en vidéo », au cran 5 de la taille
  d'affichage (≈ 212 dp de large), le bouton plein écran du lecteur disparaît
  (Pixel, 27.11.2026). La page des paramètres du lecteur de YouTube exige des
  commandes entières quand elles sont affichées. Accepté pour le prototype ; à
  corriger pour l'application officielle.

## Lecture audio et vidéo

- **Un seul son à la fois.** Tout lecteur (direct, webradio, podcast, vidéos
  YouTube) s'inscrit au coordinateur, fourni à la racine (`src/app/_layout.tsx`),
  par `usePlaybackCoordinator`. Il fournit `pause` (et `deactivate` s'il a une
  notification) et appelle `notifyStarted` quand son état passe à « en
  lecture » : événement d'état du lecteur, jamais seulement le bouton, pour que
  les commandes de la notification passent aussi. Aucune reprise automatique
  d'un lecteur mis en pause. Tout nouveau lecteur suit cette règle.
- **Un lecteur qui peut avoir une notification (direct, webradio, podcast)
  n'est jamais recréé** : pas de `key` sur lui ni sur son parent, pas de
  démontage, pas de changement de la source passée à `useAudioPlayer` (source
  figée à la création). Raison : limite « notification orpheline » ci-dessous.
  Pour actualiser, l'écran appelle `refresh()` (`RefreshablePlayer`, par une
  `ref`), qui recharge la source dans le même lecteur : direct et webradio par
  `replaceAsync` / `replace` ; podcast par retour au début (`seekTo(0)`) pour
  le même épisode, `replace` pour un nouvel épisode. Les données du podcast
  s'actualisent sans repasser par l'état de chargement ; en cas d'échec,
  l'épisode affiché est gardé, et un nouvel épisode sans MP3 n'est pas affiché
  avant le prochain démarrage. Une `key` est permise sur une carte sans lecteur
  (cartes TV et Radio, `refreshKey`) ; envelopper un lecteur dans une nouvelle
  `View` le recrée (constaté pendant la mesure du 30.11.2026).
- Pas de lecture automatique : aucun lecteur ne démarre à l'ouverture d'un
  écran ni à l'entrée d'un onglet. Seule exception : un lecteur actualisé
  pendant sa lecture reprend (direct et webradio au direct, podcast depuis le
  début), en passant par le coordinateur ou en continuant sa lecture.
- Arrière-plan Android : plugins `expo-video` (`supportsBackgroundPlayback`) et
  `expo-audio` (`enableBackgroundPlayback`, `recordAudioAndroid: false`,
  `microphonePermission: false`) dans `app.json` ; mode audio réglé une fois à
  la racine (`setAudioModeAsync`) ; un seul lecteur actif sur l'écran
  verrouillé ; titre du lecteur et `NOTIFICATION_ARTIST`
  (`src/constants/notification.ts`) dans les notifications.
- Les vidéos YouTube ne jouent pas en arrière-plan (règles de YouTube) : ne pas
  contourner. Une vidéo YouTube se met en pause dès que son écran perd le focus
  (`useFocusEffect` dans `BridgePlayerInner`), sans reprise au retour.
- Reprise d'un direct après une pause : relancer la source pour revenir au
  direct réel, son coupé pendant la relance, sans seconde notification de
  démarrage. `expo-video` et `expo-audio` n'offrent aucun retour au direct au
  SDK 58 (vérifié le 20.11.2026) : à remplacer si une version en propose un.
- React Compiler : modifier un objet renvoyé par `useVideoPlayer` ou
  `useAudioPlayer` (`muted`, `staysActiveInBackground`, etc.) se fait dans une
  fonction hors du composant (le lint l'impose).
- Limites connues, à ne pas « corriger » sans décision : boutons de la
  notification du direct TV (début, fin, ±10 s) imposés par `expo-video` ;
  et les suivantes.
- **Notification orpheline d'un lecteur libéré** (`expo-video` 58.0.14,
  `expo-audio` 58.0.12), d'après des relevés `dumpsys` sur le Pixel le
  23.11.2026 :
  - établi : `expo-video` garde la notification d'un lecteur libéré, au premier
    plan et impossible à balayer (`NO_CLEAR`, `FOREGROUND_SERVICE`), jusqu'à la
    fermeture de l'application, alors que sa session média est libérée ;
  - établi : `expo-audio` retire la notification d'un lecteur libéré en
    lecture ; le lecteur recréé ouvre une session de base sans métadonnées,
    sans carte visible ;
  - supposé : le sous-titre « null » de la notification orpheline viendrait de
    sa session libérée ; un « null » est aussi apparu une fois sans lecteur
    libéré (limite intermittente ci-dessous) ;
  - supposé : `expo-audio` ne retirerait pas la notification d'un lecteur
    libéré en pause (`clearSessionInternal` n'appelle pas `hideNotification` :
    code lu, non relevé) ;
  - supposé : Android ignorerait `NotificationManager.cancel` pour la
    notification d'un service resté au premier plan (à vérifier sur
    developer.android.com avant de l'écrire comme un fait) ;
  - correction exigeant un correctif natif. Ticket voisin : expo/expo#48068
    (nettoyage des notifications d'`expo-video`), fermé le 19.11.2026, sans
    version corrigée indiquée. À revoir à la mise à jour du SDK.
- **Seconde notification « null » du direct (limite intermittente)**, vue une
  seule fois sur le Pixel le 27.11.2026 : quand la webradio démarre alors que
  le direct joue (après trois actualisations), la notification du direct reste,
  avec le sous-titre « null », à côté de celle de la radio. Non reproduite
  ensuite, sur la branche du lot 10 comme sur `11c00ed`. Cause supposée : ordre
  des tâches natives d'`expo-video` 58.0.14 à la désactivation par le
  coordinateur (détail dans la feuille de route, notes du lot 10). Ne pas
  corriger sans décision. Si elle réapparaît : relever canal et drapeaux
  (« Diagnostic des notifications »), noter la séquence exacte. À revoir à la
  mise à jour du SDK.
- Nouvel épisode du podcast : ce chemin passe encore par `replace`, qui
  retélécharge le fichier. Échec observé une fois (23.11.2026, après un
  changement de réseau) : pas de reprise, notification vide. Cause supposée :
  réseau instable, non démontrée.
- Rechargement par Metro (touche `r`) ou Fast Refresh d'un fichier de lecteur :
  les lecteurs sont recréés et une notification orpheline `expo-video` peut
  apparaître. Développement seulement ; fermer l'application pour la retirer.
- Curseur du podcast : la position du doigt reste affichée pendant le
  glissement, puis jusqu'à ce que le lecteur annonce une position à moins
  d'1 s (au plus 2 s). Raison : sur Android, `seekTo` d'`expo-audio` répond
  sans attendre que la nouvelle position soit annoncée à JavaScript (code natif
  lu). Le délai de 2 s n'a pas été atteint lors des essais du 30.11.2026
  (journal de Metro). Le déplacement passe par le même `seekTo` que ±15 s.
- TalkBack annonce la valeur du curseur en minutes (constaté sur le Pixel le
  30.11.2026 ; cause inconnue, le `Slider` Compose ne reçoit que des secondes
  et une `contentDescription`).

## Règles dures

- **Aucune version, option ou compatibilité donnée de mémoire.** Vérifier dans la
  documentation (docs.expo.dev pour la version du SDK du projet, reactnative.dev,
  developer.android.com) et citer la source avec sa date de consultation.
- **Aucun secret exposé** : rien dans Git (keystore Android, certificats Apple,
  jetons, fichiers `.env*`), et aucune clé dans le code de l'application, où
  elle serait lisible par quiconque l'installe. Les secrets suivent une procédure
  de sauvegarde hors Git ; une clé d'API passe par un intermédiaire côté serveur.
- Ajouter une dépendance par `npx expo install <paquet>`, jamais par
  `npm install <paquet>`.
- Ne jamais lancer `npm audit fix --force` : il propose des versions
  incompatibles (par exemple une rétrogradation d'`expo` vers un SDK ancien).
  Réaligner les versions sur le SDK par `npx expo install --fix`.
- Ne pas passer à ESLint 10 ni forcer des versions par `overrides` : ESLint et
  ses extensions suivent la version installée par `npx expo install`.
- À chaque mise à jour du SDK, relancer `npm audit` (et `npm audit --omit=dev`
  pour les seules dépendances de production) et `npx expo install --check`, et
  signaler l'évolution du nombre d'alertes.
- Ne jamais créer ni éditer `android/` et `ios/` à la main (voir `AGENTS.md`).
- Domaines fictifs (tests, exemples, commentaires) : uniquement les noms
  réservés par la RFC 2606, `.example`, `.invalid` ou `.test`
  (`evil.example`, par exemple). Ne jamais affirmer qu'un domaine, un site ou
  un service existe ou n'existe pas sans l'avoir vérifié.
- Demander confirmation avant toute commande destructive (`rm -rf`,
  `git reset --hard`, `git push --force`, suppression d'une branche distante).
- Ne jamais annuler une modification (`git checkout <fichier>`,
  `git restore`) sans l'accord du développeur : la signaler et attendre.

## Dépendances

- Après chaque `npx expo install`, montrer `git diff package.json app.json` :
  l'installation peut ajouter un plugin à `app.json` (constaté pour
  `expo-video`). Le signaler sans l'annuler ; le développeur décide.
- Un paquet qu'Expo ne connaît pas est inscrit avec la plage `^` de npm ; le
  verrou (`package-lock.json`) fixe la version réellement installée.
- Une dépendance de pair requise d'un paquet natif se déclare directement par
  `npx expo install`, même si un autre paquet l'installe déjà (cas
  d'`expo-asset` pour `expo-audio`, 01.12.2026).
- Plugins sans option ajoutés à `app.json` par `npx expo install`, et gardés :
  `expo-status-bar`, `expo-web-browser`, `expo-image`, `expo-asset`.
- Après une installation ou une mise à jour, lancer `npx expo-doctor` sur un
  réseau stable. Un échec des contrôles en réseau (schéma d'`app.json`, React
  Native Directory, « Could not fetch bundled native modules ») n'est pas un
  défaut du projet : relancer avant de corriger.
- Une alerte `npm audit` se corrige de préférence par `npm update <paquet>` dans
  la plage existante, après `--dry-run`. Refuser `npm audit fix` s'il touche
  d'autres paquets que celui de l'alerte (cas de `cross-spawn`, 01.12.2026).
- Quand une modification supprime le dernier usage d'un paquet (import, plugin
  d'`app.json`), le retirer dans le même lot, après vérification par
  `npm explain`. Ne pas retirer un paquet que la pile gardée exige (dépendance
  directe ou dépendance de pair non optionnelle d'un paquet gardé, par exemple
  d'`expo-router`), même s'il n'est jamais importé.
- Le nettoyage des dépendances sans usage dû à la tâche 2.1 est reporté après la
  tâche 2.3 (décision du 11.11.2026) ; la feuille de route fait référence.

## Vérifier avant de déclarer une tâche terminée

```bash
npx expo lint
npx tsc --noEmit
npm run format:check
```

Sur un clone neuf, `npx tsc --noEmit` signale de fausses erreurs (modules CSS) tant
que `npx expo start` n'a pas été lancé une fois : le fichier `expo-env.d.ts` est
généré par le serveur de développement et ignoré par Git.

Le formatage se corrige par `npm run format`, jamais à la main.

Journaliser par `console.info`, jamais par `console.warn` : dans Expo Go et un
development build, `console.warn` affiche une alerte LogBox par-dessus l'écran.
Les messages de `console.info` s'affichent dans le terminal de Metro.

Hors réseau : en mode avion, un appareil relié en Wi-Fi n'envoie plus ses
`console.info` à Metro. Pour lire les journaux, tester en USB (repli du tableau
« Relier un appareil à Metro »).

Diagnostic des notifications : Pixel relié en USB, dans WSL,
`adb -s <série> shell dumpsys notification` (sans `--noredact`) et
`adb -s <série> shell dumpsys media_session`. Filtrer les sorties sur
`io.github.sinedolo.tvdappprototype` **avant tout affichage** et ne garder que
les identifiants, canaux et états : jamais la sortie complète, qui contient les
notifications personnelles du développeur. Les drapeaux (`flags=`) ne figurent
pas sur la ligne `NotificationRecord` (constaté le 27.11.2026 : `flags=?`) ;
supposé : ils sont dans les lignes suivantes de l'enregistrement. N'en extraire
que les jetons `id=`, `channel=` et `flags=`, jamais les lignes entières.

Ne jamais lancer en parallèle des commandes qui dépendent l'une de l'autre
(création d'une branche puis installation) : attendre le succès de la première,
et s'arrêter si elle échoue. `npm audit` se termine par un code non nul quand une
alerte existe : ne pas l'enchaîner par `&&`.

Si une commande propose d'installer ou de modifier une configuration, s'arrêter
et demander. Pour un changement visible à l'écran, décrire le contrôle manuel à
faire sur l'appareil.

## Règle de langue

| Catégorie                                       | Langue                                 |
| ----------------------------------------------- | -------------------------------------- |
| Identifiants (variables, fonctions, composants) | anglais                                |
| Noms de fichiers de code                        | anglais, en kebab-case comme le modèle |
| Commentaires                                    | français                               |
| Messages de commit                              | français                               |
| Textes de l'interface                           | français                               |

Pas de numéro de ligne d'une dépendance dans un commentaire : il devient faux à
la mise à jour suivante.

## Règles Git

Claude Code ne committe jamais. Une fois le travail terminé et les vérifications
passées, il propose le message de commit et une description si nécessaire. La
relecture des modifications et le commit sont toujours faits par le développeur.

Le compte rendu de fin de lot décrit ce que Claude Code pense avoir fait ; seul
`git diff` décrit ce qui est. Ne jamais affirmer qu'un fichier est ou n'est pas
commité sans avoir lu `git status`.

- Ne jamais committer de secret ni de fichier généré : tout ce que `.gitignore`
  exclut reste exclu.
- **Indexer par nom de fichier**, jamais `git add .` ni `git commit -a`.
- Vérifier `git status` avant chaque commit.
- **Séparer les commits par nature** : l'installation d'un paquet
  (`package.json`, `package-lock.json`) dans un commit `chore(deps)`, le code qui
  s'en sert dans un commit `feat` ou `fix` distinct. Proposer les deux messages
  et la liste des fichiers de chacun.
- Les modifications non committées **suivent** un `git switch` : avant de
  changer de branche, surtout pour comparer deux états (`npm audit`, tests),
  committer ou mettre de côté (`git stash`), et le signaler au développeur.
- Avant une commande qui compare `node_modules` au verrou (`npm update`,
  `npm audit fix --dry-run`), fusionner le lot précédent et partir de `main` à
  jour.
- Réécriture d'historique (`--amend`, `reset --soft`) seulement tant que rien
  n'est poussé ; ensuite, un nouveau commit.
- Remote unique : `origin` = GitHub (`sinedolo/tvd-app-prototype`, dépôt public
  depuis le 01.12.2026). Pas de miroir sur le NAS.

### Messages de commit : Conventional Commits 1.0.0

Référence : <https://www.conventionalcommits.org/fr/v1.0.0/>

- Format : `type(portée): description`. La portée est facultative, comme le
  permet la spécification : l'omettre quand aucune portée en usage ne convient,
  plutôt que d'en forcer une (`chore: compléter le gitignore…`).
- Types : feat, fix, chore, docs, refactor, style, test, build, ci, perf
- Description à l'impératif présent, en minuscule, sans point final, en français
- Une intention par commit
- Portées en usage : `claude`, `expo`, `eas`, `deps`, `vscode`, `app`. En ajouter
  une quand un nouveau domaine apparaît, et la reporter ici.
- Exemples :
  - `docs(claude): ajouter les conventions du projet`
  - `chore(eas): lier le projet au compte expo`
  - `chore(deps): réaligner les dépendances sur le sdk 58`
- Les messages de commit proposés ne contiennent pas de ligne `Co-Authored-By`

Les deux premiers commits du dépôt sont antérieurs à cette convention.

### Branches

- `main` porte l'état stable. **Aucun commit direct sur `main`.**
- Une branche par lot de travail, créée depuis `main` à jour : `feature/<sujet>`,
  `fix/<sujet>`, `chore/<sujet>` ou `docs/<sujet>`, en kebab-case. Fusion sur
  `main` en `git merge --no-ff`, pour qu'un commit de fusion marque chaque lot.
- Une branche fusionnée se supprime, en local et sur `origin`.
- Avant de commencer un lot, vérifier la branche courante (`git branch --show-current`).
- `spike/<sujet>` : banc d'essai, jamais fusionné tel quel, supprimé en local et
  sur `origin` après consignation des résultats. Si le développeur retient le
  résultat, la branche est renommée en `feature/<sujet>`
  (`git branch -m`) avant d'être complétée et fusionnée (fait pour
  `feature/lecteur-youtube-bridge`, 16.11.2026).

## Documents de décision

Ils vivent hors du dépôt (Obsidian, qui fait foi, et le projet Claude) : les
demander si le raisonnement derrière une règle est nécessaire.

| Document                                  | Contenu                                                                                                              |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Feuille de route                          | Étapes, tâches, statuts, points à vérifier                                                                           |
| Décision 01 (stack)                       | React Native + Expo, EAS ; Flutter en repli                                                                          |
| Décision 02 (outillage)                   | Architecture WSL/Windows, adb, réseau                                                                                |
| Fiche de vérification 1.3 (spike)         | Résultats des tests de l'outillage                                                                                   |
| Procédure côté Windows (1.4)              | WHPX, Android Studio, `.wslconfig`, `Metro8081`, Pixel 6 Pro                                                         |
| Procédure côté WSL (1.5)                  | nvm et Node, enrobage `adb`, EAS CLI, chemins vers Metro                                                             |
| Environnement de travail                  | Machine, Git, VS Code, Claude Code                                                                                   |
| Décision 03 (comptes et propriété)        | Prototype sur comptes personnels ; vraie application créée à neuf chez TV Découverte                                 |
| Décision 04 (iOS)                         | iOS différé ; démonstration par Expo Go, vidéos ou cible web ; procédure de bascule                                  |
| Aide-mémoire comptes (TV Découverte)      | Comptes de la vraie application, ce que l'association doit fournir, ordre conseillé                                  |
| Compte rendu de l'étape 1                 | Bilan de l'environnement et du prototype ; document daté                                                             |
| Note de diffusion radio et vidéo          | Webradio et services d'Infomaniak (radio, direct, VOD/AOD), tarifs, questions ; renseignement, pas une décision      |
| Relevé des sources de contenu (2.2)       | Relevé brut du 11.11.2026 (API du site, direct, YouTube) ; réponses brutes dans `~/projets/tvd-analyse/`, hors dépôt |
| Compte rendu des sources de contenu (2.2) | Ce qui est utilisable par contenu, voies A et B, conséquences pour le prototype                                      |
