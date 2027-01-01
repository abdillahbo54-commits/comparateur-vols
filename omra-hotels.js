// Liens générés à partir de la saisie ; rien n'est enregistré.
// Expedia est le seul lien partenaire (programme Expedia Group Travel Creator, accepté le 11 décembre 2026) :
// format relevé dans le Link builder le 11 décembre 2026, la page expedia.fr d'arrivée est passée dans landingPage.
// Recherches « La Mecque » et « Médine, Arabie saoudite » avec dates et adultes vérifiées par le propriétaire le 11 décembre 2026.
// Le paramètre rooms=2 n'a pas été pris en compte (1 chambre affichée) : le nombre de chambres n'est pas transmis.
// Booking.com est aussi un lien partenaire (programme Booking.com France via CJ, accepté le 23 décembre 2026,
// lien de suivi 101950986-15734710 créé dans CJ le 29 décembre 2026) : l'adresse Booking est passée dans url.
// Agoda et Trip.com restent des liens simples, sans commission.
// Codes de destination et paramètres conservés depuis le relevé du 4 décembre 2026.
// Filtres Booking (nflt : annulation gratuite, petit-déjeuner) vérifiés avec dates par le propriétaire le 5 décembre 2026.
// Booking : destinations landmark 19036 et 21157 relevées dans le formulaire officiel le 5 décembre 2026.
// Liens directs avec distance=1000 vérifiés : « Distance depuis » la mosquée, et non le centre-ville.
// Trip.com (listFilters : lieu « mosquée sacrée » et rayon de 1 km) relevé et réappliqué par lien le 5 décembre 2026.
// Agoda : destinations poi 135486 et 128886 relevées et liens directs vérifiés le 5 décembre 2026.
// Elles ciblent les mosquées ; aucun filtre de rayon strict de 1 km n'a été validé pour Agoda.
// Annulation gratuite vérifiée par lien le 5 décembre 2026 : Agoda paymentOptions=49499,
// Trip.com segment « 23~10*23*10 » de listFilters.
(function () {
  const form = document.getElementById("hotels");
  if (!form) return;
  const VILLES = {
    mecque: {expedia: "La Mecque, Arabie saoudite", booking: "Makkah, Saudi Arabia", agoda: 78591, trip: 3744, carte: "hotels near Masjid al-Haram, Makkah",
      bookingProche: {id: "21157", nom: "Masjid Al Haram, La Mecque, Province de La Mecque, Arabie Saoudite"}, agodaProche: "128886",
      tripProche: "50~50~6780027*50*21.423658~39.8253597~Masjid al-Haram~6780027~1,14~1*14*1.0"},
    medine: {expedia: "Médine, Arabie saoudite", booking: "Medina, Saudi Arabia", agoda: 23028, trip: 19744, carte: "hotels near Al-Masjid an-Nabawi, Medina",
      bookingProche: {id: "19036", nom: "Mosquée Masjid al-Nabawi, Médine, Province de Médine, Arabie Saoudite"}, agodaProche: "135486",
      tripProche: "50~50~6786502*50*24.4674061~39.6110589~Al Masjid-e-Nabawi~6786502~1,14~1*14*1.0"},
  };
  const champ = n => form.elements[n];
  const liens = {};
  form.querySelectorAll("a[data-site]").forEach(a => { liens[a.dataset.site] = a; });
  const alerte = form.querySelector(".alerte-dates");
  const etat = form.querySelector(".etat-hotels");
  const recherches = [liens.expedia, liens.booking, liens.agoda, liens.trip].filter(Boolean);
  const TEXTES = {
    fr: {
      sansDates: "Sans dates : les liens recherchent uniquement la destination, les voyageurs et les chambres. Choisissez vos dates pour comparer un même séjour.",
      pret: "Destination, dates, adultes et chambres ajoutés aux liens. Chaque site peut ajuster ses critères : vérifiez-les à l'ouverture. Les enfants ne sont pas inclus dans cette recherche.",
      bloque: "Les recherches d'hôtels sont en attente de correction. La carte reste disponible.",
      incomplet: "Renseignez l'arrivée et le départ, ou effacez les deux dates pour chercher sans dates.",
      date: "Choisissez deux dates valides et un départ après l'arrivée.",
      passe: "L'arrivée est passée : choisissez une date à partir d'aujourd'hui.",
      adultes: "Indiquez un nombre entier d'adultes entre 1 et 30.",
      chambres: "Indiquez un nombre entier de chambres entre 1 et 10.",
      ville: "Choisissez La Mecque ou Médine dans la liste.",
      annulation: "L'annulation gratuite est ajoutée aux liens Booking.com, Agoda et Trip.com.",
      petitdej: "Le petit-déjeuner est ajouté au lien Booking.com : sélectionnez-le sur Agoda et Trip.com.",
      verifier: "Sans dates, vérifiez que vos préférences sont bien cochées.",
      distance: "Proximité : 1 km depuis la mosquée demandé à Booking.com et Trip.com ; recherche autour de la mosquée sur Agoda, sans rayon de 1 km garanti.",
      expedia: "Expedia reçoit la ville, les dates et les voyageurs, sans vos préférences : choisissez-les sur le site.",
      expediaChambres: "Sur Expedia, choisissez le nombre de chambres sur le site : il n'est pas transmis.",
    },
    en: {
      sansDates: "No dates: links search by destination, travellers and rooms only. Choose dates to compare the same stay.",
      pret: "Destination, dates, adults and rooms added to the links. Each site may adjust these criteria: check them when it opens. Children are not included in this search.",
      bloque: "Hotel searches are waiting for a correction. The map is still available.",
      incomplet: "Enter both arrival and departure, or clear both dates to search without dates.",
      date: "Choose two valid dates, with departure after arrival.",
      passe: "Arrival is in the past: choose today or a later date.",
      adultes: "Enter a whole number of adults from 1 to 30.",
      chambres: "Enter a whole number of rooms from 1 to 10.",
      ville: "Choose Makkah or Medina from the list.",
      annulation: "Free cancellation is added to the Booking.com, Agoda and Trip.com links.",
      petitdej: "Breakfast is added to the Booking.com link: select it on Agoda and Trip.com.",
      verifier: "Without dates, check that your preferences are ticked.",
      distance: "Nearby: 1 km from the mosque requested on Booking.com and Trip.com; Agoda searches around the mosque, without a guaranteed 1 km radius.",
      expedia: "Expedia receives the city, dates and travellers, but not your preferences: choose them on the site.",
      expediaChambres: "On Expedia, choose the number of rooms on the site: it is not passed on.",
    },
    ar: {
      sansDates: "بدون تواريخ: تبحث الروابط حسب الوجهة وعدد المسافرين والغرف فقط. اختر التواريخ لمقارنة الإقامة نفسها.",
      pret: "أُضيفت الوجهة والتواريخ وعدد البالغين والغرف إلى الروابط. قد يغيّر كل موقع معايير البحث، لذا تحقّق منها عند فتحه. لا يشمل هذا البحث الأطفال.",
      bloque: "يرجى تصحيح البيانات لفتح البحث عن الفنادق. تبقى الخريطة متاحة.",
      incomplet: "أدخل تاريخ الوصول وتاريخ المغادرة، أو امسح التاريخين للبحث بدون تواريخ.",
      date: "اختر تاريخين صحيحين، على أن تكون المغادرة بعد الوصول.",
      passe: "تاريخ الوصول مضى: اختر اليوم أو تاريخًا لاحقًا.",
      adultes: "أدخل عددًا صحيحًا للبالغين بين 1 و30.",
      chambres: "أدخل عددًا صحيحًا للغرف بين 1 و10.",
      ville: "اختر مكة المكرمة أو المدينة المنورة من القائمة.",
      annulation: "أُضيف الإلغاء المجاني إلى روابط Booking.com وAgoda وTrip.com.",
      petitdej: "أُضيف الفطور إلى رابط Booking.com: اختره داخل Agoda وTrip.com.",
      verifier: "بدون تواريخ، تأكّد من أن تفضيلاتك محددة.",
      distance: "القرب: يُطلب نطاق 1 كم من المسجد في Booking.com وTrip.com؛ أما Agoda فيبحث حول المسجد دون ضمان نطاق 1 كم.",
      expedia: "يتلقى Expedia المدينة والتواريخ وعدد المسافرين دون تفضيلاتك: اخترها داخل الموقع.",
      expediaChambres: "في Expedia، اختر عدد الغرف داخل الموقع: لا يُنقل إليه.",
    },
  };
  // Enfants : adresses avec deux enfants (5 et 8 ans) ouvertes le 1er janvier 2027. Booking, Agoda et Trip.com affichent
  // les âges ; sur Expedia, les résultats en tiennent compte même si son bandeau affiche encore « 2 voyageurs ».
  Object.assign(TEXTES.fr, {
    enfants: "Indiquez un nombre entier d'enfants entre 0 et 6.", ages: "Choisissez l'âge de chaque enfant.",
    pretEnfants: "Destination, dates, adultes, enfants et chambres ajoutés aux liens. Vérifiez-les à l'ouverture du site.",
    enfant: n => "Enfant " + n, choisir: "Son âge", an: n => n === 0 ? "Moins de 1 an" : n + (n > 1 ? " ans" : " an"),
  });
  Object.assign(TEXTES.en, {
    enfants: "Enter a whole number of children from 0 to 6.", ages: "Choose the age of each child.",
    pretEnfants: "Destination, dates, adults, children and rooms added to the links. Check them when the site opens.",
    enfant: n => "Child " + n, choisir: "Age", an: n => n === 0 ? "Under 1" : n + (n > 1 ? " years" : " year"),
  });
  Object.assign(TEXTES.ar, {
    enfants: "أدخل عددًا صحيحًا للأطفال بين 0 و6.", ages: "اختر عمر كل طفل.",
    pretEnfants: "أُضيفت الوجهة والتواريخ وعدد البالغين والأطفال والغرف إلى الروابط. تحقّق منها عند فتح الموقع.",
    enfant: n => "الطفل " + n, choisir: "العمر", an: n => n === 0 ? "أقل من سنة" : n === 1 ? "سنة واحدة" : n === 2 ? "سنتان" : n <= 10 ? n + " سنوات" : n + " سنة",
  });
  // Étiquette CJ (SID) : dit de quelle page et de quelle langue vient une réservation Booking. Rien sur le visiteur.
  const etiquette = (form.classList?.contains("omra-hotel") ? "omra-" : "accueil-") + (document.documentElement.lang || "fr");
  const texte = TEXTES[document.documentElement.lang] || TEXTES.fr;
  let invalide = null, essai = false; // essai : un lien a été touché, on peut signaler les âges manquants.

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
  const blocAges = champ("enfants") ? form.querySelector(".hp-ages") : null;
  function nombreEnfants() {
    const c = champ("enfants");
    if (!c) return 0;
    const v = c.value.trim(), n = Number(v);
    if (c.validity?.badInput) return null;
    return v === "" ? 0 : Number.isInteger(n) && n >= 0 && n <= 6 ? n : null;
  }
  // Une liste d'âges par enfant ; les âges déjà choisis restent quand le nombre change.
  function listesAges(n) {
    if (!blocAges) return [];
    const zone = blocAges.querySelector("div");
    while (zone.children.length > n) zone.lastElementChild.remove();
    while (zone.children.length < n) {
      const rang = zone.children.length + 1, etiquette = document.createElement("label");
      const nom = document.createElement("span"), liste = document.createElement("select");
      nom.textContent = texte.enfant(rang);
      liste.add(new Option(texte.choisir, ""));
      for (let a = 0; a <= 17; a++) liste.add(new Option(texte.an(a), a));
      etiquette.append(nom, liste);
      zone.append(etiquette);
    }
    blocAges.hidden = n === 0;
    return [...zone.querySelectorAll("select")];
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
    const enfants = nombreEnfants(), listes = enfants === null ? [] : listesAges(enfants), ages = listes.map(l => l.value);
    invalide = null;
    for (const c of [...["ville", "arrivee", "depart", "adultes", "enfants", "chambres"].map(champ), ...listes]) {
      if (!c) continue;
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
    else if (enfants === null) probleme = erreur([champ("enfants")], texte.enfants);
    else if (ages.includes("")) {
      const vides = listes.filter(l => !l.value);
      if (essai) probleme = erreur(vides, texte.ages);
      else { invalide = vides[0]; probleme = texte.ages; }
    }
    else if (chambres === null) probleme = erreur([champ("chambres")], texte.chambres);
    if (alerte) { const discret = probleme === texte.ages && !essai; alerte.textContent = discret ? "" : probleme; alerte.hidden = !probleme || discret; }
    // Annulation : les trois sites. Petit-déjeuner : Booking seulement. Proximité : lieu exact sur les
    // trois sites, filtre de 1 km sur Booking et Trip.com ; aucune promesse de rayon sur Agoda.
    const annulation = Boolean(champ("annulation")?.checked), petitdej = Boolean(champ("petitdej")?.checked);
    const proche = Boolean(champ("proche")?.checked);
    const filtres = [annulation && "fc=2", petitdej && "mealplan=1", proche && "distance=1000"].filter(Boolean);
    const suite = [annulation && texte.annulation, petitdej && texte.petitdej,
      (annulation || petitdej) && !arrivee && texte.verifier, proche && texte.distance,
      liens.expedia && (annulation || petitdej || proche) && texte.expedia,
      liens.expedia && chambres > 1 && texte.expediaChambres]
      .filter(Boolean).map(m => " " + m).join("");
    if (etat) etat.textContent = probleme ? texte.bloque : (arrivee ? (champ("enfants") ? texte.pretEnfants : texte.pret) : texte.sansDates) + suite;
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

    const b = new URLSearchParams({ss: proche ? v.bookingProche.nom : v.booking, group_adults: adultes, no_rooms: chambres, group_children: enfants});
    for (const age of ages) b.append("age", age);
    if (proche) { b.set("dest_type", "landmark"); b.set("dest_id", v.bookingProche.id); }
    if (arrivee) { b.set("checkin", arrivee); b.set("checkout", depart); }
    if (filtres.length) b.set("nflt", filtres.join(";"));
    liens.booking.href = "https://www.jdoqocy.com/click-101950986-15734710?sid=" + etiquette + "&url=" + encodeURIComponent("https://www.booking.com/searchresults.html?" + b);

    const a = new URLSearchParams({...(proche ? {poi: v.agodaProche} : {city: v.agoda}), adults: adultes, rooms: chambres, children: enfants});
    if (enfants) a.set("childages", ages.join(","));
    if (arrivee) {
      a.set("checkIn", arrivee);
      a.set("los", Math.round((Date.parse(depart + "T00:00:00Z") - Date.parse(arrivee + "T00:00:00Z")) / 864e5));
    }
    if (annulation) a.set("paymentOptions", "49499");
    liens.agoda.href = "https://www.agoda.com/search?" + a;

    const t = new URLSearchParams({city: v.trip, adult: adultes, crn: chambres, children: enfants});
    if (enfants) t.set("ages", ages.join(","));
    if (arrivee) { t.set("checkin", arrivee); t.set("checkout", depart); }
    const filtresTrip = [proche && v.tripProche, annulation && "23~10*23*10"].filter(Boolean);
    if (filtresTrip.length) t.set("listFilters", filtresTrip.join(","));
    liens.trip.href = "https://www.trip.com/hotels/list?" + t;

    if (liens.expedia) {
      const x = new URLSearchParams({destination: v.expedia, adults: adultes});
      if (enfants) x.set("children", ages.map(age => "1_" + age).join(","));
      if (arrivee) { x.set("startDate", arrivee); x.set("endDate", depart); }
      const e = new URLSearchParams({siteid: 1, landingPage: "https://www.expedia.fr/Hotel-Search?" + x,
        camref: "1100l6AMgY", creativeref: "1100l86768", adref: "PZz13pyVXe"});
      liens.expedia.href = "https://expedia.com/affiliate?" + e;
    }

  }
  for (const a of recherches) {
    const verifier = e => {
      // Une page restée ouverte après minuit doit aussi être revalidée.
      essai = true;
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
