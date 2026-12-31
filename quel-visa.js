// « Quel visa pour l'Arabie saoudite ? » : outil d'orientation, FR/EN/AR (langue lue sur <html lang>).
// Groupes de passeports relevés sur Visit Saudi le 31 décembre 2026
// (https://www.visitsaudi.com/en/plan-your-trip/visa-regulations, liste des pays et texte de chaque groupe).
// Visas, titres de séjour et proches : règlement saoudien du 25 décembre 2026, article 6.
// Rien n'est enregistré ni envoyé. À relire avec les sources : la date affichée est dans les trois pages.
(function () {
  "use strict";
  var liste = function (t) { return t.split(" "); };
  var GROUPES = {
    eligible: liste("ZA AL DE AD AU AT AZ BS BB BE BA BN BG CA CN CY KR HR DK ES EE US FI FR GE GR GD GY HK HU MU IS IT JP KZ KG XK LV LI LT LU MO MY MV MT MX MC ME MK NO NZ PA NL PL PT CZ RO KN SM RS SC SG SK SI SE CH TH TR UA UZ TJ"),
    britannique: liste("GB IE"),
    golfe: liste("BH AE KW OM QA"),
    forfait: liste("BD EG IN ID JO PK"),
    ambassade: liste("ET IR LY PS TD"),
    exempte: ["RU"],
    saoudien: ["SA"],
    autre: liste("AF DZ AO AG AR AM BZ BJ BT BY BO BW BR BF BI KH CM CV CL CO KM CG CR CI CU CD DJ DM DO EC SV GQ ER FJ GA GM GH GT GN GW HT HN IQ JM KE KI LA LB LS LR MG MW ML MH MR FM MD MN MA MZ MM NA NR NP NI NE NG KP PW PG PY PE PH CF RW LC VC WS ST SN SL SB SO SS LK SD SR SZ SY TW TZ TL TG TO TT TN TM TV UG UY VU VA VE VN YE ZM ZW")
  };
  // Profils lus un par un sur la page Nusuk (nationalité et résidence identiques) le 31 décembre 2026.
  var NUSUK_LUS = liste("MA DZ TN LY MR SN ML");
  var FREQUENTS = liste("MA DZ TN FR BE SN ML MR");

  var ADRESSES = {
    visitsaudi: "https://visa.visitsaudi.com/",
    regles: "https://www.visitsaudi.com/en/plan-your-trip/visa-regulations",
    ksa: "https://ksavisa.sa/",
    forfait: "https://www.visitsaudi.com/en/campaigns/package-visa"
  };

  // Sites officiels des ambassades saoudiennes, ouverts un par un le 31 décembre 2026. La carte générale du ministère
  // (embassies.mofa.gov.sa) ne répondait pas ce jour-là : pour un autre pays, le lien mène à la page de Visit Saudi.
  var AMBASSADES = liste("MA DZ TN LY MR SN ML FR BE DE ES IT NL GB CA TR EG SD TD NE NG CI BF CM GA KE UG TZ KM ET JO LB SY IQ YE IR PK IN BD NP LK ID PH VN UZ TJ BR AR");

  // Adresse et texte d'un lien.
  function cible(cle, r, T, nom) {
    if (cle === "nusuk") return [T.nusuk, T.liens.nusuk];
    if (cle !== "ambassade") return [ADRESSES[cle], T.liens[cle]];
    if (AMBASSADES.includes(r.residence)) return ["https://" + r.residence.toLowerCase() + ".saudiembassy.sa/en/Pages/default.aspx", T.liens.ambassade + T.sep + nom(r.residence)];
    return [ADRESSES.regles, T.liens.regles];
  }

  var TEXTES = {
    fr: {
      nusuk: "https://www.nusuk.sa/fr/umrah-visa/",
      noms: { PS: "Palestine", HK: "Hong Kong", MO: "Macao" },
      choisir: "Choisir un pays", souvent: "Souvent choisis", tousPays: "Tous les pays", absent: "Mon pays n’est pas dans la liste", inconnu: "Je ne sais pas encore",
      passeport: "Passeport : ", residence: "résidence : ", horsListe: "Passeport hors liste", sep: ", ",
      verifier: "À vérifier avant de payer", autre: "L’autre possibilité", changer: "Changer mes réponses",
      erreurs: { passeport: "Choisissez la nationalité de votre passeport.", residence: "Choisissez votre pays de résidence.", titre: "Choisissez une réponse, ou « Je ne sais pas ».", motif: "Choisissez le motif de votre voyage." },
      liens: { visitsaudi: "Demander l’e-visa sur Visit Saudi", regles: "Vérifier sur Visit Saudi", ksa: "Vérifier mon profil sur KSA Visa", nusuk: "Vérifier votre profil sur Nusuk", ambassade: "Ambassade saoudienne", forfait: "Voir les forfaits avec visa" },
      six: "Votre passeport doit être valable au moins 6 mois à l’entrée.",
      permis: "Pour la Omra, prenez aussi le permis dans l’application Nusuk.",
      reserve: "Vous avez déjà un vol ou un hôtel ? Demandez si le forfait les accepte avant de payer.",
      attendre: "N’achetez rien de non remboursable avant d’avoir le visa.",
      papiers: "Préparez : justificatif de résidence, billet retour, réservation de logement, attestation de travail et relevé bancaire.",
      sansVisa: "Vous n’avez pas besoin de visa",
      saoudien: "Les citoyens saoudiens entrent sans visa.",
      golfe: "Avec la nationalité d’un pays du Golfe, vous entrez avec votre carte d’identité ou votre passeport.",
      exempteT: "Vous êtes dispensé de visa pour un court séjour", exempte: "Visit Saudi indique une dispense pour les passeports russes. Vérifiez la durée autorisée avant de partir.",
      eligibleT: "Vous pouvez demander l’e-visa touristique en ligne", eligibleOmra: "Il permet la Omra, sans forfait imposé : vous choisissez votre vol et votre hôtel.", eligible: "Vous choisissez librement votre vol et votre hôtel.",
      dispense: "Visit Saudi propose aussi une dispense électronique de visa pour votre passeport : comparez les deux.",
      arrivee: "Le visa à l’arrivée existe aussi pour la plupart de ces passeports. Le demander en ligne avant de partir évite une mauvaise surprise à l’aéroport.",
      iqamaT: "Vérifiez avec votre titre de séjour saoudien", iqama: "Vous vivez en Arabie saoudite : votre situation dépend de votre iqama, pas d’un visa de visite.",
      absentT: "Vérifiez votre passeport sur Visit Saudi", absentX: "Nous n’avons pas trouvé votre pays dans la liste officielle. Choisissez votre nationalité sur Visit Saudi, ou contactez une ambassade saoudienne.",
      ambassadeT: "Votre voie passe par l’ambassade ou un centre de visas", ambassadeX: "Avec votre passeport, et sans l’un des documents cités, le visa touristique ne se demande pas directement en ligne.",
      ambassadeSeule: "Pour votre passeport, Visit Saudi n’indique que l’ambassade ou un centre de visas.",
      ambassadeDoc: "Le règlement saoudien cite pourtant les documents comme le vôtre. Demandez à l’ambassade si vous pouvez passer par la demande en ligne.",
      visaT: "Votre visa peut vous ouvrir le visa touristique", sejourT: "Votre titre de séjour peut vous ouvrir le visa touristique", golfeT: "Votre résidence dans le Golfe peut vous ouvrir l’e-visa",
      ligneArrivee: "Il se demande en ligne ou à l’arrivée. Faites confirmer que votre document est accepté avant de voyager.", ligne: "Il se demande en ligne, si votre titre de séjour est encore valable au moins 3 mois après l’entrée.", permetOmra: " Il permet la Omra, sans forfait imposé.",
      visaValide: "Votre visa Schengen, américain ou britannique doit être en cours de validité.",
      embarquement: "Demandez-le en ligne avant de partir : la compagnie peut refuser l’embarquement si votre droit au visa n’est pas clair.",
      cartes: "Les textes ne disent pas quelles cartes comptent. KSA Visa parle de « résidents permanents » : faites confirmer votre carte avant de payer.",
      procheT: "C’est possible pour certains proches, à faire confirmer", proche: "Le règlement cite les proches du premier degré qui voyagent avec une personne ayant un visa ou un titre de séjour de ces pays.",
      conjoint: "Il ne précise pas si l’époux ou l’épouse est compris.", passeportProche: "Il ne cite pas les proches d’une personne qui a seulement un passeport européen.",
      ecrit: "Demandez une réponse écrite à KSA Visa et à votre compagnie, et gardez les papiers de famille avec vous.",
      sinonOmra: "Si la réponse est non, la voie est le visa Omra, avec un forfait.", sinonAmbassade: "Si la réponse est non, la demande passe par l’ambassade ou un centre de visas.",
      omraT: "Votre voie est le visa Omra, avec un forfait",
      omra: "Il s’obtient en achetant un forfait de services auprès d’un prestataire agréé : visa, logement, transport et assurance. Sur Nusuk, indiquez votre nationalité et votre pays de résidence pour voir les options ouvertes.",
      nusukLu: "Pour votre profil, Nusuk indiquait le 31 décembre 2026 une plateforme de voyage en ligne approuvée. La demande directe dans l’application était annoncée « bientôt ».",
      visaSeul: "Si une agence vous propose le visa seul, demandez-lui par écrit quel prestataire agréé s’en occupe.",
      autresVilles: "Selon Nusuk, le visa Omra permet aussi de visiter les autres villes du pays pendant le séjour autorisé. Demandez au prestataire quels trajets sont compris.",
      portail: "Le portail de demande était en maintenance le 31 décembre 2026. S’il ne s’ouvre pas, réessayez plus tard.",
      autreOmra: "Le visa touristique permet aussi la Omra. Pour votre passeport, il passe par l’ambassade ou un centre de visas.",
      forfaitT: "Deux voies : un forfait avec visa, ou l’ambassade",
      forfait: "Pour votre passeport, il existe aussi un visa touristique vendu avec un forfait vol et hôtel, par des agences agréées.",
      chercher: "Regardez d’abord votre passeport et vos cartes : un visa ou un titre de séjour européen, américain ou britannique valable peut ouvrir une voie plus simple. Si vous en trouvez un, refaites le test.",
      ramadan: "Ramadan est attendu du 7 ou 8 février au 9 ou 10 mars 2027 : réservez tôt, les prix montent.",
      mars: "Avec un visa Omra : dernier visa délivré le 9 mars 2027, dernière entrée le 23 mars, départ au plus tard le 7 avril.",
      avril: "Du 8 avril au 21 mai 2027, La Mecque est fermée aux visas de visite, à cause du Hajj."
    },
    en: {
      nusuk: "https://www.nusuk.sa/en/umrah-visa/",
      noms: { PS: "Palestine", HK: "Hong Kong", MO: "Macao" },
      choisir: "Choose a country", souvent: "Often chosen", tousPays: "All countries", absent: "My country is not on the list", inconnu: "I don’t know yet",
      passeport: "Passport: ", residence: "living in: ", horsListe: "Passport not on the list", sep: ", ",
      verifier: "Check before you pay", autre: "The other option", changer: "Change my answers",
      erreurs: { passeport: "Choose the nationality of your passport.", residence: "Choose the country you live in.", titre: "Choose an answer, or “I don’t know”.", motif: "Choose the reason for your trip." },
      liens: { visitsaudi: "Apply for the eVisa on Visit Saudi", regles: "Check on Visit Saudi", ksa: "Check my profile on KSA Visa", nusuk: "Check your profile on Nusuk", ambassade: "Saudi embassy", forfait: "See packages that include the visa" },
      six: "Your passport must be valid for at least 6 months on entry.",
      permis: "For Umrah, you also need the permit in the Nusuk app.",
      reserve: "Already booked a flight or hotel? Ask whether the package accepts them before you pay.",
      attendre: "Don’t buy anything non-refundable until you have the visa.",
      papiers: "Prepare: proof of residence, return ticket, accommodation booking, proof of employment and bank statement.",
      sansVisa: "You don’t need a visa",
      saoudien: "Saudi citizens enter without a visa.",
      golfe: "As a citizen of a Gulf country, you enter with your ID card or passport.",
      exempteT: "You don’t need a visa for a short stay", exempte: "Visit Saudi lists an exemption for Russian passports. Check how long you may stay before you travel.",
      eligibleT: "You can apply for the tourist eVisa online", eligibleOmra: "It allows Umrah, with no package required: you choose your flight and hotel.", eligible: "You are free to choose your flight and hotel.",
      dispense: "Visit Saudi also offers an electronic visa waiver for your passport: compare the two.",
      arrivee: "Visa on arrival also exists for most of these passports. Applying online before you leave avoids a bad surprise at the airport.",
      iqamaT: "Check with your Saudi residence permit", iqama: "You live in Saudi Arabia: your situation depends on your iqama, not on a visit visa.",
      absentT: "Check your passport on Visit Saudi", absentX: "We did not find your country on the official list. Choose your nationality on Visit Saudi, or contact a Saudi embassy.",
      ambassadeT: "Your route is the embassy or a visa centre", ambassadeX: "With your passport, and without one of the documents listed, you cannot apply for the tourist visa directly online.",
      ambassadeSeule: "For your passport, Visit Saudi only lists the embassy or a visa centre.",
      ambassadeDoc: "However, the Saudi regulation does mention documents like yours. Ask the embassy whether you can apply online.",
      visaT: "Your visa may qualify you for the tourist visa", sejourT: "Your residence permit may qualify you for the tourist visa", golfeT: "Your Gulf residence may qualify you for the eVisa",
      ligneArrivee: "You apply online or on arrival. Get confirmation that your document is accepted before you travel.", ligne: "You apply online, if your residence permit stays valid for at least 3 months after entry.", permetOmra: " It allows Umrah, with no package required.",
      visaValide: "Your Schengen, US or UK visa must still be valid.",
      embarquement: "Apply online before you leave: the airline may refuse boarding if your right to the visa is not clear.",
      cartes: "The rules do not say which permits count. KSA Visa mentions “permanent residents”: have your permit confirmed before you pay.",
      procheT: "Possible for some relatives, but get it confirmed", proche: "The regulation covers first-degree relatives travelling with someone who holds a visa or residence permit from these countries.",
      conjoint: "It does not say whether a husband or wife is included.", passeportProche: "It does not mention relatives of someone who only holds a European passport.",
      ecrit: "Ask KSA Visa and your airline for a written answer, and carry your family documents.",
      sinonOmra: "If the answer is no, your route is the Umrah visa, with a package.", sinonAmbassade: "If the answer is no, you apply through the embassy or a visa centre.",
      omraT: "Your route is the Umrah visa, with a package",
      omra: "You get it by buying a service package from an approved provider: visa, accommodation, transport and insurance. On Nusuk, enter your nationality and country of residence to see the options open to you.",
      nusukLu: "For your profile, on 31 December 2026 Nusuk listed an approved online travel platform. Applying directly in the app was announced as “coming soon”.",
      visaSeul: "If an agency offers you the visa alone, ask in writing which approved provider handles it.",
      autresVilles: "According to Nusuk, the Umrah visa also lets you visit the other cities of the country during your permitted stay. Ask the provider which journeys are included.",
      portail: "The application portal was under maintenance on 31 December 2026. If it does not open, try again later.",
      autreOmra: "The tourist visa also allows Umrah. For your passport, it goes through the embassy or a visa centre.",
      forfaitT: "Two routes: a package with a visa, or the embassy",
      forfait: "For your passport, there is also a tourist visa sold with a flight and hotel package by approved agencies.",
      chercher: "First look through your passport and cards: a valid European, US or UK visa or residence permit may open a simpler route. If you find one, take the test again.",
      ramadan: "Ramadan is expected from 7 or 8 February to 9 or 10 March 2027: book early, prices go up.",
      mars: "With an Umrah visa: last visa issued on 9 March 2027, last entry on 23 March, departure by 7 April at the latest.",
      avril: "From 8 April to 21 May 2027, Makkah is closed to visit visas because of Hajj."
    },
    ar: {
      nusuk: "https://www.nusuk.sa/umrah-visa/",
      noms: { PS: "فلسطين", HK: "هونغ كونغ", MO: "ماكاو" },
      choisir: "اختر بلداً", souvent: "الأكثر اختياراً", tousPays: "جميع البلدان", absent: "بلدي غير موجود في القائمة", inconnu: "لا أعرف بعد",
      passeport: "جواز السفر: ", residence: "الإقامة: ", horsListe: "جواز خارج القائمة", sep: "، ",
      verifier: "تحقّق قبل الدفع", autre: "الإمكانية الأخرى", changer: "تغيير إجاباتي",
      erreurs: { passeport: "اختر جنسية جواز سفرك.", residence: "اختر بلد إقامتك.", titre: "اختر إجابة، أو «لا أعرف».", motif: "اختر سبب السفر." },
      liens: { visitsaudi: "طلب التأشيرة الإلكترونية على Visit Saudi", regles: "التحقق على Visit Saudi", ksa: "التحقق من حالتي على KSA Visa", nusuk: "تحقّق من حالتك على نسك", ambassade: "السفارة السعودية", forfait: "الاطلاع على الباقات مع التأشيرة" },
      six: "يجب أن يكون جواز سفرك صالحاً 6 أشهر على الأقل عند الدخول.",
      permis: "للعمرة، احجز أيضاً التصريح في تطبيق نسك.",
      reserve: "لديك رحلة أو فندق محجوز؟ اسأل هل تقبلهما الباقة قبل الدفع.",
      attendre: "لا تشترِ أي شيء غير قابل للاسترجاع قبل الحصول على التأشيرة.",
      papiers: "حضّر: إثبات الإقامة، وتذكرة العودة، وحجز السكن، وشهادة العمل، وكشف الحساب البنكي.",
      sansVisa: "لا تحتاج إلى تأشيرة",
      saoudien: "يدخل المواطنون السعوديون دون تأشيرة.",
      golfe: "بجنسية إحدى دول الخليج، تدخل ببطاقة الهوية أو بجواز السفر.",
      exempteT: "أنت معفى من التأشيرة لإقامة قصيرة", exempte: "يذكر موقع Visit Saudi إعفاءً لحاملي الجواز الروسي. تحقّق من المدة المسموح بها قبل السفر.",
      eligibleT: "يمكنك طلب التأشيرة السياحية عبر الإنترنت", eligibleOmra: "تسمح بالعمرة دون باقة مفروضة: أنت تختار رحلتك وفندقك.", eligible: "أنت حر في اختيار رحلتك وفندقك.",
      dispense: "يقترح Visit Saudi أيضاً إعفاءً إلكترونياً من التأشيرة لجوازك: قارن بين الاثنين.",
      arrivee: "التأشيرة عند الوصول متاحة أيضاً لأغلب هذه الجوازات. وطلبها عبر الإنترنت قبل السفر يجنبك مفاجأة سيئة في المطار.",
      iqamaT: "تحقّق حسب إقامتك السعودية", iqama: "أنت مقيم في السعودية: وضعك مرتبط بالإقامة، لا بتأشيرة زيارة.",
      absentT: "تحقّق من جوازك على Visit Saudi", absentX: "لم نجد بلدك في القائمة الرسمية. اختر جنسيتك على Visit Saudi، أو اتصل بسفارة سعودية.",
      ambassadeT: "طريقك هو السفارة أو مركز التأشيرات", ambassadeX: "بجوازك، ودون إحدى الوثائق المذكورة، لا تُطلب التأشيرة السياحية مباشرة عبر الإنترنت.",
      ambassadeSeule: "بالنسبة لجوازك، لا يذكر Visit Saudi سوى السفارة أو مركز التأشيرات.",
      ambassadeDoc: "لكن اللائحة السعودية تذكر وثائق مثل وثيقتك. اسأل السفارة هل يمكنك تقديم الطلب عبر الإنترنت.",
      visaT: "قد تتيح لك تأشيرتك الحصول على التأشيرة السياحية", sejourT: "قد تتيح لك إقامتك الحصول على التأشيرة السياحية", golfeT: "قد تتيح لك إقامتك في الخليج التأشيرة الإلكترونية",
      ligneArrivee: "تُطلب عبر الإنترنت أو عند الوصول. تأكّد من قبول وثيقتك قبل السفر.", ligne: "تُطلب عبر الإنترنت، إذا بقيت إقامتك سارية 3 أشهر على الأقل بعد الدخول.", permetOmra: " وهي تسمح بالعمرة دون باقة مفروضة.",
      visaValide: "يجب أن تكون تأشيرة شنغن أو التأشيرة الأمريكية أو البريطانية سارية المفعول.",
      embarquement: "اطلبها عبر الإنترنت قبل السفر: قد ترفض شركة الطيران صعودك إذا لم يكن حقك في التأشيرة واضحاً.",
      cartes: "لا تحدد النصوص بطاقات الإقامة المقبولة. وتتحدث منصة KSA Visa عن «المقيمين الدائمين»: تأكّد من قبول بطاقتك قبل الدفع.",
      procheT: "ممكن لبعض الأقارب، لكن يجب التأكد", proche: "تذكر اللائحة أقارب الدرجة الأولى المسافرين مع شخص لديه تأشيرة أو إقامة من هذه الدول.",
      conjoint: "لا توضح هل يدخل الزوج أو الزوجة في ذلك.", passeportProche: "ولا تذكر أقارب من لديه جواز سفر أوروبي فقط.",
      ecrit: "اطلب جواباً مكتوباً من KSA Visa ومن شركة الطيران، واحمل معك وثائق القرابة.",
      sinonOmra: "إذا كان الجواب بالرفض، فطريقك هو تأشيرة العمرة مع باقة.", sinonAmbassade: "إذا كان الجواب بالرفض، يُقدَّم الطلب عبر السفارة أو مركز التأشيرات.",
      omraT: "طريقك هو تأشيرة العمرة مع باقة",
      omra: "تحصل عليها بشراء باقة خدمات من مزوّد معتمد: التأشيرة والسكن والنقل والتأمين. أدخل جنسيتك وبلد إقامتك في موقع نسك لترى الخيارات المتاحة لك.",
      nusukLu: "بالنسبة لحالتك، كان نسك يشير يوم 31 دجنبر 2026 إلى منصة سفر إلكترونية معتمدة. أما الطلب المباشر في التطبيق فكان مُعلناً أنه «قريباً».",
      visaSeul: "إذا عرضت عليك وكالة التأشيرة وحدها، فاسألها كتابةً عن المزوّد المعتمد الذي يتولاها.",
      autresVilles: "حسب نسك، تسمح تأشيرة العمرة أيضاً بزيارة مدن المملكة الأخرى خلال مدة الإقامة المسموح بها. اسأل المزوّد عن التنقلات المشمولة.",
      portail: "كانت بوابة الطلب تحت الصيانة يوم 31 دجنبر 2026. إذا لم تفتح، فأعد المحاولة لاحقاً.",
      autreOmra: "التأشيرة السياحية تسمح أيضاً بالعمرة. وبالنسبة لجوازك، تمر عبر السفارة أو مركز التأشيرات.",
      forfaitT: "طريقان: باقة مع التأشيرة، أو السفارة",
      forfait: "بالنسبة لجوازك، توجد أيضاً تأشيرة سياحية تُباع مع باقة طيران وفندق لدى وكالات معتمدة.",
      chercher: "راجع أولاً جوازك وبطاقاتك: قد تفتح لك تأشيرة أو إقامة أوروبية أو أمريكية أو بريطانية سارية طريقاً أسهل. إذا وجدت واحدة، فأعد الاختبار.",
      ramadan: "يُتوقع رمضان من 7 أو 8 فبراير إلى 9 أو 10 مارس 2027: احجز مبكراً، فالأسعار ترتفع.",
      mars: "بتأشيرة العمرة: آخر تأشيرة تصدر يوم 9 مارس 2027، وآخر دخول يوم 23 مارس، والمغادرة يوم 7 أبريل على أبعد تقدير.",
      avril: "من 8 أبريل إلى 21 ماي 2027، مكة المكرمة مغلقة أمام تأشيرات الزيارة بسبب الحج."
    }
  };

  function famille(p) {
    return Object.keys(GROUPES).find(function (g) { return GROUPES[g].includes(p); }) || "absent";
  }
  // Seuls ces passeports ont besoin des questions « résidence » et « documents ».
  function suite(p) { return ["autre", "forfait", "ambassade", "absent"].includes(famille(p)); }

  function repondre(r, T) {
    var f = famille(r.passeport), omra = r.motif !== "tourisme", permis = omra ? T.permis : "", rep;
    var ambassade = function () { return { titre: T.ambassadeT, texte: T.ambassadeX, liens: ["ambassade"], verifier: [T.papiers, T.six, T.attendre] }; };
    if (f === "saoudien") return { titre: T.sansVisa, texte: T.saoudien, liens: [omra ? "nusuk" : "regles"], verifier: [permis] };
    if (f === "golfe") return { titre: T.sansVisa, texte: T.golfe, liens: ["regles"], verifier: [permis] };
    if (f === "exempte") return { titre: T.exempteT, texte: T.exempte, liens: ["regles"], verifier: [permis] };
    if (f === "eligible" || f === "britannique") return { titre: T.eligibleT, texte: omra ? T.eligibleOmra : T.eligible, liens: ["regles", "visitsaudi"], verifier: [T.six, permis, f === "britannique" ? T.dispense : "", T.portail], autre: T.arrivee };
    if (r.residence === "SA") return { titre: T.iqamaT, texte: T.iqama, liens: ["nusuk"], verifier: [permis] };
    if (f === "absent") return { titre: T.absentT, texte: T.absentX, liens: ["regles"], verifier: [T.attendre] };
    if (f === "ambassade" && r.titre !== "aucun") {
      rep = ambassade();
      rep.texte = T.ambassadeSeule;
      rep.verifier.unshift(r.titre === "inconnu" ? T.chercher : T.ambassadeDoc);
      return rep;
    }
    if (r.titre === "visa") return { titre: T.visaT, texte: T.ligneArrivee + (omra ? T.permetOmra : ""), liens: ["ksa"], verifier: [T.visaValide, T.six, T.embarquement, permis, T.attendre] };
    if (r.titre === "sejour") return { titre: T.sejourT, texte: T.ligneArrivee + (omra ? T.permetOmra : ""), liens: ["ksa"], verifier: [T.cartes, T.six, permis, T.attendre] };
    if (r.titre === "golfe") return { titre: T.golfeT, texte: T.ligne + (omra ? T.permetOmra : ""), liens: ["ksa"], verifier: [T.six, permis, T.attendre] };
    if (r.titre === "proche") return { titre: T.procheT, texte: T.proche, liens: ["ksa"], verifier: [T.conjoint, T.passeportProche, T.ecrit, T.attendre], autre: omra ? T.sinonOmra : T.sinonAmbassade, autreLien: omra ? "nusuk" : "ambassade" };
    if (omra) {
      var lu = NUSUK_LUS.includes(r.passeport) && r.passeport === r.residence;
      rep = { titre: T.omraT, texte: T.omra, liens: ["nusuk"], verifier: [lu ? T.nusukLu : "", r.motif === "deux" ? T.autresVilles : "", T.reserve, T.visaSeul, T.attendre], autre: T.autreOmra, autreLien: "ambassade" };
    } else rep = ambassade();
    if (f === "forfait" && omra) { rep.autre = T.forfait; rep.autreLien = "forfait"; }
    if (f === "forfait" && !omra) { rep.texte = T.forfait; rep.titre = T.forfaitT; rep.liens = ["forfait", "ambassade"]; }
    if (r.titre === "inconnu") rep.verifier.unshift(T.chercher);
    return rep;
  }

  // Dates 2027 déjà données et sourcées dans la page Omra, partie « Quand partir ».
  function alerteDate(r, visaOmra, T) {
    if (r.motif === "tourisme" && r.mois !== "2027-04" && r.mois !== "2027-05") return "";
    if (r.mois === "2027-02") return T.ramadan;
    // Visa Omra : la dernière entrée est le 23 mars, donc le rappel vaut aussi pour un départ en avril ou en mai.
    if (!["2027-03", "2027-04", "2027-05"].includes(r.mois)) return "";
    return [r.mois === "2027-03" ? "" : T.avril, visaOmra ? T.mars : ""].filter(Boolean).join(" ");
  }

  if (typeof document === "undefined") {
    module.exports = { GROUPES: GROUPES, TEXTES: TEXTES, ADRESSES: ADRESSES, famille: famille, suite: suite, repondre: repondre, alerteDate: alerteDate, cible: cible };
    return;
  }

  var langue = document.documentElement.lang, T = TEXTES[langue] || TEXTES.fr;
  var $ = function (id) { return document.getElementById(id); };
  var pays = new Intl.DisplayNames([langue], { type: "region" });
  var nom = function (c) { return T.noms[c] || pays.of(c); };
  var tous = Object.values(GROUPES).flat().sort(function (a, b) { return nom(a).localeCompare(nom(b), langue); });

  ["passeport", "residence"].forEach(function (id) {
    var select = $(id);
    select.appendChild(new Option(T.choisir, ""));
    [[T.souvent, FREQUENTS], [T.tousPays, tous]].forEach(function (g) {
      var groupe = document.createElement("optgroup"); groupe.label = g[0];
      g[1].forEach(function (c) { groupe.appendChild(new Option(nom(c), c)); });
      select.appendChild(groupe);
    });
    select.appendChild(new Option(T.absent, "?"));
  });
  (function () {
    var d = new Date(), f = new Intl.DateTimeFormat(langue === "ar" ? "ar-MA-u-nu-latn" : langue === "en" ? "en-GB" : "fr", { month: "long", year: "numeric" });
    $("mois").appendChild(new Option(T.inconnu, ""));
    for (var i = 0; i < 13; i++) {
      var m = new Date(d.getFullYear(), d.getMonth() + i, 1), t = f.format(m);
      $("mois").appendChild(new Option(t.charAt(0).toUpperCase() + t.slice(1), m.getFullYear() + "-" + String(m.getMonth() + 1).padStart(2, "0")));
    }
  })();

  var coche = function (n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ""; };
  function adapter() {
    var p = $("passeport").value;
    $("q-residence").hidden = $("q-titre").hidden = !(p && suite(p));
  }
  var el = function (t, texte, cl) { var e = document.createElement(t); if (texte) e.textContent = texte; if (cl) e.className = cl; return e; };
  var lien = function (cle, r) { var l = cible(cle, r, T, nom), a = el("a", l[1]); a.href = l[0]; a.target = "_blank"; a.rel = "noopener noreferrer"; return a; };

  function afficher(r) {
    var rep = repondre(r, T), c = $("corps"), date = alerteDate(r, rep.liens.concat(rep.autreLien || []).includes("nusuk"), T);
    c.textContent = "";
    var profil = r.passeport === "?" ? T.horsListe : T.passeport + nom(r.passeport);
    if (r.residence && r.residence !== "?") profil += T.sep + T.residence + nom(r.residence);
    $("profil").textContent = profil;
    $("titre-resultat").textContent = rep.titre;
    c.appendChild(el("p", rep.texte));
    if (date) c.appendChild(el("p", date, "alerte"));
    var actions = el("div", "", "actions");
    rep.liens.forEach(function (k) { actions.appendChild(lien(k, r)); });
    c.appendChild(actions);
    var v = rep.verifier.filter(Boolean);
    if (v.length) {
      c.appendChild(el("h3", T.verifier));
      var ul = el("ul"); v.forEach(function (t) { ul.appendChild(el("li", t)); }); c.appendChild(ul);
    }
    if (rep.autre) {
      c.appendChild(el("h3", T.autre));
      var p = el("p", rep.autre + " "); if (rep.autreLien) p.appendChild(lien(rep.autreLien, r)); c.appendChild(p);
    }
    var b = el("button", T.changer, "refaire"); b.type = "button";
    b.addEventListener("click", function () { $("passeport").focus({ preventScroll: true }); $("titre-questions").scrollIntoView({ block: "start" }); });
    var fin = el("p"); fin.appendChild(b); c.appendChild(fin);
    $("resultat").hidden = false;
    $("titre-resultat").focus({ preventScroll: true });
    $("resultat").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  $("outil").addEventListener("change", function (e) {
    adapter();
    $("resultat").hidden = true;
    var q = e.target.closest(".question"), err = q && q.querySelector(".erreur");
    if (err) err.textContent = "";
  });
  $("outil").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = $("passeport").value, s = !!p && suite(p);
    var r = { passeport: p, residence: s ? $("residence").value : "", titre: s ? coche("titre") : "", motif: coche("motif"), mois: $("mois").value };
    var manque = { passeport: !p, residence: s && !r.residence, titre: s && !r.titre, motif: !r.motif }, premier = "";
    Object.keys(manque).forEach(function (k) {
      $("err-" + k).textContent = manque[k] ? T.erreurs[k] : "";
      if (manque[k] && !premier) premier = k;
    });
    if (premier) { $("resultat").hidden = true; document.querySelector("#q-" + premier + " select, #q-" + premier + " input").focus(); return; }
    afficher(r);
  });
  adapter();
})();
