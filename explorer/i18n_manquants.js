// Relevé des textes d'interface sans traduction anglaise (voir explorer/site/i18n/LISEZMOI.md).
// Ouvre les pages en anglais (file://, ?lang=en&i18n=manquants), change chaque menu déroulant et
// écrit la liste des textes vus sans traduction. Usage : node explorer/i18n_manquants.js <racine du dépôt> <sortie.json> [vite]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const R = path.resolve(process.argv[2]);
const u = (f, q = '') => 'file://' + path.join(R, f) + '?lang=en&i18n=manquants' + (q ? '&' + q : '');
const departs = [
  ['index.html'], ['a-propos.html'], ['rapports.html'], ['utiliser.html'],
  ['explorer/site/index.html', 'annee=2024-2025'], ['explorer/site/index.html', 'annee=2023-2024'],
  ['explorer/site/index.html', 'annee=2014-2015'], ['explorer/site/index.html', 'annee=2011-2012'],
  ['explorer/site/index.html', 'annee=2010-2011'], ['explorer/site/index.html', 'annee=2016-2017'],
  ['explorer/site/index.html', 'annee=2020-2021&portee=region&id=6'],
  ['explorer/site/index.html', 'annee=2020-2021&portee=etab&id=12582292'],
  ['explorer/site/temps.html'], ['explorer/site/temps.html', 'portee=region&id=3'],
  ['explorer/site/demographie.html'], ['explorer/site/demographie.html', 'portee=region&id=6'],
  ['explorer/site/demographie.html', 'portee=etab&id=11045176'],
  ['explorer/site/contours.html'], ['explorer/site/contours.html', 'vue=A'], ['explorer/site/contours.html', 'vue=B'],
  ['explorer/site/contours.html', 'vue=C'], ['explorer/site/contours.html', 'vue=D&mode=evolution'],
  ['explorer/site/contours.html', 'vue=C&mode=evolution'], ['explorer/site/contours.html', 'vue=A&mode=evolution'],
  ['explorer/site/di-tsa.html'], ['explorer/site/di-tsa.html', 'detail=ca'],
  ['explorer/site/demographie.html', 'de=2013-2014&a=2024-2025'], ['explorer/site/demographie.html', 'de=2011-2012&a=2016-2017&portee=region&id=6'],
  ['explorer/site/contours.html', 'vue=D&mode=evolution&de=2015-2016&a=2017-2018'], ['explorer/site/contours.html', 'vue=B&mode=evolution&de=2013-2014&a=2024-2025'],
  ['explorer/site/contours.html', 'vue=A&mode=evolution&de=2022-2023&a=2024-2025'], ['explorer/site/contours.html', 'vue=C&mode=evolution&de=2013-2014&a=2024-2025'],
  ['explorer/site/di-tsa.html', 'de=2019-2020&a=2024-2025'], ['explorer/site/di-tsa.html', 'de=2013-2014&a=2024-2025&detail=ca&mesure=part'],
  ['explorer/site/index.html', 'annee=2020-2021&portee=etab&id=13005756'],
];
const SAUTER = new Set(['etab', 'region', 'territoire', 'de', 'a', 'annee']);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('dialog', (d) => d.dismiss());
  const tous = new Set(); const erreurs = [];
  p.on('pageerror', (e) => erreurs.push(e.message));
  const recolter = async () => (await p.evaluate(() => window.I18N ? window.I18N.manquants() : [])).forEach((x) => tous.add(x));
  for (const [f, q] of departs) {
    await p.goto(u(f, q)); await p.waitForTimeout(700);
    await recolter(); fs.writeFileSync(process.argv[3], JSON.stringify([...tous].sort(), null, 1)); console.log(f, q, tous.size);
    if (process.argv[4] === 'vite') continue;
    const sels = await p.$$eval('select', (s) => s.filter((x) => x.offsetParent).map((x) => ({ id: x.id, v: [...x.options].map((o) => o.value) })));
    for (const s of sels) {
      if (SAUTER.has(s.id)) continue;
      const vals = s.id === 'page' ? s.v : s.v.slice(0, 40);
      for (const v of vals) {
        await p.selectOption('#' + s.id, v, { timeout: 800 }).catch(() => {}); await p.waitForTimeout(100);
        await recolter();
      }
    }
    const c = await p.$('#citer'); if (c && await c.isVisible()) { await c.click({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(150); await recolter(); await p.keyboard.press('Escape'); }
  }
  fs.writeFileSync(process.argv[3], JSON.stringify([...tous].sort(), null, 1));
  console.log(tous.size, 'textes ;', erreurs.length, 'erreurs JS', [...new Set(erreurs)].slice(0, 5));
  await b.close();
})();
