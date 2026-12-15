const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const section = (start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)));
const t = (message, values = {}) => message.replace(/\{(\w+)\}/g, (_, key) => values[key]);

class Element {
  constructor(value = '') {
    this.value = value; this.hidden = false; this.textContent = ''; this.children = [];
    this.attributes = {}; this.classes = new Set();
    this.classList = {toggle: (name, on) => on ? this.classes.add(name) : this.classes.delete(name)};
  }
  append(...children) { this.children.push(...children); }
  prepend(...children) { this.children.unshift(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
}

const offer = (price, extra = {}) => ({nom: '', devise: 'DH', prix: price, base: 'tous', bagages: '', sieges: '', autres: '', bagagesEtat: 'inclus', siegesEtat: 'inclus', baseFrais: 'total', ...extra});
function calculator(offers, rates = {}, people = 2) {
  const ids = Object.fromEntries(['offres', 'monnaie', 'classement', 'verdict', 'pour'].map(key => [key, new Element()]));
  ids.monnaie.value = 'DH';
  for (const data of offers) {
    const row = new Element();
    row.fields = Object.fromEntries(Object.entries(data).map(([key, value]) => ['.o-' + key, new Element(value)]));
    row.fields['.o-erreur'] = new Element(); row.fields['.o-erreur'].id = 'error-' + ids.offres.children.length;
    row.querySelector = selector => row.fields[selector];
    ids.offres.append(row);
  }
  const context = vm.createContext({$: id => ids[id], document: {createElement: () => new Element()}, t, compte: (n, word) => n + ' ' + word,
    MONTANTS: ['prix', 'bagages', 'sieges', 'autres'], saisieOffres: () => offers, montrerTaux() {}, taux: rates,
    nbVoyageurs: people, nbTrajets: 2, modeExemple: false, LOCALE: 'fr-FR', LANGUE: 'fr',
    etatFrais: (sum, state) => sum !== null ? 'payant' : ['inclus', 'non'].includes(state) ? state : 'inconnu'});
  vm.runInContext(section('const chiffres = ', 'const saisieOffres = ') + section('function classer(){', '// Les offres notées sans recherche') + '\nclasser();', context);
  return {...ids, context};
}

test('complete offers give a winner, but an offer missing its exchange rate suspends it', () => {
  const complete = calculator([offer('100'), offer('120')]);
  assert.match(complete.verdict.textContent, /Économie : 20 DH en choisissant Offre 1 plutôt que Offre 2/);
  const partial = calculator([offer('100'), offer('120'), offer('80', {devise: '€'})]);
  assert.match(partial.verdict.textContent, /Indiquez le taux/);
  assert.doesNotMatch(partial.verdict.textContent, /Économie/);
  assert.ok(partial.classement.classes.has('incomplet'));
});
test('invalid and missing advertised amounts suspend the winner and identify the field', () => {
  for (const data of [offer('abc'), offer('', {nom: 'Offre relevée'})]) {
    const c = calculator([offer('100'), offer('120'), data]);
    assert.doesNotMatch(c.verdict.textContent, /Économie/);
    const row = c.offres.children[2];
    assert.equal(row.fields['.o-prix'].attributes['aria-invalid'], 'true');
    assert.equal(row.fields['.o-prix'].attributes['aria-describedby'], row.fields['.o-erreur'].id);
    assert.equal(row.fields['.o-erreur'].hidden, false);
  }
});
test('unknown fees retain the provisional comparison and a blank extra offer is ignored', () => {
  const c = calculator([offer('100', {bagagesEtat: 'inconnu'}), offer('120')]);
  assert.match(c.verdict.textContent, /Comparaison incomplète/);
  assert.doesNotMatch(c.verdict.textContent, /Économie/);
  const blank = calculator([offer('100'), offer('120'), offer('')]);
  assert.match(blank.verdict.textContent, /Économie/);
});
test('Arabic and Persian digits work, while non-finite values and arithmetic overflow are refused', () => {
  const c = calculator([offer('١٬٢٥٠٫٥٠'), offer('۱۲۶۰٫۵۰')]);
  assert.match(c.verdict.textContent, /Économie : 10 DH/);
  assert.equal(vm.runInContext('nombre("1 250,50")', c.context), 1250.5);
  assert.ok(Number.isNaN(vm.runInContext('nombre("9".repeat(309))', c.context)));
  assert.ok(Number.isNaN(vm.runInContext('nombreTaux("9".repeat(309))', c.context)));
  const huge = calculator([offer('9'.repeat(307), {base: 'un'}), offer('120')], {}, 6);
  assert.doesNotMatch(huge.verdict.textContent, /Économie|∞/);
  assert.match(huge.offres.children[0].fields['.o-erreur'].textContent, /trop élevé/);
});
test('a supplied exchange rate restores a complete comparison', () => {
  const c = calculator([offer('100'), offer('120'), offer('8', {devise: '€'})], {'€>DH': '10'});
  assert.match(c.verdict.textContent, /en choisissant Offre 3/);
  assert.ok(!c.classement.classes.has('incomplet'));
});

// Lots B et C (15 décembre 2026) : tableau des offres, prix moyen par voyageur et économie.
const cells = c => {
  const [title, scroller] = c.classement.children, [head, body] = scroller.children[0].children;
  return {title: title.textContent, heads: head.children[0].children.slice(1).map(th => th.textContent),
    rows: body.children.map(tr => tr.children.map(td => td.textContent))};
};
test('the table keeps the entry order and shows the average price per traveller', () => {
  const c = calculator([offer('340'), offer('290')]);
  const table = cells(c);
  assert.equal(table.title, 'Offre la moins chère : Offre 2');
  assert.deepEqual(table.heads, ['Offre 1', 'Offre 2']);
  assert.deepEqual(table.rows, [['Prix total', '340 DH', '290 DH'], ['Prix moyen par voyageur', '170 DH', '145 DH']]);
  assert.match(c.verdict.textContent, /Économie : 50 DH en choisissant Offre 2 plutôt que Offre 1/);
});
test('the saving is measured against the most expensive offer', () => {
  const c = calculator([offer('300'), offer('250'), offer('400')]);
  assert.match(c.verdict.textContent, /Économie : 150 DH en choisissant Offre 2 plutôt que Offre 3/);
});
test('an unknown fee marks the amount and hides the saving and the winner', () => {
  const c = calculator([offer('260', {bagagesEtat: ''}), offer('290')]);
  const table = cells(c);
  assert.equal(table.title, 'Total provisoire');
  assert.deepEqual(table.rows[0], ['Prix total', '260 DH + à vérifier', '290 DH']);
  assert.doesNotMatch(c.verdict.textContent, /Économie/);
});

function trip(stored, query = '') {
  const ids = Object.fromEntries(['de', 'vers', 'aller', 'retour', 'adultes', 'etapes', 'stockageTrajet'].map(key => [key, new Element()]));
  ids.adultes.value = '1';
  const storage = new Map([['trajet', JSON.stringify(stored)]]);
  let type = 'ar';
  let address = 'https://capasfar.com/' + query;
  const links = ['en/', 'ar/'].map(href => ({href: 'https://capasfar.com/' + href + query, addEventListener(event, callback) {this.click = callback;}}));
  const context = vm.createContext({$: id => ids[id], localStorage: {getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)},
    genre: () => type, saisieVols: () => ids.etapes.children.map(row => row.data), agesEnfants: [], MAX_ENFANTS: 6, MAX_VOLS_EN_PLUS: 4,
    aujourdhui: '2026-12-05', majPassagers() {}, borne() {}, URL, URLSearchParams,
    location: {href: address, search: query}, history: {replaceState(state, title, url) {address = url;}},
    ville: text => {const code = text.match(/[A-Z]{3}/)?.[0]; return code ? {iata: code, nom: code} : null;},
    ajouterVol: data => {const row = new Element(); row.data = data; row.querySelector = c => ({value: c === '.e-de' ? data.de : data.vers}); ids.etapes.append(row);},
    document: {querySelector: selector => ({click() {type = selector.match(/value=(\w+)/)[1];}}), querySelectorAll: selector => selector === '[data-langue]' ? links : []}});
  vm.runInContext(section('const CHAMPS = ', 'function carte('), context);
  return {ids, storage, links, get type() {return type;}, get address() {return address;}};
}
test('a fresh guide route clears a previous multi-city itinerary', () => {
  const c = trip({de: 'CMN', vers: 'JED', aller: '2027-02-10', type: 'md', etapes: [{de: 'MED', vers: 'CMN', date: '2027-02-17'}]}, '?de=PAR&vers=JED');
  assert.equal(c.type, 'ar'); assert.equal(c.ids.etapes.children.length, 0); assert.equal(c.ids.de.value, 'PAR (PAR)');
  assert.equal(new URL(c.address).searchParams.has('de'), false);
});
test('language links save current fields without replaying the initial guide parameters', () => {
  const c = trip({}, '?de=CMN&vers=PAR&lang=fr');
  c.ids.de.value = 'RAK'; c.ids.vers.value = 'LON'; c.ids.aller.value = '2027-02-10';
  c.links[0].click();
  assert.equal(new URL(c.links[0].href).searchParams.has('de'), false);
  assert.equal(new URL(c.links[0].href).searchParams.has('vers'), false);
  const restored = trip(JSON.parse(c.storage.get('trajet')));
  assert.equal(restored.ids.de.value, 'RAK'); assert.equal(restored.ids.vers.value, 'LON');
});
test('language restoration preserves the second flight date and ignores corrupt stored steps', () => {
  const c = trip({de: 'PAR', vers: 'JED', aller: '2027-02-10', type: 'md', etapes: [null, {de: 'MED', vers: 'PAR', date: '2027-02-17'}]});
  assert.equal(c.type, 'md'); assert.equal(c.ids.etapes.children.length, 1);
  assert.equal(c.ids.etapes.children[0].data.date, '2027-02-17');
});
test('an Omra link is consumed so reloading a validated itinerary preserves its second date', () => {
  const c = trip({}, '?de=PAR&vers=JED&retour=MED&lang=fr');
  assert.equal(c.type, 'md');
  assert.equal(new URL(c.address).searchParams.has('retour'), false);
  const saved = {de: 'PAR', vers: 'JED', aller: '2027-02-10', type: 'md', etapes: [{de: 'MED', vers: 'PAR', date: '2027-02-17'}]};
  const reload = trip(saved, new URL(c.address).search);
  assert.equal(reload.ids.etapes.children[0].data.date, '2027-02-17');
});

test('the checklist warns when storage is blocked and remains usable', () => {
  const check = {checked: false, dataset: {cle: 'visa'}, addEventListener(event, callback) {this.change = callback;}};
  const list = new Element(); list.querySelectorAll = () => [check];
  const counter = new Element(); counter.dataset = {modele: '{n} sur {total} faits'};
  const ids = {liste: list, avancement: counter};
  const storage = {getItem: () => null, setItem() {throw new Error('blocked');}, removeItem() {throw new Error('blocked');}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'omra-liste.js'), 'utf8'), {
    document: {documentElement: {lang: 'fr'}, getElementById: id => ids[id], createElement: () => new Element()},
    localStorage: storage, window: {addEventListener() {}}
  });
  check.checked = true; check.change();
  assert.equal(counter.textContent, '1 sur 1 faits');
  assert.equal(list.children[0].hidden, false);
  assert.match(list.children[0].textContent, /Enregistrement indisponible/);
});
