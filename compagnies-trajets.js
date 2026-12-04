// Repères éditoriaux issus des tableaux des guides locaux, relevés le 4 décembre 2026.
// Ils indiquent les compagnies citées, jamais une disponibilité aux dates choisies.
// Ne pas étendre un code de ville à tous ses aéroports : les codes spécifiques
// ci-dessous existent seulement lorsque le tableau du guide les nomme explicitement.
var selectionCompagnies = (function () {
  const GUIDES = {
    paris: {href: "vol-casablanca-paris", titre: "CMN – PAR"},
    marrakech: {href: "vol-paris-marrakech", titre: "PAR – RAK"},
    istanbul: {href: "vol-casablanca-istanbul", titre: "CMN – IST / SAW"},
    dubai: {href: "vol-casablanca-dubai", titre: "CMN – DXB"},
    omraParis: {href: "vol-omra-paris-djeddah-medine", titre: "PAR – JED / MED"},
    omraBruxelles: {href: "vol-omra-bruxelles-djeddah-medine", titre: "BRU – JED / MED"},
    omraLyon: {href: "vol-omra-lyon-djeddah-medine", titre: "LYS – JED / MED"},
    omraMarseille: {href: "vol-omra-marseille-djeddah-medine", titre: "MRS – JED / MED"},
    omraCasablanca: {href: "vol-omra-casablanca-djeddah-medine", titre: "CMN – JED / MED"}
  };
  const RAM = "Royal Air Maroc", AF = "Air France", TO = "Transavia";
  const routes = new Map();
  const cle = (a, b) => [a, b].sort().join("-");
  function ajouter(a, b, noms, guide) { routes.set(cle(a, b), {noms, guide}); }

  // Le guide CMN–Paris détaille explicitement ORY et CDG.
  ajouter("CMN", "PAR", [RAM, AF, TO], "paris");
  ajouter("CMN", "ORY", [RAM, TO], "paris");
  ajouter("CMN", "CDG", [RAM, AF], "paris");

  ajouter("PAR", "RAK", [RAM, AF, TO, "Ryanair", "easyJet"], "marrakech");
  ajouter("CDG", "RAK", [AF, "easyJet"], "marrakech");
  ajouter("ORY", "RAK", [TO], "marrakech");
  ajouter("BVA", "RAK", ["Ryanair"], "marrakech");
  // RAM n'a pas d'aéroport parisien fixé dans ce tableau. Ryanair à ORY
  // y est seulement indiqué comme occasionnel : pas de priorité pour ces cas.

  ajouter("CMN", "IST", [RAM, "Turkish Airlines"], "istanbul");
  ajouter("CMN", "SAW", ["Air Arabia"], "istanbul");
  // Pegasus figure aussi dans le guide mais pas dans le catalogue de liens
  // du comparateur : ne pas inventer de lien de recherche pour le proposer.
  ajouter("CMN", "DXB", ["Emirates", RAM], "dubai");

  ajouter("PAR", "JED", ["Saudia", TO], "omraParis");
  ajouter("PAR", "MED", [TO], "omraParis");
  ajouter("CDG", "JED", ["Saudia"], "omraParis");
  ajouter("ORY", "JED", [TO], "omraParis");
  ajouter("ORY", "MED", [TO], "omraParis");
  ajouter("BRU", "JED", ["flynas"], "omraBruxelles");
  ajouter("BRU", "MED", ["flynas"], "omraBruxelles");
  // Lyon est annoncé dans le guide, sous réserve de la situation régionale.
  // La sélection reste un renvoi éditorial au guide, sans statut "confirmé".
  ajouter("LYS", "JED", [TO], "omraLyon");
  ajouter("LYS", "MED", [TO], "omraLyon");
  ajouter("MRS", "JED", [TO, "flynas"], "omraMarseille");
  ajouter("MRS", "MED", [TO], "omraMarseille");
  ajouter("CMN", "JED", ["Saudia", "flynas"], "omraCasablanca");
  ajouter("CMN", "MED", [RAM], "omraCasablanca");

  function code(v) {
    if (typeof v !== "string") return null;
    const s = v.trim().toUpperCase();
    return /^[A-Z]{3}$/.test(s) ? s : null;
  }

  return function selectionCompagnies(vols) {
    if (!Array.isArray(vols) || !vols.length) return null;
    const reperes = [];
    for (const vol of vols) {
      const de = code(vol?.de?.iata), vers = code(vol?.vers?.iata);
      if (!de || !vers || de === vers) return null;
      const repere = routes.get(cle(de, vers));
      // Un segment inconnu ne permet pas de suggérer une compagnie pour
      // tout le voyage. Le catalogue complet reste alors la solution.
      if (!repere) return null;
      reperes.push(repere);
    }
    const noms = reperes[0].noms.filter(nom => reperes.every(r => r.noms.includes(nom)));
    if (!noms.length) return null;
    const sources = [...new Set(reperes.map(r => r.guide))];
    return {noms: [...noms], guides: sources.map(id => ({...GUIDES[id]}))};
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = {selectionCompagnies};
