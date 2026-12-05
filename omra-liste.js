// Page Omra : la liste à cocher est gardée sur l'appareil (clé « omraListe », déclarée dans consent.js).
(function () {
  const liste = document.getElementById("liste");
  if (!liste) return;
  const CLE = "omraListe";
  const cases = [...liste.querySelectorAll("input[type=checkbox][data-cle]")];
  let cochees = [];
  try { cochees = JSON.parse(localStorage.getItem(CLE)) || []; } catch {}
  if (!Array.isArray(cochees)) cochees = [];
  const compteur = document.getElementById("avancement");
  const modele = compteur ? compteur.dataset.modele : "";
  const avertissement = document.createElement("p");
  avertissement.hidden = true;
  avertissement.className = "source";
  avertissement.setAttribute("role", "status");
  avertissement.textContent = ({
    fr: "Enregistrement indisponible : imprimez votre liste avant de quitter cette page.",
    en: "Saving is unavailable: print your checklist before leaving this page.",
    ar: "الحفظ غير متاح: اطبع قائمتك قبل مغادرة هذه الصفحة."
  })[document.documentElement.lang] || "Enregistrement indisponible : imprimez votre liste avant de quitter cette page.";
  liste.append(avertissement);
  function majCompteur() {
    if (!compteur) return;
    const n = cases.filter(c => c.checked).length;
    compteur.textContent = modele.replace("{n}", n).replace("{total}", cases.length);
  }
  function garder() {
    const cles = cases.filter(c => c.checked).map(c => c.dataset.cle);
    try {
      cles.length ? localStorage.setItem(CLE, JSON.stringify(cles)) : localStorage.removeItem(CLE);
      avertissement.hidden = true;
    } catch { avertissement.hidden = false; }
    majCompteur();
  }
  cases.forEach(c => { c.checked = cochees.includes(c.dataset.cle); c.addEventListener("change", garder); });
  majCompteur();
  const imprimer = document.getElementById("imprimerListe");
  // Seule la liste part à l'impression.
  if (imprimer) imprimer.addEventListener("click", () => { document.body.classList.add("imprime-liste"); window.print(); });
  window.addEventListener("afterprint", () => document.body.classList.remove("imprime-liste"));
  const vider = document.getElementById("viderListe");
  if (vider) vider.addEventListener("click", () => { cases.forEach(c => { c.checked = false; }); garder(); });
})();
