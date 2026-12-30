// Produit les accueils anglais et arabe (en/index.html, ar/index.html) à partir de index.html et de langues.js.
// Exécuter : node scripts/generer-accueils.cjs. Ne pas modifier les fichiers produits à la main.
const fs = require("fs"), path = require("path"), vm = require("vm");
const site = path.resolve(__dirname, "..");
const lire = f => fs.readFileSync(path.join(site, f), "utf8").replace(/\r\n/g, "\n");

const page = lire("index.html");
const ENTITES = {nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"'};
const decoder = s => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] === "#") return String.fromCodePoint(parseInt(e.slice(e[1] === "x" ? 2 : 1), e[1] === "x" ? 16 : 10));
  if (!(e in ENTITES)) throw new Error("entité non prévue : " + m);
  return ENTITES[e];
});
const coder = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/ /g, "&nbsp;");
const codeAttribut = s => coder(s).replace(/"/g, "&quot;");

// Liens du pied de page vers les pages d'information (mêmes adresses dans en/ et ar/).
const INFOS = {
  en: ["Information", ["about", "About"], ["contact", "Contact"], ["legal-notice", "Legal notice"], ["privacy", "Privacy"]],
  ar: ["معلومات", ["about", "من نحن"], ["contact", "اتصل بنا"], ["legal-notice", "الإشعار القانوني"], ["privacy", "الخصوصية"]]
};

function produire(langue) {
  const bac = {document: {documentElement: {lang: langue}}, location: {search: ""}, localStorage: {getItem: () => null, setItem() {}}, URLSearchParams, Intl};
  vm.runInNewContext(lire("langues.js") + "\n;this.traduction = traduction;", bac);
  const traduire = texte => bac.traduction(texte);
  const exiger = texte => {
    const autre = traduire(texte);
    if (autre === null) throw new Error(`traduction ${langue} manquante : ${texte}`);
    return autre;
  };
  const remplacer = (s, motif, par) => {
    if (!motif.test(s)) throw new Error("introuvable dans index.html : " + motif);
    return s.replace(motif, par);
  };

  const [tete, corps] = page.split("</head>");
  const adresse = `https://capasfar.com/${langue}/`;
  let t = tete;
  t = remplacer(t, /<html lang="fr" dir="ltr">/, `<html lang="${langue}" dir="${langue === "ar" ? "rtl" : "ltr"}">\n<!-- Fichier produit par generer-capasfar.cjs : modifier index.html ou langues.js, pas ce fichier. -->`);
  t = remplacer(t, /<!-- seulement-fr -->[\s\S]*?<!-- \/seulement-fr -->\n/, "");
  t = remplacer(t, /<title>([^<]*)<\/title>/, (m, x) => `<title>${coder(exiger(decoder(x)))}</title>`);
  for (const nom of ['name="description"', 'property="og:title"', 'property="og:description"', 'property="og:image:alt"'])
    t = remplacer(t, new RegExp(`(<meta ${nom} content=")([^"]*)(">)`), (m, a, x, b) => a + codeAttribut(exiger(decoder(x))) + b);
  t = remplacer(t, /(<meta property="og:locale" content=")fr_FR/, `$1${langue === "en" ? "en_GB" : "ar_MA"}`);
  t = remplacer(t, /apercu-accueil-fr\.jpg/, `apercu-accueil-${langue}.jpg`);
  t = remplacer(t, /(<meta property="og:url" content=")[^"]*/, `$1${adresse}`);
  t = remplacer(t, /(<link rel="canonical" href=")[^"]*/, `$1${adresse}`);
  t = remplacer(t, /src="consent\.js/, 'src="../consent.js');
  t = remplacer(t, /(<script type="application\/ld\+json" id="schema-identite">)\s*([\s\S]*?)\s*(<\/script>)/,
    (m, ouverture, json, fermeture) => {
      const identite = JSON.parse(json);
      const siteWeb = identite['@graph'].find(element => element['@type'] === 'WebSite');
      siteWeb.inLanguage = langue;
      siteWeb.description = exiger(siteWeb.description);
      return `${ouverture}\n${JSON.stringify(identite, null, 2).replace(/</g, '\\u003c')}\n${fermeture}`;
    });

  // Corps : les textes et les attributs lus par les visiteurs, modèles compris. Scripts, styles et commentaires restent tels quels.
  const morceaux = corps.split(/(<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<[^>]+>)/);
  let c = morceaux.map((m, i) => {
    if (i % 2 === 0) {
      const autre = m.trim() ? traduire(decoder(m)) : null;
      return autre === null ? m : m.match(/^\s*/)[0] + coder(autre) + m.match(/\s*$/)[0];
    }
    if (/^<(!--|script|style)/.test(m)) return m;
    return m.replace(/ (placeholder|aria-label|alt)="([^"]*)"/g, (tout, nom, x) => {
      const autre = traduire(decoder(x));
      return autre === null ? tout : ` ${nom}="${codeAttribut(autre)}"`;
    });
  }).join("");
  c = remplacer(c, /<nav class="langues"([^>]*)>[\s\S]*?<\/nav>/, (m, attributs) => {
    const lien = (l, nom, href) => `<a data-langue="${l}" lang="${l}" href="${href}"${l === langue ? ' aria-current="true"' : ""}>${nom}</a>`;
    return `<nav class="langues"${attributs}>${lien("fr", "Français", "../")}${lien("en", "English", langue === "en" ? "./" : "../en/")}${lien("ar", "العربية", langue === "ar" ? "./" : "../ar/")}</nav>`;
  });
  c = remplacer(c, /<nav class="infos"[^>]*>[\s\S]*?<\/nav>/, () => {
    const [etiquette, ...liens] = INFOS[langue];
    return `<nav class="infos" aria-label="${etiquette}">${liens.map(([href, nom]) => `<a href="${href}">${nom}</a>`).join("")}</nav>`;
  });
  // Outil hôtels : chaque langue a sa propre adresse.
  c = remplacer(c, /href="\/hotels\//g, `href="/${langue}/hotels/`);
  for (const nom of ["langues.js", "aeroports.js"]) c = remplacer(c, new RegExp(`src="${nom.replace(".", "\\.")}`), `src="../${nom}`);

  fs.mkdirSync(path.join(site, langue), {recursive: true});
  const destination = path.join(site, langue, "index.html");
  const accueil = t + "</head>" + c;
  if (!fs.existsSync(destination) ||
      fs.readFileSync(destination, "utf8").replace(/\r\n/g, "\n") !== accueil.replace(/\r\n/g, "\n")) {
    fs.writeFileSync(destination, accueil);
  }

  // Textes français restés dans la page produite : à relire.
  const restes = morceaux.filter((m, i) => i % 2 === 0 && /\p{L}{3}/u.test(m) && traduire(decoder(m)) === null).map(m => m.trim());
  console.log(`${langue}/index.html produit. Textes laissés tels quels : ${restes.join(" | ") || "aucun"}`);
}

["en", "ar"].forEach(produire);
