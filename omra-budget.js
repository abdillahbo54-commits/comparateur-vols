// Page Omra : le budget est saisi par le visiteur et gardé sur l'appareil (clé « omraBudget », déclarée dans consent.js).
// Aucun montant par défaut : un poste vide reste inconnu, et aucune conversion n'est faite.
(function () {
  const bloc = document.getElementById("budget");
  if (!bloc) return;
  const CLE = "omraBudget";
  const personnes = document.getElementById("budgetPersonnes");
  const monnaie = document.getElementById("budgetMonnaie");
  const lignes = [...bloc.querySelectorAll(".ligne-budget[data-cle]")];
  const totalPersonne = document.getElementById("totalPersonne");
  const totalGroupe = document.getElementById("totalGroupe");
  const etat = document.getElementById("etatBudget");
  const langue = document.documentElement.lang.split("-")[0];
  const lang = langue === "ar" ? "ar-MA" : langue;
  const messages = {
    fr: {
      vide: "Saisissez vos montants. Un poste vide reste inconnu ; indiquez 0 s’il est inclus ou sans frais.",
      partiel: (n, total) => `Total provisoire : ${n} poste(s) sur ${total} renseigné(s). Les postes vides ne sont pas compris.`,
      complet: "Total des montants saisis. Vérifiez que toutes vos dépenses sont comprises.",
      nombre: "Indiquez un nombre entier de voyageurs entre 1 et 99.",
      montant: "Indiquez un montant valide, positif ou nul.",
      invalide: "Total indisponible : corrigez les champs signalés.",
      monnaie: "Aucune conversion : tous les montants doivent être saisis dans la monnaie choisie.",
      change: "Monnaie changée : les chiffres n’ont pas été convertis. Vérifiez chaque montant.",
      stockage: "L’enregistrement sur cet appareil est indisponible. Gardez une copie de vos montants."
    },
    en: {
      vide: "Enter your amounts. A blank item remains unknown; enter 0 if it is included or free.",
      partiel: (n, total) => `Provisional total: ${n} of ${total} items entered. Blank items are not included.`,
      complet: "Total of the amounts entered. Check that all your expenses are included.",
      nombre: "Enter a whole number of travellers between 1 and 99.",
      montant: "Enter a valid amount of zero or more.",
      invalide: "Total unavailable: correct the highlighted fields.",
      monnaie: "No currency conversion: enter every amount in the selected currency.",
      change: "Currency changed: the numbers have not been converted. Check every amount.",
      stockage: "Saving on this device is unavailable. Keep a copy of your amounts."
    },
    ar: {
      vide: "أدخل المبالغ. يبقى البند الفارغ غير معروف؛ أدخل 0 إذا كان مشمولاً أو مجانياً.",
      partiel: (n, total) => `مجموع مؤقت: أُدخل ${n} من أصل ${total} بنود. البنود الفارغة غير مشمولة.`,
      complet: "مجموع المبالغ المدخلة. تأكد من إدراج جميع مصاريفك.",
      nombre: "أدخل عدداً صحيحاً للمسافرين من 1 إلى 99.",
      montant: "أدخل مبلغاً صحيحاً يساوي صفراً أو أكثر.",
      invalide: "المجموع غير متاح: صحّح الحقول المشار إليها.",
      monnaie: "لا تُحوَّل العملات: أدخل جميع المبالغ بالعملة المختارة.",
      change: "تغيّرت العملة دون تحويل الأرقام. راجع كل مبلغ.",
      stockage: "الحفظ على هذا الجهاز غير متاح. احتفظ بنسخة من المبالغ."
    }
  };
  const textes = messages[langue] || messages.fr;
  let disponible = true, monnaieChangee = false;

  let garde = {};
  try { garde = JSON.parse(localStorage.getItem(CLE)) || {}; } catch {}
  if (typeof garde !== "object" || garde === null || Array.isArray(garde)) garde = {};

  function montantBrut(v) {
    if (typeof v !== "string" && typeof v !== "number") return null;
    const brut = String(v).trim().replace(",", ".");
    if (!brut) return null;
    const n = Number(brut);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }
  function lire(champ) {
    if (champ.validity.badInput) return {invalide: true};
    if (!champ.value.trim()) return {vide: true};
    const n = montantBrut(champ.value);
    return n === null ? {invalide: true} : {valeur: n};
  }
  function valider(champ, message) {
    champ.setCustomValidity(message);
    if (message) champ.setAttribute("aria-invalid", "true");
    else champ.removeAttribute("aria-invalid");
  }
  function format(v) {
    try { return new Intl.NumberFormat(lang, {style: "currency", currency: monnaie.value, maximumFractionDigits: 2}).format(v); }
    catch { return v.toFixed(2) + " " + monnaie.value; }
  }
  function calculer() {
    const n = lire(personnes).valeur;
    let invalide = !Number.isInteger(n) || n < 1 || n > 99;
    valider(personnes, invalide ? textes.nombre : "");
    let groupe = 0, saisis = 0;
    for (const l of lignes) {
      const champ = l.querySelector("input");
      const v = lire(champ);
      valider(champ, v.invalide ? textes.montant : "");
      invalide ||= !!v.invalide;
      if (v.vide || v.invalide) continue;
      saisis++;
      const ajout = l.querySelector("select").value === "p" ? v.valeur * n : v.valeur;
      if (Number.isInteger(n) && n >= 1 && n <= 99 && !Number.isFinite(groupe + ajout)) {
        valider(champ, textes.montant);
        invalide = true;
      } else {
        groupe += ajout;
      }
    }
    invalide ||= !Number.isFinite(groupe);
    const partiel = saisis < lignes.length;
    bloc.classList.toggle("budget-provisoire", partiel || invalide);
    totalGroupe.textContent = !invalide && saisis ? format(groupe) : "—";
    totalPersonne.textContent = !invalide && saisis ? format(groupe / n) : "—";
    if (etat) {
      const bilan = invalide ? textes.invalide : !saisis ? textes.vide : partiel ? textes.partiel(saisis, lignes.length) : textes.complet;
      etat.textContent = [bilan, monnaieChangee ? textes.change : textes.monnaie, disponible ? "" : textes.stockage].filter(Boolean).join(" ");
    }
  }
  function garder(e) {
    if (e && e.target === monnaie) monnaieChangee = true;
    const donnees = {lignes: {}};
    for (const l of lignes) {
      const v = l.querySelector("input").value.trim();
      if (v !== "") donnees.lignes[l.dataset.cle] = [v, l.querySelector("select").value];
    }
    const rien = !Object.keys(donnees.lignes).length && personnes.value === "1" && monnaie.selectedIndex === 0;
    donnees.personnes = personnes.value;
    donnees.monnaie = monnaie.value;
    try {
      rien ? localStorage.removeItem(CLE) : localStorage.setItem(CLE, JSON.stringify(donnees));
      disponible = true;
    } catch { disponible = false; }
    calculer();
  }

  const nombreGarde = montantBrut(garde.personnes);
  if (Number.isInteger(nombreGarde) && nombreGarde >= 1 && nombreGarde <= 99) personnes.value = String(nombreGarde);
  if (typeof garde.monnaie === "string" && [...monnaie.options].some(o => o.value === garde.monnaie)) monnaie.value = garde.monnaie;
  for (const l of lignes) {
    const g = garde.lignes && garde.lignes[l.dataset.cle];
    if (Array.isArray(g) && montantBrut(g[0]) !== null && (g[1] === "p" || g[1] === "g")) {
      l.querySelector("input").value = String(g[0]).replace(",", ".");
      l.querySelector("select").value = g[1];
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
    monnaieChangee = false;
    garder();
  });
})();
