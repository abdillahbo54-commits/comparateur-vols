// Cloudflare Pages : les anciennes adresses /?lang=en et /?lang=ar sont redirigées (301) vers /en/ et /ar/.
// Les autres paramètres (de, vers, calcul) sont gardés. Tout le reste est servi tel quel.
// Les en-têtes du fichier _headers ne s'appliquent pas aux réponses d'une fonction : les voici, à garder identiques.
const ENTETES = {
  "Strict-Transport-Security": "max-age=15552000",
  "Content-Security-Policy-Report-Only": "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://tp-em.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://tile.openstreetmap.org; connect-src 'self' https://cloudflareinsights.com https://tp-em.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'"
};

export async function onRequest({request, next}) {
  const adresse = new URL(request.url);
  const langue = adresse.searchParams.get("lang");
  let reponse;
  if (langue !== "en" && langue !== "ar") reponse = await next();
  else {
    adresse.searchParams.delete("lang");
    adresse.pathname = `/${langue}/`;
    reponse = new Response(null, {status: 301, headers: {location: adresse.toString()}});
  }
  const copie = new Response(reponse.body, reponse);
  Object.entries(ENTETES).forEach(([nom, valeur]) => copie.headers.set(nom, valeur));
  return copie;
}
