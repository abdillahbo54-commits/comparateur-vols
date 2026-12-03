// Cloudflare Pages : les anciennes adresses /?lang=en et /?lang=ar sont redirigées (301) vers /en/ et /ar/.
// Les autres paramètres (de, vers, calcul) sont gardés. Tout le reste est servi tel quel.
export function onRequest({request, next}) {
  const adresse = new URL(request.url);
  const langue = adresse.searchParams.get("lang");
  if (langue !== "en" && langue !== "ar") return next();
  adresse.searchParams.delete("lang");
  adresse.pathname = `/${langue}/`;
  return Response.redirect(adresse.toString(), 301);
}
