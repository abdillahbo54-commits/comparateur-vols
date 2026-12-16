// Cloudflare Pages : /vers/aviasales?p=CMN1002PAR170221 ouvre Aviasales avec le trajet déjà rempli,
// par un lien partenaire Travelpayouts (API officielle « partner links », POST /links/v1/create).
// Format de « p » (aide Travelpayouts « Aviasales affiliate links ») : codes IATA, dates JJMM,
// segments non contigus séparés par « - », puis le nombre d'adultes et d'enfants.
// Réglages dans Cloudflare (Paramètres > Variables) : TP_TOKEN (secret, jeton API du profil Travelpayouts)
// et TP_TRS (numéro du projet CapAsfar). Sans eux, ou si l'API échoue, on garde le lien partenaire fixe.
const LIEN_FIXE = "https://aviasales.tpx.lv/9b84v4qj";
const MARQUEUR = "816261";
const FORMAT = /^[A-Z]{3}\d{4}(?:[A-Z]{3}(?:-[A-Z]{3})?\d{4})*(?:[A-Z]{3}(?:-[A-Z]{3})?)?[1-9]\d?$/;
const ENTETES = {
  "Strict-Transport-Security": "max-age=15552000",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store"
};

const rediriger = adresse => new Response(null, {status: 302, headers: {...ENTETES, location: adresse}});

export async function onRequestGet({request, env}) {
  const code = new URL(request.url).searchParams.get("p") || "";
  if (code.length > 80 || !FORMAT.test(code) || !env.TP_TOKEN || !env.TP_TRS) return rediriger(LIEN_FIXE);

  // Le même trajet donne le même lien : on le garde 30 jours pour ménager l'API (100 demandes par minute).
  const cle = new Request(`https://capasfar.com/vers/aviasales/cache?p=${code}`);
  const cache = caches.default;
  const garde = await cache.match(cle);
  if (garde) return rediriger(await garde.text());

  try {
    const reponse = await fetch("https://api.travelpayouts.com/links/v1/create", {
      method: "POST",
      headers: {"X-Access-Token": env.TP_TOKEN, "Content-Type": "application/json"},
      body: JSON.stringify({
        trs: Number(env.TP_TRS),
        marker: Number(env.TP_MARKER || MARQUEUR),
        shorten: true,
        links: [{url: `https://www.aviasales.com/search/${code}`, sub_id: "capasfar-recherche"}]
      })
    });
    const donnees = await reponse.json();
    const lien = donnees?.result?.links?.[0];
    if (!reponse.ok || lien?.code !== "success" || !/^https:\/\//.test(lien.partner_url || "")) throw new Error(lien?.message || reponse.status);
    await cache.put(cle, new Response(lien.partner_url, {headers: {"Cache-Control": "max-age=2592000"}}));
    return rediriger(lien.partner_url);
  } catch {
    return rediriger(LIEN_FIXE);
  }
}
