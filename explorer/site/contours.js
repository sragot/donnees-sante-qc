// Fichiers bruts (fiches PDF du MGF) : sur GitHub, dans le dépôt public, pas sur le site.
const BRUTS_URL = "https://github.com/sragot/donnees-sante-qc/blob/main/";
/* Page « tableau » des Contours financiers (contours.html) : vues D (dépenses par programme ×
   région) et B (services à domicile par programme × région), à partir des observations exportées
   par explorer/build_contours_site.py dans data/contours.js (window.CONTOURS, fonctionne en file://).

   Tout l'état est dans l'URL : ?vue=D|B&mode=exercice|evolution&annee=2016-2017&territoire=quebec|01…18
   [&de=2013-2014&a=2024-2025 : taux de variation entre deux exercices, mode évolution]
   (history.pushState / popstate, « Copier le lien »). Unités : « $ » (dollars courants) dans les
   en-têtes de colonnes, l'export CSV et « Citer ». Le Québec affiché est le total du fichier
   (est_total_fichier), jamais une somme de régions calculée côté page. */
"use strict";

/* Langue de l'interface (explorer/site/i18n.js) : format des nombres et des dates */
const LOCALE = (window.I18N && window.I18N.locale) || "fr-CA";
const T = (s) => (window.I18N ? window.I18N.t(s) : s);
const CIT = (s) => (window.I18N ? window.I18N.citation(s) : s);

const C = window.CONTOURS;
const META = C.meta;          // métadonnées du jeu (dataset.json + commit git)
const OBS = C.obs;            // clé "exercice|vue|programme|mesure|rss" -> valeur, ou liste de valeurs (doublon)
const TOT = C.tot || {};      // clés dont est_total_fichier = « oui » (total Québec du fichier, rss vide)
const COMP = C.comp || {};    // clé -> [[composante, valeur], …] : région présente dans deux sections de gouverne
                              // du fichier (RSS 09 en 2024-2025, vue D), valeur = somme des composantes

/* Vue C (programme × centre d'activités, total Québec) : data/contours_ca.js (window.CONTOURS_CA),
   versée dans OBS/TOT avec la même clé que les vues B et D ; le champ « rss » porte alors le code
   du centre d'activités ("" = ligne de total du fichier). */
const CA = window.CONTOURS_CA || null;
const NOMS_CA = CA ? CA.noms : {};
if (CA) {
  for (const [k, v] of Object.entries(CA.obs)) {
    const [ex, prog, ca] = k.split("|");
    const kk = ex + "|C|" + prog + "|" + (prog === "" ? "GRAND TOTAL" : "depense") + "|" + ca;
    OBS[kk] = v;
    if (CA.tot[k]) TOT[kk] = 1;
  }
}
const $ = (id) => document.getElementById(id);

/* Fiches du Manuel de gestion financière (MGF) : code de centre d'activités -> PDF versé dans
   « Contours financiers/Manuel de gestion financière/ » (index_mgf de build_contours.py). Le MGF
   en ligne (G26) n'a pas d'adresse stable par centre d'activités : on renvoie à sa table des matières. */
const MGF = (CA && CA.mgf) || {};
const MGF_G26 = "https://g26.pub.msss.rtss.qc.ca/Formulaires/MGF/ListeTableMatieres.aspx";
function lienMGF(code) {
  const f = MGF[String(code).slice(0, 4)];
  return f ? ` <a class="mgf" href="${BRUTS_URL}${encodeURI(f)}" title="Fiche ${esc(String(code).slice(0, 4))} du Manuel de gestion financière (PDF)">MGF</a>` : "";
}

const NF0 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });   // montants à l'écran, sans décimales
const NF2 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });   // infobulle des doublons
const NFS = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0, signDisplay: "exceptZero" }); // écarts en $
const NFP2 = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" }); // TCAM
const NFP = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1, signDisplay: "exceptZero" }); // écarts en %

const EXERCICES = META.exercices;                 // triés : 2013-2014 … 2024-2025
const TERRITOIRES = META.territoires;             // [{rss:"", nom:"Québec"}, {rss:"01",…}, …]

// rangées de la vue C : OC d'abord, puis les codes numériques, puis CNR-nn ; libellé le plus récent
const rangCA = (c) => (c === "OC" ? 0 : /^\d+$/.test(c) ? 1 : 2);
const CENTRES = [{ rss: "", nom: "Québec" }].concat(Object.keys(NOMS_CA)
  .sort((a, b) => rangCA(a) - rangCA(b) || a.localeCompare(b, "fr", { numeric: true }))
  .map((c) => ({ rss: c, nom: NOMS_CA[c][NOMS_CA[c].length - 1][1] })));
// libellé d'un centre d'activités tel qu'écrit dans le fichier d'un exercice donné
function nomCA(code, ex) {
  const l = NOMS_CA[code] || [];
  let nom = l.length ? l[0][1] : "";
  for (const [debut, n] of l) if (debut <= ex) nom = n;
  return nom;
}
// rangées (territoires ou centres d'activités) de la vue courante
function rangees(vue) { return vue === "C" ? CENTRES : TERRITOIRES; }
// vues disponibles (fonction : INFO est construit plus bas)
const vuesOk = () => ["D", "B"].concat(CA ? ["C"] : [], EXERCICES.some((ex) => INFO[ex + "|A"]) ? ["A"] : []);

/* Vue A (SAD par centre d'activités × région) : la « colonne » du fichier (code de centre d'activités
   ou sous-total) tient lieu de programme. Libellé affiché : « code – libellé du fichier de l'exercice ». */
const COLONNES_A = META.colonnes_a || {};
const SOUS_TOTAUX_A = new Set(["SOUS-TOTAL", "SOUTIEN", "OC", "TOTAL", "T1.1", "T1-OC", "T1-SOUTIEN", "T1",
  "T2.1", "T2-SOUTIEN", "T2", "SAD-T1-T2"]);
function libelleProg(vue, prog, ex) {
  if (vue !== "A") return prog;
  let lib = ex ? (COLONNES_A[ex] || {})[prog] : undefined;
  if (lib === undefined) // évolution : libellé le plus récent
    for (const e of EXERCICES) if ((COLONNES_A[e] || {})[prog] !== undefined) lib = COLONNES_A[e][prog];
  return /^\d{4}/.test(prog) ? prog + " – " + (lib || "") : (lib || prog);
}
const UNITE = META.unite || "$";

// Ordre canonique des mesures de la forme « blocs-lignes » de la vue B (libellés exacts du fichier)
const MESURES_BLOCS = ["SOUS TOTAL SERVICES", "ACTIVITÉS DE SOUTIEN", "TOTAL SERVICES ET SOUTIEN",
  "Organismes communautaires", "GRAND TOTAL"];

/* Index des observations : INFO["exercice|vue"] = { matrice, programmes[], mesures[] }
   (ordre de première apparition dans le CSV) et DATA imbriqué pour les lectures. */
const INFO = {};
const DATA = {};
for (const cle of Object.keys(OBS)) {
  const parties = cle.split("|"); // aucun libellé ne contient « | » (vérifié à l'export)
  const [ex, vue, prog, mesure, rss] = parties;
  const k = ex + "|" + vue;
  const info = (INFO[k] = INFO[k] || { matrice: false, programmes: [], mesures: [] });
  if (!info.programmes.includes(prog)) info.programmes.push(prog);
  if (!info.mesures.includes(mesure)) info.mesures.push(mesure);
  if (mesure === "depense") info.matrice = true; // forme « matrice » (vue D, et vue B à partir de 2016-2017)
  const d = (((DATA[ex] = DATA[ex] || {})[vue] = DATA[ex][vue] || {})[prog] = DATA[ex][vue][prog] || {});
  ((d[mesure] = d[mesure] || {}))[rss] = OBS[cle];
}
// ordre canonique des mesures en blocs-lignes
for (const k of Object.keys(INFO)) {
  const m = INFO[k].mesures;
  m.sort((a, b) => {
    const ia = MESURES_BLOCS.indexOf(a), ib = MESURES_BLOCS.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
}

/* ---------- état et URL ---------- */

let etat = { vue: "D", mode: "exercice", annee: EXERCICES[EXERCICES.length - 1], territoire: "quebec", mesure: "GRAND TOTAL",
  de: "", a: "", prog: "", reg: "" }; // prog/reg : filtres programme et région ("" = tous) ; de/a : bornes du taux de variation entre deux exercices (mode évolution ; de = "" → désactivé)

function lireURL() {
  const p = new URLSearchParams(location.search);
  if (vuesOk().includes(p.get("vue"))) etat.vue = p.get("vue");
  if (["exercice", "evolution"].includes(p.get("mode"))) etat.mode = p.get("mode");
  if (EXERCICES.includes(p.get("annee"))) etat.annee = p.get("annee");
  const t = etat.vue === "C" ? p.get("ca") : p.get("territoire");
  if (t === "quebec" || rangees(etat.vue).some((x) => x.rss === t)) etat.territoire = t;
  else etat.territoire = "quebec";
  if (p.get("mesure")) etat.mesure = p.get("mesure");
  etat.de = EXERCICES.includes(p.get("de")) ? p.get("de") : "";
  etat.a = EXERCICES.includes(p.get("a")) ? p.get("a") : "";
  etat.prog = programmesVue(etat.vue).includes(p.get("prog")) ? p.get("prog") : "";
  etat.reg = etat.vue !== "C" && TERRITOIRES.some((x) => x.rss && x.rss === p.get("region")) ? p.get("region") : "";
  normaliserPeriode();
}

/* ---------- filtres programme et région ----------
   prog : une colonne (mode exercice) ou une ligne (mode évolution) ; la colonne GRAND TOTAL est alors
   masquée, la ligne GRAND TOTAL gardée en évolution. region : une rangée (mode exercice, vues A, B, D),
   la rangée « Québec (total du fichier) » restant affichée. Filtres repris dans l'URL et l'export. */
function programmesVue(vue) { return lignesEvolutionBrutes(vue).filter((p) => p !== ""); }
const progVisible = (p) => !etat.prog || p === etat.prog;
const rangeeVisible = (rss) => !etat.reg || etat.vue === "C" || rss === "" || rss === etat.reg;

/* Période du taux de variation : « à » vaut le dernier exercice si absent ; bornes remises dans l'ordre. */
function normaliserPeriode() {
  if (!etat.de) { etat.a = ""; return; }
  if (!etat.a) etat.a = EXERCICES[EXERCICES.length - 1];
  if (EXERCICES.indexOf(etat.de) > EXERCICES.indexOf(etat.a)) [etat.de, etat.a] = [etat.a, etat.de];
}
function periodeActive() {
  return etat.mode === "evolution" && etat.de && etat.a && etat.de !== etat.a;
}

function mesureAffichee() {
  // sélecteur de mesure : vue B, mode exercice, forme blocs-lignes (2013-2014 à 2015-2016)
  return etat.mode === "exercice" && etat.vue === "B" && !INFO[etat.annee + "|B"].matrice;
}

function urlEtat() {
  const p = new URLSearchParams({ vue: etat.vue, mode: etat.mode, annee: etat.annee });
  p.set(etat.vue === "C" ? "ca" : "territoire", etat.territoire);
  if (mesureAffichee()) p.set("mesure", etat.mesure);
  if (etat.mode === "evolution" && etat.de) { p.set("de", etat.de); p.set("a", etat.a); }
  if (etat.prog) p.set("prog", etat.prog);
  if (etat.reg && etat.mode === "exercice" && etat.vue !== "C") p.set("region", etat.reg);
  if (window.I18N && window.I18N.lang !== "fr") p.set("lang", window.I18N.lang);   // langue de l'interface
  return location.origin + location.pathname + "?" + p.toString();
}

/* lien vers le mode « évolution » d'une rangée (territoire ou centre d'activités) de la vue */
function urlEvolution(vue, territoire) {
  const p = new URLSearchParams({ vue, mode: "evolution", annee: etat.annee });
  p.set(vue === "C" ? "ca" : "territoire", territoire);
  return "?" + p.toString();
}

/* ---------- utilitaires ---------- */

const texte = (s) => (s == null ? "" : String(s));
function esc(s) {
  return texte(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
function cle(ex, vue, prog, mesure, rss) {
  return ex + "|" + vue + "|" + prog + "|" + mesure + "|" + rss;
}
function val(ex, vue, prog, mesure, rss) {
  const d = ((((DATA[ex] || {})[vue] || {})[prog] || {})[mesure] || {});
  return Object.prototype.hasOwnProperty.call(d, rss) ? d[rss] : undefined; // nombre, liste (doublon) ou undefined
}
function rssDe(territoire) {
  return territoire === "quebec" ? "" : territoire;
}
function nomTerritoire(t) {
  if (t === "quebec") return "Québec (total du fichier)";
  const x = rangees(etat.vue).find((y) => y.rss === t);
  return t + " – " + (x ? x.nom : "");
}

/* Détail d'une valeur sommée de composantes (texte d'infobulle et d'export), ou "" */
function texteComposantes(k) {
  const parts = COMP[k];
  if (!parts) return "";
  return "somme de " + parts.length + " lignes du fichier (une par gouverne) : " +
    parts.map(([c, x]) => c + " " + NF2.format(x) + " " + UNITE).join(" + ");
}

/* Cellule d'un tableau : valeur fr-CA sans décimales ; « — » si absente ; « ⚠ » avec infobulle
   listant les valeurs si la cellule est en doublon (jamais additionnée) ; « Σ » avec infobulle
   si la valeur est la somme des composantes d'une région (k = clé de l'observation). */
function cellule(v, extra, k) {
  const cls = "v" + (extra ? " " + extra : "");
  if (v === undefined) return `<td class="${cls} vide">—</td>`;
  if (Array.isArray(v)) {
    const liste = v.map((x) => NF2.format(x)).join(" $ ; ") + " $";
    return `<td class="${cls} doublon" title="Cellule en doublon dans le fichier source : ${esc(liste)} — valeurs non additionnées.">⚠</td>`;
  }
  const tc = k ? texteComposantes(k) : "";
  if (tc) return `<td class="${cls} compose" title="${esc(tc)}">${NF0.format(v)}<sup>Σ</sup></td>`;
  return `<td class="${cls}">${NF0.format(v)}</td>`;
}

/* ---------- sélecteurs ---------- */

function remplirSelect(sel, options, valeur) {
  sel.innerHTML = "";
  for (const o of options) sel.appendChild(new Option(o.label, o.value));
  sel.value = valeur;
}

function remplirSelecteurs() {
  $("vue").value = etat.vue;
  $("mode").value = etat.mode;
  remplirSelect($("annee"), EXERCICES.slice().reverse().map((a) => ({ label: a, value: a })), etat.annee);
  if (!rangees(etat.vue).some((x) => x.rss === etat.territoire)) etat.territoire = "quebec";
  remplirSelect($("territoire"),
    [{ label: "Québec (total du fichier)", value: "quebec" }]
      .concat(rangees(etat.vue).filter((x) => x.rss).map((x) => ({ label: x.rss + " – " + x.nom, value: x.rss }))),
    etat.territoire);
  $("lab-territoire-texte").textContent = etat.vue === "C" ? "Centre d'activités" : "Territoire";
  $("lab-filtre").hidden = !(etat.vue === "C" && etat.mode === "exercice");
  const afficheMesure = mesureAffichee();
  const mesures = afficheMesure ? INFO[etat.annee + "|B"].mesures : [];
  if (afficheMesure && !mesures.includes(etat.mesure)) etat.mesure = "GRAND TOTAL";
  remplirSelect($("mesure"), mesures.map((m) => ({ label: m, value: m })), etat.mesure);
  $("lab-annee").hidden = etat.mode !== "exercice";
  $("lab-territoire").hidden = etat.mode !== "evolution";
  $("lab-mesure").hidden = !afficheMesure;
  remplirSelect($("de"), [{ label: "aucun (désactivé)", value: "" }]
    .concat(EXERCICES.map((a) => ({ label: a, value: a }))), etat.de);
  remplirSelect($("a"), EXERCICES.map((a) => ({ label: a, value: a })), etat.a || EXERCICES[EXERCICES.length - 1]);
  $("a").disabled = !etat.de;
  $("lab-periode").hidden = etat.mode !== "evolution";
  const progs = programmesVue(etat.vue);
  if (!progs.includes(etat.prog)) etat.prog = "";
  $("lab-prog-texte").textContent = etat.vue === "A" ? "Centre d'activités (colonne)" : "Programme";
  remplirSelect($("prog"), [{ label: "Tous", value: "" }]
    .concat(progs.map((p) => ({ label: libelleProg(etat.vue, p), value: p }))), etat.prog);
  remplirSelect($("region"), [{ label: "Toutes", value: "" }]
    .concat(TERRITOIRES.filter((x) => /^\d\d$/.test(x.rss)).map((x) => ({ label: x.rss + " – " + x.nom, value: x.rss }))), etat.reg);
  $("lab-region").hidden = etat.mode !== "exercice" || etat.vue === "C";
}

/* ---------- mode « exercice » : régions × programmes pour un exercice ---------- */

function rendreExercice() {
  const ex = etat.annee, vue = etat.vue;
  const info = INFO[ex + "|" + vue];
  const blocs = vue === "B" && !info.matrice;
  const mesure = blocs ? etat.mesure : "depense";
  const programmes = (blocs ? info.programmes : info.programmes.filter((p) => p !== "")).filter(progVisible);
  const grandTotal = !blocs && vue !== "A" && !etat.prog; // colonne GRAND TOTAL, masquée si un programme est filtré

  let h = `<div class="entete">
    <div><span class="etiq">Vue :</span> <strong>${esc(META.vues[vue].titre)}</strong></div>
    <div class="code">${esc(META.titre)}</div>
    <div><span class="etiq">Exercice financier :</span> ${esc(ex)}${blocs ? ` <span class="etiq">· mesure :</span> ${esc(mesure)}` : ""}</div>
    <div class="code etiq">${blocs ? "Forme blocs-lignes du fichier" : "Forme matrice du fichier"}</div>
  </div>`;
  if (vue === "C") h += `<p class="renvoi">Pour la Déficience intellectuelle et TSA regroupée en grandes catégories (Subventions, Hébergement, Services…) et les dépenses par usager : <a href="di-tsa.html">page DI-TSA par catégorie</a>.</p>`;
  h += `<h2 class="titre-page">${esc(META.vues[vue].titre)}${blocs ? ` — mesure « ${esc(mesure)} »` : ""}</h2>`;
  const estC = vue === "C";
  h += `<section class="bloc"><table class="form"><thead><tr><th>${estC ? "Centre d'activités" : "Région"}</th>`;
  const estA = vue === "A";
  for (const p of programmes)
    h += `<th${estA && SOUS_TOTAUX_A.has(p) ? ' class="total"' : ""}>${esc(libelleProg(vue, p, ex))}${estA ? lienMGF(p) : ""}<br><span class="u">${esc(UNITE)}</span></th>`;
  if (grandTotal) h += `<th class="total">GRAND TOTAL<br><span class="u">${esc(UNITE)}</span></th>`;
  h += `</tr></thead><tbody>`;
  for (const t of rangees(vue)) {
    const rss = t.rss, estQ = rss === "";
    if (!rangeeVisible(rss)) continue;
    // vue C : seuls les centres d'activités présents dans le fichier de l'exercice, libellé de ce fichier
    if (estC && !estQ && val(ex, vue, "", "GRAND TOTAL", rss) === undefined &&
      !programmes.some((p) => val(ex, vue, p, mesure, rss) !== undefined)) continue;
    const libelle = estQ ? "Québec (total du fichier)" : rss + " – " + (estC ? nomCA(rss, ex) : t.nom);
    // lignes propres à certains fichiers (SQ, NORD) : affichées seulement l'exercice où elles existent
    if (!/^(\d\d)?$/.test(rss) && !programmes.concat([""]).some((p) =>
      val(ex, vue, p, p === "" ? "GRAND TOTAL" : mesure, rss) !== undefined)) continue;
    h += `<tr${estQ ? ' class="total"' : ""} data-filtre="${esc(libelle.toLowerCase())}"><td class="lib">` +
      `<a href="${esc(urlEvolution(vue, estQ ? "quebec" : rss))}" title="Voir l'évolution de cette rangée de ${esc(EXERCICES[0])} à ${esc(EXERCICES[EXERCICES.length - 1])}">${esc(libelle)}</a>${estC && !estQ ? lienMGF(rss) : ""}</td>`;
    for (const p of programmes)
      h += cellule(val(ex, vue, p, mesure, rss), estA && SOUS_TOTAUX_A.has(p) ? "total" : "", cle(ex, vue, p, mesure, rss));
    if (grandTotal) h += cellule(val(ex, vue, "", "GRAND TOTAL", rss), "total", cle(ex, vue, "", "GRAND TOTAL", rss));
    h += `</tr>`;
  }
  h += `</tbody></table></section>`;
  return h;
}

/* ---------- mode « évolution » : programmes × exercices pour un territoire ---------- */

// lignes de la table d'évolution : union des programmes de la vue, puis la ligne GRAND TOTAL
function lignesEvolution(vue, rss) {
  return lignesEvolutionBrutes(vue, rss).filter((p) => p === "" || progVisible(p));
}
function lignesEvolutionBrutes(vue, rss) {
  const progs = [];
  let total = false;
  for (const ex of EXERCICES) {
    for (const p of INFO[ex + "|" + vue].programmes) {
      if (p === "") { total = true; continue; }
      if (!progs.includes(p)) progs.push(p);
    }
  }
  if (total) progs.push("");
  // vue C : un centre d'activités ne touche souvent que quelques programmes ; on n'affiche que ceux
  // qui ont au moins une valeur sur la période
  if (vue === "C" && rss !== undefined)
    return progs.filter((p) => EXERCICES.some((ex) => val(ex, vue, p, mesureEvolution(ex, vue, p), rss) !== undefined));
  return progs;
}

// mesure à lire pour un programme à un exercice : GRAND TOTAL en blocs-lignes (vue B avant
// 2016-2017, pour comparer avec la colonne GRAND TOTAL de la matrice), « depense » sinon
function mesureEvolution(ex, vue, prog) {
  if (!INFO[ex + "|" + vue].matrice) return "GRAND TOTAL";
  return prog === "" ? "GRAND TOTAL" : "depense";
}

/* Taux de variation entre deux exercices (de → a) pour une série : écart en $, variation en %
   et taux de croissance annuel moyen (TCAM, en % par an, sur le nombre d'exercices écoulés).
   Rien n'est calculé si une borne est absente, en doublon ou nulle (TCAM : bornes positives). */
function variationPeriode(vue, prog, rss) {
  const lire = (ex) => val(ex, vue, prog, mesureEvolution(ex, vue, prog), rss);
  const v1 = lire(etat.de), v2 = lire(etat.a);
  const n = EXERCICES.indexOf(etat.a) - EXERCICES.indexOf(etat.de);
  const r = { v1, v2, n, ecart: undefined, pct: undefined, tcam: undefined, motif: "" };
  if (Array.isArray(v1) || Array.isArray(v2)) { r.motif = "borne en doublon dans le fichier source"; return r; }
  if (v1 === undefined || v2 === undefined) { r.motif = "valeur absente à une borne"; return r; }
  r.ecart = v2 - v1;
  if (v1 !== 0) r.pct = (v2 - v1) / v1 * 100;
  else r.motif = "valeur nulle au départ";
  if (v1 > 0 && v2 > 0 && n > 0) r.tcam = (Math.pow(v2 / v1, 1 / n) - 1) * 100;
  return r;
}

// ruptures déclarées qui concernent la vue courante (champ « vues » absent = toutes les vues)
function rupturesVue() {
  return (META.ruptures || []).filter((r) => !r.vues || r.vues.includes(etat.vue));
}

// ruptures déclarées traversées par la période de → a
function rupturesTraversees() {
  if (!periodeActive()) return [];
  const i1 = EXERCICES.indexOf(etat.de), i2 = EXERCICES.indexOf(etat.a);
  return rupturesVue().filter((r) => {
    const j = EXERCICES.indexOf(r.entre[1]);
    return j > i1 && j <= i2;
  });
}

function rendreEvolution() {
  const vue = etat.vue, rss = rssDe(etat.territoire);
  const lignes = lignesEvolution(vue, rss);

  // ruptures déclarées dans dataset.json (affichées telles quelles, jamais réécrites en dur)
  const ruptures = rupturesVue().filter((r) => r.mode === "reliee_avec_avertissement" &&
    EXERCICES.includes(r.entre[1]));
  const colsRupture = new Set(ruptures.map((r) => EXERCICES.indexOf(r.entre[1])));

  let h = `<div class="entete">
    <div><span class="etiq">Vue :</span> <strong>${esc(META.vues[vue].titre)}</strong></div>
    <div class="code">${esc(META.titre)}</div>
    <div><span class="etiq">${vue === "C" ? "Centre d'activités" : "Territoire"} :</span> <strong>${esc(nomTerritoire(etat.territoire))}</strong>${vue === "C" ? lienMGF(rss) : ""}</div>
    <div class="code etiq">Exercices 2013-2014 à 2024-2025</div>
  </div>`;
  h += `<h2 class="titre-page">Évolution — ${esc(nomTerritoire(etat.territoire))}</h2>`;
  h += `<section class="bloc"><table class="form temps"><thead><tr><th>${vue === "A" ? "Centre d'activités" : "Programme"}</th>`;
  EXERCICES.forEach((ex, i) => {
    const r = colsRupture.has(i) ? ' class="rupt"' : "";
    const ru = ruptures.find((x) => EXERCICES.indexOf(x.entre[1]) === i);
    h += `<th${r}${ru ? ` title="${esc(ru.avertissement)}"` : ""}>${esc(ex)}<br><span class="u">${esc(UNITE)}</span></th>`;
  });
  h += `</tr></thead><tbody>`;
  for (const prog of lignes) {
    const estTotal = prog === "";
    h += `<tr${estTotal ? ' class="total"' : ""}><td class="lib">${esc(estTotal ? "GRAND TOTAL" : libelleProg(vue, prog))}${vue === "A" && !estTotal ? lienMGF(prog) : ""}</td>`;
    let precedente;
    EXERCICES.forEach((ex, i) => {
      const mesure = mesureEvolution(ex, vue, prog);
      const v = val(ex, vue, prog, mesure, rss);
      const r = colsRupture.has(i) ? " rupt" : "";
      if (Array.isArray(v)) {
        // doublon : « ⚠ » + infobulle, écart non calculé, valeur précédente inchangée
        const liste = v.map((x) => NF2.format(x)).join(" $ ; ") + " $";
        h += `<td class="v${r} doublon" title="Cellule en doublon dans le fichier source : ${esc(liste)} — valeurs non additionnées.">⚠<span class="var">—</span></td>`;
      } else if (v === undefined) {
        h += `<td class="v${r} vide">—<span class="var">—</span></td>`;
      } else {
        let varHtml = '<span class="var">—</span>';
        if (typeof precedente === "number" && precedente !== 0)
          varHtml = `<span class="var">${NFP.format((v - precedente) / precedente * 100)} %</span>`;
        const tc = texteComposantes(cle(ex, vue, prog, mesure, rss));
        h += tc ? `<td class="v${r} compose" title="${esc(tc)}">${NF0.format(v)}<sup>Σ</sup>${varHtml}</td>`
          : `<td class="v${r}">${NF0.format(v)}${varHtml}</td>`;
        precedente = v;
      }
    });
    h += `</tr>`;
  }
  h += `</tbody></table></section>`;
  if (periodeActive()) h += tableauPeriode(vue, rss, lignes);
  return h;
}

/* Tableau des taux de variation entre les deux exercices choisis (sous le tableau d'évolution). */
function tableauPeriode(vue, rss, lignes) {
  const n = EXERCICES.indexOf(etat.a) - EXERCICES.indexOf(etat.de);
  const tr = rupturesTraversees();
  let h = `<h2 class="titre-page">Taux de variation ${esc(etat.de)} → ${esc(etat.a)} — ${esc(nomTerritoire(etat.territoire))}</h2>`;
  if (tr.length)
    h += `<p class="avis-periode">⚠ Cette période traverse la rupture ${esc(tr.map((x) => x.entre.join(" → ")).join(", "))} ` +
      `(séries reliées avec avertissement, voir le bandeau ci-dessus) : taux à interpréter avec prudence.</p>`;
  h += `<section class="bloc"><table class="form periode"><thead><tr><th>${vue === "A" ? "Centre d'activités" : "Programme"}</th>
    <th>${esc(etat.de)}<br><span class="u">${esc(UNITE)}</span></th>
    <th>${esc(etat.a)}<br><span class="u">${esc(UNITE)}</span></th>
    <th>Écart<br><span class="u">${esc(UNITE)}</span></th>
    <th>Variation<br><span class="u">%</span></th>
    <th>Taux annuel moyen<br><span class="u">% par an, sur ${n} exercice${n > 1 ? "s" : ""}</span></th></tr></thead><tbody>`;
  const cel = (v, f, suff, motif) => v === undefined || Array.isArray(v)
    ? `<td class="v vide"${motif ? ` title="${esc("Non calculé : " + motif + ".")}"` : ""}>${Array.isArray(v) ? "⚠" : "—"}</td>`
    : `<td class="v">${f.format(v)}${suff}</td>`;
  for (const prog of lignes) {
    const x = variationPeriode(vue, prog, rss);
    const estTotal = prog === "";
    h += `<tr${estTotal ? ' class="total"' : ""}><td class="lib">${esc(estTotal ? "GRAND TOTAL" : libelleProg(vue, prog))}${vue === "A" && !estTotal ? lienMGF(prog) : ""}</td>`;
    h += Array.isArray(x.v1) ? cellule(x.v1) : cel(x.v1, NF0, "", "");
    h += Array.isArray(x.v2) ? cellule(x.v2) : cel(x.v2, NF0, "", "");
    h += cel(x.ecart, NFS, "", x.motif) + cel(x.pct, NFP, " %", x.motif) + cel(x.tcam, NFP2, " %", x.motif);
    h += `</tr>`;
  }
  h += `</tbody></table></section>`;
  return h;
}

/* ---------- notes communes ---------- */

let etatCompose = false;  // une valeur « Σ » est affichée (note explicative)
let etatSpeciaux = false; // une ligne SQ ou NORD est affichée (note explicative)
function notes(aDesDoublons) {
  const n = [];
  if (etat.vue === "A" || etat.vue === "C") n.push(`Codes de centre d\'activités : voir le Manuel de gestion financière (MGF) du MSSS. Le lien « MGF » ouvre la fiche du centre d\'activités versée dans le dépôt (40 fiches) ; pour les autres, consulter la <a href="${MGF_G26}">table des matières du MGF en ligne</a> (accès au réseau G26, pas d\'adresse stable par centre d\'activités).`);
  n.push(`Montants en dollars courants (${UNITE}), tels que publiés dans les fichiers.`);
  if (etat.vue === "A") {
    n.push("Vue A : dépenses de services à domicile par centre d'activités et par région. Chaque colonne porte le code du " +
      "centre d'activités et le libellé du fichier de l'exercice ; les colonnes de sous-total sont grisées. Le total " +
      "(TOTAL jusqu'en 2023-2024, « Tableau 1 TOTAL » en 2024-2025) est égal au GRAND TOTAL de la vue B, sauf en " +
      "2021-2022 (écart de 450 000 $, rapport de contrôle de la vue A).");
    n.push("2024-2025 : nouvelle forme du fichier (univers des centres d'activités révisé). Les codes 6170 et 6530 sont remplacés " +
      "par 6173/6174 et 6531/6532 ; un tableau 2 (service et intervention à domicile offerts par les centres hospitaliers, " +
      "colonnes T2…) s'ajoute ; « SAD-T1-T2 » = total des tableaux 1 et 2. « -ALLOC » marque la colonne des allocations directes " +
      "(chèque emploi-service), qui partage le code de l'aide à domicile.");
  }
  if (etat.vue === "C") {
    n.push("Vue C : dépenses par programme et par centre d'activités, pour l'ensemble du Québec seulement (le fichier n'est pas " +
      "ventilé par région). La ligne « Québec (total du fichier) » est la ligne de total du fichier ; elle est identique, " +
      "programme par programme, au total du Québec de la vue D (rapport de contrôle de la vue C).");
    n.push("Codes attribués par ce site, absents du fichier : OC = « Crédits des organismes communautaires » (en 2024-2025, " +
      "ligne « Charges non réparties – Organismes communautaires », gardée sous le même code) ; CNR-nn = autres « Charges non " +
      "réparties » de 2024-2025, numérotées dans l'ordre du fichier. Les libellés sont ceux du fichier de chaque exercice.");
  }
  if (etat.vue === "B" || etat.vue === "D") n.push("Le Québec affiché est le total du fichier (colonne GRAND TOTAL du fichier source) : aucune somme de régions " +
    "n'est calculée dans cette page. Écarts connus entre le total du fichier et la somme des territoires " +
    "(rapport de contrôle §2) : 2021-2022 (vue B, Santé physique, +311 541 $) et des arrondis de moins de 1 $ en 2022-2023 (vue D).");
  if (etatSpeciaux)
    n.push("SQ et NORD ne sont pas des régions sociosanitaires : ce sont des lignes propres aux fichiers de 2024-2025, " +
      "comprises dans le total du Québec. SQ = « Santé Québec – Siège social » (vue D). NORD = « TOTAL régions 10, 17 et 18 » " +
      "(vue B), non ventilé par région dans le fichier ; à partir de 2024-2025, les RSS 17 et 18 n'ont donc plus de ligne propre en vue B.");
  if (periodeActive()) {
    n.push(`Taux de variation ${etat.de} → ${etat.a} : écart = valeur ${etat.a} − valeur ${etat.de} (${UNITE}) ; ` +
      `variation = écart ÷ valeur ${etat.de} × 100 (%) ; taux annuel moyen = (valeur ${etat.a} ÷ valeur ${etat.de})^(1/n) − 1, ` +
      `n = ${EXERCICES.indexOf(etat.a) - EXERCICES.indexOf(etat.de)} exercices (% par an, dollars courants, inflation non retirée). ` +
      "« — » : borne absente, en doublon ou nulle.");
    const tr = rupturesTraversees();
    if (tr.length)
      n.push(`⚠ La période traverse la rupture ${tr.map((x) => x.entre.join(" → ")).join(", ")} (séries reliées avec avertissement) : ` +
        "les taux comparent des valeurs tirées de feuilles de forme différente et sont à interpréter avec prudence.");
    if (etat.vue === "B" && !INFO[etat.de + "|B"].matrice)
      n.push(`Vue B avant 2016-2017 : les feuilles n'ont pas de ligne GRAND TOTAL lue par cette page, ` +
        "le taux du GRAND TOTAL n'est donc calculable qu'à partir de 2016-2017.");
  }
  if (etatCompose)
    for (const c of (META.composantes || []).filter((x) => x.vue === etat.vue))
      n.push(`« Σ » : ${esc(c.note)}` + (c.decide ? ` Décision de ${esc(c.decide_par)} (${esc(c.date_decision)}).` : ""));
  if (aDesDoublons)
    n.push("« ⚠ » : cellule présente en double dans le fichier source (mêmes exercice, vue, programme, mesure et région, " +
      "plusieurs cellules source) : les valeurs sont listées dans l'infobulle et ne sont pas additionnées.");
  if (etat.mode === "evolution")
    for (const x of (META.notes_series || []).filter((y) => y.vues.includes(etat.vue)))
      n.push("Note de série — " + esc(x.texte));
  if (etat.mode === "evolution")
    n.push("Variation en % : (montant de l'exercice − montant de l'exercice précédent affiché) ÷ montant de l'exercice " +
      "précédent × 100, arrondie à 0,1 point, en dollars courants (non corrigés de l'inflation). Aucune variation n'est " +
      "calculée pour le premier exercice (« — »). Si une cellule intermédiaire est vide ou en doublon (⚠), la variation de " +
      "l'exercice suivant se calcule par rapport à la dernière valeur disponible et peut donc couvrir plus d'un an ; si le " +
      "montant précédent vaut 0, elle n'est pas calculée. La variation entre 2015-2016 et 2016-2017 est calculée comme les " +
      "autres ; elle est signalée par l'avertissement de rupture.");
  n.push(`Source : fichiers des Contours financiers publiés par le MSSS (dossier ${META.dossier_source} du dépôt). ` +
    `Transformation : Samuel Ragot, CC BY 4.0. Jeu « ${META.id} », exercices ${EXERCICES[0]} à ${EXERCICES[EXERCICES.length - 1]}.`);
  return n;
}

/* ---------- rendu principal ---------- */

function rendre() {
  remplirSelecteurs();
  const h = etat.mode === "exercice" ? rendreExercice() : rendreEvolution();
  if (etat.mode === "evolution") {
    // bandeau d'avertissement de la rupture 2015-2016 → 2016-2017 (texte du dataset.json, jamais réécrit en dur)
    const ru = rupturesVue().filter((r) => r.mode === "reliee_avec_avertissement");
    avis(ru.length
      ? ru.map((r) => `<strong>Rupture ${esc(r.entre[0])} → ${esc(r.entre[1])} (reliée avec avertissement) :</strong> ${esc(r.avertissement)}`).join(" ")
      : "");
  } else avis("");
  // repérer les doublons affichés pour la note explicative
  const doublonsVus = h.includes("doublon");
  etatCompose = h.includes(" compose");
  etatSpeciaux = /(SQ|NORD) – /.test(h);
  $("feuille").innerHTML = h + `<div class="notes">${notes(doublonsVus).map((x) => `<p>${x}</p>`).join("")}</div>`;
  const detail = etat.mode === "exercice" ? `exercice ${etat.annee}` : `évolution, ${nomTerritoire(etat.territoire)}` +
    (periodeActive() ? `, variation ${etat.de} → ${etat.a}` : "");
  const nomVue = META.vues[etat.vue].titre;
  document.title = `${nomVue} – ${detail}`;
  const fil = $("ariane-detail");
  if (fil) fil.textContent = `${nomVue} · ${detail}`;
  marquerOnglet();
}

/* Menu : l'onglet et l'entrée du menu Finances de la vue affichée (liens contours.html?vue=X) */
function marquerOnglet() {
  document.querySelectorAll("nav.menu a[href*='contours.html']").forEach((a) => {
    const v = new URL(a.href).searchParams.get("vue");
    if (v === null) return;
    if (v === etat.vue) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function avis(html) {
  $("avis").innerHTML = html || "";
  $("avis").hidden = !html;
}

function actualiser(pousser = true) {
  rendre();
  filtrer();
  const url = urlEtat();
  if (pousser && url !== location.href) history.pushState(null, "", url);
  else history.replaceState(null, "", url);
}

/* ---------- export CSV (séparateur « ; », BOM UTF-8, valeurs exactes) ---------- */

function csv(lignes) {
  const q = (v) => {
    const s = texte(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + lignes.map((l) => l.map(q).join(";")).join("\r\n") + "\r\n";
}

// noms des colonnes « rangée » de l'export : territoire (vues B, D) ou centre d'activités (vue C)
function colonnesRangee(vue) {
  return vue === "C" ? ["centre_activites", "code_ca"] : ["territoire", "rss"];
}

function lignesExport() {
  const vue = etat.vue;
  const out = [];
  if (etat.mode === "exercice") {
    const ex = etat.annee, info = INFO[ex + "|" + vue];
    const blocs = vue === "B" && !info.matrice;
    const mesure = blocs ? etat.mesure : "depense";
    const programmes = (blocs ? info.programmes : info.programmes.filter((p) => p !== "")).filter(progVisible);
    out.push(["vue", "exercice", ...colonnesRangee(vue), "programme", "mesure", "valeur", "unite", "total_fichier", "remarque"]);
    // colonnes exportées : les programmes, plus la colonne GRAND TOTAL en forme matrice
    const colonnes = blocs ? programmes.map((p) => [p, mesure]) : programmes.map((p) => [p, "depense"]).concat(etat.prog || vue === "A" ? [] : [["", "GRAND TOTAL"]]);
    for (const t of rangees(vue)) {
      if (!rangeeVisible(t.rss)) continue;
      const terr = t.rss === "" ? "Québec" : (vue === "C" ? nomCA(t.rss, ex) : t.nom);
      for (const [p, m] of colonnes) {
        const k = cle(ex, vue, p, m, t.rss);
        const v = OBS[k];
        if (v === undefined) continue;
        const tot = TOT[k] ? "oui" : "non";
        if (Array.isArray(v)) // doublon : une ligne par valeur, jamais additionnée
          for (const x of v) out.push([vue, ex, terr, t.rss, p, m, String(x), UNITE, tot, "cellule en doublon (valeurs non additionnées)"]);
        else out.push([vue, ex, terr, t.rss, libelleProg(vue, p, ex), m, String(v), UNITE, tot, texteComposantes(k)]);
      }
    }
  } else {
    const rss = rssDe(etat.territoire);
    if (periodeActive()) {
      // tableau des taux de variation de la période choisie, en tête de l'export
      const tr = rupturesTraversees();
      const rem = tr.length ? `période traversant la rupture ${tr.map((x) => x.entre.join(" → ")).join(", ")}` : "";
      const dec = (x, d) => (x === undefined ? "" : String(Math.round(x * 10 ** d) / 10 ** d).replace(".", ","));
      out.push(["vue", "mode", ...colonnesRangee(vue), "programme", "exercice_debut", "exercice_fin", "nb_exercices",
        "valeur_debut", "valeur_fin", "ecart", "unite", "variation_pct", "taux_annuel_moyen_pct", "remarque"]);
      for (const prog of lignesEvolution(vue, rss)) {
        const x = variationPeriode(vue, prog, rss);
        const num = (v) => (typeof v === "number" ? String(v) : "");
        out.push([vue, "variation_periode", nomTerritoire(etat.territoire), rss, prog === "" ? "GRAND TOTAL" : libelleProg(vue, prog),
          etat.de, etat.a, String(x.n), num(x.v1), num(x.v2), num(x.ecart), UNITE, dec(x.pct, 2), dec(x.tcam, 3),
          [x.motif ? "non calculé : " + x.motif : "", rem].filter(Boolean).join(" ; ")]);
      }
      out.push([]);
    }
    out.push(["vue", "mode", ...colonnesRangee(vue), "programme", "mesure", "exercice", "valeur", "unite", "variation_pct", "remarque"]);
    for (const prog of lignesEvolution(vue, rss)) {
      let precedente;
      for (const ex of EXERCICES) {
        const mesure = mesureEvolution(ex, vue, prog);
        const k = cle(ex, vue, prog, mesure, rss);
        const v = OBS[k];
        if (v === undefined) continue;
        const progLabel = prog === "" ? "GRAND TOTAL" : libelleProg(vue, prog, ex);
        const base = [vue, "evolution", nomTerritoire(etat.territoire), rss, progLabel, mesure, ex];
        if (Array.isArray(v))
          for (const x of v) out.push([...base, String(x), UNITE, "", "cellule en doublon (valeurs non additionnées)"]);
        else {
          // écart en % d'un exercice à l'autre, en décimal français (valeur exacte en colonne valeur)
          const varPct = typeof precedente === "number" && precedente !== 0
            ? String(Math.round((v - precedente) / precedente * 1000) / 10).replace(".", ",") : "";
          out.push([...base, String(v), UNITE, varPct, texteComposantes(k)]);
          precedente = v;
        }
      }
    }
  }
  return out;
}

function telecharger(nom, contenu) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([contenu], { type: "text/csv;charset=utf-8" }));
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

function nomFichier() {
  const detail = etat.mode === "exercice" ? etat.annee
    : etat.territoire + (periodeActive() ? `_${etat.de}_${etat.a}` : "");
  return `contours_${etat.vue.toLowerCase()}_${etat.mode}_${detail}.csv`;
}

/* ---------- citation (APA + BibTeX, lien stable) ---------- */

function citations() {
  const auj = new Date();
  const date = auj.toLocaleDateString(LOCALE, { day: "numeric", month: "long", year: "numeric" });
  const url = urlEtat();
  const ver = META.commit ? ` (version ${META.commit})` : "";
  const detail = etat.mode === "exercice"
    ? `vue ${etat.vue}, exercice ${etat.annee}`
    : `vue ${etat.vue}, évolution, territoire ${nomTerritoire(etat.territoire)}` +
      (periodeActive() ? `, taux de variation ${etat.de} à ${etat.a}` : "");
  const titre = `Contours financiers (jeu des Contours financiers), ${detail}`;
  const apa = `Ministère de la Santé et des Services sociaux du Québec. (${etat.annee.slice(5)}). ${titre} [Données]. ` +
    `Transformation : S. Ragot, ${META.nom}, donnees-sante-qc${ver}, licence CC BY 4.0. ${url} (consulté le ${date})`;
  const cleBib = `contours_${etat.vue.toLowerCase()}_${etat.mode}_${etat.annee.replace("-", "_")}`;
  const bib = `@misc{${cleBib},
  author       = {{Ministère de la Santé et des Services sociaux du Québec}},
  title        = {{${titre}}},
  year         = {${etat.annee.slice(5)}},
  howpublished = {Transformation : Samuel Ragot, ${META.nom}, donnees-sante-qc${ver}},
  url          = {${url}},
  urldate      = {${auj.toISOString().slice(0, 10)}},
  note         = {Données transformées sous licence CC BY 4.0}
}`;
  return { apa: CIT(apa), bib: CIT(bib) };   // CIT : citation en anglais si l'interface l'est (i18n.js)
}

async function copier(t, bouton) {
  try {
    await navigator.clipboard.writeText(t);
    const ancien = bouton.textContent;
    bouton.textContent = "Copié";
    setTimeout(() => (bouton.textContent = ancien), 1200);
  } catch (e) {
    prompt("Copier :", t);
  }
}

/* ---------- événements ---------- */

$("vue").addEventListener("change", (e) => {
  // entrée qui mène à la page DI-TSA (regroupement de Samuel Ragot fondé sur la vue C)
  if (e.target.value === "DI-TSA") { location.href = "di-tsa.html"; return; }
  etat.vue = e.target.value; actualiser();
});
$("mode").addEventListener("change", (e) => { etat.mode = e.target.value; actualiser(); });
$("annee").addEventListener("change", (e) => { etat.annee = e.target.value; actualiser(); });
$("territoire").addEventListener("change", (e) => { etat.territoire = e.target.value; actualiser(); });
$("de").addEventListener("change", (e) => { etat.de = e.target.value; normaliserPeriode(); actualiser(); });
$("a").addEventListener("change", (e) => { etat.a = e.target.value; normaliserPeriode(); actualiser(); });
$("mesure").addEventListener("change", (e) => { etat.mesure = e.target.value; actualiser(); });
$("prog").addEventListener("change", (e) => { etat.prog = e.target.value; actualiser(); });
$("region").addEventListener("change", (e) => { etat.reg = e.target.value; actualiser(); });
// filtre des centres d'activités (vue C, mode exercice) : masque les lignes, ne change ni l'URL ni l'export
function filtrer() {
  const q = $("filtre").value.trim().toLowerCase();
  document.querySelectorAll("#feuille tbody tr[data-filtre]").forEach((tr) => {
    tr.hidden = q !== "" && !tr.classList.contains("total") && !tr.dataset.filtre.includes(q);
  });
}
$("filtre").addEventListener("input", filtrer);
$("export").addEventListener("click", () => telecharger(nomFichier(), csv(lignesExport())));
$("lien").addEventListener("click", (e) => copier(urlEtat(), e.target));
$("citer").addEventListener("click", () => {
  const c = citations();
  $("cit-apa").textContent = c.apa;
  $("cit-bib").textContent = c.bib;
  $("dlg-citer").showModal();
});
document.querySelectorAll("[data-copie]").forEach((b) =>
  b.addEventListener("click", () => copier($(b.dataset.copie).textContent, b)));
window.addEventListener("popstate", () => { lireURL(); actualiser(false); });

$("version").textContent = META.commit ? `Données générées au commit ${META.commit}.` : "";

/* Titre et en-tête de la page : lus dans les métadonnées exportées (dataset.json) */
const h1 = $("titre-site");
if (h1) {
  h1.textContent = META.nom + " ";
  const petit = document.createElement("small");
  petit.textContent = META.sous_titre || "";
  h1.appendChild(petit);
}

lireURL();
actualiser(false);
