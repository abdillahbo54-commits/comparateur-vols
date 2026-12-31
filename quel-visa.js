// Maquette « Quel visa ? ». Groupes de passeports relevés sur Visit Saudi le 31 décembre 2026
// (données de la page visa-regulations). Rien n'est enregistré ni envoyé.
(function () {
  "use strict";
  var ELIGIBLES = "ZA AL DE AD AU AT AZ BS BB BE BA BN BG CA CN CY KR HR DK ES EE US FI FR GE GR GD GY HK HU MU IS IT JP KZ KG XK LV LI LT LU MO MY MV MT MX MC ME MK NO NZ PA NL PL PT CZ RO KN SM RS SC SG SK SI SE CH TH TR UA UZ TJ".split(" ");
  var BRITANNIQUE = ["GB", "IE"];
  var GOLFE = "BH AE KW OM QA".split(" ");
  var FORFAIT = "BD EG IN ID JO PK".split(" ");
  var AMBASSADE = "ET IR LY PS TD".split(" ");
  var AUTRES = "AF DZ AO AG AR AM BZ BJ BT BY BO BW BR BF BI KH CM CV CL CO KM CG CR CI CU CD DJ DM DO EC SV GQ ER FJ GA GM GH GT GN GW HT HN IQ JM KE KI LA LB LS LR MG MW ML MH MR FM MD MN MA MZ MM NA NR NP NI NE NG KP PW PG PY PE PH CF RW LC VC WS ST SN SL SB SO SS LK SD SR SZ SY TW TZ TL TG TO TT TN TM TV UG UY VU VA VE VN YE ZM ZW".split(" ");
  // Profils pour lesquels la page Nusuk a été lue pays par pays (nationalité et résidence identiques).
  var NUSUK_LUS = "MA DZ TN LY MR SN ML".split(" ");
  var FREQUENTS = "MA DZ TN FR BE SN ML MR".split(" ");

  var noms = new Intl.DisplayNames(["fr"], { type: "region" });
  var nom = function (c) { return c === "PS" ? "Palestine" : c === "HK" ? "Hong Kong" : c === "MO" ? "Macao" : noms.of(c); };
  var $ = function (id) { return document.getElementById(id); };
  var tous = ELIGIBLES.concat(BRITANNIQUE, GOLFE, FORFAIT, AMBASSADE, AUTRES, ["RU", "SA"]);

  function remplir(select, vide) {
    var ajouter = function (parent, c) { parent.appendChild(new Option(nom(c), c)); };
    select.appendChild(new Option(vide, ""));
    var g1 = document.createElement("optgroup"); g1.label = "Souvent choisis";
    FREQUENTS.forEach(function (c) { ajouter(g1, c); });
    var g2 = document.createElement("optgroup"); g2.label = "Tous les pays";
    tous.slice().sort(function (a, b) { return nom(a).localeCompare(nom(b), "fr"); }).forEach(function (c) { ajouter(g2, c); });
    select.append(g1, g2);
  }
  remplir($("passeport"), "Choisir un pays");
  remplir($("residence"), "Choisir un pays");
  $("passeport").appendChild(new Option("Mon pays n’est pas dans la liste", "?"));
  $("residence").appendChild(new Option("Mon pays n’est pas dans la liste", "?"));

  (function () {
    var d = new Date(), f = new Intl.DateTimeFormat("fr", { month: "long", year: "numeric" });
    $("mois").appendChild(new Option("Je ne sais pas encore", ""));
    for (var i = 0; i < 13; i++) {
      var m = new Date(d.getFullYear(), d.getMonth() + i, 1), t = f.format(m);
      $("mois").appendChild(new Option(t.charAt(0).toUpperCase() + t.slice(1), m.getFullYear() + "-" + String(m.getMonth() + 1).padStart(2, "0")));
    }
  })();

  var coche = function (n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ""; };
  function famille(p) {
    if (p === "SA") return "saoudien";
    if (p === "RU") return "exempte";
    if (GOLFE.includes(p)) return "golfe";
    if (BRITANNIQUE.includes(p)) return "britannique";
    if (ELIGIBLES.includes(p)) return "eligible";
    if (FORFAIT.includes(p)) return "forfait";
    if (AMBASSADE.includes(p)) return "ambassade";
    return p === "?" ? "absent" : "autre";
  }
  var suite = function (p) { return ["autre", "forfait", "ambassade", "absent"].includes(famille(p)); };

  function adapter() {
    var montrer = !!$("passeport").value && suite($("passeport").value);
    $("q-residence").hidden = $("q-titre").hidden = !montrer;
  }

  var LIENS = {
    visitsaudi: ["https://visa.visitsaudi.com/", "Demander l’e-visa sur Visit Saudi"],
    regles: ["https://www.visitsaudi.com/en/plan-your-trip/visa-regulations", "Vérifier sur Visit Saudi"],
    ksa: ["https://ksavisa.sa/", "Faire la demande sur KSA Visa"],
    nusuk: ["https://www.nusuk.sa/fr/umrah-visa/", "Vérifier votre profil sur Nusuk"],
    ambassade: ["https://embassies.mofa.gov.sa/Pages/MapEN.aspx", "Trouver l’ambassade saoudienne"],
    forfait: ["https://www.visitsaudi.com/en/campaigns/package-visa", "Voir les forfaits avec visa"]
  };
  var PASSEPORT = "Votre passeport doit être valable au moins 6 mois à l’entrée.";
  var NUSUK_PERMIS = "Pour la Omra, prenez aussi le permis dans l’application Nusuk.";
  var RESERVE = "Vous avez déjà un vol ou un hôtel ? Demandez si le forfait les accepte avant de payer.";
  var ATTENDRE = "N’achetez rien de non remboursable avant d’avoir le visa.";
  var PAPIERS = "Préparez : justificatif de résidence, billet retour, réservation de logement, attestation de travail et relevé bancaire.";

  function voieOmra(r) {
    var lu = NUSUK_LUS.includes(r.passeport) && r.passeport === r.residence;
    return {
      titre: "Votre voie est le visa Omra, avec un forfait",
      texte: "Il s’obtient en achetant un forfait de services auprès d’un prestataire agréé : visa, logement, transport et assurance. Sur Nusuk, indiquez votre nationalité et votre pays de résidence pour voir les options ouvertes.",
      liens: ["nusuk"],
      verifier: [lu ? "Pour votre profil, Nusuk indiquait le 31 décembre 2026 une plateforme de voyage en ligne approuvée. La demande directe dans l’application était annoncée « bientôt »." : "", RESERVE, "Si une agence vous propose le visa seul, demandez-lui par écrit quel prestataire agréé s’en occupe.", ATTENDRE]
    };
  }
  function voieAmbassade() {
    return {
      titre: "Votre voie passe par l’ambassade ou un centre de visas",
      texte: "Avec votre passeport, et sans l’un des documents cités, le visa touristique ne se demande pas directement en ligne.",
      liens: ["ambassade"], verifier: [PAPIERS, PASSEPORT, ATTENDRE]
    };
  }

  function repondre(r) {
    var f = famille(r.passeport), omra = r.motif !== "tourisme", rep;
    if (f === "saoudien") return { titre: "Vous n’avez pas besoin de visa", texte: "Les citoyens saoudiens entrent sans visa.", liens: omra ? ["nusuk"] : ["regles"], verifier: [omra ? NUSUK_PERMIS : ""] };
    if (f === "golfe") return { titre: "Vous n’avez pas besoin de visa", texte: "Avec la nationalité d’un pays du Golfe, vous entrez avec votre carte d’identité ou votre passeport.", liens: ["regles"], verifier: [omra ? NUSUK_PERMIS : ""] };
    if (f === "exempte") return { titre: "Vous êtes dispensé de visa pour un court séjour", texte: "Visit Saudi indique une dispense pour les passeports russes. Vérifiez la durée autorisée avant de partir.", liens: ["regles"], verifier: [omra ? NUSUK_PERMIS : ""] };
    if (f === "eligible" || f === "britannique") return {
      titre: "Vous pouvez demander l’e-visa touristique en ligne",
      texte: omra ? "Il permet la Omra, sans forfait imposé : vous choisissez votre vol et votre hôtel." : "Vous choisissez librement votre vol et votre hôtel.",
      liens: ["visitsaudi"],
      verifier: [PASSEPORT, omra ? NUSUK_PERMIS : "", f === "britannique" ? "Visit Saudi propose aussi une dispense électronique de visa pour votre passeport : comparez les deux." : ""],
      autre: "Le visa à l’arrivée existe aussi pour la plupart de ces passeports. Le demander en ligne avant de partir évite une mauvaise surprise à l’aéroport."
    };
    if (r.residence === "SA") return { titre: "Vérifiez avec votre titre de séjour saoudien", texte: "Vous vivez en Arabie saoudite : votre situation dépend de votre iqama, pas d’un visa de visite.", liens: ["nusuk"], verifier: [omra ? NUSUK_PERMIS : ""] };
    if (f === "absent") return { titre: "Vérifiez votre passeport sur Visit Saudi", texte: "Nous n’avons pas trouvé votre pays dans la liste officielle. Choisissez votre nationalité sur Visit Saudi, ou contactez une ambassade saoudienne.", liens: ["regles", "ambassade"], verifier: [ATTENDRE] };

    if (f === "ambassade" && r.titre !== "aucun") {
      rep = voieAmbassade();
      rep.texte = "Pour votre passeport, Visit Saudi n’indique que l’ambassade ou un centre de visas.";
      if (r.titre !== "inconnu") rep.verifier.unshift("Le règlement saoudien cite pourtant les documents comme le vôtre. Demandez à l’ambassade si vous pouvez passer par la demande en ligne.");
    } else if (r.titre === "visa") rep = {
      titre: "Votre visa peut vous ouvrir le visa touristique",
      texte: "Il se demande en ligne ou à l’arrivée." + (omra ? " Il permet la Omra, sans forfait imposé." : ""),
      liens: ["ksa"], verifier: ["Votre visa Schengen, américain ou britannique doit être en cours de validité.", PASSEPORT, "Demandez-le en ligne avant de partir : la compagnie peut refuser l’embarquement si votre droit au visa n’est pas clair.", omra ? NUSUK_PERMIS : "", ATTENDRE]
    };
    else if (r.titre === "sejour") rep = {
      titre: "Votre titre de séjour peut vous ouvrir le visa touristique",
      texte: "Il se demande en ligne ou à l’arrivée." + (omra ? " Il permet la Omra, sans forfait imposé." : ""),
      liens: ["ksa"], verifier: ["Les textes ne disent pas quelles cartes comptent. KSA Visa parle de « résidents permanents » : faites confirmer votre carte avant de payer.", PASSEPORT, omra ? NUSUK_PERMIS : "", ATTENDRE]
    };
    else if (r.titre === "golfe") rep = {
      titre: "Votre résidence dans le Golfe vous ouvre l’e-visa",
      texte: "Il se demande en ligne." + (omra ? " Il permet la Omra, sans forfait imposé." : ""),
      liens: ["ksa"], verifier: ["Votre titre de séjour doit rester valable au moins 3 mois après l’entrée.", PASSEPORT, omra ? NUSUK_PERMIS : ""]
    };
    else if (r.titre === "proche") rep = {
      titre: "C’est possible pour certains proches, à faire confirmer",
      texte: "Le règlement cite les proches du premier degré qui voyagent avec une personne ayant un visa ou un titre de séjour de ces pays.",
      liens: ["ksa"], verifier: ["Il ne précise pas si l’époux ou l’épouse est compris.", "Il ne cite pas les proches d’une personne qui a seulement un passeport européen.", "Demandez une réponse écrite à KSA Visa et à votre compagnie, et gardez les papiers de famille avec vous.", ATTENDRE],
      autre: omra ? "Si la réponse est non, la voie est le visa Omra, avec un forfait." : "Si la réponse est non, la demande passe par l’ambassade ou un centre de visas.",
      autreLien: omra ? "nusuk" : "ambassade"
    };
    else {
      if (omra) {
        rep = voieOmra(r);
        if (r.motif === "deux") rep.autre = "Pour visiter d’autres villes, demandez au prestataire ce que ce visa permet. Le visa touristique, lui, passe par l’ambassade ou un centre de visas.";
        else rep.autre = "Le visa touristique permet aussi la Omra. Pour votre passeport, il passe par l’ambassade ou un centre de visas.";
        rep.autreLien = "ambassade";
      } else rep = voieAmbassade();
      if (f === "forfait") { rep.autre = "Pour votre passeport, il existe aussi un visa touristique vendu avec un forfait vol et hôtel, par des agences agréées."; rep.autreLien = "forfait"; }
      if (r.titre === "inconnu") rep.verifier.unshift("Regardez d’abord votre passeport et vos cartes : un visa ou un titre de séjour européen, américain ou britannique valable peut ouvrir une voie plus simple. Si vous en trouvez un, refaites le test.");
    }
    return rep;
  }

  // Dates 2027 déjà publiées dans la page Omra (Visit Saudi et calendrier du ministère du Hajj et de la Omra).
  function alerteDate(r, visaOmra) {
    if (r.motif === "tourisme" && !["2027-04", "2027-05"].includes(r.mois)) return "";
    if (r.mois === "2027-03") return !visaOmra ? "" : "Avec un visa Omra : dernier visa délivré le 9 mars 2027, dernière entrée le 23 mars, départ au plus tard le 7 avril.";
    if (r.mois === "2027-04") return "La Mecque est fermée aux visas de visite à partir du 8 avril 2027." + (visaOmra ? " Avec un visa Omra, il faut être reparti le 7 avril au plus tard." : "");
    if (r.mois === "2027-05") return "La Mecque est fermée aux visas de visite jusqu’au 21 mai 2027, à cause du Hajj.";
    if (r.mois === "2027-02") return "Ramadan est attendu du 7 ou 8 février au 9 ou 10 mars 2027 : réservez tôt, les prix montent.";
    return "";
  }

  var el = function (t, texte, cl) { var e = document.createElement(t); if (texte) e.textContent = texte; if (cl) e.className = cl; return e; };
  var lien = function (cle) { var a = el("a", LIENS[cle][1]); a.href = LIENS[cle][0]; a.target = "_blank"; a.rel = "noopener noreferrer"; return a; };

  function afficher(r) {
    var rep = repondre(r), c = $("corps"), date = alerteDate(r, rep.liens.concat(rep.autreLien || []).includes("nusuk"));
    c.textContent = "";
    var bouts = [r.passeport === "?" ? "Passeport hors liste" : "Passeport : " + nom(r.passeport)];
    if (r.residence && r.residence !== "?") bouts.push("résidence : " + nom(r.residence));
    $("profil").textContent = bouts.join(", ");
    $("titre-resultat").textContent = rep.titre;
    c.appendChild(el("p", rep.texte));
    if (date) c.appendChild(el("p", date, "alerte"));
    var actions = el("div", "", "actions");
    rep.liens.forEach(function (k) { actions.appendChild(lien(k)); });
    c.appendChild(actions);
    var v = rep.verifier.filter(Boolean);
    if (v.length) {
      c.appendChild(el("h3", "À vérifier avant de payer"));
      var ul = el("ul"); v.forEach(function (t) { ul.appendChild(el("li", t)); }); c.appendChild(ul);
    }
    if (rep.autre) {
      c.appendChild(el("h3", "L’autre possibilité"));
      var p = el("p", rep.autre + " "); if (rep.autreLien) p.appendChild(lien(rep.autreLien)); c.appendChild(p);
    }
    var b = el("button", "Changer mes réponses", "refaire"); b.type = "button";
    b.addEventListener("click", function () { $("passeport").focus(); $("outil").scrollIntoView({ block: "start" }); });
    var fin = el("p"); fin.appendChild(b); c.appendChild(fin);
    $("resultat").hidden = false;
    $("titre-resultat").focus({ preventScroll: true });
    $("resultat").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  $("outil").addEventListener("change", function (e) {
    adapter();
    $("resultat").hidden = true;
    var q = e.target.closest(".question"), err = q && q.querySelector(".erreur"); if (err) err.textContent = "";
  });
  $("outil").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = $("passeport").value, s = !!p && suite(p);
    var r = { passeport: p, residence: s ? $("residence").value : "", titre: s ? coche("titre") : "", motif: coche("motif"), mois: $("mois").value };
    var manque = [["passeport", !r.passeport, "Choisissez la nationalité de votre passeport."], ["residence", s && !r.residence, "Choisissez votre pays de résidence."], ["titre", s && !r.titre, "Choisissez une réponse, ou « Je ne sais pas »."], ["motif", !r.motif, "Choisissez le motif de votre voyage."]];
    var premier = null;
    manque.forEach(function (m) { $("err-" + m[0]).textContent = m[1] ? m[2] : ""; if (m[1] && !premier) premier = m[0]; });
    if (premier) { $("resultat").hidden = true; (document.querySelector("#q-" + premier + " select, #q-" + premier + " input")).focus(); return; }
    afficher(r);
  });
  adapter();
  window.__visa = { repondre: repondre, alerteDate: alerteDate, tous: tous, famille: famille };
})();
