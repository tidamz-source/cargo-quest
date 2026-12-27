# Sources de Cargo Quest

- `base.html` : le jeu de base (les modules y sont injectés entre `RPG-JS-START` et `RPG-JS-END`).
- `modules/` : un fichier par module (`p0_…` à `p50_…` ; p44 à p47 : campagne « Hors des cartes », opérations, prototypes, niveau de pilote ; p48 : drones réparateurs des hangars de Néon Prime et de Vesper ; p49 : robots réparateurs des stations « roots », stations et nombre dans `RB_OU` ; p50 : hangars modélisés, chargé avant p48 et p49 ; `hg_givre.js` : données du hangar de Port Givre ; p51 : hangar sur mesure des stations de Néon Prime, chargé juste après p50), `style.css`, `ships.js`, `stations.js`.
  `build.py` les concatène dans le jeu, `make_pwa.py` en tire la version PWA servie à la racine.
- `modules/p47b_hangar.js` : le grand hangar d'accostage de tous les systèmes, aux couleurs de chacun (géométrie et carte de lumière en tête du fichier). Chargé avant p50, p48 et p49 ; un thème présent dans `HG_MODELES` (p50) garde son hangar sur mesure.
- `newships/` : générateur des modèles au format CQ2 (`gen.py`), vaisseaux Clepsydre, Margrave et Aube (`ships.py`), stations Halte du Sablier et Cité d'Aval en 3 âges (`stations.py`).
- `hangars/givre/` : modèle du hangar de Port Givre (`hangar.mjs`, à construire avec le kit du skill modelisation-3d-6-etapes), calcul de lumière (`cuit.c`) et préparation pour le jeu (`preparer.mjs`).
- `hangars/halo/` : modèle du hangar de la Station Halo (11 206 triangles, 9 404 dans le jeu), calcul de lumière et assemblage du module `p51_halo.js` (`pack.py`).
- `galerie.html` : la galerie des vaisseaux et des stations.

Les chemins de `build.py` pointent vers `/home/claude/rpg` et `/home/claude/fret-neon` : copier `modules/` dans `rpg/` et `base.html` dans `fret-neon/index.html` avant de reconstruire.
