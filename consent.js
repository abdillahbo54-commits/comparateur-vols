// Consentement : rien n'est chargé depuis Travelpayouts (tp-em.com) avant un accord explicite.
// À charger avec « defer », après la mise en langue de la page.
(function () {
  const CLE = "consentement";
  const DUREE = 182 * 24 * 3600 * 1000; // le choix est redemandé après environ six mois
  // Les seules données que le site enregistre lui-même. Tout nouvel enregistrement du site doit être ajouté ici,
  // sinon il sera effacé tant que le visiteur n'a pas accepté.
  const GARDES = ["langue", "trajet", "offres", "offresLibres", "omraListe", "omraBudget", "capasfar.etat.v1", "sansComptage", CLE];
  const TEXTES = {
    fr: {titre: "Cookies et partenaire",
      texte: "Avec votre accord, CapAsfar charge un script de son partenaire Travelpayouts : il dépose un cookie, analyse votre navigation et peut ajouter ou modifier des liens affiliés et afficher des offres. Sans accord, le site fonctionne.",
      suite: "En savoir plus", page: "confidentialite", refuser: "Refuser", accepter: "Accepter", changer: "Changer mon choix sur les cookies", oui: "Votre choix actuel : accepté.", non: "Votre choix actuel : refusé."},
    en: {titre: "Cookies and partner",
      texte: "With your agreement, CapAsfar loads a script from its partner Travelpayouts: it sets a cookie, analyses your browsing, may add or change affiliate links and show offers. Without it, the site still works.",
      suite: "Learn more", page: "privacy", refuser: "Refuse", accepter: "Accept", changer: "Change my cookie choice", oui: "Your current choice: accepted.", non: "Your current choice: refused."},
    ar: {titre: "ملفات الارتباط والشريك",
      texte: "بموافقتك، يحمّل CapAsfar برنامجاً نصياً من شريكه Travelpayouts: يضع ملف ارتباط، ويحلل تصفحك، وقد يضيف روابط تابعة أو يعدّلها ويعرض عروضاً. دون موافقتك، يبقى الموقع يعمل.",
      suite: "معرفة المزيد", page: "privacy", refuser: "رفض", accepter: "قبول", changer: "تغيير اختياري بشأن ملفات الارتباط", oui: "اختيارك الحالي: مقبول.", non: "اختيارك الحالي: مرفوض."}
  };
  const T = TEXTES[document.documentElement.lang] || TEXTES.fr;
  let enMemoire = null; // si l'appareil refuse l'enregistrement, le choix vaut pour la page ouverte

  function lire() {
    try {
      const c = JSON.parse(localStorage.getItem(CLE));
      if (c && (c.choix === "oui" || c.choix === "non") && Date.now() - c.date < DUREE) return c.choix;
    } catch {}
    return enMemoire;
  }
  function garder(choix) {
    enMemoire = choix;
    try { localStorage.setItem(CLE, JSON.stringify({choix, date: Date.now()})); } catch {}
  }

  // Sans accord, on efface ce que le script a pu déposer lors d'une visite précédente.
  // Limité aux adresses propres au site : ailleurs (github.io), le stockage est partagé avec d'autres pages.
  function nettoyer() {
    if (!/(^|\.)capasfar\.com$|(^|\.)capasfar\.pages\.dev$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)) return;
    try {
      Object.keys(localStorage).filter(k => !GARDES.includes(k)).forEach(k => localStorage.removeItem(k));
      sessionStorage.clear();
    } catch {}
    const morceaux = location.hostname.split(".");
    const domaines = ["", ...morceaux.map((m, i) => "; domain=." + morceaux.slice(i).join("."))];
    document.cookie.split(";").map(c => c.split("=")[0].trim()).filter(Boolean)
      .forEach(nom => domaines.forEach(d => { document.cookie = nom + "=; Max-Age=0; path=/" + d; }));
  }

  let charge = false;
  // Le code Travelpayouts reste inerte dans la page ; après accord, il est exécuté tel quel, sans réécriture.
  function charger() {
    const inerte = document.getElementById("code-partenaire");
    if (charge || !inerte) return;
    charge = true;
    const s = document.createElement("script");
    [...inerte.attributes].filter(a => a.name !== "type" && a.name !== "id").forEach(a => s.setAttribute(a.name, a.value));
    s.textContent = inerte.textContent;
    document.head.appendChild(s);
  }

  const style = document.createElement("style");
  style.textContent = `
#consentement{position:fixed;z-index:50;inset-inline:0;bottom:0;max-height:70vh;overflow:auto;padding:14px 16px calc(14px + env(safe-area-inset-bottom));background:#fff;color:#15233b;border-top:4px solid #ffc857;box-shadow:0 -12px 32px -12px rgba(6,28,71,.45);text-align:start}
#consentement div{display:flex;flex-wrap:wrap;align-items:center;gap:10px 24px;max-width:848px;margin:0 auto}
#consentement h2{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#consentement p{flex:1 1 380px;margin:0;font-size:.88rem;line-height:1.45}
#consentement p a{color:#0b2e6f;font-weight:700;text-underline-offset:3px;white-space:nowrap}
#consentement p span{display:block;margin-top:4px;font-weight:700}
#consentement nav{display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:1 1 260px;max-width:340px;margin-inline:auto}
#consentement button{min-height:46px;padding:0 14px;border:2px solid #0b2e6f;border-radius:12px;background:#0b2e6f;color:#fff;font:inherit;font-weight:800;cursor:pointer}
#consentement button:hover{background:#061c47}
@media(max-width:600px){#consentement{padding:10px 14px calc(10px + env(safe-area-inset-bottom))}#consentement div{gap:8px}#consentement p{flex-basis:100%;font-size:.82rem;line-height:1.4}#consentement nav{flex-basis:100%;max-width:none}#consentement button{min-height:44px}}
.choix-cookies{display:block;margin:12px auto 0;padding:8px;border:0;background:none;color:inherit;font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer}`;
  document.head.appendChild(style);

  let bandeau = null;
  function fermer() {
    if (!bandeau) return;
    bandeau.remove();
    bandeau = null;
    document.body.style.paddingBottom = "";
  }
  function choisir(choix) {
    const avant = lire();
    garder(choix);
    fermer();
    if (choix === "oui") charger();
    else if (charge || avant === "oui") location.reload(); // le script déjà lancé ne s'arrête qu'en rechargeant
    else nettoyer();
  }
  function ouvrir(aLaDemande) {
    fermer();
    const choix = lire();
    bandeau = document.createElement("section");
    bandeau.id = "consentement";
    bandeau.setAttribute("aria-labelledby", "titreConsentement");
    const bloc = document.createElement("div"), titre = document.createElement("h2"), texte = document.createElement("p"), boutons = document.createElement("nav");
    titre.id = "titreConsentement";
    titre.textContent = T.titre;
    texte.textContent = T.texte + " ";
    const suite = document.createElement("a");
    suite.href = T.page; // même dossier que la page ouverte : / en français, /en/ et /ar/
    suite.textContent = T.suite;
    texte.append(suite);
    if (choix) { const etat = document.createElement("span"); etat.textContent = T[choix]; texte.append(etat); }
    boutons.setAttribute("aria-label", T.titre);
    // Les deux boutons sont identiques : refuser est aussi visible qu'accepter.
    [["non", T.refuser], ["oui", T.accepter]].forEach(([valeur, libelle]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.choix = valeur;
      b.textContent = libelle;
      b.addEventListener("click", () => choisir(valeur));
      boutons.append(b);
    });
    bloc.append(titre, texte, boutons);
    bandeau.append(bloc);
    document.body.prepend(bandeau);
    // Un espace sous la page évite que le bandeau cache le bas du contenu.
    document.body.style.paddingBottom = bandeau.offsetHeight + "px";
    if (aLaDemande) boutons.firstChild.focus();
  }

  const pied = document.querySelector("footer");
  if (pied) {
    const lien = document.createElement("button");
    lien.type = "button";
    lien.className = "choix-cookies";
    lien.textContent = T.changer;
    lien.addEventListener("click", () => ouvrir(true));
    pied.append(lien);
  }

  const choix = lire();
  if (choix === "oui") charger();
  else {
    nettoyer();
    if (!choix) ouvrir(false);
  }
})();
