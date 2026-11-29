/* =====================================================================
   CONFIG — the only block you edit to put this site live.
   ===================================================================== */
var CONFIG = {

  /* Contact form. Get a free key at web3forms.com (30 seconds, no account).
     While this is empty the form is REPLACED by WhatsApp + email, so a
     visitor is never handed a form that silently fails. */
  web3formsKey: "93cfe86d-241c-46a3-8a6a-00c232220ce1"
};

/* ── floating WhatsApp: appears once the hero is behind you ──────── */
(function(){
  var fab=document.getElementById("waFab");
  if(!fab)return;
  function upd(){fab.classList.toggle("in",window.scrollY>420)}
  upd();
  window.addEventListener("scroll",upd,{passive:true});
  window.addEventListener("load",upd);
  window.addEventListener("hashchange",upd);
})();

/* ── header shadow ───────────────────────────────────────────────── */
(function(){
  var h=document.getElementById("siteHeader");
  function s(){h.classList.toggle("scrolled",window.scrollY>8)}
  s();
  window.addEventListener("scroll",s,{passive:true});
  window.addEventListener("load",s);
  window.addEventListener("hashchange",s);
})();

/* ── mobile nav ──────────────────────────────────────────────────── */
(function(){
  var tog=document.getElementById("navToggle"),menu=document.getElementById("navMenu");
  if(!tog||!menu)return;
  tog.addEventListener("click",function(){
    var o=document.body.classList.toggle("nav-open");
    tog.setAttribute("aria-expanded",o?"true":"false");
  });
  menu.addEventListener("click",function(e){
    if(e.target.closest("a")){document.body.classList.remove("nav-open");tog.setAttribute("aria-expanded","false")}
  });
})();

/* ── scrollspy ───────────────────────────────────────────────────── */
(function(){
  var links=[].slice.call(document.querySelectorAll('.nav a[href^="#"], .svc-index a[href^="#"]'));
  var pairs=links.map(function(l){
    var t=document.querySelector(l.getAttribute("href"));
    return t?{link:l,target:t}:null;
  }).filter(Boolean);
  if(!pairs.length)return;
  function upd(){
    var y=window.scrollY+140,cur=null;
    pairs.forEach(function(p){
      var top=p.target.getBoundingClientRect().top+window.scrollY;
      if(top<=y)cur=p.target;
    });
    pairs.forEach(function(p){p.link.classList.toggle("active",cur&&p.link.getAttribute("href")==="#"+cur.id)});
  }
  upd();window.addEventListener("scroll",upd,{passive:true});
  window.addEventListener("load",upd);
})();

/* ── contact form: works, or gets out of the way ─────────────────── */
(function(){
  var form=document.getElementById("leadForm"),card=document.getElementById("formCard");
  if(!form||!card)return;
  var key=(CONFIG.web3formsKey||"").trim();

  function isNL(){return document.documentElement.getAttribute("data-lang")==="nl"}

  /* No key configured: never show a form that cannot deliver. */
  if(key.length<10||/REPLACE|YOUR_/i.test(key)){
    card.innerHTML=
      '<div class="fallback">'
      +'<h3 style="font-size:1.5rem;margin-bottom:.45em" data-i18n="fb.h">Reach us directly</h3>'
      +'<p data-i18n="fb.p">WhatsApp is the quickest way to get an answer from us, usually the same day. Email works just as well if you would rather write it all out.</p>'
      +'<div class="fb-row">'
      +'<a class="btn btn-wa" href="https://wa.me/5978174543?text=Hi%20Intellect%20Core%2C%20I%27d%20like%20to%20talk%20about%20a%20project" target="_blank" rel="noopener">WhatsApp</a>'
      +'<a class="btn btn-ghost" href="mailto:hello@intellectcore.net">hello@intellectcore.net</a>'
      +'</div></div>';
    if(window.__applyLang)window.__applyLang(document.documentElement.getAttribute("data-lang")||"en");
    return;
  }

  document.getElementById("w3fKey").value=key;
  var ok=document.getElementById("formOk"),err=document.getElementById("formErr"),btn=document.getElementById("sbtn");
  var lbl=btn.querySelector("[data-i18n]");
  form.addEventListener("submit",function(e){
    e.preventDefault();
    if(!form.checkValidity()){form.reportValidity();return}
    ok.classList.remove("show");err.classList.remove("show");
    var prev=lbl.textContent;
    btn.disabled=true;lbl.textContent=isNL()?"Versturen…":"Sending…";
    fetch(form.action,{method:"POST",headers:{Accept:"application/json"},body:new FormData(form)})
      .then(function(r){return r.json().then(function(d){return r.ok&&d.success})})
      .then(function(good){
        btn.disabled=false;lbl.textContent=prev;
        if(good){form.reset();ok.classList.add("show")}else{err.classList.add("show")}
      })
      .catch(function(){btn.disabled=false;lbl.textContent=prev;err.classList.add("show")});
  });
})();

/* ── EN / NL ─────────────────────────────────────────────────────── */
(function(){
  var NL={
    "skip":"Naar de inhoud",
    "nav.home":"Home","nav.services":"Diensten","nav.insights":"Inzichten","nav.about":"Over ons","nav.book":"Boek een gratis gesprek",
    "nav.menu":"Menu","nav.plan":"Plan een gesprek",
    "nav.work":"Werk","nav.products":"Producten","nav.approach":"Aanpak","nav.contact":"Contact","nav.quote":"Vraag een offerte","fab":"WhatsApp ons",

    /* home — quiet layout (q-*) */
    "qh.h1":"Slimmer werken begint bij het <span class=\"mark\">juiste systeem.</span>",
    "qh.figalt":"Werk dat met de hand binnenkomt via e-mail, pdf&rsquo;s en spreadsheets, samenkomt in één systeem dat het grootboek en een dashboard voedt",
    "qh.lead":"Intellect Core ontwikkelt slimme digitale oplossingen voor het werk dat uw team nog met de hand doet: procesoptimalisatie, maatwerksoftware en AI waar het echt helpt.",
    "qh.cta1":"Plan een gesprek","qh.cta2":"Bekijk onze diensten",
    "qh.b1":"Uw data blijft op uw eigen systemen",
    "qh.b2":"Prijs en planning vooraf afgesproken",
    "qh.b3":"Gedocumenteerd en overgedragen aan uw team",
    "qh.cap":"Intellect Core · hoe het werk loopt",
    "qh.chip":"Intake","qh.card":"Met de hand → één systeem",
    "dg.question":"VRAAG","dg.answer":"ANTWOORD + BRON","dg.retrieve":"OPHALEN","dg.cited":"MET BRON",
    "dg.sys":"UW SYSTEMEN","dg.docs":"UW DOCUMENTEN","dg.env":"DRAAIT IN UW OMGEVING",
    "dg.fields":"3 VELDEN · 1 TER CONTROLE","dg.q1":"WELKE KLANTEN BETAALDEN TE LAAT IN Q1?",
    "dg.dayslate":"DAGEN TE LAAT","dg.r1":"N.V. ATLAS · 14 DAGEN","dg.r2":"DELTA B.V. · 9 DAGEN","dg.r3":"KROON N.V. · 6 DAGEN","dg.photo":"FOTO","dg.yes":"JA","dg.date":"DATUM","dg.amount":"BEDRAG",

    "qi.label":"AI-diensten &amp; procesoptimalisatie",
    "qi.h2":"Oplossingen die werken in uw bedrijf, met of zonder AI.",
    "qi.p1":"Wat de meeste teams ophoudt is geen gebrek aan AI. Het is werk dat met de hand heen en weer gaat tussen mensen, spreadsheets en systemen die nooit aan elkaar zijn geknoopt.",
    "qi.p2":"Daarom beginnen wij bij het werk zelf. Wij brengen in kaart hoe het werkelijk loopt en kiezen dan de eenvoudigste oplossing die het verhelpt: een scherper proces, software die eromheen is gebouwd, of AI waar die zich echt terugbetaalt.",
    "qi.j1":"Procesoptimalisatie","qi.j2":"Onze aanpak","qi.j3":"AI waar het helpt","qi.j4":"Wat wij leveren",

    "qp.label":"Procesoptimalisatie",
    "qp.h2":"Procesoptimalisatie en automatisering.",
    "qp.lead":"Minder handmatige stappen, minder overdrachten, minder dingen die tussen wal en schip vallen. Gebouwd op de systemen die u al gebruikt.",
    "qp.b1":"Wij brengen in kaart hoe het werk echt loopt, niet hoe de procedure zegt dat het hoort",
    "qp.b2":"Terugkerende stappen overgenomen door software, met mensen in de beslissingen",
    "qp.b3":"Sluit aan op de software en werkwijzen die u al heeft",
    "qp.b4":"Eerst een eerlijk antwoord: soms is de oplossing een proces, geen project",
    "qp.b5":"Prijs en planning afgesproken vóór er één regel code wordt geschreven",
    "qp.b6":"Groeit mee met uw organisatie, gedocumenteerd zodat uw team de regie houdt",
    "qp.cap":"Het werk in kaart, voordat er iets gebouwd wordt",
    "qp.figalt":"Een werkstroom in kaart gebracht als stappen met een beslispunt, waarbij de herhalende tak door software wordt overgenomen",
    "qai.figalt":"Uw systemen en uw documenten aan weerszijden van een assistent die in uw eigen omgeving draait en het document noemt waaruit hij antwoordt",
    "qa.out":"U krijgt",
    "qa1.o":"Uw huidige werkwijze, vastgelegd en afgestemd",
    "qa2.o":"Eén pagina met de scope, de prijs en de datum",
    "qa3.o":"Elke week iets werkends om te proberen",
    "qa4.o":"De code, de documentatie en een jaar ondersteuning",
    "qd1.a":"FLOW","qd2.a":"GEBOUWD","qd3.a":"BRON","qd4.a":"GEKOPPELD",

    "qa.label":"Onze aanpak","qa.h2":"Vier stappen. In het open.",
    "qa.deck":"U werkt direct met de persoon die uw systeem bouwt. Wekelijkse voortgang die u kunt zien, geen black box.",
    "qa1.h":"Analyse &amp; intake",
    "qa1.p":"Wij zitten bij het team dat het werk doet en schrijven op hoe het vandaag werkelijk verloopt.",
    "qa2.h":"Ontwerp &amp; afspraak",
    "qa2.p":"Een plan op één pagina: wat er gebouwd wordt, wat het kost, hoe lang het duurt. Afgesproken voordat we beginnen.",
    "qa3.h":"Bouwen &amp; testen",
    "qa3.p":"Korte cycli op uw eigen data, elke week iets zichtbaars en uw team test onderweg mee.",
    "qa4.h":"Oplevering &amp; nazorg",
    "qa4.p":"Gedocumenteerd, overgedragen, en wij blijven bereikbaar het jaar na livegang.",

    "qai.label":"AI waar het helpt",
    "qai.h2":"AI verantwoord toegepast, op uw eigen data.",
    "qai.p":"Wij pakken AI er alleen bij als die duidelijk beter is dan het alternatief. Doen wij dat, dan draait het op uw eigen documenten en data, in een omgeving die u beheert, en noemt het systeem zijn bron zodat niemand een antwoord op goed vertrouwen hoeft aan te nemen.",
    "qai.q":"Geen bedrijfsdata die weglekt naar het model van een ander, en geen antwoord dat u niet kunt terugleiden naar een document.",
    "qai.qc":"Aryan Tikai · oprichter, Intellect Core",
    "qai.t1h":"Uw data blijft van u",
    "qai.t1p":"Draait in uw eigen omgeving of op hosting die u goedkeurt. Niets wordt gebruikt om het model van een ander te trainen.",
    "qai.t2h":"Elk antwoord heeft een bron",
    "qai.t2p":"Assistenten antwoorden alleen uit uw eigen documenten en noemen het bestand waar het uit komt.",
    "qai.t3h":"Er blijft een mens bij",
    "qai.t3p":"Alles waarover het systeem twijfelt wordt gemarkeerd voor een mens in plaats van gegokt.",

    "qd.label":"Wat wij leveren","qd.h2":"Vier soorten werk.",
    "qd.deck":"De meeste projecten lopen door twee of drie hiervan. Wij beginnen bij het probleem, niet bij een vaste stack.",
    "qd.more":"Lees meer →",
    "qd1.tag":"Proces","qd1.h":"Procesautomatisering",
    "qd1.p":"Afschriften, facturen en binnenkomende e-mail gelezen, gesorteerd en doorgezet. Goedkeuringsstromen die over systemen lopen in plaats van door mailboxen.",
    "qd2.tag":"Software","qd2.h":"Maatwerksoftware &amp; platformen",
    "qd2.p":"Operationele platformen, werkordersystemen, webapps en volledige SaaS-producten, gebouwd rond hoe uw bedrijf werkelijk werkt.",
    "qd3.tag":"AI","qd3.h":"AI-assistenten &amp; extractie",
    "qd3.p":"Assistenten op uw eigen documenten, extractie afgestemd op uw eigen formulieren, en beslisondersteuning die uw bedrijfsregels volgt.",
    "qd4.tag":"Inzicht","qd4.h":"Data, koppelingen &amp; dashboards",
    "qd4.p":"Koppelingen met CRM, ERP, betalingen en berichtendiensten, met dashboards op datastromen die u echt kunt vertrouwen.",
    "qd.l1":"Alle diensten en recente projecten","qd.l2":"Lees onze inzichten",

    "qt.label":"Waarom klanten ons vertrouwen",
    "qt.h2":"Een klein bureau, dat open werkt.",
    "qt.deck":"Geen accountmanagers, geen juniors die op uw project leren. U werkt rechtstreeks met degene die uw systeem bouwt — en alles wat we afspreken staat op papier voordat we beginnen.",
    "qt1.h":"U werkt met de oprichter",
    "qt1.p":"Aryan Tikai voert het gesprek, schrijft het plan en bouwt het systeem. De persoon die u op dag één spreekt, is dezelfde bij livegang.",
    "qt2.h":"Prijs en planning vooraf vast",
    "qt2.p":"Één pagina, afgesproken voordat er een regel code is geschreven: wat er wordt gebouwd, wat het kost, wanneer het klaar is. Geen uurtjes-verrassingen halverwege.",
    "qt3.h":"Uw data blijft onder uw controle",
    "qt3.p":"Systemen draaien in uw eigen omgeving of een hostingopzet die u goedkeurt. We werken volgens AVG-principes en houden de EU AI Act in de gaten, zodat naleving is ingebouwd in plaats van er achteraf bij geplakt.",
    "qt4.h":"Gedocumenteerd, overgedragen, geen lock-in",
    "qt4.p":"U krijgt de code, de documentatie en een team dat weet hoe het werkt. Wilt u ooit zonder ons verder, dan kan dat.",
    "qt.f1k":"Gevestigd in",
    "qt.f1v":"Paramaribo, Suriname · wereldwijd actief",
    "qt.f2k":"Bereikbaar",
    "qt.f2v":"Rechtstreeks, via WhatsApp of e-mail — en nog een jaar na livegang",
    "qt.f3k":"Eerste stap",
    "qt.f3v":"Een gratis quickscan, met een eerlijk antwoord of automatiseren überhaupt loont",

    "qr.h3":"Klaar om het werk eenvoudiger te maken?",
    "qr.p":"Vertel ons wat uw team tijd kost. Wij zeggen eerlijk of het de moeite waard is om te automatiseren, en wat het zou vragen.",
    "qr.cta1":"Plan een gesprek","qr.cta2":"Over ons",

    "hero.label":"Paramaribo, Suriname · wereldwijd actief",
    "hero.h1a":"Wij denken eerst,",
    "hero.h1b":"daarna bouwen we",
    "cap.auto":"Procesautomatisering",
    "cap.doc":"Documentextractie",
    "cap.ai":"AI-assistenten",
    "cap.int":"Integraties",
    "cap.dash":"Dashboards",
    "cap.apps":"Web &amp; apps",
    "hero.lead":"Maatwerksoftware en AI voor het werk dat uw team nog met de hand doet.",
    "hero.cta1":"Boek een gratis gesprek","hero.cta2":"Bekijk wat wij bouwen",
    "hero.note":"Eerste gesprek is gratis, en het is een gesprek, geen verkooppraatje.",
    "ix.1":"Procesautomatisering","ix.2":"Document- &amp; data-extractie","ix.3":"AI-assistenten",
    "ix.4":"Operationele platformen","ix.5":"Integraties","ix.6":"Dashboards",

    "work.label":"Geselecteerd werk",
    "work.h2":"Drie problemen, en wat wij ervoor bouwden.",
    "work.deck":"Klantnamen blijven op afspraak achterwege. Alles wat hier staat draait vandaag in productie. Vraag om een rondleiding op echte data, dan laten wij het systeem zien in plaats van een slide.",
    "lbl.before":"De situatie","lbl.built":"Wat wij bouwden",
    "d1.bar":"Bankafschrift importeren",
    "d1.s1":"1 · Ruwe uitdraai van de bank",
    "d1.s2":"2 · Gesorteerd, ingedeeld, grootboekklaar",
    "d1.btn":"Start demo",
    "d1.hint":"Illustratieve data. Echte bestanden blijven op uw eigen systemen.",
    "d2.bar":"Contractassistent",
    "d2.btn":"Stel een vraag",
    "d2.hint":"Antwoorden komen alleen uit uw eigen documenten, met bronvermelding.",
    "d3.bar":"Bonnen · mobiel",
    "d3.btn":"Stuur een bon",
    "d3.hint":"Er wordt niets opgeslagen tot iemand op ja tikt.",

    "c1.sector":"Financiën &amp; administratie",
    "c1.h3":"Bankafschriften die zichzelf verwerken",
    "c1.before":"Drie banken, drie valuta, drie exportformaten. Elke maand typte het financiële team de afschriftregels met de hand over in het grootboek, en elke maand gingen er een paar regels verkeerd die daarna uitgezocht moesten worden.",
    "c1.built":"Een parser die alle drie de formaten leest, elke regel indeelt volgens het rekeningschema, alles waarover twijfel bestaat markeert voor controle, en een grootboekklaar bestand oplevert. Eén upload, één controleronde, klaar.",

    "c2.sector":"Juridisch &amp; compliance",
    "c2.h3":"Een contractarchief waaraan u vragen kunt stellen",
    "c2.before":"Honderden contracten in mappen. Eén clausule vinden betekende bestanden één voor één openen en hopen dat iemand nog wist in welke overeenkomst het stond.",
    "c2.built":"Automatische extractie van partijen, data, bedragen en verlengingstermijnen uit elk contract, naar een doorzoekbare bibliotheek. Vraag in gewone taal om een clausule en krijg de clausule plus het document waar die uit komt.",

    "c3.sector":"Retail, horeca &amp; ambacht",
    "c3.h3":"De schoenendoos met bonnen, leeg",
    "c3.before":"Bonnen stapelen zich op in een la tot het einde van het kwartaal, waarna iemand er dagen aan kwijt is om alles over te typen. Vervaagde bonnen worden gegokt, sommige komen er nooit in, en de btw die teruggevraagd had kunnen worden verdwijnt stilletjes.",
    "c3.built":"Fotografeer de bon ter plekke. De AI leest de leverancier, datum, bedrag, btw en categorie, en vraagt u om te bevestigen voordat er iets wordt opgeslagen. De foto blijft bewaard als bewijs, en de boekhouder krijgt één Excel-bestand met een tabblad per categorie. Personeel kan bonnen toevoegen zonder bij de rest van de boeken te kunnen.",

    "prod.label":"Onze producten",
    "prod.h2":"Kant-en-klare tools, op uw eigen data.",
    "prod.deck":"Drie producten die wij al bouwden, aanscherpen en nu in productie draaien. Past er één bij uw werk, dan slaat u het grootste deel van de bouwtijd over. Elke productkaart opent een live demo die u direct kunt uitproberen.",
    "p1.tag":"Documentextractie","p1.h3":"Core Parse",
    "p1.p":"Leest pdf-bestanden, scans en e-mailbijlagen en levert schone, gestructureerde data waar uw systemen mee verder kunnen. Geen sjablonen, geen handmatige invoer, in minuten klaar.",
    "p1.more":"Probeer de demo →",
    "p2.tag":"Vraag uw data","p2.h3":"Core Insight",
    "p2.p":"Een AI-analist voor uw spreadsheets en databases. Stel uw vraag in gewone taal en krijg antwoorden, analyses, duplicaatchecks en aanbevelingen in seconden.",
    "p2.more":"Probeer de demo →",
    "p3.tag":"Bonnen naar grootboek","p3.h3":"Core Bonnen",
    "p3.p":"Fotografeer de bon, de AI leest leverancier, datum, bedrag, btw en categorie, en u bevestigt voor er iets wordt opgeslagen. Aan het einde van de maand één Excel-bestand voor de boekhouder, per categorie.",
    "p3.more":"Vraag toegang aan →",
    "prod.note":"Elk product wordt op uw eigen data en in uw eigen account opgezet. Niets gedeeld, niets buiten uw omgeving.",

    "ov.label":"Wat wij bouwen","ov.h2":"Drie soorten werk.",
    "ov.deck":"Wij beginnen bij het probleem, niet bij een vaste stack. Korte versie hieronder, de volledige uitwerking staat op de dienstenpagina.",
    "ov.more":"Zie wat mogelijk is →",
    "ov1.h3":"Data-automatisering",
    "ov1.p":"Afschriften en facturen ingelezen in het grootboek. E-mail omgezet in taken. Goedkeuringsstromen over systemen heen.",
    "ov2.h3":"AI-systemen",
    "ov2.p":"Extractie op uw eigen formulieren. Assistenten die alleen op uw eigen documenten antwoorden. Beslisondersteuning op uw bedrijfsregels.",
    "ov3.h3":"Platformen &amp; SaaS",
    "ov3.p":"Operationele platformen. Dashboards die u kunt vertrouwen. Koppelingen met CRM, ERP, betalingen en berichten. Volledige SaaS, van begin tot eind.",

    "rd.h3":"Klaar om over uw project te praten?",
    "rd.p":"Vertel ons wat uw team tijd kost. Wij zeggen eerlijk of het de moeite waard is om te automatiseren.",
    "rd.cta1":"Boek een gratis gesprek","rd.cta2":"Of bekijk onze inzichten",

    "pk.parse.n":"Core Parse","pk.parse.d":"Documentextractie",
    "pk.insight.n":"Core Insight","pk.insight.d":"Vraag uw data",
    "pk.bonnen.n":"Core Bonnen","pk.bonnen.d":"Bonnen naar grootboek",
    "pk.auto.n":"Procesoptimalisatie","pk.auto.d":"Workflow &amp; automatisering",
    "pk.ai.n":"AI-systeem","pk.ai.d":"Maatwerk AI-bouw",
    "pk.plat.n":"Platform / SaaS","pk.plat.d":"Webapp-bouw",

    "svc.label":"Maatwerk","svc.h2":"Past geen product? Dan bouwen wij het.",
    "svc.deck":"Wij verkopen geen vaste stack. Wij beginnen bij het probleem en kiezen de aanpak die erbij past, soms AI en vaak gewoon goed gebouwde software. Drie soorten werk lopen door het meeste van wat wij doen.",
    "s1.h3":"Data-automatisering",
    "s1.a":"Bankafschriften en facturen, gelezen en ingedeeld",
    "s1.b":"Data-extractie uit contracten en documenten",
    "s1.c":"Binnenkomende e-mail omgezet in toegewezen taken",
    "s1.d":"Goedkeuringsstromen die over systemen heen lopen",
    "s2.h3":"AI-systemen",
    "s2.a":"Extractie afgestemd op uw eigen formulieren en indelingen",
    "s2.b":"WhatsApp- en webassistenten op uw eigen documenten",
    "s2.c":"Beslisondersteuning op basis van uw bedrijfsregels",
    "s2.d":"Een AI-roadmap, geprioriteerd op wat zich het eerst terugbetaalt",
    "s3.h3":"Platformen (SaaS)",
    "s3.a":"Operationele platformen en werkordersystemen",
    "s3.b":"Dashboards op datastromen die u kunt vertrouwen",
    "s3.c":"Koppelingen met CRM, ERP, betalingen en berichtendiensten",
    "s3.d":"Webapps en volledige SaaS-producten, van begin tot eind",

    "ap.label":"Hoe wij werken","ap.h2":"Drie stappen. In het open.",
    "ap.deck":"U werkt direct met de persoon die uw systeem bouwt. Wekelijks, gedocumenteerd, geen black box.",
    "how1.h":"Begrijpen","how1.p":"We zitten bij uw team, brengen de echte flow in kaart en zeggen eerlijk of automatisering past.",
    "how2.h":"Bouwen","how2.p":"Korte cycli op uw eigen data. Elke week iets zichtbaars, kosten en planning vooraf afgesproken.",
    "how3.h":"Overdragen","how3.p":"Gedocumenteerd, overgedragen aan uw team, en we blijven een WhatsApp verwijderd het jaar daarna.",
    "ap.pill1":"Stap één","ap.pill2":"Stap twee","ap.pill3":"Stap drie","ap.pill4":"Stap vier","ap.pill5":"Stap vijf",
    "ap1.h3":"Eerste gesprek",
    "ap1.p":"Gratis en eerlijk verkennen. Is automatisering het verkeerde antwoord, dan zeggen wij dat vóór er een factuur uitgaat.",
    "ap2.h3":"Het werk in kaart brengen",
    "ap2.p":"Wij zitten bij het team dat het werk doet en schrijven op hoe het werkelijk verloopt.",
    "ap3.h3":"Ontwerpen &amp; afstemmen",
    "ap3.p":"Plan, kosten en planning afgesproken vóór er één regel code wordt geschreven.",
    "ap4.h3":"Bouwen in korte cycli",
    "ap4.p":"Elke week iets zichtbaars, getest op uw eigen data.",
    "ap5.h3":"Overdragen &amp; bereikbaar blijven",
    "ap5.p":"Gedocumenteerd, overgedragen aan uw team, en wij blijven één WhatsApp verwijderd.",
    "pact.k1":"Wat u krijgt",
    "pact.p1":"Direct contact met de persoon die uw systeem bouwt, wekelijkse voortgang die u kunt zien, en alles gedocumenteerd zodat uw team de regie houdt.",
    "pact.k2":"Wat wij vragen",
    "pact.p2":"Eén aanspreekpunt aan uw kant dat vragen kan beantwoorden en beslissingen kan nemen. Een half uur per week is meestal genoeg.",
    "pact.k3":"Wat van u blijft",
    "pact.p3":"Uw data, uw code, uw documentatie. Besluit u over een jaar naar een andere partij te gaan, dan kan dat. Wij verdienen liever de volgende opdracht dan dat wij de vorige vasthouden.",

    "sv.label":"AI-diensten &amp; procesoptimalisatie","sv.h2":"Diensten gebouwd rond uw werk.",
    "sv.deck":"Procesoptimalisatie, maatwerksoftware en AI, in zes overlappende werkgebieden. De meeste projecten liggen op het snijvlak van twee of drie ervan.",
    "sv.side":"Op deze pagina",
    "sv1.short":"Data-automatisering","sv1.tag1":"Workflow","sv1.tag2":"Back-office","sv1.h3":"Data-automatisering",
    "sv1.deck":"Het repeterende handmatige werk dat uw team de week uit vreet. Wij brengen de flow in kaart, bouwen het systeem dat het overneemt, en dragen het gedocumenteerd over zodat het na oplevering blijft draaien.",
    "sv1.a.h":"Afschriften &amp; facturen","sv1.a.p":"Bankafschriften, leveranciersfacturen en betaalbestanden ingelezen in het grootboek, ingedeeld en gemarkeerd waar het systeem twijfelt.",
    "sv1.b.h":"E-mail naar taken","sv1.b.p":"Binnenkomende e-mail gesorteerd, ingedeeld en omgezet in toegewezen taken in het systeem dat uw team al gebruikt, met het originele bericht als bijlage.",
    "sv2.short":"AI-systemen","sv2.tag1":"AI","sv2.tag2":"Assistenten","sv2.h3":"AI-systemen",
    "sv2.deck":"AI daar waar het zich terugverdient. Getraind of afgestemd op uw eigen data, binnen uw eigen omgeving, en altijd met de bron erbij zodat niets een black box is.",
    "sv2.a.h":"WhatsApp- &amp; webassistenten","sv2.a.p":"Antwoorden in gewone taal op vragen over uw eigen documenten en databases, met de bron aan elk antwoord gekoppeld.",
    "sv2.b.h":"Beslisondersteuning","sv2.b.p":"Regels en modellen die uw team helpen consistente beslissingen te nemen op terugkerende gevallen, zonder te verbergen hoe het antwoord tot stand kwam.",
    "sv3.short":"Documentextractie","sv3.tag1":"OCR","sv3.tag2":"Extractie","sv3.h3":"Document- &amp; data-extractie",
    "sv3.deck":"Pdf-bestanden, scans, foto's van bonnen, half-gestructureerde spreadsheets en e-mailbijlagen omgezet in schone, gestructureerde data waar uw systemen mee verder kunnen. Geen sjablonen om te onderhouden.",
    "sv3.a.h":"Contracten &amp; beleid","sv3.a.p":"Partijen, data, clausules, verlengingstermijnen en bedragen eruit gehaald in een doorzoekbare bibliotheek waar u in gewone taal aan kunt vragen.",
    "sv3.b.h":"Bonnen &amp; formulieren","sv3.b.p":"Foto's en scans omgezet in gestructureerde records voor de boekhouder, met de originele afbeelding bewaard als bewijs.",
    "sv4.short":"Platformen &amp; SaaS","sv4.tag1":"SaaS","sv4.tag2":"Volledig product","sv4.h3":"Platformen &amp; SaaS",
    "sv4.deck":"Een volledig werkend product, van begin tot eind gebouwd. Operationele software voor hoe uw bedrijf werkelijk draait, of een echte SaaS die u als eigen product kunt verkopen.",
    "sv4.a.h":"Operationele platformen","sv4.a.p":"Werkordersystemen, service- en dispatch-platformen, personeels- en voorraadtools op maat van hoe uw bedrijf werkelijk werkt.",
    "sv4.b.h":"Webapps &amp; SaaS","sv4.b.p":"Volledige productbouw met accounts, facturering, rechten en alles wat een moderne SaaS nodig heeft, geprijsd na een echt scoping-gesprek.",
    "sv5.short":"Integraties","sv5.tag1":"API","sv5.tag2":"Systemen","sv5.h3":"Integraties",
    "sv5.deck":"Twee systemen die met elkaar moeten praten maar het niet doen. Wij bouwen de brug, en zo dat de volgende wijziging aan één kant het niet breekt.",
    "sv5.a.h":"CRM, ERP, betalingen","sv5.a.p":"De tools die uw team al gebruikt aan elkaar knopen zodat een wijziging in de één ook in de andere verschijnt, zonder de copy-paste-ronde.",
    "sv5.b.h":"Berichten &amp; notificaties","sv5.b.p":"WhatsApp, e-mail en sms gekoppeld aan uw systemen zodat de juiste persoon op het juiste moment iets hoort, en geen minuut eerder.",
    "sv6.short":"Dashboards","sv6.tag1":"Rapportage","sv6.tag2":"Metrics","sv6.h3":"Dashboards",
    "sv6.deck":"Cijfers die u kunt vertrouwen, op één plek, die een mens ook kan uitleggen. Gebouwd op de datastromen die wij bij de automatiseringen en integraties hierboven neerzetten.",
    "sv6.a.h":"Operationele dashboards","sv6.a.p":"Live inzicht in wat er vandaag in uw bedrijf gebeurt, zodat de beslissingen in de vergadering van deze week niet op de cijfers van vorige maand worden gemaakt.",
    "sv6.b.h":"Directie-rapporten","sv6.b.p":"Korte, eerlijke rapporten voor de persoon die de cheques tekent: wat gaat omhoog, wat omlaag, en wat wij eraan doen.",

    "ins.label":"Inzichten","ins.h2":"Zie het werken.",
    "ins.deck":"Live demo&rsquo;s die u zelf kunt proberen, op illustratieve data. Geen inloggen, geen verkoopgesprek. Past er één bij wat u nodig heeft, dan plant u een gesprek.",
    "ins.t1.tag":"Documentextractie","ins.t1.h":"Core Parse",
    "ins.t1.p":"Upload een pdf, scan of e-mail. Zie het eruitkomen als schone, gestructureerde data.",
    "ins.t1.cta":"Probeer de live demo →",
    "ins.t2.tag":"Vraag uw data","ins.t2.h":"Core Insight",
    "ins.t2.p":"Laad een dataset, stel in gewone taal een vraag, zie het antwoord en de analyse.",
    "ins.t2.cta":"Probeer de live demo →",
    "ins.t3.tag":"Bonnen naar grootboek","ins.t3.h":"Core Bonnen",
    "ins.t3.p":"Stuur een foto van de bon op WhatsApp. De AI leest hem, u bevestigt, uw sheet is bij.",
    "ins.t3.cta":"Probeer het op WhatsApp →",
    "ins.note":"Demo's draaien op illustratieve data. Uw eigen bestanden verlaten uw systemen nooit.",

    "prj.recent":"Recente projecten",
    "prj.d1.sec":"Financiën","prj.d1.n":"Multi-valuta afschriftverwerking",
    "prj.d1.p":"Drie banken, drie valuta, drie formaten. Één upload levert een grootboekklaar bestand per periode.",
    "prj.d2.sec":"Financiën &amp; treasury","prj.d2.n":"Automatische wisselkoers-inleze",
    "prj.d2.p":"Centrale-bank-koersen worden meerdere keren per dag geschraapt en in een data lake gezet, zodat downstream-rapporten geen fixing missen.",
    "prj.d3.sec":"MKB back-office","prj.d3.n":"Bonnen naar grootboek via WhatsApp",
    "prj.d3.p":"Foto van de bon, AI leest hem uit, ondernemer tikt ja, en een live Excel of grootboek pikt het op. Geen schoenendoos.",

    "prj.a1.sec":"Energie · field ops","prj.a1.n":"Voice-assistent voor buitendienst",
    "prj.a1.p":"Handsfree assistent die vragen beantwoordt uit interne handboeken en inspectienotities logt terwijl de technicus doorwerkt.",
    "prj.a2.sec":"Enterprise","prj.a2.n":"Bedrijfsassistent op interne documenten",
    "prj.a2.p":"Medewerkers stellen vragen in gewone taal, krijgen antwoord dat alleen uit eigen beleid en bestanden komt, met bronvermelding.",
    "prj.a3.sec":"Veiligheid &amp; HSE","prj.a3.n":"AI-ondersteund incidentrapport",
    "prj.a3.p":"Een geleide meldflow die een korte stemmemo of een formulier omzet in een volledig, gestructureerd incidentrapport voor de veiligheidsdienst.",

    "prj.e1.sec":"Juridisch &amp; compliance","prj.e1.n":"Contractmetadata &amp; clausule-zoek",
    "prj.e1.p":"Partijen, data, verlengingstermijnen en clausules uit een map met pdf-bestanden in een bibliotheek die in gewone taal antwoorden geeft.",
    "prj.e2.sec":"Beleidsbibliotheek","prj.e2.n":"Vraag-uw-beleid RAG-zoek",
    "prj.e2.p":"Beleidsdocumenten geïndexeerd en doorzoekbaar in gewone taal, met de exacte alinea en het document erbij vermeld op elk antwoord.",
    "prj.e3.sec":"Documentbeheer","prj.e3.n":"PDF's naar systeem-metadata",
    "prj.e3.p":"Geüploade pdf's worden geocr'd, sleutel-velden er met AI uitgehaald en teruggeschreven als metadata-kolommen op het bronsysteem.",

    "prj.p1.sec":"Facility services","prj.p1.n":"Werkorder-platform",
    "prj.p1.p":"Een volledig operationeel platform voor een servicebedrijf: intake, dispatch, technicus-mobiel, afmelden, factureren en dashboards, in één.",
    "prj.p2.sec":"Enterprise kennis","prj.p2.n":"Gestructureerde kennisbank",
    "prj.p2.p":"Een gecureerde, doorzoekbare kennisbank met eigenaren, tags en herzieningscycli per onderwerp, ter vervanging van de shared-drive-chaos.",
    "prj.p3.sec":"Industrieel · 3D","prj.p3.n":"Digital twin van een plant",
    "prj.p3.p":"Een interactieve 3D-web-weergave van een industriesite op de echte plattegrond, zodat operators op een unit kunnen wijzen en de live data openen.",

    "prj.i1.sec":"Master data","prj.i1.n":"Metadata-uitlijning tussen systemen",
    "prj.i1.p":"Hetzelfde product op drie manieren in drie systemen, nu teruggebracht tot één canonical record met de mappings live onderhouden.",
    "prj.i2.sec":"BI &amp; rapportage","prj.i2.n":"Rapporten-migratie naar lakehouse",
    "prj.i2.p":"Bestaande SQL- en BI-rapporten opnieuw opgebouwd op een moderne lakehouse-stack zodat de cijfers blijven doorstromen tijdens het platform-migratie.",
    "prj.i3.sec":"Klantcommunicatie","prj.i3.n":"WhatsApp Business API-koppeling",
    "prj.i3.p":"Een levende tweeweg-koppeling van de eigen systemen naar WhatsApp Business, zodat klanten updates krijgen en in dezelfde draad kunnen antwoorden.",

    "prj.b1.sec":"Enterprise data","prj.b1.n":"Uitrol cloud-dataplatform",
    "prj.b1.p":"Landing zones, bronsysteem-connectoren en governance-ready dataproducten opgezet op een modern cloud-dataplatform, klaar voor BI- en AI-werk.",
    "prj.b2.sec":"Data science &amp; ML","prj.b2.n":"Lakehouse AI/ML-enablement",
    "prj.b2.p":"Een lakehouse afgestemd op AI/ML-pilots in de energieketen: notebooks, feature stores, MLflow-tracking en kostenbewuste compute.",
    "prj.b3.sec":"Ondergrond-analytics","prj.b3.n":"Petrofysische parameter-werkbank",
    "prj.b3.p":"Ruwe putlogs erin, afgeleide parameters (Vshale, porositeit, saturatie, net pay) eruit met een geschreven interpretatie, klaar voor beoordeling.",

    "mv.label":"Missie &amp; visie","mv.h2":"Waarom wij dit doen.",
    "mv.p0":"Wij geloven dat mensen hun tijd horen te besteden aan werk dat écht waarde toevoegt, in plaats van aan repetitieve, inefficiënte taken. In de komende 5–10 jaar wordt AI een kernonderdeel van elke organisatie.",
    "mv.k1":"Missie","mv.p1":"Het handmatige back-office-werk overnemen dat bedrijven in Suriname traag houdt. Teams hun weken teruggeven.",
    "mv.k2":"Visie","mv.p2":"Een generatie Surinaamse bedrijven die draait op software die zij zelf bezitten, met dezelfde tools als elke moderne organisatie.",

    "pr.label":"De belofte","pr.h2":"Wat ons anders maakt.",
    "pr.c1.h":"U spreekt de bouwer","pr.c1.p":"Geen accountmanager die het doorgeeft. U werkt met de persoon die de code schrijft.",
    "pr.c2.h":"Eerlijke scoping","pr.c2.p":"Is automatisering het verkeerde antwoord, dan zeggen wij dat vóór er een factuur uitgaat.",
    "pr.c3.h":"Uw eigendom","pr.c3.p":"Alles gedocumenteerd overgedragen. In eigen beheer of naar een ander, wanneer u wilt.",

    "ab.s1":"Opgericht in Suriname, wereldwijd actief.",
    "ab.s2":"Direct contact met de persoon die uw systeem bouwt.",
    "ab.s3":"Gedocumenteerd en overgedragen. Uw data, uw code.",

    "rd.cta2b":"Of bekijk de diensten",
    "rd.h3b":"Dit op uw eigen data laten bouwen?",
    "rd.pb":"Plan een gratis gesprek. Wij zeggen eerlijk of het past bij wat u nodig heeft.",

    /* about &amp; insights — quiet layout */
    "ab.cta1":"Plan een gesprek","ab.cta2":"Bekijk onze diensten",
    "ab.cap":"Intellect Core · oplevering, gedocumenteerd",
    "pr.deck":"Drie dingen waar wij ons in elk project aan houden, wat het werk ook blijkt te zijn.",
    "pr.c1.tag":"Contact","pr.c2.tag":"Scope","pr.c3.tag":"Eigendom",
    "ins.cta1":"Plan een gesprek","ins.cta2":"Bekijk onze diensten",

    "ab.label":"Over ons","ab.h2":"Een klein team dat dingen bouwt die blijven staan.",
    "ab.p1":"Gevestigd in Paramaribo, wereldwijd actief. U spreekt met de persoon die uw systeem bouwt, niet met een accountmanager.",
    "ab.p2":"","ab.p3":"",
    "ab.photo":"Foto",
    "ab.quote":"Eén eerlijke zin hier over waarom u dit bedrijf bent begonnen doet meer voor het vertrouwen dan al het andere op deze pagina bij elkaar.",

    "ct.label":"Neem contact op","ct.h2":"Vertel ons wat u nodig heeft.",
    "ct.p":"Kies wat het beste past, beschrijf de taak in een paar woorden, en wij komen binnen één werkdag bij u terug. Het eerste gesprek is gratis.",
    "ct.wa.s":"· meestal de snelste manier om ons te bereiken",
    "ct.email":"E-mail","ct.loc":"Locatie","ct.loc.s":"Paramaribo, Suriname · klanten wereldwijd",
    "f.name":"Naam","f.email":"E-mail","f.msg":"Vertel ons kort iets over het project",
    "f.interest":"Waar heeft u interesse in?",
    "f.interest.0":"Kies een optie",
    "f.interest.p1":"Core Parse (documentextractie)",
    "f.interest.p2":"Core Insight (vraag uw data)",
    "f.interest.p3":"Core Bonnen (bonnen naar grootboek)",
    "f.interest.s1":"Maatwerk data-automatisering",
    "f.interest.s2":"Maatwerk AI-systeem",
    "f.interest.s3":"Operationeel platform / SaaS",
    "f.interest.x":"Nog niet zeker, help mij het uitzoeken",
    "f.budget":"Budget",
    "f.budget.0":"Optioneel",
    "f.budget.1":"Onder $1.000",
    "f.budget.2":"$1.000 - $3.000",
    "f.budget.3":"$3.000 - $7.000",
    "f.budget.4":"$7.000 - $15.000",
    "f.budget.5":"$15.000 +",
    "f.budget.x":"Nog niet zeker",
    "f.submit":"Verstuur projectaanvraag",
    "f.ok":"Verzonden. Wij komen binnen één werkdag bij u terug.",
    "f.err":"Dat is niet doorgekomen. Stuur ons een WhatsApp of mail hello@intellectcore.net.",
    "ph.name":"Uw naam",
    "ph.msg":"bijv. wij typen elke maand bankafschriften over in het grootboek",
    "fb.h":"Bereik ons direct",
    "fb.p":"Via WhatsApp krijgt u het snelst antwoord van ons, meestal dezelfde dag. E-mail werkt net zo goed als u het liever uitschrijft.",

    "ft.about":"Maatwerksoftware en automatisering voor het werk dat nog met de hand gaat. Gebouwd in Paramaribo, draaiend over de hele wereld.",
    "ft.nav":"Navigatie","ft.touch":"Contact",
    "ft.privacy":"Privacybeleid","ft.terms":"Algemene voorwaarden",
    "ft.rights":"© 2026 Intellect Core. Alle rechten voorbehouden.",
    "ft.where":"Paramaribo, Suriname"
  };
  var EN={},ENP={};
  var segs=[].slice.call(document.querySelectorAll(".langseg button"));

  function apply(lang){
    document.documentElement.setAttribute("lang",lang==="nl"?"nl":"en");
    document.documentElement.setAttribute("data-lang",lang);
    var els=document.querySelectorAll("[data-i18n]"),i,el,k;
    for(i=0;i<els.length;i++){
      el=els[i];k=el.getAttribute("data-i18n");
      if(lang==="nl"){if(EN[k]===undefined)EN[k]=el.innerHTML;if(NL[k]!==undefined)el.innerHTML=NL[k]}
      else if(EN[k]!==undefined)el.innerHTML=EN[k];
    }
    var phs=document.querySelectorAll("[data-i18n-ph]"),j,p,pk;
    for(j=0;j<phs.length;j++){
      p=phs[j];pk=p.getAttribute("data-i18n-ph");
      if(lang==="nl"){if(ENP[pk]===undefined)ENP[pk]=p.getAttribute("placeholder")||"";if(NL[pk]!==undefined)p.setAttribute("placeholder",NL[pk])}
      else if(ENP[pk]!==undefined)p.setAttribute("placeholder",ENP[pk]);
    }
    segs.forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-lang")===lang?"true":"false")});
    try{localStorage.setItem("ic-lang",lang)}catch(e){}
  }
  window.__applyLang=apply;

  var saved=null;try{saved=localStorage.getItem("ic-lang")}catch(e){}
  if(saved==="nl")apply("nl");
  segs.forEach(function(b){
    b.addEventListener("click",function(){apply(b.getAttribute("data-lang"))});
  });
})();
