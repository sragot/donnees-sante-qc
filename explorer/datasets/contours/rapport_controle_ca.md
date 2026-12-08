# Rapport de contrôle — vue C des Contours financiers (dépenses par programme × centre d'activités)

Généré par `explorer/build_contours_ca.py` (lecture seule des xlsx, valeurs en cache). Données transformées sous CC BY 4.0 (© Samuel Ragot) ; code sous MIT.

## 1. Constat de forme et contrôles par exercice

Forme identique sur les 12 exercices : en-tête « C/A | NOM C/A | 12 programmes | TOTAL », une ligne par centre d'activités, une ligne « Crédits des organismes communautaires » (code OC attribué ici), une ligne de total. Niveau : Québec seulement (pas de ventilation par région).

| Exercice | Fichier | Feuille | Centres d'activités | Autres lignes | Lignes ≠ TOTAL | Colonnes ≠ total du fichier | Total du fichier = vue D |
|---|---|---|---|---|---|---|---|
| 2013-2014 | Depenses-par-programme-et-par-centre-dactivites-2013-2014(2).xlsx | Par centre d'activités | 290 | OC 1 | 0 | 0 | 13/13 identiques |
| 2014-2015 | 03-Contour-Financier-Depenses-prog-par-CA-2014-15(1).xlsx | Par centre d'activités | 291 | OC 1 | 0 | 0 | 13/13 identiques |
| 2015-2016 | Depenses_par_programme_et_par_centre_d-activites_1516(1).xlsx | Par centre d'activités | 310 | OC 1 | 0 | 0 | 13/13 identiques |
| 2016-2017 | depenses-par-programme-et-par-centre-dactvites-1617(1).xlsx | Dépenses par Ca et prog 1617 | 304 | OC 1 | 0 | 0 | 13/13 identiques |
| 2017-2018 | depenses-par-programme-et-par-centre-dactivites-1718(1).xlsx | Dépenses par Ca et prog 1718 | 306 | OC 1 | 0 | 0 | 13/13 identiques |
| 2018-2019 | depenses-par-programme-et-par-centre-dactivites-1819(1).xlsx | Dépenses par Ca et prog 1819 | 304 | OC 1 | 0 | 0 | 13/13 identiques |
| 2019-2020 | depenses-par-programme-et-par-centre-dactivites-1920.xlsx | Par centre d'activités | 306 | OC 1 | 0 | 0 | 13/13 identiques |
| 2020-2021 | depenses-par-programme-et-par-centre-activites-2021.xlsx | Par centre d'activités | 310 | OC 1 | 0 | 0 | 13/13 identiques |
| 2021-2022 | depenses-par-programme-et-par-centre-activites-2022.xlsx | Par centre d'activités | 309 | OC 1 | 0 | 0 | 13/13 identiques |
| 2022-2023 | depenses-programme-et-centre-activites_22-23.xlsx | Par centre d'activités | 318 | OC 1 | 0 | 0 | 13/13 identiques |
| 2023-2024 | depenses_par_programme_et_par_centre_activites_2324.xlsx | Depenses_par_prog_et_par_CA | 363 | OC 1 | 0 | 0 | 13/13 identiques |
| 2024-2025 | depenses_par_programme_et_par_centre_activites_2425.xlsx | Depenses_par_prog_et_par_CA | 382 | OC 1, CNR 31 | 0 | 0 | 13/13 identiques |

« Lignes ≠ TOTAL » : somme des 12 programmes d'une ligne ≠ sa colonne TOTAL (tolérance 0,50 $). « Colonnes ≠ total du fichier » : somme des lignes d'un programme ≠ ligne de total du fichier. « Total du fichier = vue D » : la ligne de total, programme par programme, comparée au total Québec de la vue D.
- 2024-2025 : feuille(s) non ingérée(s) : « Par CA_SQ_MSSS 2425 » (même tableau ventilé par responsabilité Santé Québec / MSSS).

## 2. Continuité des codes de centres d'activités

Les codes OC et CNR-nn ne sont pas comptés. Un code qui disparaît peut avoir été scindé ou renommé : une série par centre d'activités n'est comparable d'un exercice à l'autre que si le code et son contenu sont stables (contenu non documenté dans les fichiers ; voir le Manuel de gestion financière).

| Passage | Codes ajoutés | Codes retirés | Codes communs |
|---|---|---|---|
| 2013-2014 → 2014-2015 | 3 | 2 | 288 |
| 2014-2015 → 2015-2016 | 30 | 11 | 280 |
| 2015-2016 → 2016-2017 | 7 | 13 | 297 |
| 2016-2017 → 2017-2018 | 4 | 2 | 302 |
| 2017-2018 → 2018-2019 | 0 | 2 | 304 |
| 2018-2019 → 2019-2020 | 3 | 1 | 303 |
| 2019-2020 → 2020-2021 | 10 | 6 | 300 |
| 2020-2021 → 2021-2022 | 2 | 3 | 307 |
| 2021-2022 → 2022-2023 | 12 | 3 | 306 |
| 2022-2023 → 2023-2024 | 65 | 20 | 298 |
| 2023-2024 → 2024-2025 | 22 | 3 | 360 |

438 codes distincts sur la période, dont 234 présents les 12 exercices.

Rupture notable : 2022-2023 → 2023-2024 (refonte des centres d'activités : par ex. 6020, 6030, 7060 retirés, 6021, 6023, 6026 ajoutés ; codes scindés en sous-codes). Les séries par centre d'activités qui traversent cette jonction sont à lire avec prudence ; les totaux par programme ne sont pas touchés.

## 3. Anomalies

- Aucune.
