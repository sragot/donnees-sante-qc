# Rapport de contrôle — vue A des Contours financiers (SAD par centre d'activités × région)

Généré par `explorer/build_contours_sad_ca.py` (lecture seule des xlsx, valeurs en cache). Données transformées sous CC BY 4.0 (© Samuel Ragot) ; code sous MIT.

## 1. Constat de forme et contrôles par exercice

| Exercice | Fichier | Forme | Colonnes | Lignes : sous-total ≠ somme des CA | Lignes : total ≠ composantes | Colonnes : total Québec ≠ somme des régions | Total = GRAND TOTAL vue B |
|---|---|---|---|---|---|---|---|
| 2013-2014 | SAD-par-Ca-201314.xlsx | matrice-ca | 18 (dont 14 CA) | 0 | 0 | 0 | identique |
| 2014-2015 | 01-Contour-Financier-SAD-par-CA-2014-15.xlsx | matrice-ca | 19 (dont 15 CA) | 0 | 0 | 0 | identique |
| 2015-2016 | Depenses_de_services_a_domicile_par_centre_d-activites_et_par_region_1516.xlsx | matrice-ca | 19 (dont 15 CA) | 0 | 0 | 0 | identique |
| 2016-2017 | depenses-de-services-a-domicile-par-CA-et-par-region-1617.xlsx | matrice-ca | 19 (dont 15 CA) | 0 | 0 | 0 | identique |
| 2017-2018 | depenses-de-services-a-domicile-par-CA-et-par-region-1718.xlsx | matrice-ca | 19 (dont 15 CA) | 0 | 0 | 0 | identique |
| 2018-2019 | depenses-de-services-a-domicile-par-CA-et-par-region-1819.xlsx | matrice-ca | 19 (dont 15 CA) | 0 | 0 | 0 | identique |
| 2019-2020 | depenses-de-services-a-domicile-par-CA-et-par-region-1920.xlsx | matrice-ca | 18 (dont 14 CA) | 0 | 0 | 0 | identique |
| 2020-2021 | depenses-de-services-a-domicile-par-CA-et-par-region-2021.xlsx | matrice-ca | 19 (dont 15 CA) | 0 | 0 | 0 | identique |
| 2021-2022 | depenses-de-services-a-domicile-par-CA-et-par-region-2022.xlsx | matrice-ca | 19 (dont 15 CA) | 0 | 0 | 0 | écart -450000.00 $ |
| 2022-2023 | depenses-services-a-domicile-par-ca-et-region-2023(2).xlsx | matrice-ca | 19 (dont 15 CA) | 0 | 0 | 0 | identique |
| 2023-2024 | depenses-services-a-domicile-par-ca-et-region-2324.xlsx | matrice-ca | 20 (dont 16 CA) | 0 | 0 | 0 | identique |
| 2024-2025 | depenses-services-a-domicile-par-ca-et-region-2425.xlsx | tableaux-2024 | 31 (dont 23 CA) | 0 | 0 | 0 | identique |

Sous-total : SOUS-TOTAL (2013-2024) ou « Tableau 1.1 Total » (2024-2025) comparé à la somme des colonnes de centres d'activités. Total : TOTAL = SOUS-TOTAL + Activités de soutien + Organismes communautaires (2013-2024) ; Tableau 1 TOTAL = 1.1 + organismes communautaires + soutien indirect (2024-2025). Tolérance 0,50 $. En 2024-2025, les composantes d'une même RSS sont additionnées avant contrôle.

## 2. Colonnes par exercice

| Colonne | 1314 | 1415 | 1516 | 1617 | 1718 | 1819 | 1920 | 2021 | 2122 | 2223 | 2324 | 2425 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 6170 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |
| 6530 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |
| 6530-ALLOC | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |
| 6561 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 7080 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 7111 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 7120 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 7161 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 7162 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 7163 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 6351 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 6250 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 6793 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 7151 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| SOUS-TOTAL | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |
| SOUTIEN | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |
| OC | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |
| TOTAL | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  |
| 6864 |  | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| 6210 |  |  |  |  |  |  |  |  |  |  | ✓ | ✓ |
| 4020 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| 6173 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| 6531 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| 6174 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| 6532 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| 6531-ALLOC |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| T1.1 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| T1-OC |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| T1-SOUTIEN |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| T1 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| 6172 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| 6230 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| 6171 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| 6797 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| T2.1 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| T2-SOUTIEN |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| T2 |  |  |  |  |  |  |  |  |  |  |  | ✓ |
| SAD-T1-T2 |  |  |  |  |  |  |  |  |  |  |  | ✓ |

Ruptures : la colonne 6864 (Audiologie et orthophonie) n'a de libellé qu'à partir de 2023-2024 et manque en 2013-2014 et 2019-2020 ; 6210 (Hospitalisation à domicile) apparaît en 2023-2024. En 2024-2025, l'univers des centres d'activités est révisé : 6170 et 6530 disparaissent au profit de 6173/6174 et 6531/6532, et un tableau 2 (mission hospitalière) s'ajoute. Les colonnes de même code (6561, 7111, 7161…) sont reliées d'un exercice à l'autre sans vérification de leur contenu.

Écart avec la vue B : en 2021-2022, le TOTAL Québec de la vue A est inférieur de 450 000,00 $ au GRAND TOTAL de la vue B (la vue B a aussi, cette année-là, un écart de +311 541 $ entre son total et la somme de ses régions en Santé physique). Cause non documentée ; question possible au MSSS.

## 3. Anomalies

- Aucune.
