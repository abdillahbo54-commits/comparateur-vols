// Page Omra : les sites d'hôtels s'ouvrent déjà remplis (ville, dates, voyageurs).
// Liens simples, sans commission. Rien n'est enregistré.
// Adresses vérifiées le 4 décembre 2026 : Booking (ss), Agoda (codes de ville 78591 et 23028), Trip.com (codes 3744 et 19744).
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

  function entier(v, min, max) {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
  }
  function maj() {
    const v = VILLES[champ("ville").value] || VILLES.mecque;
    const arrivee = champ("arrivee").value, depart = champ("depart").value;
    const dates = /^\d{4}-\d{2}-\d{2}$/.test(arrivee) && /^\d{4}-\d{2}-\d{2}$/.test(depart) && depart > arrivee;
    const adultes = entier(champ("adultes").value, 1, 30);
    const chambres = entier(champ("chambres").value, 1, 10);
    if (alerte) alerte.hidden = !(arrivee && depart && !dates);

    const b = new URLSearchParams({ss: v.booking, group_adults: adultes, no_rooms: chambres, group_children: 0});
    if (dates) { b.set("checkin", arrivee); b.set("checkout", depart); }
    liens.booking.href = "https://www.booking.com/searchresults.html?" + b;

    const a = new URLSearchParams({city: v.agoda, adults: adultes, rooms: chambres, children: 0});
    if (dates) {
      a.set("checkIn", arrivee);
      a.set("los", Math.round((Date.parse(depart) - Date.parse(arrivee)) / 864e5));
    }
    liens.agoda.href = "https://www.agoda.com/search?" + a;

    const t = new URLSearchParams({city: v.trip, adult: adultes, crn: chambres, children: 0});
    if (dates) { t.set("checkin", arrivee); t.set("checkout", depart); }
    liens.trip.href = "https://www.trip.com/hotels/list?" + t;

    liens.carte.href = "https://www.google.com/maps/search/?" + new URLSearchParams({api: 1, query: v.carte});
  }
  form.addEventListener("input", maj);
  form.addEventListener("change", maj);
  form.addEventListener("submit", e => e.preventDefault());
  maj();
})();
