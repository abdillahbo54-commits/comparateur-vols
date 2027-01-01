// Compte les clics vers les sites partenaires, en totaux anonymes (functions/api/clic.js) : l'endroit, la langue, le site ouvert.
// Aucun identifiant, rien n'est posé sur l'appareil. Rien n'est envoyé si le visiteur refuse sur la page Confidentialité
// (« sansComptage », gardé par consent.js) ou si son navigateur demande à ne pas être suivi.
(function () {
  const CLE = "sansComptage";
  const SITES = {"www.jdoqocy.com": "booking", "www.booking.com": "booking", "expedia.com": "expedia", "www.expedia.fr": "expedia", "www.agoda.com": "agoda",
    "www.trip.com": "trip", "www.google.com": "google", "aviasales.tpx.lv": "aviasales", "yesim.tpx.lv": "yesim", "saily.tpx.lv": "saily",
    "airalo.tpx.lv": "airalo", "kiwitaxi.tpx.lv": "kiwitaxi"};
  const refuse = () => { try { return localStorage.getItem(CLE) === "1"; } catch { return false; } };

  const choix = document.getElementById("sansComptage");
  if (choix) {
    choix.checked = refuse();
    choix.addEventListener("change", () => {
      try { if (choix.checked) localStorage.setItem(CLE, "1"); else localStorage.removeItem(CLE); } catch { choix.checked = false; }
    });
    return;
  }

  const [, lg, suite] = location.pathname.match(/^\/(?:(en|ar)(?=\/|$)\/?)?(.*?)(?:\.html)?$/) || [];
  const lieu = !suite || suite === "index" ? "accueil" : suite === "omra" ? "omra" : suite === "hotels-proches-haram" ? "proches" : "guide";
  function compter(e) {
    if (e.type === "auxclick" && e.button !== 1) return;
    const a = e.target.closest?.("a[href]");
    if (!a || e.defaultPrevented || refuse() || navigator.globalPrivacyControl || navigator.doNotTrack === "1" || navigator.webdriver) return;
    const site = a.pathname === "/vers/aviasales" ? "aviasales" : SITES[a.hostname];
    if (site) try { navigator.sendBeacon("/api/clic", [lieu, lg || "fr", site].join(" ")); } catch {}
  }
  addEventListener("click", compter);
  addEventListener("auxclick", compter);
})();
