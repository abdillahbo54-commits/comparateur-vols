// Langues du site : français (texte de index.html), anglais et arabe.
// Chaque clé est le texte français ; la valeur donne [anglais, arabe].
const LANGUES = ["fr", "en", "ar"];
// Chaque adresse a sa langue : / en français, /en/ et /ar/ (produites par generer-capasfar.cjs).
const LANGUE = LANGUES.includes(document.documentElement.lang) ? document.documentElement.lang : "fr";
// Choix retenu pour la prochaine visite de l'accueil. En français, seulement s'il est demandé (« ?lang=fr »).
if (LANGUE !== "fr" || new URLSearchParams(location.search).get("lang") === "fr") {
  try { localStorage.setItem("langue", LANGUE); } catch {}
}
const LOCALE = {fr: "fr-FR", en: "en-GB", ar: "ar-MA"}[LANGUE];
const FLECHE = LANGUE === "ar" ? "←" : "→";

const TRADUCTIONS = {
  "Une offre ne peut pas être calculée. Vérifiez les montants signalés dans les offres.": ["An offer cannot be calculated. Check the amounts marked in the offers.", "يتعذّر حساب أحد العروض. تحقّق من المبالغ المشار إليها في العروض."],
  "Modifier les voyageurs ou le trajet": ["Change travellers or route", "تعديل المسافرين أو المسار"],
  "Enregistrement indisponible : votre trajet risque d’être perdu en quittant la page.": ["Saving is unavailable: your route may be lost when you leave this page.", "الحفظ غير متاح: قد تفقد مسارك عند مغادرة الصفحة."],
  "Enregistrement indisponible sur cet appareil : gardez une copie de vos montants avant de quitter la page.": ["Saving is unavailable on this device: keep a copy of your amounts before leaving this page.", "الحفظ غير متاح على هذا الجهاز: احتفظ بنسخة من مبالغك قبل مغادرة الصفحة."],
  "Écrivez un montant valide, par exemple 1250 ou 1250,50.": ["Enter a valid amount, for example 1250 or 1250.50.", "أدخل مبلغاً صالحاً، مثل 1250 أو 1250٫50."],
  "Montant trop élevé : réduisez les montants ou le taux de change.": ["Amount too large: reduce the amounts or the exchange rate.", "المبلغ كبير جداً: خفّض المبالغ أو سعر الصرف."],
  "Indiquez le prix affiché pour cette offre.": ["Enter the advertised price for this offer.", "أدخل السعر المعروض لهذا العرض."],
  "Retour depuis Médine (facultatif)": ["Return from Medina (optional)", "العودة من المدينة المنورة (اختياري)"],
  "Aller à Djeddah, retour de Médine, en recherche multi-destinations.": ["Fly to Jeddah, return from Medina, as a multi-city search.", "الذهاب إلى جدة والعودة من المدينة المنورة، ببحث متعدد الوجهات."],
  "Compagnies citées dans nos guides": ["Airlines mentioned in our guides", "شركات الطيران المذكورة في أدلتنا"],
  "Pour ce trajet, commencez par ces compagnies. Vérifiez les vols à vos dates : cette sélection issue de nos guides ne couvre pas toutes les compagnies.": ["For this route, start with these airlines. Check flights for your dates: this selection from our guides does not cover every airline.", "ابدأ بهذه الشركات لهذا المسار. تحقّق من الرحلات في تواريخك: هذا الاختيار مستند إلى أدلتنا ولا يشمل جميع الشركات."],
  "Guides associés :": ["Related guides:", "الأدلة ذات الصلة:"],
  // Explication courte et exemple de comparaison fictif.

  // Explication courte et exemple de comparaison fictif.

  // Explication courte et exemple de comparaison fictif.
  "Saisissez votre trajet une fois. Consultez les prix sur les sites proposés, puis notez vos offres ici, bagages et frais compris.": ["Enter your route once. Check prices on the suggested websites, then enter your offers here, including bags and fees.", "أدخل مسارك مرة واحدة. اطّلع على الأسعار في المواقع المقترحة، ثم أدخل عروضك هنا مع الأمتعة والرسوم."],
  "Le prix affiché ne fait pas tout": ["The advertised fare is only part of the cost", "سعر التذكرة ليس التكلفة كاملة"],
  "Dans cet exemple fictif, l’offre au billet le moins cher revient plus cher une fois les frais ajoutés.": ["In this fictional example, the offer with the cheaper ticket costs more once fees are added.", "في هذا المثال الافتراضي، يصبح العرض ذو التذكرة الأرخص أعلى تكلفة بعد إضافة الرسوم."],
  "Exemple fictif : deux offres pour un même voyage, une personne, aller-retour.": ["Fictional example: two offers for the same return trip, for one person.", "مثال افتراضي: عرضان للرحلة نفسها، لشخص واحد ذهاباً وإياباً."],
  "Dépense": ["Cost", "المصروف"],
  "Offre A": ["Offer A", "العرض أ"],
  "Offre B": ["Offer B", "العرض ب"],
  "Billet": ["Ticket", "التذكرة"],
  "Inclus": ["Included", "مشمول"],
  "Total": ["Total", "المجموع"],
  // Navigation et accueil retravaillés.
  "Aller au contenu": ["Skip to content", "انتقل إلى المحتوى"],
  "Navigation principale": ["Main navigation", "التنقل الرئيسي"],
  "Vols": ["Flights", "الرحلات"],
  "Comparer mes offres": ["Compare my offers", "قارن عروضي"],
  "Omra": ["Umrah", "العمرة"],
  "Guides": ["Guides", "الأدلة"],
  "Votre recherche de vols": ["Your flight search", "البحث عن رحلتك"],
  "Choisissez votre trajet, puis consultez les prix.": ["Choose your route, then check prices.", "اختر مسارك ثم اطّلع على الأسعار."],
  "Comment comparer": ["How to compare", "كيفية المقارنة"],
  "Préparez votre trajet": ["Plan your route", "حضّر مسارك"],
  "Une saisie pour ouvrir les sites proposés.": ["Enter it once to open the suggested sites.", "أدخل المسار مرة واحدة لفتح المواقع المقترحة."],
  "Consultez les prix": ["Check prices", "اطّلع على الأسعار"],
  "Les offres s’affichent sur les sites choisis.": ["Offers appear on the websites you choose.", "تظهر العروض في المواقع التي تختارها."],
  "Comparez vos offres ici": ["Compare your offers here", "قارن عروضك هنا"],
  "Ajoutez les bagages et les frais.": ["Include bags and fees.", "أضف الأمتعة والرسوم."],
  "Vous avez trouvé des offres ?": ["Found some offers?", "وجدت عروضاً؟"],
  "Comparer les montants et les frais": ["Compare prices and fees", "قارن المبالغ والرسوم"],
  "Explorer les 17 compagnies": ["Explore all 17 airlines", "تصفّح شركات الطيران الـ17"],
  "Cette liste ne confirme pas la disponibilité d’un vol à vos dates.": ["This list does not confirm flight availability on your dates.", "لا تؤكد هذه القائمة توفر رحلة في تواريخك."],
  "Préparer sa Omra : illustration de la Kaaba": ["Prepare for Umrah: illustration of the Kaaba", "التحضير للعمرة: رسم توضيحي للكعبة"],
  "Outils pour la Omra": ["Umrah tools", "أدوات التحضير للعمرة"],
  "Vols Djeddah / Médine": ["Jeddah / Medina flights", "رحلات جدة / المدينة المنورة"],
  "Comparer les hôtels": ["Compare hotels", "قارن الفنادق"],
  "Hôtels Omra": ["Umrah hotels", "فنادق العمرة"],
  "Préparer mon budget": ["Plan my budget", "خطط لميزانيتي"],
  "Eau de Zamzam": ["Zamzam water", "ماء زمزم"],
  "Tous les guides": ["All guides", "جميع الأدلة"],
  "Explorer CapAsfar": ["Explore CapAsfar", "تصفّح CapAsfar"],
  "Guide bagages": ["Baggage guide", "دليل الأمتعة"],
  "Omra 2027 : visa, vol, Rawdah, eau de Zamzam": ["Umrah 2027: visa, flight, Rawdah, Zamzam water", "العمرة 2027: التأشيرة والرحلة والروضة وماء زمزم"],
  "Préparer sa Omra": ["Preparing for Umrah", "التحضير للعمرة"],
  "Visa, vol, calendrier 2027, Rawdah, eau de Zamzam : tout le parcours en 6 étapes, avec les sources officielles.": ["Visa, flight, 2027 calendar, Rawdah, Zamzam water: the whole journey in 6 steps, with official sources.", "التأشيرة والرحلة وتقويم 2027 والروضة وماء زمزم: الطريق كاملاً في 6 مراحل، مع المصادر الرسمية."],
  "Voir le parcours Omra": ["See the Umrah guide", "اطّلع على طريق العمرة"],
  "Aller par Djeddah, retour par Médine": ["Fly in to Jeddah, home from Medina", "الذهاب عبر جدة والعودة من المدينة المنورة"],
  "Eau de Zamzam selon la compagnie": ["Zamzam water by airline", "ماء زمزم حسب شركة الطيران"],
  "Liste à cocher": ["Checklist", "قائمة التحقق"],
  "Préparer sa Omra : visa, vol, calendrier 2027": ["Preparing for Umrah: visa, flight, 2027 calendar", "التحضير للعمرة: التأشيرة والرحلة وتقويم 2027"],
  "Vous préparez une Omra ? Le parcours en 6 étapes, avec les sources officielles": ["Preparing for Umrah? The 6-step guide, with official sources", "تحضّر للعمرة؟ الطريق في 6 مراحل، مع المصادر الرسمية"],
  "Guide bagages : Casablanca – Paris": ["Baggage guide: Casablanca – Paris", "دليل الأمتعة: الدار البيضاء – باريس"],
  "Guide bagages : Paris – Marrakech": ["Baggage guide: Paris – Marrakech", "دليل الأمتعة: باريس – مراكش"],
  "Guide bagages : Casablanca – Istanbul": ["Baggage guide: Casablanca – Istanbul", "دليل الأمتعة: الدار البيضاء – إسطنبول"],
  "Guide bagages : Casablanca – Dubaï": ["Baggage guide: Casablanca – Dubai", "دليل الأمتعة: الدار البيضاء – دبي"],
  "Vol Paris – Marrakech : bagages et vrai prix": ["Paris – Marrakech flights: bags and real price", "رحلة باريس – مراكش: الأمتعة والسعر الحقيقي"],
  "Vol Casablanca – Istanbul : bagages et vrai prix": ["Casablanca – Istanbul flights: bags and real price", "رحلة الدار البيضاء – إسطنبول: الأمتعة والسعر الحقيقي"],
  "Vol Casablanca – Dubaï : bagages et vrai prix": ["Casablanca – Dubai flights: bags and real price", "رحلة الدار البيضاء – دبي: الأمتعة والسعر الحقيقي"],
  "Vol Omra Paris – Djeddah / Médine : vols directs et bagages": ["Umrah flights Paris – Jeddah / Medina: direct flights and bags", "رحلة العمرة باريس – جدة / المدينة: الرحلات المباشرة والأمتعة"],
  "Vol Omra Bruxelles – Djeddah / Médine : vols directs et bagages": ["Umrah flights Brussels – Jeddah / Medina: direct flights and bags", "رحلة العمرة بروكسل – جدة / المدينة: الرحلات المباشرة والأمتعة"],
  "Vol Omra Lyon – Djeddah / Médine : vols directs et bagages": ["Umrah flights Lyon – Jeddah / Medina: direct flights and bags", "رحلة العمرة ليون – جدة / المدينة: الرحلات المباشرة والأمتعة"],
  "Vol Omra Marseille – Djeddah / Médine : vols directs et bagages": ["Umrah flights Marseille – Jeddah / Medina: direct flights and bags", "رحلة العمرة مرسيليا – جدة / المدينة: الرحلات المباشرة والأمتعة"],
  "Vol Omra Casablanca – Djeddah / Médine : bagages et Zamzam": ["Umrah flights Casablanca – Jeddah / Medina: bags and Zamzam", "رحلة العمرة الدار البيضاء – جدة / المدينة: الأمتعة وماء زمزم"],
  "CapAsfar · Vols France, Belgique, Maghreb au vrai prix": ["CapAsfar · Flights France, Belgium, Maghreb at the real price", "CapAsfar · رحلات فرنسا وبلجيكا والمغرب العربي بسعرها الحقيقي"],
  "Préparez votre vol vers le Maroc, l'Algérie ou la Tunisie, ouvrez les comparateurs et calculez le vrai prix, bagages et frais compris.": ["Plan your flight to Morocco, Algeria or Tunisia, open the price comparison sites and work out the real cost, bags and fees included.", "خطط لرحلتك إلى المغرب أو الجزائر أو تونس، وقارن الأسعار، واحسب التكلفة الحقيقية شاملةً الأمتعة والرسوم."],
  "Préparer un vol vers le Maroc, l'Algérie ou la Tunisie et calculer son vrai prix, bagages et frais compris.": ["Plan a flight to Morocco, Algeria or Tunisia and calculate its real cost, including bags and fees.", "خطط لرحلتك إلى المغرب أو الجزائر أو تونس واحسب تكلفتها الحقيقية، شاملة الأمتعة والرسوم."],
  "Vols depuis la France et la Belgique, vers le Maroc, l'Algérie, la Tunisie et ailleurs : préparez votre trajet une fois, ouvrez les sites de prix, puis comparez, bagages et frais compris.": ["Flights from France and Belgium, to Morocco, Algeria, Tunisia and beyond: enter your trip once, open the price sites, then compare, bags and fees included.", "رحلات من فرنسا وبلجيكا إلى المغرب والجزائر وتونس وغيرها: أدخل رحلتك مرة واحدة، افتح مواقع الأسعار، ثم قارن مع احتساب الأمتعة والرسوم."],
  "Maroc, Algérie, Tunisie ou ailleurs : saisissez votre trajet une fois, ouvrez les sites de prix, puis comparez, bagages et frais compris.": ["Morocco, Algeria, Tunisia or beyond: enter your trip once, open the price sites, then compare, bags and fees included.", "المغرب أو الجزائر أو تونس أو غيرها: أدخل رحلتك مرة واحدة، افتح مواقع الأسعار، ثم قارن مع احتساب الأمتعة والرسوم."],
  "CapAsfar · Quel vol coûte vraiment le moins cher ?": ["CapAsfar · Which flight really costs the least?", "CapAsfar · أي رحلة هي الأرخص فعلاً؟"],
  "Préparez votre trajet une fois, ouvrez les sites de prix, puis comparez le coût réel, bagages et frais compris.": ["Enter your trip once, open the price sites, then compare the real cost, bags and fees included.", "أدخل رحلتك مرة واحدة، افتح مواقع الأسعار، ثم قارن التكلفة الحقيقية مع الأمتعة والرسوم."],
  "CapAsfar : quel vol coûte vraiment le moins cher ? Bagages, sièges et frais compris.": ["CapAsfar: which flight really costs the least? Bags, seats and fees included.", "CapAsfar: أي رحلة هي الأرخص فعلاً؟ مع الأمتعة والمقاعد والرسوم."],
  "CapAsfar · Préparer et comparer vos vols": ["CapAsfar · Plan and compare your flights", "CapAsfar · حضّر رحلاتك وقارنها"],
  "CapAsfar : préparez votre trajet une fois, ouvrez les sites de prix, puis comparez le coût réel, bagages et frais compris.": ["CapAsfar: enter your trip once, open the price sites, then compare the real cost, bags and fees included.", "CapAsfar: أدخل رحلتك مرة واحدة، افتح مواقع الأسعار، ثم قارن التكلفة الحقيقية مع الأمتعة والرسوم."],
  "Le vrai prix de votre vol, bagages et frais compris.": ["The real price of your flight, bags and fees included.", "السعر الحقيقي لرحلتك، مع احتساب الأمتعة والرسوم."],
  "Quel vol coûte vraiment le moins cher ?": ["Which flight really costs the least?", "أي رحلة هي الأرخص فعلاً؟"],
  "Saisissez votre trajet une fois, ouvrez les sites de prix, puis comparez, bagages et frais compris.": ["Enter your trip once, open the price sites, then compare, bags and fees included.", "أدخل رحلتك مرة واحدة، افتح مواقع الأسعار، ثم قارن مع احتساب الأمتعة والرسوم."],
  "Départ": ["From", "المغادرة"],
  "Destination": ["To", "الوجهة"],
  "Aller-retour": ["Return", "ذهاب وإياب"],
  "Aller simple": ["One way", "ذهاب فقط"],
  "Multi-destinations": ["Multi-city", "وجهات متعددة"],
  "Vol 1": ["Flight 1", "الرحلة 1"],
  "Casablanca (CMN)": ["Casablanca (CMN)", "الدار البيضاء (CMN)"],
  "Paris (PAR)": ["Paris (PAR)", "باريس (PAR)"],
  "Inverser": ["Swap", "تبديل"],
  "Date aller": ["Departure date", "تاريخ الذهاب"],
  "Date retour": ["Return date", "تاريخ العودة"],
  "Proposée 7 jours après l'aller, modifiable.": ["Suggested 7 days after departure; you can change it.", "اقتُرح بعد 7 أيام من الذهاب، ويمكنك تغييره."],
  "Ajouter un vol": ["Add a flight", "أضف رحلة"],
  "Adultes": ["Adults", "البالغون"],
  "Retirer un adulte": ["Remove an adult", "حذف بالغ"],
  "Ajouter un adulte": ["Add an adult", "إضافة بالغ"],
  "Enfants (2 à 11 ans)": ["Children (2 to 11)", "الأطفال (من 2 إلى 11 سنة)"],
  "Retirer un enfant": ["Remove a child", "حذف طفل"],
  "Ajouter un enfant": ["Add a child", "إضافة طفل"],
  "Préparer ma recherche": ["Prepare my search", "حضّر بحثي"],
  "Déjà repéré des billets ? Comparer leur vrai prix": ["Already found tickets? Compare their real price", "وجدت تذاكر؟ قارن سعرها الحقيقي"],
  "Villes proposées": ["Suggested cities", "المدن المقترحة"],
  "Aller": ["Outbound", "الذهاب"],
  "Retour": ["Return", "العودة"],
  "Voyageurs": ["Travellers", "المسافرون"],
  "Ouverts un par un, ces vols sont des billets séparés : si un retard vous fait manquer le suivant, la compagnie suivante n'est en général pas tenue de vous replacer. Gardez au moins un jour entre deux vols.": ["Opened one by one, these flights are separate tickets: if a delay makes you miss the next one, the next airline generally does not have to rebook you. Keep at least one day between two flights.", "عند حجز هذه الرحلات واحدة واحدة تكون تذاكر منفصلة: إذا تسبب تأخير في ضياع الرحلة التالية، فالشركة التالية غير ملزمة عموماً بإعادة حجزك. اترك يوماً على الأقل بين رحلتين."],
  "Copier mon trajet": ["Copy my trip", "انسخ رحلتي"],
  "Comparer les prix": ["Compare prices", "قارن الأسعار"],
  "Chaque bouton ouvre un nouvel onglet. Les prix s'affichent sur le site ouvert.": ["Each button opens a new tab. Prices are shown on the site that opens.", "كل زر يفتح صفحة جديدة، وتظهر الأسعار في الموقع المفتوح."],
  "Le moins cher, tout compris": ["Cheapest, all included", "الأرخص مع كل الرسوم"],
  "Comparer en": ["Compare in", "المقارنة بعملة"],
  "Taux de change": ["Exchange rate", "سعر الصرف"],
  "Indiquez celui de votre banque ou de votre carte : aucun taux n'est prérempli.": ["Enter your bank's or card's rate: no rate is filled in for you.", "أدخل سعر بنكك أو بطاقتك: لا يوجد سعر مُعبّأ مسبقاً."],
  "Ajouter une offre": ["Add an offer", "أضف عرضاً"],
  "Offres, de la moins chère à la plus chère": ["Offers, from cheapest to most expensive", "العروض من الأرخص إلى الأغلى"],
  "Réserver chez la compagnie": ["Book with the airline", "احجز لدى شركة الطيران"],
  "« Vols préremplis » ouvre Google Flights sur votre trajet, limité à la compagnie : choisissez un vol, puis suivez le lien de réservation. Si rien ne s'affiche, la compagnie n'y propose pas ce trajet à ces dates. « Site officiel » ouvre l'accueil, où le trajet est à saisir.": ["“Prefilled flights” opens Google Flights on your trip, limited to that airline: pick a flight, then follow the booking link. If nothing shows, the airline does not offer this trip there on these dates. “Official site” opens the home page, where you type your trip.", "«رحلات معبأة مسبقاً» يفتح Google Flights على رحلتك لدى هذه الشركة فقط: اختر رحلة ثم اتبع رابط الحجز. إذا لم يظهر شيء، فالشركة لا تعرض هناك هذه الرحلة في هذه التواريخ. «الموقع الرسمي» يفتح الصفحة الرئيسية حيث تكتب رحلتك."],
  "Avant de payer": ["Before you pay", "قبل الدفع"],
  "Vérifiez ces quatre points.": ["Check these four points.", "تأكد من هذه النقاط الأربع."],
  "Le prix total avec les bagages": ["The total price with bags", "السعر الإجمالي مع الأمتعة"],
  "Le vendeur (compagnie ou agence)": ["The seller (airline or agency)", "البائع (شركة الطيران أو وكالة)"],
  "Les escales": ["The stopovers", "التوقفات"],
  "Les conditions de remboursement": ["The refund conditions", "شروط استرداد المبلغ"],
  "Guides par trajet": ["Route guides", "أدلة الرحلات"],
  "Vol Casablanca – Paris : bagages et vrai prix": ["Casablanca – Paris flights: bags and real price", "رحلة الدار البيضاء – باريس: الأمتعة والسعر الحقيقي"],
  "Le bouton Aviasales proposé après une recherche est un lien partenaire : il peut rapporter une commission à CapAsfar. Avec votre accord, le site charge aussi un script de Travelpayouts, qui peut ajouter d'autres liens affiliés et des offres. CapAsfar ne vend aucun billet : la réservation et le paiement se font sur le site choisi.": ["The Aviasales button shown after a search is a partner link: it can earn CapAsfar a commission. With your agreement, the site also loads a Travelpayouts script, which may add other affiliate links and offers. CapAsfar sells no tickets: booking and payment take place on the site you choose.", "زر Aviasales الذي يظهر بعد البحث رابط شريك: قد يدرّ عمولة على CapAsfar. بموافقتك، يحمّل الموقع أيضاً برنامجاً نصياً من Travelpayouts قد يضيف روابط تابعة أخرى وعروضاً. لا يبيع CapAsfar أي تذاكر: الحجز والدفع يتمان في الموقع الذي تختاره."],
  "Retirer ce vol": ["Remove this flight", "احذف هذه الرحلة"],
  "Date": ["Date", "التاريخ"],
  "Retirer cette offre": ["Remove this offer", "احذف هذا العرض"],
  "Vu sur": ["Seen on", "رأيته في"],
  "site ou compagnie": ["site or airline", "موقع أو شركة"],
  "Montants en": ["Amounts in", "المبالغ بعملة"],
  "Prix affiché": ["Shown price", "السعر المعروض"],
  "Ce prix est": ["This price is", "هذا السعر"],
  "pour tous": ["for everyone", "للجميع"],
  "par personne": ["per person", "للشخص الواحد"],
  "France, Belgique, Maroc, Algérie, Tunisie ou ailleurs : saisissez votre trajet une fois, consultez les prix sur les sites proposés, puis notez vos offres ici pour comparer le total avec les bagages et les frais.": ["France, Belgium, Morocco, Algeria, Tunisia or beyond: enter your trip once, check the prices on the suggested sites, then note your offers here to compare the total with bags and fees.", "فرنسا أو بلجيكا أو المغرب أو الجزائر أو تونس أو غيرها: أدخل رحلتك مرة واحدة، واطّلع على الأسعار في المواقع المقترحة، ثم سجّل عروضك هنا لمقارنة المجموع مع الأمتعة والرسوم."],
  "Gratuit · Sans compte · Vous réservez sur le site choisi": ["Free · No account · You book on the site you choose", "مجاني · بلا حساب · تحجز في الموقع الذي تختاره"],
  "Notez ici les offres vues sur les sites. Indiquez si les bagages et les sièges sont comptés au total ou par personne et par trajet. Les autres frais se comptent au total. Pour les bagages et les sièges, notez le prix ou choisissez « inclus » ou « pas besoin » : tant qu'un frais reste « à vérifier », le total est provisoire. Ces montants sont enregistrés sur votre appareil.": ["Note the offers you saw on the sites. Say whether bags and seats are counted in total or per person and per journey. Other fees are counted in total. For bags and seats, enter the price or choose “included” or “not needed”: while a fee stays “to check”, the total is provisional. These amounts are saved on your device.", "سجّل هنا العروض التي رأيتها. حدّد هل ثمن الأمتعة والمقاعد إجمالي أم لكل شخص ولكل رحلة. باقي الرسوم تُحسب إجمالاً. للأمتعة والمقاعد، اكتب السعر أو اختر «مشمولة» أو «لا حاجة»: ما دام أحد الرسوم «للتحقق»، يبقى المجموع مؤقتاً. تُحفظ هذه المبالغ على جهازك."],
  "à vérifier": ["to check", "للتحقق"],
  "inclus": ["included", "مشمولة"],
  "pas besoin": ["not needed", "لا حاجة"],
  "payant": ["paid", "مدفوعة"],
  "Bagages : état": ["Bags: status", "الأمتعة: الحالة"],
  "Sièges : état": ["Seats: status", "المقاعد: الحالة"],
  "bagages inclus": ["bags included", "الأمتعة مشمولة"],
  "sièges inclus": ["seats included", "المقاعد مشمولة"],
  "bagages à vérifier": ["bags to check", "الأمتعة للتحقق"],
  "sièges à vérifier": ["seats to check", "المقاعد للتحقق"],
  "bagages et sièges à vérifier": ["bags and seats to check", "الأمتعة والمقاعد للتحقق"],
  "Total provisoire": ["Provisional total", "مجموع مؤقت"],
  "Comparaison incomplète : des frais restent à vérifier pour {liste}. Le classement ne porte que sur les montants saisis. Pour conclure, notez le prix des bagages et des sièges, ou choisissez « inclus » ou « pas besoin ».": ["Incomplete comparison: some fees are still to check for {liste}. The ranking only uses the amounts entered. To conclude, enter the price of bags and seats, or choose “included” or “not needed”.", "مقارنة غير مكتملة: ما زالت رسوم للتحقق في {liste}. الترتيب يعتمد فقط على المبالغ المسجّلة. لتحسم، اكتب ثمن الأمتعة والمقاعد، أو اختر «مشمولة» أو «لا حاجة»."],
  "Bagages": ["Bags", "الأمتعة"],
  "Sièges": ["Seats", "المقاعد"],
  "Bagages et sièges": ["Bags and seats", "الأمتعة والمقاعد"],
  "au total": ["in total", "إجمالاً"],
  "par pers. et trajet": ["per person, per journey", "لكل شخص ولكل رحلة"],
  "Autres frais": ["Other fees", "رسوم أخرى"],
  "paiement, navette": ["payment, shuttle", "الدفع، النقل"],
  "Vol {n}": ["Flight {n}", "الرحلة {n}"],
  "Choisir": ["Choose", "اختر"],
  "{n} ans": ["{n} years", "{n} سنوات"],
  "Âge de l'enfant {n}": ["Age of child {n}", "عمر الطفل {n}"],
  "Lien partenaire · site en anglais, trajet à saisir": ["Partner link · copy your trip, then type it in", "رابط شريك · الموقع بالإنجليزية، أدخل رحلتك"],
  "Vols préremplis": ["Prefilled flights", "رحلات معبأة مسبقاً"],
  "{nom} : vols préremplis sur Google Flights": ["{nom}: prefilled flights on Google Flights", "{nom}: رحلات معبأة مسبقاً في Google Flights"],
  "Site officiel": ["Official site", "الموقع الرسمي"],
  "Site officiel de {nom}, trajet à saisir": ["Official {nom} site, trip to be typed in", "الموقع الرسمي لـ{nom}، أدخل رحلتك"],
  "Vol {n} · {de} – {vers} · {date}": ["Flight {n} · {de} – {vers} · {date}", "الرحلة {n} · {de} – {vers} · {date}"],
  "{site}, vol {n}": ["{site}, flight {n}", "{site}، الرحلة {n}"],
  "Offre {n}": ["Offer {n}", "العرض {n}"],
  "Affiché {m}": ["Shown {m}", "المعروض {m}"],
  "frais ajoutés {m}": ["added fees {m}", "الرسوم المضافة {m}"],
  "(bagages et sièges comptés {n} fois)": ["(bags and seats counted {n} times)", "(الأمتعة والمقاعد محسوبة {n} مرات)"],
  "converti à 1 {de} = {taux} {vers}": ["converted at 1 {de} = {taux} {vers}", "محوّل بسعر 1 {de} = {taux} {vers}"],
  "bagages non renseignés": ["bags not filled in", "الأمتعة غير محددة"],
  "Un montant est illisible, son offre n'est pas classée : écrivez par exemple 1250 ou 1250,50.": ["One amount cannot be read, so its offer is not ranked: write for example 1250 or 1250.50.", "أحد المبالغ غير مقروء، فلم يُرتَّب عرضه: اكتب مثلاً 1250 أو 1250,50."],
  "Indiquez le taux de change ({liste}) pour classer toutes les offres.": ["Enter the exchange rate ({liste}) to rank all offers.", "أدخل سعر الصرف ({liste}) لترتيب كل العروض."],
  "1 {de} en {vers}": ["1 {de} in {vers}", "1 {de} بـ{vers}"],
  "{nom} revient le moins cher : {m} de moins que {autre}.": ["{nom} is the cheapest: {m} less than {autre}.", "{nom} هو الأرخص: أقل بـ{m} من {autre}."],
  "{a} et {b} reviennent au même prix.": ["{a} and {b} cost the same.", "{a} و{b} لهما نفس السعر."],
  "{nom} affichait un prix plus bas, mais coûte plus cher avec les frais.": ["{nom} showed a lower price but costs more with fees.", "{nom} كان يعرض سعراً أقل، لكنه أغلى مع الرسوم."],
  "Les bagages ne sont pas renseignés partout : vérifiez-les avant de choisir.": ["Bags are not filled in everywhere: check them before choosing.", "الأمتعة غير محددة في كل العروض: تأكد منها قبل الاختيار."],
  "Calcul pour {voyageurs} et {trajets}, d'après votre saisie.": ["Calculated for {voyageurs} and {trajets}, from what you entered.", "حسب ما أدخلته · {voyageurs} · {trajets}"],
  "Choisissez une ville dans la liste ou tapez son code à 3 lettres.": ["Choose a city from the list or type its 3-letter code.", "اختر مدينة من القائمة أو اكتب رمزها المكوّن من 3 أحرف."],
  "Le départ et la destination sont identiques.": ["Departure and destination are the same.", "المغادرة والوجهة متطابقتان."],
  "Choisissez une date à venir.": ["Choose a future date.", "اختر تاريخاً قادماً."],
  "Choisissez une date aller à venir.": ["Choose a future departure date.", "اختر تاريخ ذهاب قادماً."],
  "La date doit suivre celle du vol précédent.": ["The date must come after the previous flight.", "يجب أن يكون التاريخ بعد الرحلة السابقة."],
  "La date retour doit suivre la date aller.": ["The return date must come after the departure date.", "يجب أن يكون تاريخ العودة بعد تاريخ الذهاب."],
  "Choisissez l'âge de chaque enfant.": ["Choose the age of each child.", "حدّد عمر كل طفل."],
  "Vol {n} : {message}": ["Flight {n}: {message}", "الرحلة {n}: {message}"],
  "Trajet multi-destinations": ["Multi-city trip", "رحلة متعددة الوجهات"],
  "Tous vos vols en une seule recherche": ["All your flights in one search", "كل رحلاتك في بحث واحد"],
  "Ou chercher vol par vol, en billets séparés": ["Or search flight by flight, on separate tickets", "أو ابحث عن كل رحلة على حدة، بتذاكر منفصلة"],
  "Google Flights s'ouvre avec tous vos vols déjà remplis. Les prix s'y affichent.": ["Google Flights opens with all your flights already filled in. Prices are shown there.", "يفتح Google Flights وكل رحلاتك معبأة، وتظهر الأسعار هناك."],
  "Billet unique, tous les vols préremplis": ["Single ticket, all flights prefilled", "تذكرة واحدة، كل الرحلات معبأة"],
  "Vol {n} : {de} {fleche} {vers} le {date}": ["Flight {n}: {de} {fleche} {vers} on {date}", "الرحلة {n}: {de} {fleche} {vers} يوم {date}"],
  "Trajet et dates préremplis · vérifiez les voyageurs": ["Route and dates prefilled · check the travellers", "المسار والتواريخ معبأة · تأكد من المسافرين"],
  "Trajet, dates et voyageurs préremplis": ["Route, dates and travellers prefilled", "المسار والتواريخ والمسافرون معبؤون"],
  "Recherche déjà remplie": ["Search already filled in", "البحث معبأ مسبقاً"],
  "aller {date}": ["out {date}", "الذهاب {date}"],
  "retour {date}": ["back {date}", "العودة {date}"],
  "Trajet copié": ["Trip copied", "تم نسخ الرحلة"],
  "Texte sélectionné : copiez-le": ["Text selected: copy it", "النص محدد: انسخه"],
  "Maroc": ["Morocco", "المغرب"],
  "Langue": ["Language", "اللغة"],
  " ({n} voyageurs)": [" ({n} travellers)", " ({n} مسافرين)"],
  "enfant : {ages} ans": ["child aged {ages}", "عمر الطفل: {ages}"],
  "enfants : {ages} ans": ["children aged {ages}", "أعمار الأطفال: {ages}"],
  "Idées de trajets": ["Trip ideas", "أفكار رحلات"],
  "Touchez une carte : le trajet se remplit, il reste les dates.": ["Tap a card: the route fills in, only the dates are left.", "اضغط على بطاقة: يُملأ المسار ولا يبقى إلا التواريخ."],
  "Le vrai prix, en trois étapes": ["The real price in three steps", "السعر الحقيقي في ثلاث خطوات"],
  "Saisissez votre trajet": ["Enter your trip", "أدخل رحلتك"],
  "Une seule fois, pour tous les voyageurs.": ["Just once, for every traveller.", "مرة واحدة لجميع المسافرين."],
  "Ouvrez les sites de prix": ["Open the price sites", "افتح مواقع الأسعار"],
  "Comparateurs et compagnies, à un clic.": ["Comparison sites and airlines, one click away.", "مواقع المقارنة وشركات الطيران بنقرة واحدة."],
  "Comparez le coût réel": ["Compare the real cost", "قارن التكلفة الحقيقية"],
  "Notez les offres vues, avec bagages et frais.": ["Note the offers you saw, with bags and fees.", "سجّل العروض التي رأيتها مع الأمتعة والرسوم."],
  "Vrai prix": ["Real price", "السعر الحقيقي"],
  "Comparer mes billets": ["Compare my tickets", "قارن تذاكري"]
};

const cleTexte = s => s.replace(/\s+/g, " ").trim();
const PAR_CLE = new Map(Object.entries(TRADUCTIONS).map(([fr, autres]) => [cleTexte(fr), autres]));
function traduction(texte){
  return LANGUE === "fr" ? null : PAR_CLE.get(cleTexte(texte))?.[LANGUE === "en" ? 0 : 1] ?? null;
}
// t("Vol {n}", {n: 2}) : texte dans la langue choisie, valeurs insérées.
function t(texte, valeurs = {}){
  const autre = traduction(texte);
  const modele = autre === null ? texte : texte.match(/^\s*/)[0] + autre.trim() + texte.match(/\s*$/)[0];
  return modele.replace(/\{(\w+)\}/g, (m, c) => valeurs[c] ?? m);
}
// « 2 voyageurs ». En arabe, la forme « المسافرون: 2 » évite les accords du pluriel.
const MOTS = {
  voyageur: {fr: ["voyageur", "voyageurs"], en: ["traveller", "travellers"], ar: "المسافرون: "},
  trajet: {fr: ["trajet", "trajets"], en: ["journey", "journeys"], ar: "الرحلات: "},
  adulte: {fr: ["adulte", "adultes"], en: ["adult", "adults"], ar: "البالغون: "}
};
function compte(n, mot){
  const formes = MOTS[mot][LANGUE];
  return typeof formes === "string" ? formes + n : `${n} ${formes[n > 1 ? 1 : 0]}`;
}

// Noms de villes en anglais (quand ils diffèrent du français) et en arabe, par code.
const lireNoms = s => Object.fromEntries(s.split(",").map(x => x.split(":").reverse()));
const NOMS_EN = lireNoms("Bejaia:BJA,Setif:QSF,Marrakesh:RAK,Tangier:TNG,Fez:FEZ,Laayoune:EUN,Al Hoceima:AHU,Tetouan:TTU,Basel-Mulhouse:BSL,Reunion:RUN,Noumea:NOU,Brussels:BRU,Brussels Charleroi:CRL,Barcelona:BCN,Valencia:VLC,Seville:SVQ,Palma de Mallorca:PMI,Tenerife South:TFS,Gran Canaria:LPA,Lisbon:LIS,Madeira:FNC,Rome:FCO,Milan:MIL,Venice:VCE,Naples:NAP,Bologna:BLQ,Turin:TRN,Florence:FLR,Pisa:PSA,Catania:CTA,Palermo:PMO,London:LON,Edinburgh:EDI,Frankfurt:FRA,Munich:MUC,Cologne:CGN,Hamburg:HAM,Hanover:HAJ,Geneva:GVA,Vienna:VIE,Copenhagen:CPH,Warsaw:WAW,Krakow:KRK,Bucharest:OTP,Athens:ATH,Thessaloniki:SKG,Heraklion:HER,Malta:MLA,Moscow Sheremetyevo:SVO,Dubai:DXB,Sharjah:SHJ,Ras al Khaimah:RKT,Jeddah:JED,Medina:MED,Riyadh:RUH,Taif:TIF,Tabuk:TUU,Muscat:MCT,Kuwait City:KWI,Beirut:BEY,Baghdad:BGW,Basra:BSR,Damascus:DAM,Tehran:IKA,Cairo:CAI,Alexandria:HBE,Luxor:LXR,Aswan:ASW,Sharm el-Sheikh:SSH,Algiers:ALG,Cape Town:CPT,Mauritius:MRU,Addis Ababa:ADD,Dar es Salaam:DAR,Montreal:YUL,Quebec City:YQB,Havana:HAV,Mexico City:MEX,Singapore:SIN,Manila:MNL,Ho Chi Minh City:SGN,Hanoi:HAN,Beijing:PEK,Guangzhou:CAN,Seoul:ICN,Mumbai:BOM,Chennai:MAA,Kolkata:CCU,Kathmandu:KTM,Dhaka:DAC,Tbilisi:TBS,Yerevan:EVN,Baku:GYD,Tashkent:TAS,Samarkand:SKD");
const NOMS_AR = lireNoms("بجاية:BJA,عنابة:AAE,تلمسان:TLM,سطيف:QSF,المنستير:MIR,باتنة:BLJ,بسكرة:BSK,صفاقس:SFA,توزر:TOE,طبرقة:TBJ,النفيضة:NBE,الدار البيضاء:CMN,مراكش:RAK,أكادير:AGA,طنجة:TNG,الرباط:RBA,فاس:FEZ,الناظور:NDR,وجدة:OUD,الصويرة:ESU,ورزازات:OZZ,الداخلة:VIL,العيون:EUN,الحسيمة:AHU,الرشيدية:ERH,بني ملال:BEM,تطوان:TTU,كلميم:GLN,زاكورة:OZG,باريس:PAR,باريس شارل ديغول:CDG,باريس أورلي:ORY,ليون:LYS,مرسيليا:MRS,تولوز:TLS,بوردو:BOD,نيس:NCE,نانت:NTE,ليل:LIL,باريس بوفيه:BVA,مونبلييه:MPL,ستراسبورغ:SXB,بروكسل:BRU,بروكسل شارلروا:CRL,أمستردام:AMS,مدريد:MAD,برشلونة:BCN,مالقة:AGP,فالنسيا:VLC,إشبيلية:SVQ,لشبونة:LIS,بورتو:OPO,روما:FCO,ميلانو:MIL,البندقية:VCE,نابولي:NAP,بولونيا:BLQ,تورينو:TRN,لندن:LON,مانشستر:MAN,دبلن:DUB,فرانكفورت:FRA,برلين:BER,ميونخ:MUC,دوسلدورف:DUS,جنيف:GVA,زيورخ:ZRH,فيينا:VIE,أثينا:ATH,موسكو:SVO,إسطنبول:IST,إسطنبول صبيحة كوكجن:SAW,أنطاليا:AYT,أنقرة:ESB,دبي:DXB,أبوظبي:AUH,الشارقة:SHJ,رأس الخيمة:RKT,الدوحة:DOH,جدة:JED,المدينة المنورة:MED,الرياض:RUH,الدمام:DMM,الطائف:TIF,تبوك:TUU,أبها:AHB,ينبع:YNB,مسقط:MCT,صلالة:SLL,صحار:OHS,الكويت:KWI,المنامة:BAH,بيروت:BEY,عمّان:AMM,العقبة:AQJ,بغداد:BGW,أربيل:EBL,البصرة:BSR,دمشق:DAM,طهران:IKA,القاهرة:CAI,الإسكندرية:HBE,الأقصر:LXR,أسوان:ASW,الغردقة:HRG,شرم الشيخ:SSH,مرسى علم:RMF,تونس:TUN,جربة:DJE,الجزائر:ALG,وهران:ORN,قسنطينة:CZL,طرابلس:MJI,بنغازي:BEN,نواكشوط:NKC,داكار:DSS,أبيدجان:ABJ,جيبوتي:JIB,مونتريال:YUL,تورنتو:YYZ,نيويورك:JFK,واشنطن:IAD,كوالالمبور:KUL,بانكوك:BKK,سنغافورة:SIN,جاكرتا:CGK,بكين:PEK,طوكيو ناريتا:NRT,دلهي:DEL,مومباي:BOM,إسلام آباد:ISB");

// Les liens de langue gardent le trajet demandé dans l'adresse (de, vers, calcul).
function reglerLangues(){
  document.querySelectorAll("[data-langue]").forEach(a => {
    const demande = new URLSearchParams(location.search);
    demande.delete("lang");
    if (a.dataset.langue === "fr") demande.set("lang", "fr");
    const suite = demande.toString();
    a.href = a.getAttribute("href").split("?")[0] + (suite ? "?" + suite : "");
  });
}
