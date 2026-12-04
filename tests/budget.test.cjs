const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'omra-budget.js'), 'utf8');

// A minimal DOM harness exercises the browser script through its inputs and rendered output.
class Element {
  constructor(value = '') {
    this.value = value;
    this.textContent = '';
    this.validity = {badInput: false};
    this.attributes = {};
    this.listeners = {};
    this.classes = new Set();
    this.classList = {toggle: (name, on) => on ? this.classes.add(name) : this.classes.delete(name)};
  }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  setCustomValidity(message) { this.validationMessage = message; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
}

function select(values, initial = 0) {
  const element = new Element();
  element.options = values.map((value, i) => ({value, defaultSelected: i === initial}));
  let index = initial;
  Object.defineProperties(element, {
    value: {get: () => element.options[index]?.value || '', set: v => { index = values.indexOf(v); }},
    selectedIndex: {get: () => index, set: v => { index = v; }}
  });
  return element;
}

function budget({stored = null, language = 'fr', brokenStorage = false} = {}) {
  const elements = {
    budget: new Element(), budgetPersonnes: new Element('1'),
    budgetMonnaie: select(['EUR', 'MAD', 'DZD', 'TND', 'SAR']),
    totalPersonne: new Element(), totalGroupe: new Element(),
    etatBudget: new Element(), viderBudget: new Element()
  };
  const keys = ['vols', 'bagages', 'logement', 'transport', 'visa', 'autres'];
  const rows = keys.map(key => {
    const input = new Element();
    const mode = select(['p', 'g'], ['logement', 'autres'].includes(key) ? 1 : 0);
    return {dataset: {cle: key}, input, mode, querySelector: name => name === 'input' ? input : mode};
  });
  elements.budget.querySelectorAll = () => rows;
  const storage = new Map(stored === null ? [] : [['omraBudget', stored]]);
  const checkStorage = () => { if (brokenStorage) throw new Error('Storage unavailable'); };
  vm.runInNewContext(source, {
    document: {documentElement: {lang: language}, getElementById: id => elements[id]},
    localStorage: {
      getItem: key => { checkStorage(); return storage.get(key) ?? null; },
      setItem: (key, value) => { checkStorage(); storage.set(key, value); },
      removeItem: key => { checkStorage(); storage.delete(key); }
    },
    Intl
  });
  return {
    ...elements, rows, storage,
    input(element, value) { element.value = value; elements.budget.listeners.input({target: element}); },
    change(element, value) { element.value = value; elements.budget.listeners.change({target: element}); },
    clear() { elements.viderBudget.listeners.click(); }
  };
}

test('empty amounts remain unknown and explicit zero counts as an entered item', () => {
  const b = budget();
  assert.equal(b.totalGroupe.textContent, '—');
  assert.match(b.etatBudget.textContent, /vide reste inconnu/);
  b.input(b.rows[0].input, '100');
  b.input(b.rows[1].input, '0');
  assert.match(b.etatBudget.textContent, /Total provisoire : 2 poste\(s\) sur 6/);
  assert.equal(b.totalGroupe.textContent, new Intl.NumberFormat('fr', {style: 'currency', currency: 'EUR'}).format(100));
  assert.ok(b.budget.classes.has('budget-provisoire'));
});

test('per-person costs and group costs are combined without multiplying the group cost', () => {
  const b = budget();
  b.input(b.budgetPersonnes, '3');
  for (const row of b.rows) b.input(row.input, '0');
  b.input(b.rows[0].input, '100');
  b.input(b.rows[2].input, '600');
  assert.equal(b.totalGroupe.textContent, new Intl.NumberFormat('fr', {style: 'currency', currency: 'EUR'}).format(900));
  assert.equal(b.totalPersonne.textContent, new Intl.NumberFormat('fr', {style: 'currency', currency: 'EUR'}).format(300));
  assert.match(b.etatBudget.textContent, /^Total des montants saisis/);
  assert.ok(!b.budget.classes.has('budget-provisoire'));
});

test('invalid traveller counts suppress totals and recover without silently rounding', () => {
  const b = budget();
  b.input(b.rows[0].input, '100');
  for (const value of ['', '0', '1.5', '100', '-1']) {
    b.input(b.budgetPersonnes, value);
    assert.equal(b.totalGroupe.textContent, '—', value);
    assert.equal(b.budgetPersonnes.attributes['aria-invalid'], 'true');
  }
  b.input(b.budgetPersonnes, '2');
  assert.notEqual(b.totalGroupe.textContent, '—');
  assert.equal(b.budgetPersonnes.attributes['aria-invalid'], undefined);
});

test('negative, malformed and native bad-number input never become zero or a smaller subtotal', () => {
  const b = budget();
  b.input(b.rows[0].input, '100');
  for (const value of ['-1', '30abc', 'Infinity']) {
    b.input(b.rows[1].input, value);
    assert.equal(b.totalGroupe.textContent, '—');
    assert.equal(b.rows[1].input.attributes['aria-invalid'], 'true');
  }
  b.rows[1].input.validity.badInput = true;
  b.input(b.rows[1].input, '');
  assert.equal(b.totalGroupe.textContent, '—');
  b.rows[1].input.validity.badInput = false;
  b.input(b.rows[1].input, '0');
  assert.notEqual(b.totalGroupe.textContent, '—');
});

test('a currency change keeps the numeric amounts and explicitly announces no conversion', () => {
  const b = budget();
  b.input(b.rows[0].input, '100');
  b.change(b.budgetMonnaie, 'MAD');
  assert.equal(b.rows[0].input.value, '100');
  assert.match(b.etatBudget.textContent, /Monnaie changée.*n’ont pas été convertis/);
  assert.match(b.totalGroupe.textContent, /100/);
});

test('a numeric overflow is signalled on its field rather than producing an infinite total', () => {
  const b = budget();
  b.input(b.budgetPersonnes, '99');
  b.input(b.rows[0].input, '1e308');
  assert.equal(b.totalGroupe.textContent, '—');
  assert.equal(b.rows[0].input.attributes['aria-invalid'], 'true');
});

test('stored values survive reload and reset clears storage and restores default modes', () => {
  const b = budget();
  b.input(b.budgetPersonnes, '4');
  b.input(b.rows[0].input, '125.50');
  b.change(b.rows[0].mode, 'g');
  b.change(b.budgetMonnaie, 'SAR');
  const restored = budget({stored: b.storage.get('omraBudget')});
  assert.equal(restored.budgetPersonnes.value, '4');
  assert.equal(restored.budgetMonnaie.value, 'SAR');
  assert.equal(restored.rows[0].mode.value, 'g');
  assert.equal(restored.rows[0].input.value, '125.50');
  restored.clear();
  assert.equal(restored.storage.has('omraBudget'), false);
  assert.equal(restored.rows[0].mode.value, 'p');
  assert.equal(restored.rows[2].mode.value, 'g');
  assert.equal(restored.totalGroupe.textContent, '—');
});

test('corrupt stored data cannot inject malformed values or prevent budget use', () => {
  for (const stored of ['{', '[]', 'null', '42', JSON.stringify({personnes: '2.5', monnaie: 'XXX', lignes: {vols: [{}, 'p'], logement: ['-20', 'g'], visa: ['10oops', 'p']}})]) {
    const b = budget({stored});
    assert.equal(b.budgetPersonnes.value, '1');
    assert.equal(b.budgetMonnaie.value, 'EUR');
    assert.equal(b.totalGroupe.textContent, '—');
    b.input(b.rows[0].input, '200');
    assert.notEqual(b.totalGroupe.textContent, '—');
  }
});

test('blocked storage is reported while the calculation remains available', () => {
  const b = budget({brokenStorage: true});
  b.input(b.rows[0].input, '100');
  assert.notEqual(b.totalGroupe.textContent, '—');
  assert.match(b.etatBudget.textContent, /enregistrement.*indisponible/);
});

test('English and Arabic statuses cover incomplete, invalid and currency states', () => {
  const en = budget({language: 'en'});
  en.input(en.rows[0].input, '100');
  assert.match(en.etatBudget.textContent, /Provisional total/);
  en.input(en.rows[1].input, '-1');
  assert.match(en.etatBudget.textContent, /Total unavailable/);
  const ar = budget({language: 'ar'});
  ar.input(ar.rows[0].input, '100');
  assert.match(ar.etatBudget.textContent, /مجموع مؤقت/);
  ar.change(ar.budgetMonnaie, 'MAD');
  assert.match(ar.etatBudget.textContent, /دون تحويل الأرقام/);
});
