// Fichiers bruts (fiches PDF du MGF) : sur GitHub, dans le dépôt public, pas sur le site.
const BRUTS_URL = "https://github.com/sragot/donnees-sante-qc/blob/main/";
/* Page « Dépenses DI-TSA par catégorie » (di-tsa.html), à partir de data/contours_di_tsa.js
   (window.DI_TSA, écrit par explorer/build_contours_di_tsa.py ; fonctionne en file://).

   Montants : vue C des Contours financiers, programme « Déficience intellectuelle et TSA », en
   dollars courants, plus le CA 6602 (Santé physique) que Samuel range en DI-TSA. Regroupement des
   centres d'activités : explorer/datasets/contours/categories_ca_di_tsa.csv (Samuel Ragot).
   Usagers : AS-485 page 23, ligne 3, colonne 9 (usagers différents desservis), somme des établissements.

   État dans l'URL : ?mesure=montant|part|variation&detail=categories|ca[&de=…&a=…]. */
"use strict";

/* Langue de l'interface (explorer/site/i18n.js) : format des nombres et des dates */
const LOCALE = (window.I18N && window.I18N.locale) || "fr-CA";
const T = (s) => (window.I18N ? window.I18N.t(s) : s);
const CIT = (s) => (window.I18N ? window.I18N.citation(s) : s);

const D = window.DI_TSA;
const $ = (id) => document.getElementById(id);
const EX = D.exercices;
const NON_CLASSE = "Non classé";
const NF0 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const NFS = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0, signDisplay: "exceptZero" });
const NFP = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const NFPS = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" });
const NFP2 = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });

const etat = { mesure: "montant", detail: "categories", de: "", a: "" };

function esc(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

/* ---------- calcul des rangées (aucune valeur inventée : sommes de centres d'activités) ---------- */

// fiches du Manuel de gestion financière (PDF versés dans le dépôt), voir contours.js
const MGF = D.mgf || {};
const MGF_G26 = "https://g26.pub.msss.rtss.qc.ca/Formulaires/MGF/ListeTableMatieres.aspx";
const lienMGF = (code) => MGF[code] ? ` <a class="mgf" href="${BRUTS_URL}${encodeURI(MGF[code])}" title="Fiche ${esc(code)} du Manuel de gestion financière (PDF)">MGF</a>` : "";
const catDe = (ca) => D.categories[ca] || [NON_CLASSE, "", "Déficience intellectuelle et TSA"];
const rangCA = (c) => (c === "OC" ? 0 : /^\d+$/.test(c) ? 1 : 2);
const triCA = (a, b) => rangCA(a) - rangCA(b) || a.localeCompare(b, "fr", { numeric: true });

function somme(filtre) {
  const out = {};
  for (const ex of EX) {
    let s, n = 0;
    for (const [ca, v] of Object.entries(D.ca[ex] || {})) if (filtre(ca)) { s = (s || 0) + v; n++; }
    if (n) out[ex] = s;
  }
  return out;
}

function rangees() {
  const r = [];
  const tousCA = [...new Set(EX.flatMap((ex) => Object.keys(D.ca[ex] || {})))].sort(triCA);
  const ordre = D.ordre.concat(tousCA.some((c) => !D.categories[c]) ? [[NON_CLASSE, []]] : []);
  for (const [t1, sous] of ordre) {
    r.push({ type: "cat", lib: t1, vals: somme((ca) => catDe(ca)[0] === t1) });
    for (const t2 of sous)
      r.push({ type: "sous", lib: "dont " + t2, vals: somme((ca) => catDe(ca)[0] === t1 && catDe(ca)[1] === t2) });
    if (etat.detail === "ca")
      for (const ca of tousCA.filter((c) => catDe(c)[0] === t1)) {
        const [, t2, prog] = catDe(ca);
        r.push({
          type: "ca", code: ca, lib: `${ca} ${D.noms[ca] || ""}`,
          note: [t2 ? "sous-catégorie " + t2 : "", prog && prog !== "Déficience intellectuelle et TSA" ? "programme " + prog + " dans les Contours" : ""].filter(Boolean).join(" ; "),
          vals: somme((c) => c === ca),
        });
      }
  }
  const totalRetenu = somme(() => true);
  r.push({ type: "total", lib: "Total retenu (DI-TSA + CA 6602)", vals: totalRetenu });
  r.push({ type: "info", lib: "dont CA 6602 Dépistage prénatal (programme Santé physique)", vals: somme((c) => c === "6602") });
  r.push({ type: "info", lib: "Total DI-TSA du fichier du MSSS", vals: { ...D.total_msss } });
  return { r, totalRetenu };
}

/* ---------- URL ---------- */

function lireURL() {
  const p = new URLSearchParams(location.search);
  if (["montant", "part", "variation"].includes(p.get("mesure"))) etat.mesure = p.get("mesure");
  if (["categories", "ca"].includes(p.get("detail"))) etat.detail = p.get("detail");
  etat.de = EX.includes(p.get("de")) ? p.get("de") : "";
  etat.a = EX.includes(p.get("a")) ? p.get("a") : "";
}
function urlEtat() {
  const p = new URLSearchParams({ mesure: etat.mesure, detail: etat.detail });
  if (periodeActive()) { p.set("de", etat.de); p.set("a", etat.a); }
  if (window.I18N && window.I18N.lang !== "fr") p.set("lang", window.I18N.lang);   // langue de l'interface
  return location.origin + location.pathname + "?" + p.toString();
}
const periodeActive = () => etat.de && etat.a && EX.indexOf(etat.de) < EX.indexOf(etat.a);

/* ---------- rendu ---------- */

function valeurAffichee(row, ex, i, totalRetenu) {
  const v = row.vals[ex];
  if (v === undefined) return undefined;
  if (etat.mesure === "part") return totalRetenu[ex] ? (v / totalRetenu[ex]) * 100 : undefined;
  if (etat.mesure === "variation") {
    const p = i > 0 ? row.vals[EX[i - 1]] : undefined;
    return typeof p === "number" && p !== 0 ? ((v - p) / p) * 100 : undefined;
  }
  return v;
}
const uniteMesure = () => (etat.mesure === "montant" ? "$" : "%");
const fmtMesure = (x) => (etat.mesure === "montant" ? NF0.format(x) : etat.mesure === "part" ? NFP.format(x) : NFPS.format(x));

const colsRupture = () => new Set((D.ruptures || []).map((r) => EX.indexOf(r.entre[1])).filter((i) => i > 0));

function tableau() {
  const { r, totalRetenu } = rangees();
  const ru = colsRupture();
  const titres = { montant: "Montants", part: "Part du total retenu", variation: "Variation par rapport à l'exercice précédent" };
  let h = `<div class="entete">
    <div><span class="etiq">Programme :</span> <strong>Déficience intellectuelle et TSA</strong>, total Québec</div>
    <div class="code">Contours financiers, vue C — regroupement de Samuel Ragot</div>
    <div><span class="etiq">Mesure :</span> <strong>${esc(titres[etat.mesure])}</strong> (${esc(uniteMesure())}${etat.mesure === "montant" ? ", dollars courants" : ""})</div>
    <div class="code etiq">Exercices ${esc(EX[0])} à ${esc(EX[EX.length - 1])}</div>
  </div>`;
  h += `<p class="renvoi">Sur cette page : <a href="#categories">1. Dépenses par grandes catégories</a> · <a href="#usagers">2. Dépenses par usager (2013-2014 à 2024-2025)</a>. Choisir « Grandes catégories et centres d'activités » dans Détail pour voir les codes du MGF.</p>`;
  h += `<h2 class="titre-page" id="categories">1. Dépenses par grandes catégories</h2>`;
  h += `<section class="bloc"><table class="form temps"><thead><tr><th>Catégorie${etat.detail === "ca" ? " / centre d'activités" : ""}</th>`;
  EX.forEach((ex, i) => {
    const rr = (D.ruptures || []).find((x) => x.entre[1] === ex);
    h += `<th${ru.has(i) ? ' class="rupt"' : ""}${rr ? ` title="${esc(rr.avertissement)}"` : ""}>${esc(ex)}<br><span class="u">${esc(uniteMesure())}</span></th>`;
  });
  h += `</tr></thead><tbody>`;
  for (const row of r) {
    const cls = row.type === "cat" ? ' class="categorie"' : row.type === "total" ? ' class="total"' :
      row.type === "sous" ? ' class="sous"' : row.type === "ca" ? ' class="ca"' : ' class="info"';
    h += `<tr${cls}><td class="lib"${row.note ? ` title="${esc(row.note)}"` : ""}>${esc(row.lib)}${row.type === "ca" ? lienMGF(row.code) : ""}</td>`;
    EX.forEach((ex, i) => {
      const x = valeurAffichee(row, ex, i, totalRetenu);
      const c = ru.has(i) ? " rupt" : "";
      h += x === undefined ? `<td class="v vide${c}">—</td>` : `<td class="v${c}">${fmtMesure(x)}</td>`;
    });
    h += `</tr>`;
  }
  h += `</tbody></table></section>`;
  if (periodeActive()) h += tableauPeriode(r);
  h += tableauUsagers(totalRetenu);
  return h;
}

function variation(row) {
  const v1 = row.vals[etat.de], v2 = row.vals[etat.a];
  const n = EX.indexOf(etat.a) - EX.indexOf(etat.de);
  const o = { v1, v2, n };
  if (typeof v1 !== "number" || typeof v2 !== "number") { o.motif = "montant absent à l'un des deux exercices"; return o; }
  o.ecart = v2 - v1;
  if (v1 <= 0 || v2 < 0) { o.motif = "montant de départ nul ou négatif"; return o; }
  o.pct = (v2 / v1 - 1) * 100;
  o.tcam = (Math.pow(v2 / v1, 1 / n) - 1) * 100;
  return o;
}

function tableauPeriode(r) {
  const n = EX.indexOf(etat.a) - EX.indexOf(etat.de);
  let h = `<h2 class="titre-page">Taux de variation ${esc(etat.de)} → ${esc(etat.a)}</h2>`;
  h += `<section class="bloc"><table class="form periode"><thead><tr><th>Catégorie</th>
    <th>${esc(etat.de)}<br><span class="u">$</span></th><th>${esc(etat.a)}<br><span class="u">$</span></th>
    <th>Écart<br><span class="u">$</span></th><th>Variation<br><span class="u">%</span></th>
    <th>Taux annuel moyen<br><span class="u">% par an, sur ${n} exercice${n > 1 ? "s" : ""}</span></th></tr></thead><tbody>`;
  const cel = (v, f, s, motif) => v === undefined
    ? `<td class="v vide"${motif ? ` title="${esc("Non calculé : " + motif + ".")}"` : ""}>—</td>` : `<td class="v">${f.format(v)}${s}</td>`;
  for (const row of r) {
    const x = variation(row);
    h += `<tr${row.type === "total" ? ' class="total"' : row.type === "cat" ? ' class="categorie"' : ""}><td class="lib">${esc(row.lib)}</td>` +
      cel(x.v1, NF0, "") + cel(x.v2, NF0, "") + cel(x.ecart, NFS, "", x.motif) + cel(x.pct, NFPS, " %", x.motif) +
      cel(x.tcam, NFP2, " %", x.motif) + `</tr>`;
  }
  return h + `</tbody></table></section>`;
}

function lignesUsagers(totalRetenu) {
  const parU = {}, varU = {};
  EX.forEach((ex, i) => {
    if (totalRetenu[ex] !== undefined && D.usagers[ex]) parU[ex] = totalRetenu[ex] / D.usagers[ex];
    const p = parU[EX[i - 1]];
    if (parU[ex] !== undefined && p) varU[ex] = (parU[ex] / p - 1) * 100;
  });
  return [
    { lib: "Total retenu (DI-TSA + CA 6602)", u: "$", vals: totalRetenu, f: NF0 },
    { lib: "Usagers différents desservis (AS-485, page 23, ligne 3, colonne 9)", u: "usagers", vals: D.usagers, f: NF0 },
    { lib: "Dépenses par usager", u: "$ par usager", vals: parU, f: NF0, total: true },
    { lib: "Variation des dépenses par usager", u: "%", vals: varU, f: NFPS },
  ];
}

function tableauUsagers(totalRetenu) {
  let h = `<h2 class="titre-page" id="usagers">2. Dépenses par usager</h2>`;
  h += `<section class="bloc"><table class="form temps"><thead><tr><th>Mesure</th><th>Unité</th>`;
  EX.forEach((ex) => (h += `<th>${esc(ex)}</th>`));
  h += `</tr></thead><tbody>`;
  for (const l of lignesUsagers(totalRetenu)) {
    h += `<tr${l.total ? ' class="total"' : ""}><td class="lib">${esc(l.lib)}</td><td class="u">${esc(l.u)}</td>`;
    EX.forEach((ex) => {
      const v = l.vals[ex];
      h += v === undefined ? `<td class="v vide">—</td>` : `<td class="v">${l.f.format(v)}</td>`;
    });
    h += `</tr>`;
  }
  return h + `</tbody></table></section>`;
}

function notes() {
  const nc = EX.filter((ex) => Object.keys(D.ca[ex] || {}).some((c) => !D.categories[c]));
  const n = [
    "Montants en dollars courants ($), tels que publiés dans les fichiers des Contours financiers du MSSS (dépenses par programme " +
      "et par centre d'activités, colonne « Déficience intellectuelle et TSA »). Les catégories sont des sommes de centres d'activités.",
    "Regroupement des centres d'activités en catégories et sous-catégories : travail de Samuel Ragot (classeur historique.xlsx, " +
      "repris dans explorer/datasets/contours/categories_ca_di_tsa.csv). Il ne vient pas du MSSS.",
    "Le CA 6602 « Dépistage prénatal (trisomie) » est classé par le MSSS dans le programme Santé physique ; Samuel le compte en " +
      "DI-TSA (catégorie Médical). Le total retenu l'inclut ; le total du fichier du MSSS est donné à part.",
    "Les « sous-catégories » (dont …) ne couvrent pas toute leur catégorie : un centre d'activités peut n'avoir qu'une catégorie.",
    "2020-2021 : les CA 7164 et 7166 (ergothérapie et physiothérapie – autres en CLSC), créés cette année-là, sont comptés comme dans " +
      "le fichier du MSSS (le classeur de Samuel les mettait à 0).",
    "Dépenses par usager : total retenu divisé par les usagers différents desservis en DI et TSA déclarés à l'AS-485 (page 23, ligne 3, " +
      "colonne 9, somme des établissements). Les usagers des CRDITED et des CISSS/CIUSSS ne couvrent pas forcément toutes les " +
      "dépenses du programme (services de CLSC, organismes communautaires) : c'est un indicateur, pas un coût unitaire.",
  ];
  if (nc.length)
    n.push(`${nc.join(", ")} : des centres d'activités nouveaux (dont les « Charges non réparties », codes CNR-nn attribués par ` +
      "ce site) ne sont pas encore classés par Samuel ; ils forment la catégorie « Non classé ». Liste : rapport_di_tsa.md.");
  n.push("Contrôle des classeurs de Samuel contre les fichiers du MSSS : explorer/datasets/contours/rapport_classeurs_samuel.md.");
  return n;
}

function avis() {
  const ru = D.ruptures || [];
  $("avis").innerHTML = ru.map((r) => `<strong>Rupture ${esc(r.entre[0])} → ${esc(r.entre[1])} :</strong> ${esc(r.avertissement)}`).join(" ");
  $("avis").hidden = !ru.length;
}

function remplirPeriode() {
  for (const id of ["de", "a"]) {
    const s = $(id);
    s.innerHTML = `<option value="">—</option>` + EX.map((ex) => `<option${ex === etat[id] ? " selected" : ""}>${esc(ex)}</option>`).join("");
  }
  $("mesure").value = etat.mesure;
  $("detail").value = etat.detail;
}

function rendre() {
  remplirPeriode();
  avis();
  $("feuille").innerHTML = tableau() + `<div class="notes">${notes().map((x) => `<p>${esc(x)}</p>`).join("")}<p>Codes de centre d\'activités : voir le Manuel de gestion financière (MGF) du MSSS. Le lien « MGF » ouvre la fiche du centre d\'activités versée dans le dépôt (40 fiches) ; pour les autres, consulter la <a href="${MGF_G26}">table des matières du MGF en ligne</a> (accès au réseau G26, pas d\'adresse stable par centre d\'activités).</p></div>`;
  document.title = `Dépenses DI-TSA par catégorie – ${etat.mesure}` + (periodeActive() ? `, ${etat.de} → ${etat.a}` : "");
  const fil = $("ariane-detail");
  if (fil) fil.textContent = { montant: "montants", part: "part du total", variation: "variation annuelle" }[etat.mesure];
}

function actualiser(pousser = true) {
  rendre();
  const url = urlEtat();
  if (pousser && url !== location.href) history.pushState(null, "", url);
  else history.replaceState(null, "", url);
}

/* ---------- export CSV (séparateur « ; », BOM UTF-8, valeurs exactes) ---------- */

function csv(lignes) {
  const q = (v) => { const s = String(v ?? ""); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return "﻿" + lignes.map((l) => l.map(q).join(";")).join("\r\n") + "\r\n";
}

function lignesExport() {
  const { r, totalRetenu } = rangees();
  const out = [["tableau", "type", "libelle", "code_ca", "exercice", "valeur", "unite", "part_du_total_pct", "variation_pct", "remarque", "fiche_mgf"]];
  const dec = (x) => (x === undefined ? "" : String(Math.round(x * 100) / 100).replace(".", ","));
  for (const row of r)
    EX.forEach((ex, i) => {
      const v = row.vals[ex];
      if (v === undefined) return;
      const part = totalRetenu[ex] ? (v / totalRetenu[ex]) * 100 : undefined;
      const p = i > 0 ? row.vals[EX[i - 1]] : undefined;
      const varp = typeof p === "number" && p !== 0 ? ((v - p) / p) * 100 : undefined;
      out.push(["categories", row.type, row.lib, row.code || "", ex, String(v), "$", dec(part), dec(varp), row.note || "", MGF[row.code] || ""]);
    });
  out.push([]);
  out.push(["tableau", "mesure", "exercice", "valeur", "unite"]);
  for (const l of lignesUsagers(totalRetenu))
    EX.forEach((ex) => { if (l.vals[ex] !== undefined) out.push(["par_usager", l.lib, ex, String(l.vals[ex]), l.u]); });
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

/* ---------- citation ---------- */

function citations() {
  const auj = new Date();
  const date = auj.toLocaleDateString(LOCALE, { day: "numeric", month: "long", year: "numeric" });
  const url = urlEtat();
  const ver = D.commit ? ` (version ${D.commit})` : "";
  const fin = EX[EX.length - 1].slice(5);
  const titre = `Dépenses en déficience intellectuelle et TSA par catégorie, ${EX[0]} à ${EX[EX.length - 1]} (Contours financiers et AS-485)`;
  const apa = `Ministère de la Santé et des Services sociaux du Québec. (${fin}). ${titre} [Données]. ` +
    `Regroupement et transformation : S. Ragot, donnees-sante-qc${ver}, licence CC BY 4.0. ${url} (consulté le ${date})`;
  const bib = `@misc{di_tsa_categories_${fin},
  author       = {{Ministère de la Santé et des Services sociaux du Québec}},
  title        = {{${titre}}},
  year         = {${fin}},
  howpublished = {Regroupement et transformation : Samuel Ragot, donnees-sante-qc${ver}},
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

$("mesure").addEventListener("change", (e) => { etat.mesure = e.target.value; actualiser(); });
$("detail").addEventListener("change", (e) => { etat.detail = e.target.value; actualiser(); });
$("de").addEventListener("change", (e) => { etat.de = e.target.value; actualiser(); });
$("a").addEventListener("change", (e) => { etat.a = e.target.value; actualiser(); });
$("export").addEventListener("click", () =>
  telecharger(`di_tsa_categories_${etat.detail}${periodeActive() ? `_${etat.de}_${etat.a}` : ""}.csv`, csv(lignesExport())));
$("lien").addEventListener("click", (e) => copier(urlEtat(), e.target));
$("citer").addEventListener("click", () => {
  const c = citations();
  $("cit-apa").textContent = c.apa;
  $("cit-bib").textContent = c.bib;
  $("dlg-citer").showModal();
});
document.querySelectorAll("[data-copie]").forEach((b) =>
  b.addEventListener("click", () => copier($(b.dataset.copie).textContent, b)));
window.addEventListener("popstate", () => { lireURL(); rendre(); });

lireURL();
if ($("version")) $("version").textContent = D.commit ? `Version ${D.commit}.` : "";
actualiser(false);
