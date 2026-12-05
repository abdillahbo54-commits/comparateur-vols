const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const script = fs.readFileSync(path.join(__dirname, '..', 'omra-hotels.js'), 'utf8');

function element(value = '') {
  const attributes = {}, events = {};
  return {
    value, validity: {}, attributes, events, textContent: '', hidden: false,
    setAttribute(n, v) { attributes[n] = v; },
    getAttribute(n) { return attributes[n] ?? null; },
    removeAttribute(n) { delete attributes[n]; if (n === 'href') delete this.href; },
    addEventListener(n, f) { events[n] = f; },
    focus() { this.focused = true; },
  };
}
function fixture(values = {}, lang = 'fr') {
  const fields = Object.fromEntries(Object.entries({ville:'mecque', arrivee:'', depart:'', adultes:'2', chambres:'1', ...values}).map(([k,v]) => [k,element(v)]));
  for (const n of ['annulation','petitdej','proche']) fields[n] = Object.assign(element(), {checked: Boolean(values[n])});
  const links = Object.fromEntries(['booking','agoda','trip','carte'].map(k => [k, Object.assign(element(), {dataset:{site:k}})]));
  const alert = Object.assign(element(), {id:'erreurHotels'}), status = Object.assign(element(), {id:'etatHotels'});
  const form = Object.assign(element(), {
    elements: fields,
    querySelectorAll() { return Object.values(links); },
    querySelector(s) { return s === '.alerte-dates' ? alert : status; },
  });
  // A fixed clock makes date validation independent of the machine's date.
  class FixedDate extends Date {
    constructor(...args) { super(...(args.length ? args : ['2026-12-04T12:00:00Z'])); }
  }
  vm.runInNewContext(script, {document:{documentElement:{lang},getElementById:() => form}, URLSearchParams, Date:FixedDate});
  return {fields, links, alert, status, change() { form.events.input(); }};
}
function blocked(f) {
  for (const k of ['booking','agoda','trip']) {
    assert.equal(f.links[k].href, undefined, k + ' must not navigate');
    assert.equal(f.links[k].attributes['aria-disabled'], 'true');
  }
  assert.match(f.links.carte.href, /^https:\/\/www.google.com\/maps/);
  assert.equal(f.alert.hidden, false);
}

test('without dates, city-only mode is explicit and all searches remain usable', () => {
  const f = fixture();
  assert.match(f.status.textContent, /^Sans dates/);
  assert.equal(new URL(f.links.booking.href).searchParams.has('checkin'), false);
  assert.equal(f.alert.hidden, true);
});
test('a complete stay passes the same dates and counts to every supported URL', () => {
  const f = fixture({ville:'medine',arrivee:'2027-02-10',depart:'2027-02-17',adultes:'4',chambres:'2'});
  const b = new URL(f.links.booking.href).searchParams;
  assert.equal(b.get('ss'), 'Medina, Saudi Arabia');
  assert.equal(b.get('checkin'), '2027-02-10');
  assert.equal(b.get('checkout'), '2027-02-17');
  assert.equal(b.get('group_adults'), '4');
  assert.equal(b.get('no_rooms'), '2');
  const a = new URL(f.links.agoda.href).searchParams;
  assert.equal(a.get('city'), '23028');
  assert.equal(a.get('checkIn'), '2027-02-10');
  assert.equal(a.get('los'), '7');
  const t = new URL(f.links.trip.href).searchParams;
  assert.equal(t.get('city'), '19744');
  assert.equal(t.get('checkin'), '2027-02-10');
  assert.equal(t.get('checkout'), '2027-02-17');
});
test('preferences reach Booking only and are announced', () => {
  const stay = {arrivee:'2027-02-10',depart:'2027-02-17'};
  const plain = fixture(stay), both = fixture({...stay,annulation:true,petitdej:true});
  assert.equal(new URL(plain.links.booking.href).searchParams.has('nflt'), false);
  assert.equal(new URL(both.links.booking.href).searchParams.get('nflt'), 'fc=2;mealplan=1');
  for (const k of ['agoda','trip','carte']) assert.equal(both.links[k].href, plain.links[k].href);
  assert.match(both.status.textContent, /Préférences ajoutées au lien Booking\.com\./);
  assert.doesNotMatch(plain.status.textContent, /Préférences/);
  both.fields.petitdej.checked = false;
  both.change();
  assert.equal(new URL(both.links.booking.href).searchParams.get('nflt'), 'fc=2');
  assert.match(fixture({annulation:true}).status.textContent, /sans dates, vérifiez/);
});
test('the distance preference reaches Booking and Trip.com, never Agoda', () => {
  const plain = fixture(), near = fixture({proche:true}), all = fixture({annulation:true,petitdej:true,proche:true,ville:'medine'});
  assert.equal(new URL(near.links.booking.href).searchParams.get('nflt'), 'distance=1000');
  assert.equal(new URL(all.links.booking.href).searchParams.get('nflt'), 'fc=2;mealplan=1;distance=1000');
  for (const k of ['agoda','carte']) assert.equal(near.links[k].href, plain.links[k].href);
  const filtre = f => new URL(f.links.trip.href).searchParams.get('listFilters');
  assert.equal(filtre(plain), null);
  assert.match(filtre(near), /Masjid al-Haram~6780027~1,14~1\*14\*1\.0$/);
  assert.match(filtre(all), /Al Masjid-e-Nabawi~6786502~1,14~1\*14\*1\.0$/);
  assert.match(near.status.textContent, /aussi ajoutée au lien Trip\.com/);
});
test('partial dates never silently downgrade a dated stay to city-only search', () => {
  for (const values of [{arrivee:'2027-02-10'}, {depart:'2027-02-17'}]) blocked(fixture(values));
});
test('equal, inverted, impossible, past, and bad-input dates block hotel links', () => {
  for (const values of [
    {arrivee:'2027-02-10',depart:'2027-02-10'},
    {arrivee:'2027-02-17',depart:'2027-02-10'},
    {arrivee:'2027-02-30',depart:'2027-03-03'},
    {arrivee:'2026-12-03',depart:'2026-12-06'},
  ]) blocked(fixture(values));
  const f = fixture();
  f.fields.arrivee.validity.badInput = true;
  f.change(); blocked(f);
});
test('an arrival today is allowed', () => {
  const f = fixture({arrivee:'2026-12-04',depart:'2026-12-05'});
  assert.ok(f.links.booking.href);
});
test('empty, fractional, negative and excessive counts are not silently changed', () => {
  for (const adultes of ['', '0', '-1', '2.5', '31', 'NaN']) blocked(fixture({adultes}));
  for (const chambres of ['', '0', '1.5', '11']) blocked(fixture({chambres}));
});
test('fixing the invalid field restores the precise search and accessibility state', () => {
  const f = fixture({arrivee:'2027-02-10'});
  blocked(f);
  assert.equal(f.fields.depart.attributes['aria-invalid'], 'true');
  f.fields.depart.value = '2027-02-17';
  f.change();
  assert.equal(new URL(f.links.booking.href).searchParams.get('checkout'), '2027-02-17');
  assert.equal(f.links.booking.getAttribute('aria-disabled'), null);
  assert.equal(f.fields.depart.getAttribute('aria-invalid'), null);
});
test('disabled activation prevents navigation and focuses the field to correct', () => {
  const f = fixture({arrivee:'2027-02-10'});
  let prevented = false;
  f.links.booking.events.click({preventDefault() { prevented = true; }});
  assert.equal(prevented, true);
  assert.equal(f.fields.depart.focused, true);
});
test('messages are localised and links reference the accessible feedback', () => {
  const en = fixture({adultes:'0'}, 'en');
  assert.match(en.alert.textContent, /whole number/);
  assert.equal(en.links.booking.attributes['aria-describedby'], 'etatHotels erreurHotels');
  const ar = fixture({arrivee:'2027-02-10'}, 'ar');
  assert.match(ar.alert.textContent, /تاريخ الوصول/);
});
