const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const debut = source.indexOf('// Omra : repartir de Médine.');
const script = source.slice(debut, source.indexOf('// Un seul message', debut));

function element(value = '') {
  const events = {};
  return {value, hidden: false, checked: false, events, addEventListener(n, f) { events[n] = f; }};
}
function formulaire({vers = 'Djeddah (JED)', retour = '2027-02-26'} = {}) {
  const ids = {de: element('Paris (PAR)'), vers: element(vers), retour: element(retour), blocMedine: element(), retourMedine: element(), recherche: element()};
  let type = 'ar', vols = [];
  ids.etapes = {get children() { return vols; }, replaceChildren() { vols = []; }};
  const context = vm.createContext({$: id => ids[id], genre: () => type, effacerErreur() {},
    ville: s => { const code = s.match(/\(?([A-Z]{3})\)?/)?.[1]; return code ? {iata: code, nom: code === 'MED' ? 'Médine' : code} : null; },
    ajouterVol: v => { const champs = {'.e-de': element(v.de), '.e-vers': element(v.vers), '.e-date': element(v.date)}; vols.push({querySelector: c => champs[c]}); },
    document: {querySelector: s => ({click() { type = s.match(/value=(\w+)/)[1]; }})}});
  vm.runInContext(script, context);
  return {ids, get type() { return type; }, get vols() { return vols; },
    // Même ordre qu'un navigateur : le clic remonte au formulaire avant le changement de la case.
    cocher(oui) { ids.retourMedine.checked = oui; ids.recherche.events.click({target: ids.retourMedine}); ids.retourMedine.events.change({target: ids.retourMedine}); }};
}

test('the Medina return is offered for Jeddah only and is never ticked by default', () => {
  const jeddah = formulaire(), autre = formulaire({vers: 'Médine (MED)'});
  assert.equal(jeddah.ids.blocMedine.hidden, false);
  assert.equal(jeddah.ids.retourMedine.checked, false);
  assert.equal(jeddah.type, 'ar');
  assert.equal(autre.ids.blocMedine.hidden, true);
});
test('ticking builds the return from Medina with the return date, unticking restores the round trip', () => {
  const f = formulaire();
  f.cocher(true);
  assert.equal(f.type, 'md');
  assert.equal(f.vols[0].querySelector('.e-de').value, 'Médine (MED)');
  assert.equal(f.vols[0].querySelector('.e-vers').value, 'Paris (PAR)');
  assert.equal(f.vols[0].querySelector('.e-date').value, '2027-02-26');
  assert.equal(f.ids.retourMedine.checked, true);
  f.vols[0].querySelector('.e-date').value = '2027-03-01';
  f.cocher(false);
  assert.equal(f.type, 'ar');
  assert.equal(f.vols.length, 0);
  assert.equal(f.ids.retour.value, '2027-03-01');
});
test('the return follows a new departure city', () => {
  const f = formulaire();
  f.cocher(true);
  f.ids.de.events.focus();
  f.ids.de.value = 'Lyon (LYS)';
  f.ids.de.events.change();
  assert.equal(f.vols[0].querySelector('.e-vers').value, 'Lyon (LYS)');
});
