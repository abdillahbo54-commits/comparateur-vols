// Compteur anonyme des clics vers les sites partenaires : /api/clic, base D1 reliée sous le nom COMPTEUR.
// N'enregistre que des totaux par jour : endroit du clic, langue, site ouvert. Ni adresse IP, ni identifiant, ni cookie,
// ni heure, ni dates de séjour, ni voyageurs, ni hôtel. Sans base reliée, répond sans rien écrire : le site ne casse pas.
// Lignes de plus de 25 mois effacées (durée recommandée par la CNIL pour la mesure d'audience, lue le 1er janvier 2027).
const LIEUX = ["accueil", "omra", "proches", "guide", "fiche", "carte"];
const LANGUES = ["fr", "en", "ar"];
const SITES = ["booking", "expedia", "agoda", "trip", "aviasales", "google", "yesim", "saily", "airalo", "kiwitaxi"];
const ORIGINES = /^https:\/\/(www\.)?capasfar\.com$/;

const vide = status => new Response(null, {status, headers: {"Cache-Control": "no-store"}});

export async function onRequestPost({request, env}) {
  if (!ORIGINES.test(request.headers.get("Origin") || "")) return vide(403);
  const texte = await request.text();
  if (texte.length > 100) return vide(400);
  const [lieu, langue, site, ...reste] = texte.split(" ");
  if (reste.length || !LIEUX.includes(lieu) || !LANGUES.includes(langue) || !SITES.includes(site)) return vide(400);
  if (!env.COMPTEUR) return vide(204);
  const maintenant = new Date(), jour = maintenant.toISOString().slice(0, 10);
  const limite = new Date(Date.UTC(maintenant.getUTCFullYear(), maintenant.getUTCMonth() - 25, maintenant.getUTCDate())).toISOString().slice(0, 10);
  try {
    await env.COMPTEUR.batch([
      env.COMPTEUR.prepare("INSERT INTO clics (jour, lieu, langue, site, n) VALUES (?1, ?2, ?3, ?4, 1) ON CONFLICT (jour, lieu, langue, site) DO UPDATE SET n = n + 1").bind(jour, lieu, langue, site),
      env.COMPTEUR.prepare("DELETE FROM clics WHERE jour < ?1").bind(limite)
    ]);
  } catch { /* un compteur en panne ne doit rien changer pour le visiteur */ }
  return vide(204);
}

export const onRequest = () => vide(405);

/* Table, à créer une fois dans la base D1 « capasfar-clics » :
CREATE TABLE IF NOT EXISTS clics (
  jour TEXT NOT NULL, lieu TEXT NOT NULL, langue TEXT NOT NULL, site TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (jour, lieu, langue, site)
);
*/
