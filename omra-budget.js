// Page Omra : le budget est saisi par le visiteur et gardé sur l'appareil (clé « omraBudget », déclarée dans consent.js).
// Aucun montant par défaut : le site ne fait qu'additionner.
(function () {
  const bloc = document.getElementById("budget");
  if (!bloc) return;
  const CLE = "omraBudget";
  const personnes = document.getElementById("budgetPersonnes");
  const monnaie = document.getElementById("budgetMonnaie");
  const lignes = [...bloc.querySelectorAll(".ligne-budget[data-cle]")];
  const totalPersonne = document.getElementById("totalPersonne");
  const totalGroupe = document.getElementById("totalGroupe");
  const lang = document.documentElement.lang === "ar" ? "ar-MA" : document.documentElement.lang || "fr";

  let garde = {};
  try { garde = JSON.parse(localStorage.getItem(CLE)) || {}; } catch {}
  if (typeof garde !== "object" || garde === null) garde = {};

  function lire(champ) {
    const v = parseFloat(String(champ.value).replace(",", "."));
    return Number.isFinite(v) && v >= 0 ? v : null;
  }
  function format(v) {
    try { return new Intl.NumberFormat(lang, {style: "currency", currency: monnaie.value, maximumFractionDigits: 2}).format(v); }
    catch { return v.toFixed(2) + " " + monnaie.value; }
  }
  function calculer() {
    const n = Math.max(1, Math.round(lire(personnes) || 1));
    let groupe = 0, saisi = false;
    for (const l of lignes) {
      const v = lire(l.querySelector("input"));
      if (v === null) continue;
      saisi = true;
      groupe += l.querySelector("select").value === "p" ? v * n : v;
    }
    totalGroupe.textContent = saisi ? format(groupe) : "—";
    totalPersonne.textContent = saisi ? format(groupe / n) : "—";
  }
  function garder() {
    const donnees = {lignes: {}};
    for (const l of lignes) {
      const v = l.querySelector("input").value.trim();
      if (v !== "") donnees.lignes[l.dataset.cle] = [v, l.querySelector("select").value];
    }
    const rien = !Object.keys(donnees.lignes).length && personnes.value === "1" && monnaie.selectedIndex === 0;
    donnees.personnes = personnes.value;
    donnees.monnaie = monnaie.value;
    try { rien ? localStorage.removeItem(CLE) : localStorage.setItem(CLE, JSON.stringify(donnees)); } catch {}
    calculer();
  }

  if (garde.personnes) personnes.value = garde.personnes;
  if (garde.monnaie && [...monnaie.options].some(o => o.value === garde.monnaie)) monnaie.value = garde.monnaie;
  for (const l of lignes) {
    const g = garde.lignes && garde.lignes[l.dataset.cle];
    if (Array.isArray(g)) {
      l.querySelector("input").value = g[0];
      if (g[1] === "p" || g[1] === "g") l.querySelector("select").value = g[1];
    }
  }
  bloc.addEventListener("input", garder);
  bloc.addEventListener("change", garder);
  calculer();

  const vider = document.getElementById("viderBudget");
  if (vider) vider.addEventListener("click", () => {
    lignes.forEach(l => {
      l.querySelector("input").value = "";
      const sel = l.querySelector("select");
      sel.selectedIndex = Math.max(0, [...sel.options].findIndex(o => o.defaultSelected));
    });
    personnes.value = "1";
    monnaie.selectedIndex = 0;
    garder();
  });
})();
