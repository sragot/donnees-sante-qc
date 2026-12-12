# Traduction de l'interface (français → anglais)

Le site est en français par défaut. Le sélecteur **FR | EN** du menu (ou `?lang=en` dans l'URL) affiche
l'interface en anglais ; le choix est mémorisé dans le navigateur.

## Fichiers

| Fichier | Rôle |
|---|---|
| `../i18n.js` | Moteur : choisit la langue, charge le dictionnaire, traduit la page et ce que les scripts y ajoutent. |
| `en.json` | **Le fichier à éditer** : les traductions anglaises. |
| `en.js` | Copie de `en.json` pour les pages ouvertes en `file://`. Générée : `python explorer/build_i18n.py`. |
| `GLOSSAIRE.md` | Termes spécialisés, avec sources, à valider. |
| `../../i18n_manquants.js` | Relevé des textes encore sans traduction (Playwright). |

## Principe

Le texte français des pages et des scripts sert de clé (à la manière de gettext) : il n'y a pas de `fr.json`.
`en.json` a quatre sections :

- `textes` : texte français exact (espaces normalisés) → anglais ;
- `motifs` : texte avec variables → anglais. `{x}` prend n'importe quel texte ; `{x:regex}` restreint la variable
  (ex. `{a:\d\d\d\d-\d\d\d\d}` pour un exercice ; pas d'accolades ni de groupes capturants dans la regex).
  Les variables sont traduites à leur tour si elles ont une traduction ;
- `html` : contenu HTML d'un paragraphe mêlant texte et balises (liens, `<code>`, `<strong>`) → HTML anglais.
  Un élément à `id` (ex. `<span id="version">`) y est vide : son contenu, rempli par le script, est gardé ;
- `citations` : remplacements de sous-chaînes appliqués aux références APA et BibTeX (bouton « Citer »).
- `formulaires` : expressions des libellés officiels des formulaires (titres de pages, colonnes, lignes des
  gabarits), appliquées aux éléments marqués `data-i18n="formulaire"`. Ces libellés ont des centaines de
  variantes, souvent abîmées par l'OCR : chaque expression est remplacée là où elle apparaît, la plus longue
  d'abord, sans tenir compte de la casse (le texte TOUT EN MAJUSCULES reste en majuscules ; tirets, barres
  obliques et apostrophes souples). Pour corriger une tournure, ajouter une expression plus longue. Le libellé
  français d'origine est affiché en infobulle. Ne jamais mettre une expression dont la traduction contient
  le mot source seul et peut se relire comme du français (ex. « an » : les sorties ne sont pas retraduites,
  mais le texte anglais d'une autre source le serait).

Ce qui n'est **pas** traduit : tout élément marqué `translate="no"` sans `data-i18n="formulaire"` (références
de citation), et tout texte absent de `en.json` (noms d'établissements, de régions, codes et libellés des
centres d'activités).
Les exports CSV gardent leurs noms de colonnes et remarques en français. Les nombres et les dates suivent la
langue (`1 234,5` / `1,234.5`).

## Après une modification du site

1. Modifier `en.json`, puis `python explorer/build_i18n.py` (vérifie le fichier et régénère `en.js`).
2. Relever les textes sans traduction : `node explorer/i18n_manquants.js . manquants.json` depuis la racine du dépôt
   (parcourt les pages en anglais, change chaque menu déroulant, écrit la liste dans `manquants.json`). La liste
   contient aussi des données non traduites volontairement (noms, libellés officiels) : ne traduire que l'interface.
