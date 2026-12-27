# Sources de Cargo Quest

- `base.html` : le jeu de base (les modules y sont injectés entre `RPG-JS-START` et `RPG-JS-END`).
- `modules/` : un fichier par module (`p0_…` à `p49_…` ; p44 à p47 : campagne « Hors des cartes », opérations, prototypes, niveau de pilote ; p48 : drones réparateurs des hangars de Néon Prime et de Vesper ; p49 : robots réparateurs des stations « roots », stations et nombre dans `RB_OU`), `style.css`, `ships.js`, `stations.js`.
  `build.py` les concatène dans le jeu, `make_pwa.py` en tire la version PWA servie à la racine.
- `newships/` : générateur des modèles au format CQ2 (`gen.py`), vaisseaux Clepsydre, Margrave et Aube (`ships.py`), stations Halte du Sablier et Cité d'Aval en 3 âges (`stations.py`).
- `galerie.html` : la galerie des vaisseaux et des stations.

Les chemins de `build.py` pointent vers `/home/claude/rpg` et `/home/claude/fret-neon` : copier `modules/` dans `rpg/` et `base.html` dans `fret-neon/index.html` avant de reconstruire.
