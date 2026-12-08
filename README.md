# Données de santé et services sociaux du Québec : visualiseur

Site : <https://sragot.github.io/donnees-sante-qc/>

Visualiseur des rapports statistiques annuels publiés par le MSSS et Santé Québec (AS-485,
déficience intellectuelle et TSA, en premier lieu) et des Contours financiers, avec une couche
de calcul par-dessus : population desservie, thèmes suivis dans le temps, dépenses par programme.

Ce dépôt contient les fichiers bruts du MSSS (tels que publiés, jamais modifiés), les données
compilées et les pages du site. Les pages et les données compilées sont régénérées à chaque
publication, en un seul commit. Le site (GitHub Pages) ne sert que les pages ; les fichiers bruts se
consultent et se téléchargent ici, sur GitHub. Pour signaler une erreur, écrivez à l'auteur plutôt
que d'ouvrir une demande de fusion.

## Contenu

- `AS478/` à `AS485/` : rapports statistiques annuels du MSSS (bases de données CSV/ZIP/XLS et
  rapports PDF par établissement), tels que publiés.
- `Contours financiers/` et `Comptes de la santé/` : fichiers du MSSS, tels que publiés.
- Pages du site à la racine (`index.html`, `rapports.html`, `a-propos.html`, `utiliser.html`) et
  visualiseur dans `explorer/site/` (fonctionne aussi hors ligne, en ouvrant les fichiers HTML).
- `explorer/` : gabarits des formulaires, équivalences entre années, données compilées
  (`explorer/datasets/`), corrections tenues à part des données publiées (`explorer/corrections/`)
  et rapports de validation (`explorer/validation/`).

## Licence

- Travail de transformation (gabarits, équivalences, corrections, données du visualiseur,
  validation) : [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr), © Samuel Ragot,
  voir [LICENCE-DONNEES.md](LICENCE-DONNEES.md).
- Code du visualiseur (HTML, JavaScript) : licence MIT, voir [LICENSE](LICENSE).
- Les fichiers du MSSS (CSV, PDF, XLS) sont des copies de documents publics et restent soumis aux
  conditions du MSSS. Citez le MSSS comme source des données.
