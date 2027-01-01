const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {DatabaseSync} = require('node:sqlite');
const racine = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(racine, 'functions/api/clic.js'), 'utf8');
const script = fs.readFileSync(path.join(racine, 'clics.js'), 'utf8');
const fonction = () => import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

function base() {
  const db = new DatabaseSync(':memory:');
  db.exec(source.match(/CREATE TABLE[\s\S]*?\);/)[0]);
  return {db, prepare: q => ({bind: (...v) => ({q, v})}), async batch(l) { for (const {q, v} of l) db.prepare(q).run(...v); },
    lignes: () => db.prepare('SELECT * FROM clics ORDER BY lieu, site').all().map(x => ({...x}))};
}
const envoi = (corps, origine = 'https://capasfar.com') => new Request('https://capasfar.com/api/clic', {method: 'POST', body: corps, headers: origine ? {Origin: origine} : {}});

test('clicks are only kept as daily totals', async () => {
  const {onRequestPost} = await fonction(), b = base();
  for (const c of ['omra fr booking', 'omra fr booking', 'fiche ar agoda']) assert.equal((await onRequestPost({request: envoi(c), env: {COMPTEUR: b}})).status, 204);
  const jour = new Date().toISOString().slice(0, 10);
  assert.deepEqual(b.lignes(), [{jour, lieu: 'fiche', langue: 'ar', site: 'agoda', n: 1}, {jour, lieu: 'omra', langue: 'fr', site: 'booking', n: 2}]);
});
test('unknown values, other origins and other methods are refused', async () => {
  const {onRequestPost, onRequest} = await fonction(), b = base();
  for (const c of ['', 'omra fr', 'omra fr pirate', 'omra de booking', 'x fr booking', 'omra fr booking 42', 'a'.repeat(200)]) assert.equal((await onRequestPost({request: envoi(c), env: {COMPTEUR: b}})).status, 400, c);
  for (const o of ['https://exemple.com', 'https://capasfar.com.exemple.com', null]) assert.equal((await onRequestPost({request: envoi('omra fr booking', o), env: {COMPTEUR: b}})).status, 403);
  assert.equal(onRequest().status, 405);
  assert.deepEqual(b.lignes(), []);
});
test('without a database or with a broken one, nothing fails; old totals are deleted', async () => {
  const {onRequestPost} = await fonction(), b = base();
  assert.equal((await onRequestPost({request: envoi('omra fr booking'), env: {}})).status, 204);
  assert.equal((await onRequestPost({request: envoi('omra fr booking'), env: {COMPTEUR: {prepare() { throw new Error('panne'); }}}})).status, 204);
  b.db.exec("INSERT INTO clics VALUES ('2020-01-01','omra','fr','booking',9)");
  await onRequestPost({request: envoi('guide en google'), env: {COMPTEUR: b}});
  assert.equal(b.lignes().length, 1);
});

function page(chemin, {stock = {}, nav = {}} = {}) {
  const envois = [], ecouteurs = {};
  vm.runInNewContext(script, {location: {pathname: chemin}, document: {getElementById: () => null}, localStorage: {getItem: k => stock[k] ?? null},
    navigator: {sendBeacon: (u, c) => envois.push([u, c]), ...nav}, addEventListener: (n, f) => { ecouteurs[n] = f; }});
  return {envois, clic: (href, e = {}) => { const a = new URL(href, 'https://capasfar.com'); ecouteurs[e.type || 'click']({type: 'click', target: {closest: () => a}, ...e}); }};
}
test('each page sends its place, language and the website opened, nothing else', () => {
  for (const [chemin, lieu] of [['/', 'accueil fr'], ['/en/', 'accueil en'], ['/ar', 'accueil ar'], ['/omra', 'omra fr'], ['/ar/omra', 'omra ar'], ['/en/hotels-proches-haram', 'proches en'], ['/vol-casablanca-paris', 'guide fr']]) {
    const p = page(chemin);
    p.clic('https://www.jdoqocy.com/click-1-2?sid=x&url=y');
    p.clic('/vers/aviasales?p=CMN1002PAR1');
    p.clic('/omra');
    p.clic('https://saily.tpx.lv/x', {type: 'auxclick', button: 2});
    assert.deepEqual(p.envois, [['/api/clic', lieu + ' booking'], ['/api/clic', lieu + ' aviasales']]);
  }
});
test('a refusal, a do-not-track signal or a blocked link sends nothing', () => {
  for (const o of [{stock: {sansComptage: '1'}}, {nav: {globalPrivacyControl: true}}, {nav: {doNotTrack: '1'}}, {nav: {webdriver: true}}]) {
    const p = page('/omra', o); p.clic('https://www.agoda.com/search'); assert.deepEqual(p.envois, []);
  }
  const p = page('/omra'); p.clic('https://www.agoda.com/search', {defaultPrevented: true}); assert.deepEqual(p.envois, []);
});
test('every Booking partner link carries a label within the CJ limits', () => {
  let n = 0;
  for (const l of ['', 'en/', 'ar/']) for (const f of ['index', 'omra', 'hotels-proches-haram']) {
    const s = fs.readFileSync(path.join(racine, l, f + '.html'), 'utf8');
    for (const [, suite] of s.matchAll(/jdoqocy\.com\/click-101950986-15734710\?([^"]*)/g)) { n++; assert.match(suite, /^sid=[a-z0-9-]{3,64}&amp;url=https%3A/); }
    assert.match(s, /src="\/clics\.js\?v=/);
  }
  assert.ok(n >= 84, String(n));
});
