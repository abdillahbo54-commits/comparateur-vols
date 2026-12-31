const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const bac = {module: {exports: {}}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'quel-visa.js'), 'utf8'), bac);
const {GROUPES, TEXTES, ADRESSES, repondre, alerteDate, famille, cible} = bac.module.exports;
const LANGUES = ['fr', 'en', 'ar'];
const reponse = (r, l = 'fr') => repondre({residence: '', titre: '', motif: 'omra', mois: '', ...r}, TEXTES[l]);

test('un passeport figure dans un seul groupe', () => {
  const tous = Object.values(GROUPES).flat();
  assert.equal(new Set(tous).size, tous.length);
  assert.ok(tous.every(c => /^[A-Z]{2}$/.test(c)));
});

test('les trois langues ont les mêmes textes, tous remplis', () => {
  const cles = o => Object.keys(o).flatMap(k => typeof o[k] === 'object' ? Object.keys(o[k]).map(s => `${k}.${s}`) : k).sort().join();
  for (const l of LANGUES) {
    assert.equal(cles(TEXTES[l]), cles(TEXTES.fr), l);
    for (const t of Object.values(TEXTES[l]).flatMap(v => typeof v === 'object' ? Object.values(v) : v)) assert.ok(t.trim() || t === ', ', l);
  }
});

test('chaque combinaison donne un titre, un texte et un lien officiel', () => {
  for (const l of LANGUES) for (const passeport of [...Object.values(GROUPES).flat(), '?']) for (const residence of ['MA', 'FR', 'SA', '?'])
    for (const titre of ['visa', 'sejour', 'golfe', 'proche', 'aucun', 'inconnu']) for (const motif of ['omra', 'deux', 'tourisme']) {
      const rep = reponse({passeport, residence, titre, motif}, l);
      assert.ok(rep.titre && rep.texte && rep.liens.length, `${l} ${passeport} ${titre} ${motif}`);
      for (const k of rep.liens.concat(rep.autreLien || [])) {
        const [url, texte] = cible(k, {residence}, TEXTES[l], c => c);
        assert.ok(/^https:\/\/[a-z.]+\.(sa|com)\//.test(url) && texte, k);
      }
      assert.ok(rep.verifier.every(t => typeof t === 'string'), `${l} ${passeport}`);
    }
});

test('les cas principaux gardent la bonne démarche', () => {
  const T = TEXTES.fr;
  assert.equal(reponse({passeport: 'FR'}).titre, T.eligibleT);
  assert.equal(reponse({passeport: 'MA', residence: 'MA', titre: 'aucun'}).titre, T.omraT);
  assert.equal(reponse({passeport: 'MA', residence: 'MA', titre: 'aucun', motif: 'tourisme'}).titre, T.ambassadeT);
  assert.equal(reponse({passeport: 'SN', residence: 'FR', titre: 'sejour'}).titre, T.sejourT);
  assert.equal(reponse({passeport: 'DZ', residence: 'DZ', titre: 'visa'}).titre, T.visaT);
  assert.equal(reponse({passeport: 'LY', residence: 'LY', titre: 'visa'}).titre, T.ambassadeT);
  assert.equal(famille('IL'), 'absent');
});

test('le passeport européen d’un proche n’est jamais présenté comme suffisant', () => {
  for (const l of LANGUES) assert.ok(reponse({passeport: 'MA', residence: 'MA', titre: 'proche'}, l).verifier.includes(TEXTES[l].passeportProche));
});

test('la phrase lue sur Nusuk ne s’affiche que pour les profils réellement lus', () => {
  assert.ok(reponse({passeport: 'MA', residence: 'MA', titre: 'aucun'}).verifier.includes(TEXTES.fr.nusukLu));
  assert.ok(!reponse({passeport: 'MA', residence: 'FR', titre: 'aucun'}).verifier.includes(TEXTES.fr.nusukLu));
  assert.ok(!reponse({passeport: 'CM', residence: 'CM', titre: 'aucun'}).verifier.includes(TEXTES.fr.nusukLu));
});

test('les dates 2027 sont celles de la page Omra', () => {
  const omra = fs.readFileSync(path.join(__dirname, '..', 'omra.html'), 'utf8');
  for (const d of ['8 avril 2027', '21 mai 2027', '9 mars 2027', '23 mars 2027', '7 avril 2027']) assert.ok(omra.includes(d), d);
  for (const mois of ['2027-04', '2027-05']) for (const visa of [true, false]) {
    const t = alerteDate({motif: 'omra', mois}, visa, TEXTES.fr);
    assert.match(t, /8 avril au 21 mai 2027/);
    assert.equal(/9 mars 2027.*23 mars.*7 avril/.test(t), visa);
  }
  assert.doesNotMatch(alerteDate({motif: 'omra', mois: '2027-04'}, false, TEXTES.fr), /visa Omra/);
  assert.equal(alerteDate({motif: 'tourisme', mois: '2027-02'}, false, TEXTES.fr), '');
});

test('le lien de l’ambassade suit le pays de résidence', () => {
  assert.equal(cible('ambassade', {residence: 'MA'}, TEXTES.fr, () => 'Maroc').join(' '), 'https://ma.saudiembassy.sa/en/Pages/default.aspx Ambassade saoudienne, Maroc');
  assert.equal(cible('ambassade', {residence: 'CL'}, TEXTES.fr, () => 'Chili')[0], ADRESSES.regles);
});

test('un Égyptien en tourisme voit le forfait et l’ambassade au même niveau', () => {
  assert.equal(reponse({passeport: 'EG', residence: 'EG', titre: 'aucun', motif: 'tourisme'}).liens.join(), 'forfait,ambassade');
});
