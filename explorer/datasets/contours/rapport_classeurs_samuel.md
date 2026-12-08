# Comparaison des classeurs de Samuel avec les données ingérées

Généré par `explorer/build_contours_di_tsa.py` à partir des classeurs hors Git (`_eval_generalisation/`, lecture seule, valeurs en cache des formules). Tolérance : 1 $ (les classeurs arrondissent parfois à l'entier). Les montants publiés sur le site viennent toujours des fichiers du MSSS ; les classeurs ne servent qu'au contrôle et au regroupement des centres d'activités.

| Classeur | Octets | Empreinte SHA-256 (12 premiers caractères) |
|---|---|---|
| Depenses_SAD.xlsx | 146809 | `61c61959d87e` |
| historique.xlsx | 104728 | `d1529d1b73ee` |
| historique_par_region.xlsx | 36089 | `86f9a3a2eeab` |

## 1. historique.xlsx

### Feuille « Historique des dépenses » ↔ vue C, programme DI-TSA

436 cellules comparées : 432 identiques, 4 différentes, 0 absentes des données ingérées.

- écart ('2020-2021', '7164') : vue C = 914 086 / Samuel = 0
- écart ('2020-2021', '7166') : vue C = 284 599 / Samuel = 0
- écart ('2020-2021', 'TOTAL') : vue C = 1 172 438 026 / Samuel = 1 171 239 342
- écart ('2023-2024', 'TOTAL') : vue C = 1 673 036 158 / Samuel = 1 668 682 955

Lecture : la feuille recopie la colonne DI-TSA de la vue C, centre d'activités par centre d'activités, de 2013-2014 à 2023-2024. Elle y ajoute le CA 6602 « Dépistage prénatal (trisomie) », classé par le MSSS en Santé physique ; sa ligne TOTAL = total DI-TSA du MSSS + 6602 (sauf 2023-2024, saisie comme valeur fixe = total du MSSS sans le 6602). En 2020-2021, les CA 7164 et 7166 (créés cette année-là) valent 0 dans la feuille alors que le fichier du MSSS les donne en DI-TSA : le site suit le fichier du MSSS. Sur le site, le CA 6602 est montré sur une ligne à part et le total du MSSS reste visible.

### Feuille « Par grandes catégories » ↔ regroupement recalculé depuis la vue C

187 cellules comparées : 184 identiques, 3 différentes, 0 absentes des données ingérées.

- écart ('2020-2021', 'Médical') : recalcul = 7 847 787 / Samuel = 6 649 102
- écart ('2020-2021', 'Total') : recalcul = 1 172 438 026 / Samuel = 1 171 239 342
- écart ('2023-2024', 'Total') : recalcul = 1 673 036 158 / Samuel = 1 668 682 955

Les écarts éventuels viennent des écarts de la feuille « Historique des dépenses » ci-dessus (la feuille fait des SOMME.SI sur celle-ci).

### Feuille « Nbr DI TSA » (ligne Total) ↔ AS-485 p. 23 l. 3 col. 9

7 cellules comparées : 7 identiques, 0 différentes, 0 absentes des données ingérées.


Exercices de la feuille antérieurs aux Contours (non comparés, déjà dans la page Démographie par les pages 4A et 4B) : 2001-2002, 2004-2005, 2010-2011, 2011-2012, 2012-2013.

### Feuille « $ par capita DI-TSA » ↔ séries dérivées

20 cellules comparées : 18 identiques, 2 différentes, 0 absentes des données ingérées.

- écart ('2020-2021', 'Budget DI-TSA') : série dérivée = 1 172 438 026 / Samuel = 1 171 239 342
- écart ('2020-2021', '$/usager') : série dérivée = 33 500 / Samuel = 33 466

La ligne « Inflation Canada % » (2013-2014 : 1.48, 2014-2015 : 0.97, 2015-2016 : 2.01, 2016-2017 : 2.13, 2017-2018 : 1.7, 2018-2019 : 1.44, 2019-2020 : 2.4, 2020-2021 : 1.02, 2021-2022 : 5.14, 2022-2023 : 5.92) n'est pas importée : sa source n'est pas indiquée dans le classeur. Elle sera reprise d'une source officielle (Statistique Canada) à l'étape « $ constants » du plan.

Feuilles non importées : « Feuil1 » (première version 2013-2014 à 2017-2018 de la même compilation, libellés longs), « Graphiques » (graphiques seulement), « Tech data » (listes de catégories, reprises dans categories_ca_di_tsa.csv).

## 2. historique_par_region.xlsx

### Feuille « Budgets en DI-TSA » ↔ vue D, programme DI-TSA

209 cellules comparées : 209 identiques, 0 différentes, 0 absentes des données ingérées.


Notes en pied de feuille (texte de Samuel) :

> * Jusque 2014 Les dépenses du CSSS La Pommeraie et du CSSS de la Haute-Yamaska sont présentées dans la région de la Montérégie alors qu'en 2015-2016 elles seront dans la région de l'Estrie.
> ** le chiffre est de 7,3% car il exclut les montants du dépistage T21 qui sont inclus dans l'activité "santé physique"

Feuille « Tx natalité » non importée : naissances, décès et mariages 2013 à 2017p de l'Institut de la statistique du Québec, recopiés à la main et arrêtés en 2017 ; la page Démographie lit déjà la population de l'ISQ par région. « Feuil2 » est vide (un graphique).

## 3. Depenses_SAD.xlsx

### Feuilles annuelles 2013-2014 à 2022-2023 ↔ vue B

3089 cellules comparées : 2957 identiques, 132 différentes, 0 absentes des données ingérées.

- écart ('2022-2023', 'Services généraux', 'depense', '01') : vue B = 11 456 498 / Samuel = 9 710 144
- écart ('2022-2023', 'Santé physique', 'depense', '01') : vue B = 14 429 038 / Samuel = 12 229 570
- écart ('2022-2023', 'Santé mentale', 'depense', '01') : vue B = 16 560 / Samuel = 14 036
- … et 129 autres écarts.

| Exercice | Cellules | Identiques |
|---|---:|---:|
| 2013-2014 | 684 | 684 |
| 2014-2015 | 684 | 684 |
| 2015-2016 | 676 | 676 |
| 2016-2017 | 152 | 152 |
| 2017-2018 | 152 | 152 |
| 2018-2019 | 152 | 152 |
| 2019-2020 | 152 | 152 |
| 2020-2021 | 152 | 152 |
| 2021-2022 | 133 | 133 |
| 2022-2023 | 152 | 20 |

2022-2023 : la feuille « Depenses SAD22-23 » n'est pas une copie du fichier du MSSS de la vue B. Son GRAND TOTAL par région égale le SOUS-TOTAL de la vue A (services à domicile sans les activités de soutien) : 19 régions sur 19. Les activités de soutien (environ 15 % du total) n'y sont pas réparties entre les programmes, d'où les écarts de 2022-2023.

### Feuille « Sommaire », tableau « SERVICES À DOMICILE EN DI-TSA PAR RÉGION » ↔ vue B, programme DI-TSA

207 cellules comparées : 150 identiques, 57 différentes, 0 absentes des données ingérées.


| Exercice | Régions | Identiques | Total Québec vue B | Total Québec Samuel |
|---|---:|---:|---:|---:|
| 2013-2014 | 19 | 0 | 61 703 438 | 100 598 343 |
| 2014-2015 | 19 | 0 | 65 612 853 | 104 270 002 |
| 2015-2016 | 19 | 19 | 67 029 938 | 67 029 938 |
| 2016-2017 | 19 | 19 | 66 833 715 | 66 833 715 |
| 2017-2018 | 19 | 19 | 74 996 177 | 74 996 177 |
| 2018-2019 | 19 | 19 | 83 249 281 | 83 249 281 |
| 2019-2020 | 19 | 19 | 98 493 248 | 98 493 248 |
| 2020-2021 | 19 | 19 | 122 577 890 | 122 577 890 |
| 2021-2022 | 19 | 19 | 146 385 761 | 146 385 761 |
| 2022-2023 | 19 | 0 | 181 611 342 | 152 804 991 |
| 2023-2024 | 17 | 17 | 195 606 378 | 195 606 378 |

- 2013-2014, 2014-2015 : les montants du Sommaire sont ceux du bloc « Services généraux » de la feuille annuelle, pas ceux du bloc « Déficience intellectuelle et TSA » (erreur de référence dans le classeur).
- 2022-2023 : montants sans les activités de soutien (voir la feuille « Depenses SAD22-23 » ci-dessus).

### Feuille « Sommaire », tableau « SERVICES À DOMICILE Soutien aux familles de personnes handicapées - Allocations » ↔ vue A, CA 7080

205 cellules comparées : 205 identiques, 0 différentes, 0 absentes des données ingérées.


