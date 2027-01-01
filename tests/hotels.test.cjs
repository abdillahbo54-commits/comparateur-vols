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
  const links = Object.fromEntries(['expedia','booking','agoda','trip','carte'].map(k => [k, Object.assign(element(), {dataset:{site:k}})]));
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
const bk = l => new URL(new URL(l.href).searchParams.get('url'));
function blocked(f) {
  for (const k of ['expedia','booking','agoda','trip']) {
    assert.equal(f.links[k].href, undefined, k + ' must not navigate');
    assert.equal(f.links[k].attributes['aria-disabled'], 'true');
  }
  assert.match(f.links.carte.href, /^https:\/\/www.google.com\/maps/);
  assert.equal(f.alert.hidden, false);
}

test('without dates, city-only mode is explicit and all searches remain usable', () => {
  const f = fixture();
  assert.match(f.status.textContent, /^Sans dates/);
  assert.equal(bk(f.links.booking).searchParams.has('checkin'), false);
  assert.equal(f.alert.hidden, true);
});
test('a complete stay passes the same dates and counts to every supported URL', () => {
  const f = fixture({ville:'medine',arrivee:'2027-02-10',depart:'2027-02-17',adultes:'4',chambres:'2'});
  const b = bk(f.links.booking).searchParams;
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
test('free cancellation reaches all three sites, breakfast only Booking, and both are announced', () => {
  const stay = {arrivee:'2027-02-10',depart:'2027-02-17'};
  const plain = fixture(stay), both = fixture({...stay,annulation:true,petitdej:true});
  const param = (f, site, nom) => (site === 'booking' ? bk(f.links.booking) : new URL(f.links[site].href)).searchParams.get(nom);
  assert.equal(param(plain, 'booking', 'nflt'), null);
  assert.equal(param(plain, 'agoda', 'paymentOptions'), null);
  assert.equal(param(plain, 'trip', 'listFilters'), null);
  assert.equal(param(both, 'booking', 'nflt'), 'fc=2;mealplan=1');
  assert.equal(param(both, 'agoda', 'paymentOptions'), '49499');
  assert.equal(param(both, 'trip', 'listFilters'), '23~10*23*10');
  assert.equal(both.links.carte.href, plain.links.carte.href);
  assert.match(both.status.textContent, /annulation gratuite est ajoutée aux liens Booking\.com, Agoda et Trip\.com/);
  assert.match(both.status.textContent, /petit-déjeuner est ajouté au lien Booking\.com/);
  assert.doesNotMatch(both.status.textContent, /Sans dates, vérifiez/);
  assert.doesNotMatch(plain.status.textContent, /annulation|petit-déjeuner/);
  both.fields.annulation.checked = false;
  both.change();
  assert.equal(param(both, 'booking', 'nflt'), 'mealplan=1');
  assert.equal(param(both, 'agoda', 'paymentOptions'), null);
  assert.equal(param(both, 'trip', 'listFilters'), null);
  assert.doesNotMatch(both.status.textContent, /annulation/);
  const breakfast = fixture({...stay,petitdej:true});
  for (const k of ['agoda','trip']) assert.equal(breakfast.links[k].href, plain.links[k].href);
  assert.match(fixture({annulation:true}).status.textContent, /Sans dates, vérifiez que vos préférences/);
});
test('free cancellation is added to the mosque filters without replacing them', () => {
  const f = fixture({ville:'mecque', proche:true, annulation:true});
  assert.equal(new URL(f.links.trip.href).searchParams.get('listFilters'),
    '50~50~6780027*50*21.423658~39.8253597~Masjid al-Haram~6780027~1,14~1*14*1.0,23~10*23*10');
  const a = new URL(f.links.agoda.href).searchParams;
  assert.equal(a.get('poi'), '128886');
  assert.equal(a.get('paymentOptions'), '49499');
  f.fields.proche.checked = false; f.change();
  assert.equal(new URL(f.links.trip.href).searchParams.get('listFilters'), '23~10*23*10');
  assert.equal(new URL(f.links.agoda.href).searchParams.get('city'), '78591');
  assert.match(fixture({annulation:true}, 'en').status.textContent, /Free cancellation is added/);
  assert.match(fixture({annulation:true}, 'ar').status.textContent, /أُضيف الإلغاء المجاني/);
});
test('proximity uses the verified mosque landmarks rather than the city centre', () => {
  for (const [ville, bookingId, agodaId, tripPlace] of [
    ['medine', '19036', '135486', 'Al Masjid-e-Nabawi'],
    ['mecque', '21157', '128886', 'Masjid al-Haram'],
  ]) {
    const plain = fixture({ville}), near = fixture({ville, proche:true});
    const b = bk(near.links.booking).searchParams;
    assert.equal(b.get('dest_type'), 'landmark');
    assert.equal(b.get('dest_id'), bookingId);
    assert.equal(b.get('nflt'), 'distance=1000');
    assert.notEqual(b.get('ss'), bk(plain.links.booking).searchParams.get('ss'));
    const a = new URL(near.links.agoda.href).searchParams;
    assert.equal(a.get('poi'), agodaId);
    assert.equal(a.has('city'), false);
    for (const key of ['radius', 'distance', 'nflt']) assert.equal(a.has(key), false);
    assert.equal(near.links.carte.href, plain.links.carte.href);
    assert.equal(new URL(plain.links.trip.href).searchParams.has('listFilters'), false);
    assert.ok(new URL(near.links.trip.href).searchParams.get('listFilters').includes(tripPlace));
    assert.match(near.status.textContent, /sans rayon de 1 km garanti/);
    assert.doesNotMatch(near.status.textContent, /annulation|petit-déjeuner/);
  }
});

test('proximity preserves stay and counts and combines Booking cancellation and breakfast filters', () => {
  const f = fixture({ville:'medine', proche:true, annulation:true, petitdej:true, arrivee:'2027-02-10', depart:'2027-02-17', adultes:'4', chambres:'2'});
  const b = bk(f.links.booking).searchParams;
  assert.equal(b.get('nflt'), 'fc=2;mealplan=1;distance=1000');
  assert.equal(b.get('checkin'), '2027-02-10');
  assert.equal(b.get('checkout'), '2027-02-17');
  assert.equal(b.get('group_adults'), '4');
  assert.equal(b.get('no_rooms'), '2');
  const a = new URL(f.links.agoda.href).searchParams;
  assert.equal(a.get('poi'), '135486');
  assert.equal(a.get('checkIn'), '2027-02-10');
  assert.equal(a.get('los'), '7');
  assert.equal(a.get('adults'), '4');
  assert.equal(a.get('rooms'), '2');
  assert.match(new URL(f.links.trip.href).searchParams.get('listFilters'), /Al Masjid-e-Nabawi~6786502~1,14~1\*14\*1\.0,23~10\*23\*10$/);
  assert.equal(a.get('paymentOptions'), '49499');
});

test('changing city and clearing proximity cannot retain the previous mosque or radius', () => {
  const f = fixture({ville:'medine', proche:true});
  f.fields.ville.value = 'mecque'; f.change();
  assert.equal(bk(f.links.booking).searchParams.get('dest_id'), '21157');
  assert.equal(new URL(f.links.agoda.href).searchParams.get('poi'), '128886');
  f.fields.proche.checked = false; f.change();
  const b = bk(f.links.booking).searchParams, a = new URL(f.links.agoda.href).searchParams;
  assert.equal(b.get('ss'), 'Makkah, Saudi Arabia');
  assert.equal(b.has('dest_id'), false); assert.equal(b.has('dest_type'), false); assert.equal(b.has('nflt'), false);
  assert.equal(a.get('city'), '78591'); assert.equal(a.has('poi'), false);
  assert.equal(new URL(f.links.trip.href).searchParams.has('listFilters'), false);
  assert.doesNotMatch(f.status.textContent, /Proximité/);
});

test('proximity limits are localised and the map stays available when stay dates are invalid', () => {
  assert.match(fixture({proche:true}, 'en').status.textContent, /without a guaranteed 1 km radius/);
  assert.match(fixture({proche:true}, 'ar').status.textContent, /دون ضمان نطاق 1 كم/);
  const f = fixture({ville:'medine', proche:true, arrivee:'2027-02-10'});
  blocked(f);
  assert.match(new URL(f.links.carte.href).searchParams.get('query'), /Al-Masjid an-Nabawi/);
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
  assert.equal(bk(f.links.booking).searchParams.get('checkout'), '2027-02-17');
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

test('Booking.com is a CJ partner link wrapping the booking.com search', () => {
  const f = fixture({ville:'medine',arrivee:'2027-02-10',depart:'2027-02-17'});
  const u = new URL(f.links.booking.href);
  assert.equal(u.origin + u.pathname, 'https://www.jdoqocy.com/click-101950986-15734710');
  assert.equal(bk(f.links.booking).origin + bk(f.links.booking).pathname, 'https://www.booking.com/searchresults.html');
});
test('Expedia is a partner link wrapping an expedia.fr search with city, dates and travellers', () => {
  const f = fixture({ville:'medine',arrivee:'2027-02-10',depart:'2027-02-17',adultes:'4',chambres:'2'});
  const e = new URL(f.links.expedia.href);
  assert.equal(e.origin + e.pathname, 'https://expedia.com/affiliate');
  assert.equal(e.searchParams.get('camref'), '1100l6AMgY');
  assert.equal(e.searchParams.get('creativeref'), '1100l86768');
  assert.equal(e.searchParams.get('adref'), 'PZz13pyVXe');
  const l = new URL(e.searchParams.get('landingPage'));
  assert.equal(l.origin + l.pathname, 'https://www.expedia.fr/Hotel-Search');
  assert.equal(l.searchParams.get('destination'), 'Médine, Arabie saoudite');
  assert.equal(l.searchParams.get('startDate'), '2027-02-10');
  assert.equal(l.searchParams.get('endDate'), '2027-02-17');
  assert.equal(l.searchParams.get('adults'), '4');
  assert.equal(l.searchParams.has('rooms'), false);
  const sans = new URL(new URL(fixture().links.expedia.href).searchParams.get('landingPage')).searchParams;
  assert.equal(sans.get('destination'), 'La Mecque, Arabie saoudite');
  assert.equal(sans.has('startDate'), false);
});
test('preferences and extra rooms are announced as not passed to Expedia', () => {
  assert.match(fixture({annulation:true}).status.textContent, /Expedia reçoit la ville/);
  assert.match(fixture({chambres:'2'}).status.textContent, /nombre de chambres/);
  assert.doesNotMatch(fixture().status.textContent, /Expedia/);
});

// Enfants : un champ de nombre, puis une liste d'âges par enfant.
function avecEnfants(enfants, ages, lang = 'fr') {
  const noeud = () => {
    const n = Object.assign(element(), {children: [], dataset: {}});
    n.append = (...e) => n.children.push(...e.map(x => Object.assign(x, {remove() { n.children.splice(n.children.indexOf(x), 1); }})));
    n.add = o => n.children.push(o);
    Object.defineProperty(n, 'lastElementChild', {get: () => n.children.at(-1)});
    return n;
  };
  const zone = noeud(), listes = () => zone.children.map(l => l.children[1]);
  zone.querySelectorAll = listes;
  const bloc = Object.assign(element(), {querySelector: () => zone});
  const fields = Object.fromEntries(Object.entries({ville:'medine', arrivee:'2027-02-12', depart:'2027-02-15', adultes:'2', enfants:'0', chambres:'1'}).map(([k,v]) => [k,element(v)]));
  const links = Object.fromEntries(['expedia','booking','agoda','trip','carte'].map(k => [k, Object.assign(element(), {dataset:{site:k}})]));
  const alert = Object.assign(element(), {id:'erreurHotels'}), status = Object.assign(element(), {id:'etatHotels'});
  const form = Object.assign(element(), {elements: fields, querySelectorAll: () => Object.values(links),
    querySelector: s => s === '.alerte-dates' ? alert : s === '.hp-ages' ? bloc : status});
  class FixedDate extends Date { constructor(...a) { super(...(a.length ? a : ['2026-12-04T12:00:00Z'])); } }
  vm.runInNewContext(script, {document:{documentElement:{lang}, getElementById:() => form, createElement: noeud},
    Option: class { constructor(t, v) { this.text = t; this.value = v; } }, URLSearchParams, Date: FixedDate});
  const f = {fields, links, alert, status, bloc, listes, change() { form.events.input(); }};
  fields.enfants.value = enfants; f.change();
  (ages || []).forEach((a, i) => { listes()[i].value = a; }); f.change();
  return f;
}
const sites = f => ({b: bk(f.links.booking).searchParams, a: new URL(f.links.agoda.href).searchParams, t: new URL(f.links.trip.href).searchParams,
  e: new URL(new URL(f.links.expedia.href).searchParams.get('landingPage')).searchParams});

test('children and their ages reach the four sites', () => {
  const f = avecEnfants('2', ['5', '8']), {b, a, t, e} = sites(f);
  assert.equal(b.get('group_children'), '2');
  assert.deepEqual(b.getAll('age'), ['5', '8']);
  assert.deepEqual([a.get('children'), a.get('childages')], ['2', '5,8']);
  assert.deepEqual([t.get('children'), t.get('ages')], ['2', '5,8']);
  assert.equal(e.get('children'), '1_5,1_8');
  assert.equal(f.bloc.hidden, false);
  assert.match(f.status.textContent, /enfants/);
});
test('without children, no age is asked or sent', () => {
  for (const n of ['0', '']) {
    const f = avecEnfants(n), {b, a, t, e} = sites(f);
    assert.equal(f.bloc.hidden, true);
    assert.equal(b.get('group_children'), '0');
    assert.deepEqual([b.has('age'), a.has('childages'), t.has('ages'), e.has('children')], [false, false, false, false]);
  }
});
test('a missing age blocks the sites and is only announced once a site is chosen', () => {
  for (const lang of ['fr', 'en', 'ar']) {
    const f = avecEnfants('2', ['0'], lang);
    assert.equal(f.links.booking.href, undefined);
    assert.equal(f.alert.hidden, true);
    let arrete = false;
    f.links.booking.events.click({preventDefault() { arrete = true; }});
    assert.equal(arrete, true);
    assert.equal(f.alert.hidden, false);
    assert.equal(f.listes()[0].attributes['aria-invalid'], undefined);
    assert.equal(f.listes()[1].attributes['aria-invalid'], 'true');
    assert.equal(f.listes()[1].focused, true);
  }
});
test('changing the number of children keeps the ages already chosen', () => {
  const f = avecEnfants('2', ['0', '11']);
  f.fields.enfants.value = '1'; f.change();
  assert.deepEqual(sites(f).b.getAll('age'), ['0']);
  f.fields.enfants.value = '7'; f.change();
  blocked(f);
  assert.equal(f.fields.enfants.attributes['aria-invalid'], 'true');
});
