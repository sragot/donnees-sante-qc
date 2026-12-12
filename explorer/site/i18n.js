/* Traduction de l'interface du site (français par défaut, anglais en option).

   Principe (à la gettext) : le texte français écrit dans les pages et les scripts est la clé ;
   i18n/en.json donne sa traduction. Le français n'a donc pas de fichier : c'est la source.
   - La langue vient du paramètre d'URL « lang » (fr|en), sinon du dernier choix mémorisé
     (localStorage), sinon le français.
   - En anglais, i18n/en.json est chargé à la demande (fetch). Ouvert en file://, où fetch est
     refusé, le script charge plutôt i18n/en.js (même contenu, généré par explorer/build_i18n.py).
   - Les textes de la page, et ceux que les scripts ajoutent ensuite (MutationObserver), sont
     remplacés quand ils correspondent exactement à une entrée (espaces normalisés) :
       « textes » : texte français → texte anglais ;
       « motifs » : texte avec {variables} (ex. « Page {p} ») → traduction, variables traduites à leur tour ;
       « html »   : contenu HTML d'un élément (texte avec liens, <code>…) → HTML anglais.
   - Les libellés officiels des formulaires sont marqués data-i18n="formulaire" : traduits par les règles
     de la section « formulaires » (expressions), avec le libellé français en infobulle.
   - Rien d'autre n'est traduit dans un élément marqué translate="no" :
     noms d'établissements, données.
   - Les scripts des pages utilisent I18N.locale pour formater les nombres et les dates, et
     I18N.t(texte) pour les textes qui ne passent pas par la page (CSV, presse-papier, citations).
   - ?i18n=manquants : I18N.manquants() liste les textes vus sans traduction (outil de relecture). */
(function () {
  "use strict";
  const LANGUES = { fr: { locale: "fr-CA", nom: "Français", court: "FR" }, en: { locale: "en-CA", nom: "English", court: "EN" } };
  const moi = document.currentScript;
  const base = moi ? moi.src.replace(/[^/]*(\?.*)?$/, "") + "i18n/" : "i18n/";
  const params = new URLSearchParams(location.search);

  let lang = params.get("lang");
  if (LANGUES[lang]) {
    try { localStorage.setItem("lang", lang); } catch (e) { /* stockage indisponible */ }
  } else {
    try { lang = localStorage.getItem("lang"); } catch (e) { lang = null; }
    if (!LANGUES[lang]) lang = "fr";
  }
  document.documentElement.lang = lang;

  const dico = { textes: new Map(), motifs: [], html: new Map(), citations: [], formulaires: new Map(), rxForm: null };
  const manquants = new Set();
  let silenceActif = false;
  const produits = new Set();   // traductions déjà posées (le relevé ne les note pas comme manquantes)
  const collecte = params.get("i18n") === "manquants";
  const norm = (s) => String(s).replace(/\s+/g, " ").trim();
  const ATTRIBUTS = ["title", "aria-label", "placeholder", "alt", "label"];

  /* Traduction d'un texte (normalisé) ; renvoie le texte tel quel s'il n'a pas de traduction */
  function t(s) {
    if (lang === "fr" || s == null) return s;
    const n = norm(s);
    if (/^\d\d\d\d-\d\d\d\d à \d\d\d\d-\d\d\d\d$/.test(n)) return note(n.replace(" à ", " to "));
    if (!n || !/[A-Za-zÀ-ÿ]{2}/.test(n)) return s;
    if (dico.textes.has(n)) return note(dico.textes.get(n));
    if (dejaTraduits.has(n)) return s;
    for (const m of dico.motifs) {
      const r = m.re.exec(n);
      if (r) {
        let out = m.en;
        m.vars.forEach((v, i) => { out = out.split("{" + v + "}").join(t(r[i + 1])); });
        return note(out);
      }
    }
    // « A · B » (fil d'Ariane, titres de vues) : chaque partie est traduite séparément
    if (n.includes(" · ")) {
      const parties = n.split(" · ");
      const tr = parties.map((p) => t(p));
      if (tr.some((x, i) => x !== parties[i])) return note(tr.join(" · "));
      return s;
    }
    // « Titre – complément » (titres de fenêtre) : traduit si le début l'est ; le complément suit s'il est connu
    const tiret = n.indexOf(" – ");
    if (tiret > 0) {
      const tete = n.slice(0, tiret), tr = t(tete);
      if (tr !== tete || /^Page \S+$/.test(tete)) {
        const reste = n.slice(tiret + 3), trr = t(reste);
        // « Page 10 – TITRE DU FORMULAIRE » (liste des pages) : le titre suit les règles des formulaires
        const sortie = tr + " – " + (trr === reste && /^Page /.test(tete) ? formulaire(reste) : trr);
        if (/^Page /.test(tete)) dejaTraduits.add(norm(sortie));
        return note(sortie);
      }
    }
    if (collecte && !silenceActif && !produits.has(n)) manquants.add(n);
    return s;
  }
  function note(x) { if (collecte) produits.add(norm(x)); return x; }
  /* Garde les espaces de début et de fin d'un nœud texte */
  function remplacer(original) {
    const n = norm(original);
    if (!n) return null;
    const tr = t(n);
    if (tr === n) return null;
    const avant = original.match(/^\s*/)[0], apres = original.match(/\s*$/)[0];
    return avant + tr + apres;
  }


  /* ---------- libellés des formulaires (section « formulaires ») ----------
     Les libellés officiels (titres, colonnes, lignes) ont des centaines de variantes, souvent abîmées par l'OCR.
     On les traduit expression par expression, la plus longue d'abord ; la casse suit le texte source
     (TOUT EN MAJUSCULES reste en majuscules). Le libellé français reste en infobulle. */
  const LETTRE = "A-Za-zÀ-ÿ";
  const cleForm = (s) => s.toLowerCase().replace(/’/g, "'").replace(/\s*([-–/])\s*/g, "$1").replace(/–/g, "-").replace(/\s+/g, " ").trim();
  function motifForm(fr) {
    let out = "";
    for (const ch of fr) {
      if (ch === " ") out += "\\s+";
      else if (ch === "-" || ch === "–") out += "\\s*[-–]\\s*";
      else if (ch === "'" || ch === "’") out += "['’]";
      else if (ch === "/") out += "\\s*/\\s*";
      else out += ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
    return out;
  }
  function casse(src, en) {
    const lettres = src.replace(new RegExp("[^" + LETTRE + "]", "g"), "");
    if (lettres.length >= 2 && lettres === lettres.toUpperCase()) return en.toUpperCase();
    if (src[0] === src[0].toUpperCase() && src[0] !== src[0].toLowerCase()) return en[0].toUpperCase() + en.slice(1);
    const mot = en.split(" ")[0];
    if ((mot.match(/[A-Z]/g) || []).length >= 2 || /^(March|April|Québec)$/.test(mot)) return en;
    return en[0].toLowerCase() + en.slice(1);
  }
  const dejaTraduits = new Set();   // sorties de formulaire() : jamais retraduites (« internat » → « … (internat) »)
  function formulaire(s) {
    if (lang === "fr" || s == null || !dico.formulaires.size || dejaTraduits.has(norm(s))) return s;
    if (!dico.rxForm) {
      const ordre = [...new Set([...dico.formulaires.keys()])].sort((a, b) => b.length - a.length);
      dico.rxForm = new RegExp("(?<![" + LETTRE + "])(?:" + ordre.map(motifForm).join("|") + ")(?![" + LETTRE + "])", "giu");
    }
    const out = s.replace(dico.rxForm, (m) => {
      const en = dico.formulaires.get(cleForm(m));
      return en === undefined ? m : casse(m, en);
    });
    dejaTraduits.add(norm(out));
    return out;
  }
  function traduireFormulaire(el) {
    const parcours = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const noeuds = [];
    while (parcours.nextNode()) noeuds.push(parcours.currentNode);
    const avant = norm(el.textContent);
    let change = false;
    for (const n of noeuds) {
      const v = formulaire(n.nodeValue);
      if (v !== n.nodeValue) { n.nodeValue = v; change = true; }
    }
    if (change && !el.hasAttribute("title")) el.title = "Form label (French): " + avant;
    el.setAttribute("data-i18n-fait", "");
  }

  const exclu = (el) => el && el.closest && el.closest('[translate="no"], script, style, pre.brut, [data-i18n="non"]');

  function traduireElement(el) {
    for (const a of ATTRIBUTS) {
      if (!el.hasAttribute(a)) continue;
      const v = remplacer(el.getAttribute(a));
      if (v !== null && v !== el.getAttribute(a)) el.setAttribute(a, v);
    }
    if (el.tagName === "INPUT" && /^(button|submit|reset)$/.test(el.type) && el.value) {
      const v = remplacer(el.value);
      if (v !== null) el.value = v;
    }
    if (unite(el)) {
      // les éléments à id (ex. span#version, rempli par le script) sont des cases : vidés pour la clé, gardés tels quels
      const cases = [...el.querySelectorAll("[id]")];
      let cle;
      if (cases.length) {
        const k = el.cloneNode(true);
        k.querySelectorAll("[id]").forEach((x) => { x.innerHTML = ""; });
        cle = norm(k.innerHTML);
      } else cle = norm(el.innerHTML);
      const h = dico.html.get(cle);
      if (h !== undefined) {
        el.innerHTML = h;
        if (collecte) el.querySelectorAll("*").forEach((x) => x.childNodes.forEach((n) => n.nodeType === 3 && produits.add(norm(n.nodeValue))));
        if (collecte) el.childNodes.forEach((n) => n.nodeType === 3 && produits.add(norm(n.nodeValue)));
        for (const c of cases) {
          const neuf = el.querySelector("#" + CSS.escape(c.id));
          if (neuf) { neuf.replaceWith(c); traduire(c); }
        }
        return true;
      }
      if (collecte) { manquants.add("html§" + cle); silence = el; }
    }
    return false;
  }
  /* Paragraphe à traduire d'un bloc : texte mêlé de balises en ligne (liens, <code>, <strong>…) */
  const EN_LIGNE = new Set(["A", "CODE", "STRONG", "EM", "B", "I", "SPAN", "SMALL", "ABBR", "BR", "SUP", "SUB", "KBD", "Q", "TIME", "MARK"]);
  function unite(el) {
    if (!el.children.length || el.childNodes.length === el.children.length) return false;
    let texte = false;
    for (const n of el.childNodes) {
      if (n.nodeType === 1 && (!EN_LIGNE.has(n.tagName) || n.querySelector("*:not(" + [...EN_LIGNE].join("):not(") + ")"))) return false;
      if (n.nodeType === 3 && /[A-Za-zÀ-ÿ]{2}/.test(n.nodeValue)) texte = true;
    }
    return texte;
  }
  let silence = null;   // élément dont les fragments ne sont pas notés comme manquants (relevé « html »)
  function traduire(racine) {
    if (lang === "fr" || !racine) return;
    if (racine.nodeType === 3) {
      if (exclu(racine.parentElement) || (racine.parentElement && racine.parentElement.closest('[data-i18n="formulaire"]'))) return;
      const v = remplacer(racine.nodeValue);
      if (v !== null && v !== racine.nodeValue) racine.nodeValue = v;
      return;
    }
    if (racine.nodeType !== 1) return;
    const form = racine.closest && racine.closest('[data-i18n="formulaire"]');
    if (form) { if (!form.hasAttribute("data-i18n-fait")) traduireFormulaire(form); return; }
    if (exclu(racine)) return;
    const pile = [racine];
    while (pile.length) {
      const el = pile.pop();
      if (el.nodeType !== 1) continue;
      if (el.getAttribute("data-i18n") === "formulaire") { if (!el.hasAttribute("data-i18n-fait")) traduireFormulaire(el); continue; }
      if (el.getAttribute("translate") === "no" || el.tagName === "SCRIPT" || el.tagName === "STYLE") continue;
      if (traduireElement(el)) continue;
      const muet = collecte && silence !== null && silence.contains(el);
      for (const n of el.childNodes) {
        if (n.nodeType === 3) {
          silenceActif = muet;
          const v = remplacer(n.nodeValue);
          silenceActif = false;
          if (v !== null && v !== n.nodeValue) n.nodeValue = v;
        } else if (n.nodeType === 1) pile.push(n);
      }
    }
  }

  function charger(d) {
    for (const [k, v] of Object.entries(d.textes || {})) dico.textes.set(norm(k), v);
    for (const [k, v] of Object.entries(d.html || {})) dico.html.set(norm(k), v);
    dico.citations = Object.entries(d.citations || {});
    for (const [k, v] of Object.entries(d.formulaires || {})) dico.formulaires.set(cleForm(k), v);
    dico.rxForm = null;
    for (const [k, v] of Object.entries(d.motifs || {})) {
      // {nom} : n'importe quel texte ; {nom:regex} : texte qui suit l'expression (ex. {no:\\d\\d})
      const vars = [];
      let src = "";
      const re = /\{(\w+)(?::([^{}]+))?\}/g;
      let m, fin = 0;
      const k2 = norm(k);
      while ((m = re.exec(k2))) {
        src += k2.slice(fin, m.index).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(" + (m[2] || ".+?") + ")";
        vars.push(m[1]);
        fin = re.lastIndex;
      }
      src += k2.slice(fin).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      dico.motifs.push({ re: new RegExp("^" + src + "$"), vars, en: v });
    }
  }
  function lireDico() {
    const url = base + lang + ".json";
    const parScript = () => new Promise((ok, ko) => {
      const s = document.createElement("script");
      s.src = base + lang + ".js";
      s.onload = () => (window.I18N_DICO ? ok(window.I18N_DICO[lang]) : ko(new Error("dictionnaire vide")));
      s.onerror = () => ko(new Error("Impossible de charger " + s.src));
      document.head.appendChild(s);
    });
    if (location.protocol === "file:") return parScript();
    return fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))).catch(parScript);
  }

  /* ---------- sélecteur de langue ---------- */
  function urlLangue(l) {
    const u = new URL(location.href);
    u.searchParams.set("lang", l);
    return u.toString();
  }
  function selecteur() {
    if (document.querySelector(".langues")) return;
    const nav = document.querySelector("nav.menu .rangee");
    const bloc = document.createElement("div");
    bloc.className = "langues";
    bloc.setAttribute("translate", "no");
    bloc.setAttribute("role", "group");
    bloc.setAttribute("aria-label", lang === "en" ? "Language" : "Langue");
    for (const [l, info] of Object.entries(LANGUES)) {
      const a = document.createElement("a");
      a.href = urlLangue(l);
      // l'URL change avec les choix de la page (history.pushState) : la relire au moment du clic
      a.addEventListener("click", () => { a.href = urlLangue(l); });
      a.lang = l;
      a.hreflang = l;
      a.textContent = info.court;
      a.title = info.nom;
      if (l === lang) a.setAttribute("aria-current", "true");
      bloc.appendChild(a);
    }
    if (nav) nav.appendChild(bloc);
    else { bloc.classList.add("flottant"); document.body.prepend(bloc); }
  }
  const css = document.createElement("style");
  css.textContent =
    ".langues{display:flex;gap:2px;margin-left:8px;align-items:center;font:600 13px/1 system-ui,sans-serif}" +
    ".langues a{color:inherit;text-decoration:none;padding:5px 7px;border-radius:6px;opacity:.75}" +
    ".langues a:hover{opacity:1;background:#ffffff1f}" +
    ".langues a[aria-current]{opacity:1;background:#ffffff2e}" +
    ".langues.flottant{position:fixed;top:6px;right:8px;z-index:50;background:#173d60;color:#fff;padding:2px;border-radius:8px}" +
    "html.i18n-attente body{visibility:hidden}";
  document.head.appendChild(css);

  let pretOk;
  const pret = new Promise((ok) => (pretOk = ok));

  window.I18N = {
    lang,
    locale: LANGUES[lang].locale,
    t,
    formulaire,
    pret,
    traduire,
    /* Ajoute lang=… à une URL de partage quand la page n'est pas en français */
    lien(url) {
      if (lang === "fr") return url;
      const u = new URL(url, location.href);
      u.searchParams.set("lang", lang);
      return u.toString();
    },
    /* Citation (APA, BibTeX) : titres officiels gardés, cadre traduit par la section « citations »
       de en.json (remplacements de sous-chaînes, dans l'ordre). */
    citation(s) {
      if (lang === "fr" || !s) return s;
      for (const [fr, tr] of dico.citations) s = s.split(fr).join(tr);
      return s;
    },
    manquants: () => [...manquants].sort(),
  };

  const demarrer = () => selecteur();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer);
  else demarrer();

  if (lang === "fr") { pretOk(); return; }

  document.documentElement.classList.add("i18n-attente");
  const montrer = () => document.documentElement.classList.remove("i18n-attente");
  setTimeout(montrer, 2500);   // jamais de page blanche si le dictionnaire tarde
  lireDico().then((d) => {
    charger(d);
    const go = () => {
      traduire(document.head.querySelector("title"));
      traduire(document.body);
      new MutationObserver((muts) => {
        for (const m of muts) {
          if (m.type === "characterData") traduire(m.target);
          else if (m.type === "attributes") { if (!exclu(m.target)) traduireElement(m.target); }
          else m.addedNodes.forEach(traduire);
        }
      }).observe(document.documentElement, { childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ATTRIBUTS });
      montrer();
      pretOk();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go);
    else go();
  }).catch((e) => { console.warn("i18n :", e.message); montrer(); pretOk(); });
})();
