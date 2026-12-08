# Rapport de contrôle — ingestion des Contours financiers (vues B et D)

Généré par `explorer/build_contours.py` (lecture seule des xlsx, valeurs en cache). Données transformées sous CC BY 4.0 (© Samuel Ragot) ; code sous MIT.

## 1. Couverture par exercice et par vue

| Exercice | Vue | Fichier | Feuille | Forme détectée | Observations |
|---|---|---|---|---|---|
| 2013-2014 | B | Depenses-de-services-a-domicile-par-programme-et-par-region-2013-2014.xlsx | Dépenses par prog 1314 | blocs-lignes | 684 |
| 2013-2014 | D | Depenses-par-programme-et-par-region-2013-2014(1).xlsx | Par région | matrice | 247 |
| 2014-2015 | B | 06-Contour-Financier-SAD-par-prog-et-region-2014-15.xlsx | Dépenses par prog 1415 | blocs-lignes | 684 |
| 2014-2015 | D | 04-Contour-Financier-Depenses-prog-Regions-2014-15.xlsx | Par région | matrice | 247 |
| 2015-2016 | B | Depenses_de_services_a_domicile_par_programme_et_par_region_1516.xlsx | Dépenses par prog | blocs-lignes | 676 |
| 2015-2016 | D | Depenses_par_programme_et_par_regions_1516.xlsx | Par région | matrice | 247 |
| 2016-2017 | B | depenses-de-services-a-domicile-par-programme-et-par-region-1617.xlsx | Dépenses SAD par prog 1617 | matrice | 152 |
| 2016-2017 | D | depenses-par-programme-et-par-region-1617.xlsx | Dépenses par région prog 1617 | matrice | 247 |
| 2017-2018 | B | depenses-de-services-a-domicile-par-programme-et-par-region-1718.xlsx | Dépenses SAD par prog 1718 | matrice | 152 |
| 2017-2018 | D | depenses-par-programme-et-par-region-1718.xlsx | Dépenses par région prog 1718 | matrice | 247 |
| 2018-2019 | B | depenses-de-services-a-domicile-par-programme-et-par-region-1819.xlsx | Dépenses SAD par région 1819 | matrice | 152 |
| 2018-2019 | D | depenses-par-programme-et-par-region-1819.xlsx | Dépenses par région prog 1819 | matrice | 247 |
| 2019-2020 | B | depenses-de-services-a-domicile-par-programme-et-par-region-1920.xlsx | Dépenses SAD par région 1920 | matrice | 152 |
| 2019-2020 | D | depenses-par-programme-et-par-region-1920.xlsx | Dépenses par région prog 1920 | matrice | 247 |
| 2020-2021 | B | depenses-de-services-a-domicile-par-programme-et-par-region-2021.xlsx | Dépenses SAD par région 2021 | matrice | 152 |
| 2020-2021 | D | depenses-par-programme-et-par-region-2021.xlsx | Dépenses par région prog 2021 | matrice | 247 |
| 2021-2022 | B | depenses-de-services-a-domicile-par-programme-et-par-region-2022.xlsx | Dépenses SAD par région 2122 | matrice | 133 |
| 2021-2022 | D | depenses-par-programme-et-par-region-2022.xlsx | Dépenses par région prog 2122 | matrice | 246 |
| 2022-2023 | B | depenses-services-a-domicile-par-programme-et-par-region-2023(1).xlsx | Dépenses SAD par région 2223 | matrice | 152 |
| 2022-2023 | D | depenses-programme-et-region_22-23.xlsx | Dépenses par région prog 2223 | matrice | 247 |
| 2023-2024 | B | depenses-services-a-domicile-par-programme-et-par-region-2324.xlsx | Dépenses SAD par région 2324 | matrice | 133 |
| 2023-2024 | D | depenses_par_programme_et_par_region_2324.xlsx | Dépenses par région prog 2324 | matrice | 247 |
| 2024-2025 | B | depenses-services-a-domicile-par-programme-et-par-region-2425.xlsx | Dépenses SAD par région 2425 | matrice-revisee | 135 |
| 2024-2025 | D | depenses_par_programme_et_par_region_2425.xlsx | Dépenses par région prog. 2425 | matrice-revisee | 265 |

## 2. Totaux recalculés (somme des régions) vs total du fichier (total Québec)

334 groupes (exercice × vue × programme × mesure) sans écart (> 0,01 $), 13 avec écart :

| Exercice / vue / programme / mesure | Total du fichier | Somme des régions | Écart |
|---|---|---|---|
| 2021-2022 / B / Santé physique / depense | 225408119.88 | 225719660.88 | +311541.00 |
| 2022-2023 / D / Administration / depense | 2267349590.00 | 2267349590.30 | +0.30 |
| 2022-2023 / D / Déficience intellectuelle et TSA / depense | 1562407104.00 | 1562407104.37 | +0.37 |
| 2022-2023 / D / Déficience physique / depense | 1113190438.00 | 1113190438.15 | +0.15 |
| 2022-2023 / D / Dépendances / depense | 225354479.80 | 225354479.76 | -0.04 |
| 2022-2023 / D / Gestion des bâtiments et des équipements / depense | 2456687515.00 | 2456687515.40 | +0.40 |
| 2022-2023 / D / Jeunes en difficulté / depense | 2092159081.00 | 2092159080.81 | -0.19 |
| 2022-2023 / D / Santé mentale / depense | 1979273288.00 | 1979273288.01 | +0.01 |
| 2022-2023 / D / Santé physique / depense | 12213512663.00 | 12213512663.27 | +0.27 |
| 2022-2023 / D / Santé publique / depense | 1093586571.00 | 1093586570.70 | -0.30 |
| 2022-2023 / D / Services généraux / depense | 1684752448.00 | 1684752448.09 | +0.09 |
| 2022-2023 / D / Soutien aux services / depense | 2468174604.00 | 2468174603.80 | -0.20 |
| 2022-2023 / D / Soutien à l'autonomie des PA / depense | 6446228260.00 | 6446228259.59 | -0.41 |

## 3. Cellules et lignes non reconnues ou ignorées

- ligne 5, colonne C : colonne « % » ignorée
- ligne 5, colonne E : colonne « % » ignorée
- ligne 5, colonne G : colonne « % » ignorée
- ligne 5, colonne I : colonne « % » ignorée
- ligne 5, colonne K : colonne « % » ignorée
- ligne 5, colonne M : colonne « % » ignorée
- ligne 5, colonne O : colonne « % » ignorée
- ligne 5, colonne Q : colonne « % » ignorée
- ligne 5, colonne S : colonne « % » ignorée
- ligne 5, colonne U : colonne « % » ignorée
- ligne 5, colonne W : colonne « % » ignorée
- ligne 5, colonne Y : colonne « % » ignorée
- ligne 5, colonne AA : colonne « % » ignorée
- 2013-2014/D ligne 25 : ligne « Pourcentage » ignorée
- ligne 5, colonne C : colonne « % » ignorée
- ligne 5, colonne E : colonne « % » ignorée
- ligne 5, colonne G : colonne « % » ignorée
- ligne 5, colonne I : colonne « % » ignorée
- ligne 5, colonne K : colonne « % » ignorée
- ligne 5, colonne M : colonne « % » ignorée
- ligne 5, colonne O : colonne « % » ignorée
- ligne 5, colonne Q : colonne « % » ignorée
- ligne 5, colonne S : colonne « % » ignorée
- ligne 5, colonne U : colonne « % » ignorée
- ligne 5, colonne W : colonne « % » ignorée
- ligne 5, colonne Y : colonne « % » ignorée
- ligne 5, colonne AA : colonne « % » ignorée
- 2014-2015/D ligne 25 : ligne « Pourcentage » ignorée
- ligne 5, colonne C : colonne « % » ignorée
- ligne 5, colonne E : colonne « % » ignorée
- ligne 5, colonne G : colonne « % » ignorée
- ligne 5, colonne I : colonne « % » ignorée
- ligne 5, colonne K : colonne « % » ignorée
- ligne 5, colonne M : colonne « % » ignorée
- ligne 5, colonne O : colonne « % » ignorée
- ligne 5, colonne Q : colonne « % » ignorée
- ligne 5, colonne S : colonne « % » ignorée
- ligne 5, colonne U : colonne « % » ignorée
- ligne 5, colonne W : colonne « % » ignorée
- ligne 5, colonne Y : colonne « % » ignorée
- ligne 5, colonne AA : colonne « % » ignorée
- 2015-2016/D ligne 25 : ligne « Pourcentage » ignorée
- 2016-2017/B ligne 25 : ligne « Pourcentage » ignorée
- 2016-2017/B ligne 27 : sous-total « TOTAL régions 10, 17 et18 » non ingéré
- 2016-2017/B ligne 28 : sous-total « TOTAL moins régions 10, 17 et18 » non ingéré
- ligne 4, colonne C : colonne « % » ignorée
- ligne 4, colonne E : colonne « % » ignorée
- ligne 4, colonne G : colonne « % » ignorée
- ligne 4, colonne I : colonne « % » ignorée
- ligne 4, colonne K : colonne « % » ignorée
- ligne 4, colonne M : colonne « % » ignorée
- ligne 4, colonne O : colonne « % » ignorée
- ligne 4, colonne Q : colonne « % » ignorée
- ligne 4, colonne S : colonne « % » ignorée
- ligne 4, colonne U : colonne « % » ignorée
- ligne 4, colonne W : colonne « % » ignorée
- ligne 4, colonne Y : colonne « % » ignorée
- ligne 4, colonne AA : colonne « % » ignorée
- 2017-2018/B ligne 25 : ligne « Pourcentage » ignorée
- 2017-2018/B ligne 27 : sous-total « TOTAL régions 10, 17 et18 » non ingéré
- 2017-2018/B ligne 28 : sous-total « TOTAL moins régions 10, 17 et18 » non ingéré
- ligne 4, colonne O : colonne « % » ignorée
- 2018-2019/B ligne 25 : ligne « Pourcentage » ignorée
- 2018-2019/B ligne 27 : sous-total « TOTAL régions 10, 17 et18 » non ingéré
- 2018-2019/B ligne 28 : sous-total « TOTAL moins régions 10, 17 et18 » non ingéré
- 2019-2020/B ligne 25 : ligne « Pourcentage » ignorée
- 2019-2020/B ligne 27 : sous-total « TOTAL régions 10, 17 et18 » non ingéré
- 2019-2020/B ligne 28 : sous-total « TOTAL moins régions 10, 17 et18 » non ingéré
- 2020-2021/B ligne 25 : ligne « Pourcentage » ignorée
- 2020-2021/B ligne 27 : sous-total « TOTAL régions 10, 17 et18 » non ingéré
- 2020-2021/B ligne 28 : sous-total « TOTAL moins régions 10, 17 et18 » non ingéré
- 2020-2021/D ligne 24 : ligne « Pourcentage » ignorée
- 2021-2022/B ligne 25 : ligne « Pourcentage » ignorée
- 2021-2022/B ligne 27 : sous-total « TOTAL régions 10, 17 et18 » non ingéré
- 2021-2022/B ligne 28 : sous-total « TOTAL moins régions 10, 17 et18 » non ingéré
- 2021-2022/D ligne 24 : ligne « Pourcentage » ignorée
- 2022-2023/B ligne 25 : ligne « Pourcentage » ignorée
- 2022-2023/B ligne 27 : sous-total « TOTAL régions 10, 17 et18 » non ingéré
- 2022-2023/B ligne 28 : sous-total « TOTAL moins régions 10, 17 et18 » non ingéré
- 2022-2023/D ligne 24 : ligne « Pourcentage » ignorée
- 2023-2024/B ligne 25 : ligne « Pourcentage » ignorée
- 2023-2024/B ligne 27 : sous-total « TOTAL régions 10, 17 et18 » non ingéré
- 2023-2024/B ligne 28 : sous-total « TOTAL moins régions 10, 17 et18 » non ingéré
- 2023-2024/D ligne 23 : ligne « Pourcentage » ignorée
- 2024-2025/B ligne 22 : sous-total « TOTAL  Santé Québec » non ingéré
- 2024-2025/B ligne 23 : ligne « Pourcentage » ignorée
- 2024-2025/D ligne 21 : sous-total « TOTAL Santé Québec (CDN) » non ingéré
- 2024-2025/D ligne 22 : ligne « Pourcentage » ignorée
- 2024-2025/D ligne 28 : sous-total « TOTAL régions nordiques (CDN) » non ingéré
- 2024-2025/D ligne 29 : ligne « Pourcentage » ignorée
- 2024-2025/D ligne 32 : ligne « Pourcentage » ignorée

## 4. Valeurs négatives et cellules vides

- Cellules vides (non écrites) : 292 — ex. ['2013-2014/B E8', '2013-2014/B E9', '2013-2014/B E10', '2013-2014/B E11', '2013-2014/B E12']
- Valeurs négatives (écrites, signalées) : 0


## 5. Erreurs de lecture

- Aucune.

## 6. Comparaison avec les xlsx de Samuel (hors Git, lecture seule)

- Faite par build_contours_di_tsa.py quand les classeurs sont présents : rapport_classeurs_samuel.md.

## 6 bis. Cohérence interne des feuilles de 2024-2025

- 2024-2025, vue B, feuille « Syntése 2_2425 » (non ingérée) : sa colonne « TOTAL avec activités de soutien » est comparée au GRAND TOTAL ingéré : 18 lignes, 18 identiques. Cette feuille ventile le même montant en services par programme (sans les activités de soutien), organismes communautaires SAD et activités de soutien ; la feuille 1 répartit les activités de soutien entre les programmes.
- 2024-2025, vue D : la feuille « Info BD » liste les établissements par gouverne. La RSS 09 apparaît dans deux sections du tableau : « sous la gouverne de Santé Québec » (CISSS de la Côte-Nord) et « sous la gouverne de MSSS » (CLSC Naskapi, établissement nordique). Ce ne sont pas des doublons : chaque occurrence est écrite avec sa colonne « composante ». La ligne « Santé Québec – Siège social » est écrite comme territoire « SQ ».
- 2024-2025, vue B : la ligne « TOTAL régions 10, 17 et 18 » n'est pas ventilée par région ; elle est écrite comme territoire « NORD ». La RSS 10 figure aussi dans la section Santé Québec : le libellé « 10 » de cette ligne reste à confirmer auprès du MSSS (les régions 17 et 18 n'ont plus de ligne propre).

## 7. Non couvert

- Vues par centre d'activités : lues par build_contours_sad_ca.py (vue A, rapport_controle_sad_ca.md) et build_contours_ca.py (vue C, rapport_controle_ca.md).
- Feuilles de 2024-2025 : « Syntése » (vue B), « Par CA_SQ_MSSS » (vue C), « Info BD » (vue D).

Feuilles rencontrées et listées comme non couvertes :

- 2024-2025 / vue B / depenses-services-a-domicile-par-programme-et-par-region-2425.xlsx / feuille « Syntése 2_2425 »
- 2024-2025 / vue D / depenses_par_programme_et_par_region_2425.xlsx / feuille « Info BD »

- Feuilles « matrice méthodologique » (2013-2014, 2014-2015) et documents associés.
