const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
// Charger le script comme le navigateur le fait (script classique), sans passer par require :
// un package.json parent en "type": "module" ferait lire le fichier comme un module ES, sans module.exports.
const moduleScript = {exports: {}};
// Même contexte que le test (runInThisContext), pour que les tableaux renvoyés se comparent avec deepEqual.
vm.runInThisContext("(function (module) {\n" + fs.readFileSync(path.join(root, "compagnies-trajets.js"), "utf8") + "\n})", {filename: "compagnies-trajets.js"})(moduleScript);
const {selectionCompagnies} = moduleScript.exports;
const vol = (de, vers) => ({de: {iata: de}, vers: {iata: vers}});

test("city-level selection cites the local guide and uses existing airline names", () => {
  const s = selectionCompagnies([vol("CMN", "PAR")]);
  assert.deepEqual(s.noms, ["Royal Air Maroc", "Air France", "Transavia"]);
  assert.deepEqual(s.guides, [{href: "vol-casablanca-paris", titre: "CMN – PAR"}]);
});

test("Paris airports remain distinct and are never expanded to Beauvais", () => {
  assert.deepEqual(selectionCompagnies([vol("CMN", "ORY")]).noms, ["Royal Air Maroc", "Transavia"]);
  assert.deepEqual(selectionCompagnies([vol("CMN", "CDG")]).noms, ["Royal Air Maroc", "Air France"]);
  assert.equal(selectionCompagnies([vol("CMN", "BVA")]), null);
  assert.equal(selectionCompagnies([vol("BVA", "JED")]), null);
  assert.equal(selectionCompagnies([vol("CDG", "MED")]), null);
});

test("Istanbul airports do not mix their documented airlines", () => {
  assert.deepEqual(selectionCompagnies([vol("CMN", "IST")]).noms, ["Royal Air Maroc", "Turkish Airlines"]);
  assert.deepEqual(selectionCompagnies([vol("CMN", "SAW")]).noms, ["Air Arabia"]);
});

test("an unspecified or occasional Paris airport is not assigned to that airline", () => {
  assert.deepEqual(selectionCompagnies([vol("PAR", "RAK")]).noms, ["Royal Air Maroc", "Air France", "Transavia", "Ryanair", "easyJet"]);
  assert.deepEqual(selectionCompagnies([vol("ORY", "RAK")]).noms, ["Transavia"]);
  assert.deepEqual(selectionCompagnies([vol("CDG", "RAK")]).noms, ["Air France", "easyJet"]);
  assert.deepEqual(selectionCompagnies([vol("BVA", "RAK")]).noms, ["Ryanair"]);
});

test("return legs preserve the same editorial selection and deduplicate sources", () => {
  const forward = selectionCompagnies([vol("CMN", "DXB")]);
  const returning = selectionCompagnies([vol("CMN", "DXB"), vol("DXB", "CMN")]);
  assert.deepEqual(returning, forward);
});

test("multi-city uses a strict intersection across every segment", () => {
  const s = selectionCompagnies([vol("PAR", "JED"), vol("MED", "PAR")]);
  assert.deepEqual(s.noms, ["Transavia"]);
  assert.equal(s.guides.length, 1);
  assert.equal(selectionCompagnies([vol("CMN", "JED"), vol("MED", "CMN")]), null);
  assert.equal(selectionCompagnies([vol("PAR", "JED"), vol("MED", "NCE")]), null);
});

test("malformed, empty and unsupported journeys provide no guess", () => {
  for (const value of [null, undefined, [], {}, [null], [{}], [vol("CMN", "CMN")], [vol("FR", "JED")], [vol("NCE", "JED")]]) {
    assert.equal(selectionCompagnies(value), null);
  }
  assert.deepEqual(selectionCompagnies([vol(" cmn ", "par")]).noms, ["Royal Air Maroc", "Air France", "Transavia"]);
});

test("returned data cannot mutate subsequent selections", () => {
  const first = selectionCompagnies([vol("BRU", "JED")]);
  first.noms.push("Fake airline");
  first.guides[0].href = "fake";
  assert.deepEqual(selectionCompagnies([vol("BRU", "JED")]).noms, ["flynas"]);
  assert.equal(selectionCompagnies([vol("BRU", "JED")]).guides[0].href, "vol-omra-bruxelles-djeddah-medine");
});

test("every returned source exists and every proposed airline has a catalogue link", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const block = html.split("const COMPAGNIES = [")[1].split("\n];")[0];
  const catalogue = [...block.matchAll(/\["([^"]+)",\[/g)].map(m => m[1]);
  const pairs = [["CMN","PAR"],["CMN","ORY"],["CMN","CDG"],["PAR","RAK"],["CDG","RAK"],["ORY","RAK"],["BVA","RAK"],["CMN","IST"],["CMN","SAW"],["CMN","DXB"],["PAR","JED"],["PAR","MED"],["CDG","JED"],["ORY","JED"],["ORY","MED"],["BRU","JED"],["BRU","MED"],["LYS","JED"],["LYS","MED"],["MRS","JED"],["MRS","MED"],["CMN","JED"],["CMN","MED"]];
  for (const [de, vers] of pairs) {
    const s = selectionCompagnies([vol(de, vers)]);
    assert.ok(s, `${de}-${vers}`);
    for (const nom of s.noms) assert.ok(catalogue.includes(nom), nom);
    for (const guide of s.guides) {
      const source = fs.readFileSync(path.join(root, guide.href + ".html"), "utf8");
      assert.ok(source.includes("<table"), guide.href);
      for (const nom of s.noms) assert.ok(source.includes(nom), `${guide.href}: ${nom}`);
    }
  }
});

test("the browser script exposes the selector without CommonJS or a DOM", () => {
  const context = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, "compagnies-trajets.js"), "utf8"), context);
  assert.equal(typeof context.selectionCompagnies, "function");
  assert.equal(context.selectionCompagnies([vol("BRU", "MED")]).noms[0], "flynas");
});
