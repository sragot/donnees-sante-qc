/* « Copier pour Datawrapper » : module commun à toutes les pages du site.

   Copie dans le presse-papier un tableau de la vue affichée (#feuille), dans le format que
   Datawrapper lit au collage (étape « Upload data » › « Copy & paste ») :
   - tableau large, séparé par des tabulations (se colle aussi tel quel dans Excel) ;
   - première colonne = libellé de la rangée (numéro de ligne du formulaire ajouté au libellé) ;
   - nombres bruts : sans séparateur de milliers, point décimal, sans « $ », « % » ni « ≈ » ;
   - unités dans les en-têtes de colonnes, entre parenthèses ;
   - cellules vides, « — », « · », « ? », « n.a. » ou « ⚠ » laissées vides.

   Le module lit le tableau tel qu'il est affiché (rangées masquées par un filtre exclues) : il ne
   dépend pas du code de chaque page. Il ajoute lui-même son bouton à côté du bouton d'export.
   Si la vue compte plusieurs tableaux, une fenêtre permet de choisir lequel copier. */
(function () {
  "use strict";

  const VIDES = /^(|—|–|-|·|…|\?|n\.\s?a\.|n\.\s?d\.|⚠|x|\.\.)$/i;
  const ESPACES = /[\s   ]/g;

  /* Texte d'un élément sans les décorations (variations, Σ, unités, graphiques, boutons) ;
     renvoie aussi les unités trouvées dans les span.u */
  function lire(el) {
    const k = el.cloneNode(true);
    const unites = [...k.querySelectorAll(".u")].map((u) => net(u.textContent)).filter(Boolean);
    k.querySelectorAll(".u, .var, sup, svg, button, .brut, .mgf").forEach((x) => x.remove());
    k.querySelectorAll("br").forEach((x) => x.replaceWith(" "));
    return { texte: net(k.textContent), unites, svg: !!el.querySelector("svg") };
  }
  const net = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // « Unité : usagers » (bloc) → « usagers »
  const sansEtiquette = (u) => u.replace(/^(unités?|units?)\s*:\s*/i, "");

  /* Nombre affiché à l'écran (format fr-CA ou en-CA) → nombre brut, ou null s'il n'y en a pas */
  function nombre(t) {
    let s = t.replace(ESPACES, "").replace(/[≈~*Σ]/g, "").replace(/[−‒–]/g, "-");
    let suffixe = "";
    const m = s.match(/(\$|%|‰)$/);
    if (m) { suffixe = m[1]; s = s.slice(0, -1); }
    // fr-CA : « 1 234,5 » ; en-CA (interface anglaise, explorer/site/i18n.js) : « 1,234.5 »
    s = s.replace(/^\+/, "");
    s = window.I18N && window.I18N.lang === "en" ? s.replace(/,/g, "") : s.replace(",", ".");
    return /^-?\d+(\.\d+)?$/.test(s) ? { v: s, suffixe } : null;
  }

  /* Grille d'une section de tableau (colspan/rowspan dépliés) : [[cellule|null]] */
  function grille(rangees) {
    const g = [];
    rangees.forEach((tr, i) => {
      g[i] = g[i] || [];
      let j = 0;
      for (const td of tr.cells) {
        while (g[i][j]) j++;
        const cs = td.colSpan || 1, rs = td.rowSpan || 1;
        for (let a = 0; a < rs; a++) for (let b = 0; b < cs; b++) {
          g[i + a] = g[i + a] || [];
          g[i + a][j + b] = { td, premier: a === 0 && b === 0, cs };
        }
        j += cs;
      }
    });
    return g;
  }

  const visible = (el) => !el.hidden && el.offsetParent !== null;

  /* Tableau HTML → { entetes:[…], lignes:[[…]] } au format Datawrapper */
  function convertir(table, uniteBloc) {
    const tetes = [...table.querySelectorAll(":scope > thead > tr")];
    const corps = [...table.querySelectorAll(":scope > tbody > tr, :scope > tfoot > tr")].filter(visible);
    const gt = grille(tetes);
    const gc = grille(corps);
    const n = Math.max(0, ...gt.map((r) => r.length), ...gc.map((r) => r.length));

    // en-têtes : noms des rangées d'en-tête + unités (span.u, ou texte de la rangée « nums »)
    const cols = [];
    for (let j = 0; j < n; j++) {
      const noms = [], unites = [];
      let classe = "", numero = "";
      gt.forEach((r, i) => {
        const c = r[j];
        if (!c) return;
        const th = c.td;
        if (c.cs === 1) classe += " " + th.className;
        const x = lire(th);
        unites.push(...x.unites);
        if (!x.texte) return;
        if (tetes[i].classList.contains("nums")) { if (/^\d+$/.test(x.texte)) numero = x.texte; else unites.push(x.texte); }
        else if (!noms.includes(x.texte)) noms.push(x.texte);
      });
      cols.push({ nom: noms.join(" – "), unites: [...new Set(unites.map(sansEtiquette))], classe, numero });
    }

    // corps : rangées de données (on saute les intertitres d'une seule cellule fusionnée)
    const rangees = [];
    gc.forEach((r) => {
      const cellules = [];
      for (let j = 0; j < n; j++) cellules.push(r[j] && r[j].premier ? r[j].td : null);
      if (cellules.filter(Boolean).length <= 1 && n > 2) return;
      rangees.push(cellules.map((td) => (td ? Object.assign(lire(td), { classe: td.className }) : { texte: "", unites: [] })));
    });

    // nature de chaque colonne
    for (let j = 0; j < n; j++) {
      const c = cols[j];
      const vals = rangees.map((r) => r[j]);
      c.estNo = /\bno\b/.test(c.classe) || vals.some((v) => /\bno\b/.test(v.classe || ""));
      c.estUnite = /\bunite\b/.test(c.classe);
      c.vide = vals.every((v) => !v.texte) && (!c.nom || vals.some((v) => v.svg) || /\bsep\b/.test(c.classe));
      const nonVides = vals.map((v) => v.texte).filter((t) => !VIDES.test(t));
      const nums = nonVides.map(nombre);
      c.numerique = j > 0 && !c.estNo && !c.estUnite && nums.every(Boolean) && (nonVides.length > 0 || vals.some((v) => v.texte));
      if (c.numerique) {
        const suff = [...new Set(nums.map((x) => x.suffixe).filter(Boolean))];
        const uc = [...new Set(vals.flatMap((v) => v.unites).map(sansEtiquette))];
        c.unites = [...new Set([...c.unites, ...uc])];
        if (!c.unites.length && suff.length === 1) c.unites = [suff[0]];
      }
    }

    // colonne d'unités identique sur toutes les rangées : reportée dans les en-têtes
    const jUnite = cols.findIndex((c) => c.estUnite);
    let uniteCommune = uniteBloc || "";
    if (jUnite >= 0) {
      const u = [...new Set(rangees.map((r) => r[jUnite].texte).filter(Boolean))];
      if (u.length <= 1) { cols[jUnite].vide = true; uniteCommune = uniteCommune || u[0] || ""; }
    }
    if (uniteCommune) cols.forEach((c) => { if (c.numerique && !c.unites.length) c.unites = [uniteCommune]; });

    // numéro de ligne du formulaire : ajouté au libellé (première colonne), pas en colonne à part
    const jNo = cols.findIndex((c, j) => j > 0 && c.estNo);
    if (jNo >= 0) cols[jNo].vide = true;

    const garder = cols.map((c, j) => j === 0 || !c.vide);
    const entetes = cols.filter((_, j) => garder[j]).map((c, j) => {
      const nom = c.nom || (j === 0 ? "Libellé" : `Colonne ${c.numero || j + 1}`);
      return c.unites.length ? `${nom} (${c.unites.join(", ")})` : nom;
    });
    const lignes = rangees.map((r) => r.map((x, j) => {
      if (!garder[j]) return null;
      if (j === 0) {
        const no = jNo >= 0 ? r[jNo].texte : "";
        return no ? `${x.texte} (ligne ${no})` : x.texte;
      }
      if (!cols[j].numerique) return x.texte;
      const v = nombre(x.texte);
      return v ? v.v : "";
    }).filter((x) => x !== null));
    return { entetes, lignes };
  }

  const tsv = ({ entetes, lignes }) =>
    [entetes, ...lignes].map((r) => r.map((x) => String(x).replace(/[\t\r\n]+/g, " ")).join("\t")).join("\n");

  /* Titre d'un tableau : h3 de sa section, sinon le dernier h2 qui le précède */
  function titreDe(table) {
    const sec = table.closest("section");
    const h3 = sec && sec.querySelector("h3");
    let titre = h3 ? lire(h3).texte : "";
    let uniteBloc = "";
    if (h3) {
      const u = [...h3.querySelectorAll(".u")].map((x) => net(x.textContent)).find((x) => /^unités?\s*:/i.test(x));
      if (u) uniteBloc = sansEtiquette(u);
    }
    if (!titre) {
      let el = sec || table;
      while (el && !titre) {
        el = el.previousElementSibling;
        if (el && /^H[12]$/.test(el.tagName)) titre = lire(el).texte;
      }
    }
    return { titre, uniteBloc };
  }

  function tableaux() {
    const f = document.getElementById("feuille");
    if (!f) return [];
    return [...f.querySelectorAll("table")].filter(visible).map((t, i) => {
      const { titre, uniteBloc } = titreDe(t);
      return { table: t, titre: titre || `Tableau ${i + 1}`, uniteBloc };
    });
  }

  async function versPressePapier(texte) {
    try {
      await navigator.clipboard.writeText(texte);
    } catch (e) {
      // repli (pages ouvertes en file:// sur certains navigateurs)
      const ta = document.createElement("textarea");
      ta.value = texte;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      if (!ok) throw e;
    }
  }

  function avis(message) {
    let el = document.getElementById("dw-avis");
    if (!el) {
      el = document.createElement("div");
      el.id = "dw-avis";
      el.className = "dw-avis";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.hidden = false;
    clearTimeout(avis.t);
    avis.t = setTimeout(() => { el.hidden = true; }, 7000);
  }

  async function copier(t) {
    const d = convertir(t.table, t.uniteBloc);
    try {
      await versPressePapier(tsv(d));
      avis(`Tableau « ${t.titre} » copié (${d.lignes.length} rangées × ${d.entetes.length} colonnes). ` +
        "Dans Datawrapper : « Upload data » › « Copy & paste », puis collez. " +
        "Source à indiquer : MSSS ; transformation Samuel Ragot (CC BY 4.0).");
    } catch (e) {
      avis("La copie a échoué : le navigateur a refusé l'accès au presse-papier.");
    }
  }

  function choisir(liste) {
    let dlg = document.getElementById("dlg-datawrapper");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "dlg-datawrapper";
      document.body.appendChild(dlg);
    }
    dlg.innerHTML = `<h2>Copier pour Datawrapper</h2>
      <p class="aide">Cette vue contient plusieurs tableaux. Choisissez celui à copier.</p>
      <ul class="dw-liste"></ul>
      <form method="dialog"><button>Fermer</button></form>`;
    const ul = dlg.querySelector("ul");
    liste.forEach((t) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = "Copier";
      b.addEventListener("click", () => { dlg.close(); copier(t); });
      const n = t.table.querySelectorAll("tbody tr").length;
      li.append(b, ` ${t.titre} `);
      const s = document.createElement("span");
      s.className = "u";
      s.textContent = `${n} rangée${n > 1 ? "s" : ""}`;
      li.append(s);
      ul.appendChild(li);
    });
    dlg.showModal();
  }

  function surClic() {
    const liste = tableaux();
    if (!liste.length) return avis("Aucun tableau à copier dans cette vue.");
    if (liste.length === 1) return copier(liste[0]);
    choisir(liste);
  }

  function installer() {
    const actions = document.querySelector("header .actions");
    if (!actions || document.getElementById("datawrapper")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.id = "datawrapper";
    b.textContent = "Copier pour Datawrapper";
    b.title = "Copie le tableau affiché (tableau large, nombres bruts, unités dans les en-têtes) pour le coller dans Datawrapper ou un tableur";
    b.addEventListener("click", surClic);
    const apres = actions.querySelector("#export-tout") || actions.querySelector("#export");
    if (apres) apres.after(b); else actions.appendChild(b);
  }

  window.DATAWRAPPER = { convertir, tsv, tableaux };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installer);
  else installer();
})();
