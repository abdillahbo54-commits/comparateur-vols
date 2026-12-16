// Lien Aviasales prérempli : le code de recherche (pages d'accueil) et le relais /vers/aviasales.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {pathToFileURL} = require("node:url");

const root = path.resolve(__dirname, "..");
const v = (de, vers, date) => ({de: {iata: de}, vers: {iata: vers}, date});

for (const page of ["index.html", "en/index.html", "ar/index.html"]) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const source = html.replace(/\r\n/g, "\n").match(/function codeAviasales[\s\S]*?\n}\n/)[0];
  const codeAviasales = new Function(source + "return codeAviasales;")();

  test(`${page} : code Aviasales au format de l'aide Travelpayouts`, () => {
    // Aller-retour, 2 adultes et 1 enfant.
    assert.equal(codeAviasales([v("CMN", "PAR", "2027-02-10")], "2027-02-17", 2, 1), "CMN1002PAR170221");
    // Aller simple, 1 adulte.
    assert.equal(codeAviasales([v("PAR", "CMN", "2027-02-10")], "", 1, 0), "PAR1002CMN1");
    // Omra : arrivée à Djeddah, départ de Médine, retour à la ville de départ (dernière ville retirée).
    assert.equal(codeAviasales([v("CMN", "JED", "2027-02-10"), v("MED", "CMN", "2027-02-20")], "", 1, 0), "CMN1002JED-MED20021");
    // Vols qui s'enchaînent : la ville répétée est « repliée ».
    assert.equal(codeAviasales([v("PAR", "IST", "2027-07-16"), v("IST", "DXB", "2027-07-20")], "", 3, 2), "PAR1607IST2007DXB32");
  });

  test(`${page} : le lien prérempli reste coupé tant que Cloudflare n'est pas réglé`, () => {
    assert.match(html, /const AVIASALES_PREREMPLI = (true|false);/);
  });
}

test("relais /vers/aviasales", async t => {
  const {onRequestGet} = await import(pathToFileURL(path.join(root, "functions/vers/aviasales.js")).href);
  const fixe = "https://aviasales.tpx.lv/9b84v4qj";
  const memoire = new Map();
  globalThis.caches = {default: {
    match: async r => memoire.get(r.url)?.clone(),
    put: async (r, rep) => { memoire.set(r.url, rep); }
  }};
  let appels = [];
  globalThis.fetch = async (url, options) => {
    appels.push(JSON.parse(options.body));
    return new Response(JSON.stringify({result: {links: [{code: "success", partner_url: "https://aviasales.tp.st/abc"}]}, code: "success", status: 200}), {status: 200});
  };
  const ouvrir = (p, env) => onRequestGet({request: new Request("https://capasfar.com/vers/aviasales?p=" + encodeURIComponent(p)), env});
  const env = {TP_TOKEN: "jeton-de-test", TP_TRS: "123"};

  await t.test("sans réglage : lien fixe", async () => {
    const r = await ouvrir("CMN1002PAR170221", {});
    assert.equal(r.status, 302);
    assert.equal(r.headers.get("location"), fixe);
  });
  await t.test("code mal formé : lien fixe, pas d'appel", async () => {
    appels = [];
    for (const p of ["", "cmn1002par1", "CMN1002PAR0", "https://evil.example", "CMN1002PAR17022" + "1".repeat(80)]) {
      assert.equal((await ouvrir(p, env)).headers.get("location"), fixe, p);
    }
    assert.equal(appels.length, 0);
  });
  await t.test("code valide : lien partenaire, puis réutilisé sans nouvel appel", async () => {
    appels = [];
    for (const p of ["CMN1002PAR170221", "CMN1002JED-MED20021", "PAR1002CMN1"]) {
      const r = await ouvrir(p, env);
      assert.equal(r.headers.get("location"), "https://aviasales.tp.st/abc", p);
      assert.equal(r.headers.get("x-robots-tag"), "noindex, nofollow");
    }
    assert.equal(appels.length, 3);
    assert.deepEqual(appels[0], {trs: 123, marker: 816261, shorten: true, links: [{url: "https://www.aviasales.com/search/CMN1002PAR170221", sub_id: "capasfar-recherche"}]});
    await ouvrir("CMN1002PAR170221", env);
    assert.equal(appels.length, 3);
  });
  await t.test("API en échec : lien fixe", async () => {
    globalThis.fetch = async () => new Response(JSON.stringify({result: {links: [{code: "failed", message: "trs is not subscribed for brand", partner_url: ""}]}}), {status: 200});
    assert.equal((await ouvrir("PAR1002RAK1", env)).headers.get("location"), fixe);
    globalThis.fetch = async () => { throw new Error("réseau"); };
    assert.equal((await ouvrir("PAR1002TUN1", env)).headers.get("location"), fixe);
  });
});
