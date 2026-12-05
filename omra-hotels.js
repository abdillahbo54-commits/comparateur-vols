// Liens sans commission, générés à partir de la saisie ; rien n'est enregistré.
// Codes de destination et paramètres conservés depuis le relevé du 4 décembre 2026.
// Filtres Booking (nflt : annulation gratuite, petit-déjeuner) vérifiés avec dates par le propriétaire le 5 décembre 2026.
// distance=1000 (moins de 1 km du centre) vérifié par le propriétaire le même jour : à La Mecque le centre est la Kaaba, à Médine la mosquée du Prophète.
(function () {
  const form = document.getElementById("hotels");
  if (!form) return;
  const VILLES = {
    mecque: {booking: "Makkah, Saudi Arabia", agoda: 78591, trip: 3744, carte: "hotels near Masjid al-Haram, Makkah"},
    medine: {booking: "Medina, Saudi Arabia", agoda: 23028, trip: 19744, carte: "hotels near Al-Masjid an-Nabawi, Medina"},
  };
  const champ = n => form.elements[n];
  const liens = {};
  form.querySelectorAll("a[data-site]").forEach(a => { liens[a.dataset.site] = a; });
  const alerte = form.querySelector(".alerte-dates");
  const etat = form.querySelector(".etat-hotels");
  const recherches = [liens.booking, liens.agoda, liens.trip];
  const TEXTES = {
    fr: {
      sansDates: "Sans dates : les liens recherchent uniquement la ville, les adultes et les chambres. Choisissez vos dates pour comparer un même séjour.",
      pret: "Ville, dates, adultes et chambres ajoutés aux liens. Chaque site peut ajuster ses critères : vérifiez-les à l'ouverture. Les enfants ne sont pas inclus dans cette recherche.",
      bloque: "Les recherches d'hôtels sont en attente de correction. La carte reste disponible.",
      incomplet: "Renseignez l'arrivée et le départ, ou effacez les deux dates pour chercher sans dates.",
      date: "Choisissez deux dates valides et un départ après l'arrivée.",
      passe: "L'arrivée est passée : choisissez une date à partir d'aujourd'hui.",
      adultes: "Indiquez un nombre entier d'adultes entre 1 et 30.",
      chambres: "Indiquez un nombre entier de chambres entre 1 et 10.",
      ville: "Choisissez La Mecque ou Médine dans la liste.",
      prefs: "Préférences ajoutées au lien Booking.com. Sur Agoda et Trip.com, sélectionnez-les sur le site.",
      prefsSansDates: "Préférences ajoutées au lien Booking.com : sans dates, vérifiez qu'elles sont bien cochées. Sur Agoda et Trip.com, sélectionnez-les sur le site.",
    },
    en: {
      sansDates: "No dates: links search by city, adults and rooms only. Choose dates to compare the same stay.",
      pret: "City, dates, adults and rooms added to the links. Each site may adjust these criteria: check them when it opens. Children are not included in this search.",
      bloque: "Hotel searches are waiting for a correction. The map is still available.",
      incomplet: "Enter both arrival and departure, or clear both dates to search without dates.",
      date: "Choose two valid dates, with departure after arrival.",
      passe: "Arrival is in the past: choose today or a later date.",
      adultes: "Enter a whole number of adults from 1 to 30.",
      chambres: "Enter a whole number of rooms from 1 to 10.",
      ville: "Choose Makkah or Medina from the list.",
      prefs: "Preferences added to the Booking.com link. On Agoda and Trip.com, select them on the site.",
      prefsSansDates: "Preferences added to the Booking.com link: without dates, check that they are ticked. On Agoda and Trip.com, select them on the site.",
    },
    ar: {
      sansDates: "بدون تواريخ: تبحث الروابط حسب المدينة وعدد البالغين والغرف فقط. اختر التواريخ لمقارنة الإقامة نفسها.",
      pret: "أُضيفت المدينة والتواريخ وعدد البالغين والغرف إلى الروابط. قد يغيّر كل موقع معايير البحث، لذا تحقّق منها عند فتحه. لا يشمل هذا البحث الأطفال.",
      bloque: "يرجى تصحيح البيانات لفتح البحث عن الفنادق. تبقى الخريطة متاحة.",
      incomplet: "أدخل تاريخ الوصول وتاريخ المغادرة، أو امسح التاريخين للبحث بدون تواريخ.",
      date: "اختر تاريخين صحيحين، على أن تكون المغادرة بعد الوصول.",
      passe: "تاريخ الوصول مضى: اختر اليوم أو تاريخًا لاحقًا.",
      adultes: "أدخل عددًا صحيحًا للبالغين بين 1 و30.",
      chambres: "أدخل عددًا صحيحًا للغرف بين 1 و10.",
      ville: "اختر مكة المكرمة أو المدينة المنورة من القائمة.",
      prefs: "أُضيفت تفضيلاتك إلى رابط Booking.com. في Agoda وTrip.com اخترها داخل الموقع.",
      prefsSansDates: "أُضيفت تفضيلاتك إلى رابط Booking.com: بدون تواريخ، تأكّد من أنها محددة. في Agoda وTrip.com اخترها داخل الموقع.",
    },
  };
  const texte = TEXTES[document.documentElement.lang] || TEXTES.fr;
  let invalide = null;

  function jourLocal() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  }
  function dateValide(v) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    const d = new Date(v + "T00:00:00Z");
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }
  function entier(champ, max) {
    const v = champ.value.trim(), n = Number(v);
    return v !== "" && !champ.validity?.badInput && Number.isInteger(n) && n >= 1 && n <= max ? n : null;
  }
  function erreur(champs, message) {
    for (const c of champs) {
      c.setAttribute("aria-invalid", "true");
      if (alerte?.id) c.setAttribute("aria-describedby", [c.getAttribute("aria-describedby"), alerte.id].filter(Boolean).join(" "));
    }
    if (!invalide) invalide = champs[0];
    return message;
  }
  function maj() {
    const aujourdHui = jourLocal();
    champ("arrivee").min = aujourdHui;
    champ("depart").min = aujourdHui;
    const v = VILLES[champ("ville").value];
    const arrivee = champ("arrivee").value, depart = champ("depart").value;
    const adultes = entier(champ("adultes"), 30), chambres = entier(champ("chambres"), 10);
    invalide = null;
    for (const n of ["ville", "arrivee", "depart", "adultes", "chambres"]) {
      const c = champ(n);
      c.removeAttribute("aria-invalid");
      const description = (c.getAttribute("aria-describedby") || "").split(/\s+/).filter(id => id && id !== alerte?.id).join(" ");
      if (description) c.setAttribute("aria-describedby", description);
      else c.removeAttribute("aria-describedby");
    }
    let probleme = "";
    if (!v) probleme = erreur([champ("ville")], texte.ville);
    else if (champ("arrivee").validity?.badInput || champ("depart").validity?.badInput) {
      probleme = erreur([champ("arrivee"), champ("depart")], texte.date);
    } else if (Boolean(arrivee) !== Boolean(depart)) {
      probleme = erreur([champ(arrivee ? "depart" : "arrivee")], texte.incomplet);
    } else if (arrivee && (!dateValide(arrivee) || !dateValide(depart) || depart <= arrivee)) {
      probleme = erreur([champ("arrivee"), champ("depart")], texte.date);
    } else if (arrivee && arrivee < aujourdHui) {
      probleme = erreur([champ("arrivee")], texte.passe);
    } else if (adultes === null) probleme = erreur([champ("adultes")], texte.adultes);
    else if (chambres === null) probleme = erreur([champ("chambres")], texte.chambres);
    if (alerte) { alerte.textContent = probleme; alerte.hidden = !probleme; }
    // Seul Booking reçoit les préférences ; les autres liens restent inchangés.
    const filtres = [champ("annulation")?.checked && "fc=2", champ("petitdej")?.checked && "mealplan=1", champ("proche")?.checked && "distance=1000"].filter(Boolean);
    const suite = filtres.length ? " " + (arrivee ? texte.prefs : texte.prefsSansDates) : "";
    if (etat) etat.textContent = probleme ? texte.bloque : (arrivee ? texte.pret : texte.sansDates) + suite;
    for (const a of recherches) {
      if (etat?.id) a.setAttribute("aria-describedby", etat.id + (probleme && alerte?.id ? " " + alerte.id : ""));
      if (probleme) {
        a.removeAttribute("href");
        a.setAttribute("aria-disabled", "true");
        a.setAttribute("role", "link");
        a.setAttribute("tabindex", "0");
      } else {
        a.removeAttribute("aria-disabled");
        a.removeAttribute("role");
        a.removeAttribute("tabindex");
      }
    }
    // La carte n'utilise pas les dates ni les voyageurs et reste consultable.
    liens.carte.href = "https://www.google.com/maps/search/?" + new URLSearchParams({api: 1, query: (v || VILLES.mecque).carte});
    if (probleme) return;

    const b = new URLSearchParams({ss: v.booking, group_adults: adultes, no_rooms: chambres, group_children: 0});
    if (arrivee) { b.set("checkin", arrivee); b.set("checkout", depart); }
    if (filtres.length) b.set("nflt", filtres.join(";"));
    liens.booking.href = "https://www.booking.com/searchresults.html?" + b;

    const a = new URLSearchParams({city: v.agoda, adults: adultes, rooms: chambres, children: 0});
    if (arrivee) {
      a.set("checkIn", arrivee);
      a.set("los", Math.round((Date.parse(depart + "T00:00:00Z") - Date.parse(arrivee + "T00:00:00Z")) / 864e5));
    }
    liens.agoda.href = "https://www.agoda.com/search?" + a;

    const t = new URLSearchParams({city: v.trip, adult: adultes, crn: chambres, children: 0});
    if (arrivee) { t.set("checkin", arrivee); t.set("checkout", depart); }
    liens.trip.href = "https://www.trip.com/hotels/list?" + t;

  }
  for (const a of recherches) {
    const verifier = e => {
      // Une page restée ouverte après minuit doit aussi être revalidée.
      maj();
      if (!invalide) return;
      e.preventDefault();
      invalide.focus();
    };
    a.addEventListener("click", verifier);
    a.addEventListener("keydown", e => {
      if (e.key === "Enter" && a.getAttribute("aria-disabled") === "true") verifier(e);
    });
  }
  form.addEventListener("input", maj);
  form.addEventListener("change", maj);
  form.addEventListener("submit", e => { e.preventDefault(); maj(); if (invalide) invalide.focus(); });
  maj();
})();
