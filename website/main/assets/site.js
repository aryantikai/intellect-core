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

/* ── HERO NETWORK ────────────────────────────────────────────────
   Drifting nodes that link up when they come close: the logo mark,
   scaled to the whole hero. Thin blue lines on paper.
   It stops drawing when the hero scrolls away and when the tab is
   hidden, so it is not burning a phone battery further down the page.
   ──────────────────────────────────────────────────────────────── */
(function(){
  var cv=document.getElementById("heroNet");
  if(!cv)return;
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches){
    cv.parentElement.querySelector("canvas").style.display="none";return;
  }
  var ctx=cv.getContext&&cv.getContext("2d");
  if(!ctx)return;

  var dpr=Math.min(window.devicePixelRatio||1,2);
  var W=0,H=0,pts=[],raf=0,onScreen=true,visible=!document.hidden;

  function build(){
    var r=cv.parentElement.getBoundingClientRect();
    W=Math.round(r.width);H=Math.round(r.height);
    if(W<=0||H<=0)return;
    cv.width=Math.max(1,W*dpr);cv.height=Math.max(1,H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.max(18,Math.min(54,Math.round(W*H/17000)));
    pts=[];
    for(var i=0;i<n;i++){
      var core=i%7===0;                         /* a few bigger "cores" */
      pts.push({
        x:Math.random()*W, y:Math.random()*H,
        vx:(Math.random()-.5)*.26, vy:(Math.random()-.5)*.26,
        r:core?2.6+Math.random()*1.1:1+Math.random()*1.2,
        core:core
      });
    }
  }

  var LINK=138,LINK2=LINK*LINK;

  function frame(){
    raf=0;
    if(!(onScreen&&visible&&W>0)){return}
    ctx.clearRect(0,0,W,H);
    var i,j,p;
    for(i=0;i<pts.length;i++){
      p=pts[i];p.x+=p.vx;p.y+=p.vy;
      if(p.x<-25)p.x=W+25;else if(p.x>W+25)p.x=-25;
      if(p.y<-25)p.y=H+25;else if(p.y>H+25)p.y=-25;
    }
    var linkRGB="27,77,216";
    var dotFill="rgba(46,139,255,.46)";
    var coreFill="rgba(14,111,140,.52)";
    ctx.lineWidth=1;
    for(i=0;i<pts.length;i++){
      for(j=i+1;j<pts.length;j++){
        var a=pts[i],b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
        if(d2<LINK2){
          var o=(1-Math.sqrt(d2)/LINK)*.34;
          ctx.strokeStyle="rgba("+linkRGB+","+o.toFixed(3)+")";
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        }
      }
    }
    for(i=0;i<pts.length;i++){
      p=pts[i];
      ctx.fillStyle=p.core?coreFill:dotFill;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.2832);ctx.fill();
    }
    kick();
  }
  function kick(){if(!raf&&onScreen&&visible)raf=requestAnimationFrame(frame)}
  function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}

  document.addEventListener("visibilitychange",function(){
    visible=!document.hidden; visible?kick():stop();
  });

  if("IntersectionObserver" in window){
    new IntersectionObserver(function(en){
      onScreen=en[0].isIntersecting;
      onScreen?kick():stop();
    },{threshold:0}).observe(cv.parentElement);
  }

  var rt;
  function remeasure(){clearTimeout(rt);rt=setTimeout(function(){build();kick()},160)}
  window.addEventListener("resize",remeasure);
  window.addEventListener("load",remeasure);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(remeasure);
  if("ResizeObserver" in window){
    var seenFirst=false;
    new ResizeObserver(function(){
      if(!seenFirst){seenFirst=true;return}   /* skip the initial fire */
      remeasure();
    }).observe(cv.parentElement);
  }

  build();kick();
})();

/* ── EN / NL ─────────────────────────────────────────────────────── */
(function(){
  var NL={
    "skip":"Naar de inhoud",
    /* home — rebuilt calm */
    "h.h1":"Slimmer werken begint bij het juiste systeem.",
    "h.sub":"Intellect Core ontwikkelt slimme digitale oplossingen voor het werk dat uw team nog met de hand doet: procesoptimalisatie, maatwerksoftware en AI waar het echt helpt.",
    "h.cta1":"Plan een gesprek","h.cta2":"Bekijk onze diensten",
    "h.b1":"Uw data blijft op uw eigen systemen",
    "h.b2":"Prijs en planning vooraf afgesproken",
    "h.b3":"Gedocumenteerd en overgedragen aan uw team",

    "s.h2":"Wat wij bouwen.","s.sub":"De meeste projecten raken twee of drie hiervan.",
    "s1.h":"Procesautomatisering",
    "s1.p":"Afschriften, facturen en e-mail gelezen, gesorteerd en doorgezet. Goedkeuringen die door systemen lopen in plaats van door inboxen.",
    "s2.h":"Maatwerksoftware",
    "s2.p":"Operationele platformen, werkordersystemen en webapps, gebouwd rond hoe uw bedrijf echt werkt.",
    "s3.h":"AI-integratie",
    "s3.p":"AI alleen waar het beter is dan het alternatief. Op uw eigen data, in uw eigen omgeving, elk antwoord met bron.",
    "s4.h":"Data &amp; dashboards",
    "s4.p":"CRM, ERP en betalingen gekoppeld, met cijfers die één persoon ook echt kan uitleggen.",

    "l1.a":"Eerst het werk, dan het gereedschap.",
    "l1.b":"We brengen in kaart hoe uw werk echt loopt voordat er iets gebouwd wordt.",
    "l2.a":"Geen antwoord dat u niet kunt herleiden tot een document.",
    "l2.b":"AI draait op uw eigen data, en bij alles waar het systeem niet zeker van is blijft een mens in de lus.",

    "a.h2":"Hoe we werken.","a.sub":"U werkt direct met de persoon die uw systeem bouwt.",
    "a1.h":"Analyse &amp; intake","a1.p":"We zitten met het team dat het werk doet en leggen vast hoe het nu loopt.",
    "a2.h":"Ontwerp &amp; akkoord","a2.p":"Eén pagina: wat er gebouwd wordt, wat het kost, wanneer het klaar is.",
    "a3.h":"Bouw &amp; testen","a3.p":"Korte cycli op uw eigen data, met elke week iets om te proberen.",
    "a4.h":"Live &amp; ondersteuning","a4.p":"Gedocumenteerd, overgedragen, en we blijven een jaar bereikbaar.",

    "w.h2":"Geselecteerd werk.","w.sub":"Een selectie van wat wij gebouwd en overgedragen hebben.",
    "w.note":"Klantnamen op aanvraag. Een deel hiervan draait vandaag in productie.",
    "w1.t":"Accountantskantoor","w1.h":"Bankafschriften automatisch verwerkt",
    "w1.p":"Drie banken, drie valuta, drie formaten. Eén upload geeft per periode een boekingsklaar bestand.",
    "w2.t":"Nationaal energiebedrijf","w2.h":"Spraakassistent voor buitendienst",
    "w2.p":"Handsfree antwoorden uit interne handleidingen, en inspectienotities vastgelegd terwijl de monteur doorwerkt.",
    "w3.t":"Nationaal energiebedrijf","w3.h":"AI-incidentmelding",
    "w3.p":"Een korte spraaknotitie of formulier wordt een volledig, gestructureerd incidentrapport voor het veiligheidsteam.",
    "w4.t":"Nationaal energiebedrijf","w4.h":"Slimme beleidsbibliotheek",
    "w4.p":"Stel een beleidsvraag in gewone taal en krijg het antwoord mét het document waar het uit komt.",
    "w5.t":"Nationaal energiebedrijf","w5.h":"E-mail naar taken &amp; rapportage",
    "w5.p":"Inkomende mail geclassificeerd, voorzien van een deadline, en samengevat in een weekoverzicht dat niemand hoeft te schrijven.",
    "w6.t":"IT-dienstverlener","w6.h":"Contractmetadata uitlezen",
    "w6.p":"Pdf&rsquo;s die in een bibliotheek belanden komen eruit als ingevulde metadatavelden, zonder handmatig typewerk.",
    "w7.t":"Nationaal energiebedrijf","w7.h":"Wisselkoersen naar het data lake",
    "w7.p":"Centralebankkoersen dagelijks opgehaald en weggeschreven naar Delta Lake, zodat rapporten nooit een fixing missen.",
    "w8.t":"Field service-bedrijf","w8.h":"Werkorder-app voor buiten",
    "w8.p":"Een installeerbare app die zonder bereik blijft werken en de klus synchroniseert zodra het team weer online is.",
    "w9.t":"Back-office mkb","w9.h":"Bonnen naar grootboek via WhatsApp",
    "w9.p":"Fotografeer een bon, de AI leest hem, u bevestigt, en het sheet wordt bijgewerkt. Geen schoenendoos.",

    "c.h2":"Klaar om het werk eenvoudiger te maken?",
    "c.sub":"Vertel wat uw team tijd kost. Wij zeggen eerlijk of het de moeite waard is om te automatiseren.",
    "c.cta":"Plan een gesprek",
    "nav.home":"Home","nav.services":"Diensten","nav.insights":"Inzichten","nav.about":"Over ons","nav.book":"Boek een gratis gesprek",
    "nav.menu":"Menu","nav.plan":"Plan een gesprek",
    "nav.work":"Werk","nav.products":"Producten","nav.approach":"Aanpak","nav.contact":"Contact","nav.quote":"Vraag een offerte","fab":"WhatsApp ons",

    /* home — quiet layout (q-*) */
    "qh.h1":"Slimmer werken begint bij het <span class=\"mark\">juiste systeem.</span>",
    "qh.figalt":"Werk dat met de hand binnenkomt via e-mail, pdf&rsquo;s en spreadsheets, samenkomt in één systeem dat het grootboek en een dashboard voedt",
    "qh.lead":"Wij bouwen het systeem dat het werk draait dat uw team nu nog met de hand doet.",
    "qh.cta1":"Plan een gesprek","qh.cta2":"Bekijk onze diensten",
    "qh.b1":"Uw data blijft op uw eigen systemen",
    "qh.b2":"Prijs en planning vooraf afgesproken",
    "qh.b3":"Gedocumenteerd en overgedragen aan uw team",
    "dg.fields":"3 VELDEN · 1 TER CONTROLE","dg.q1":"WELKE KLANTEN BETAALDEN TE LAAT IN Q1?",
    "dg.dayslate":"DAGEN TE LAAT","dg.r1":"N.V. ATLAS · 14 DAGEN","dg.r2":"DELTA B.V. · 9 DAGEN","dg.r3":"KROON N.V. · 6 DAGEN","dg.photo":"FOTO","dg.yes":"JA","dg.date":"DATUM","dg.amount":"BEDRAG",

    "qd1.a":"Proces.","qd2.a":"Software.","qd3.a":"AI.","qd4.a":"Inzicht.",

    "qa.label":"Hoe we werken","qa.h2":"Vier stappen, in de openbaarheid.",
    "qa1.h":"Analyse &amp; intake",
    "qa1.p":"We zitten met uw team en leggen vast hoe het werk nu loopt.",
    "qa2.h":"Ontwerp &amp; afspraak",
    "qa2.p":"Eén pagina: wat er gebouwd wordt, wat het kost, wanneer het klaar is.",
    "qa3.h":"Bouwen &amp; testen",
    "qa3.p":"Korte cycli op uw eigen data, elke week iets om te proberen.",
    "qa4.h":"Oplevering &amp; nazorg",
    "qa4.p":"Gedocumenteerd, overgedragen, en we blijven een jaar bereikbaar.",

    "qai.q":"Geen bedrijfsdata die weglekt naar het model van een ander, en geen antwoord dat u niet kunt terugleiden naar een document.",
    "qai.qc":"Aryan Tikai · oprichter, Intellect Core",
    "qd.label":"Wat wij leveren","qd.h2":"Vier soorten werk.",
    "qd1.tag":"Proces","qd1.h":"Procesautomatisering",
    "qd1.p":"Afschriften, facturen en e-mail automatisch gelezen, gesorteerd en doorgezet.",
    "qd2.tag":"Software","qd2.h":"Maatwerksoftware",
    "qd2.p":"Operationele platformen en webapps, gebouwd rond hoe u echt werkt.",
    "qd3.tag":"AI","qd3.h":"AI-assistenten",
    "qd3.p":"Antwoorden uit uw eigen documenten, altijd met de bron erbij.",
    "qd4.tag":"Inzicht","qd4.h":"Data &amp; dashboards",
    "qd4.p":"CRM, ERP en betalingen gekoppeld, met cijfers die u kunt vertrouwen.",
    "qt.label":"Waarom Intellect Core",
    "qt.h2":"Een klein bureau, dat open werkt.",
    "qt1.h":"U werkt met de oprichter",
    "qt1.p":"Aryan Tikai neemt het gesprek, schrijft het plan en bouwt het systeem.",
    "qt2.h":"Prijs vooraf vast",
    "qt2.p":"Vastgelegd op één pagina voordat er een regel code geschreven is.",
    "qt3.h":"Uw data blijft van u",
    "qt3.p":"Draait in uw eigen omgeving. Elk AI-antwoord noemt zijn bron.",
    "qt4.h":"Gedocumenteerd, geen lock-in",
    "qt4.p":"U krijgt de code en de documentatie. Ga altijd zonder ons verder.",
    "qr.h3":"Klaar om het werk eenvoudiger te maken?",
    "qr.p":"Vertel wat uw team tijd kost. Wij geven een eerlijk antwoord.",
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
    "p3.tag":"Foto naar data","p3.h3":"Core Scan",
    "p3.p":"Fotografeer een bon, formulier, brief of notitie en krijg de inhoud terug als velden en tabellen, klaar voor Excel.",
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
    "pk.scan.n":"Core Scan","pk.scan.d":"Foto naar data",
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
    "sv1.deck":"Het herhalende handwerk dat uw team de week kost: in kaart, geautomatiseerd en overgedragen.",
    "sv1.a.h":"Afschriften &amp; facturen","sv1.a.p":"Bankafschriften, leveranciersfacturen en betaalbestanden ingelezen in het grootboek, ingedeeld en gemarkeerd waar het systeem twijfelt.",
    "sv1.b.h":"E-mail naar taken","sv1.b.p":"Binnenkomende e-mail gesorteerd, ingedeeld en omgezet in toegewezen taken in het systeem dat uw team al gebruikt, met het originele bericht als bijlage.",
    "sv2.short":"AI-systemen","sv2.tag1":"AI","sv2.tag2":"Assistenten","sv2.h3":"AI-systemen",
    "sv2.deck":"AI alleen waar het loont. Uw eigen data, uw eigen omgeving, elk antwoord met bron.",
    "sv2.a.h":"WhatsApp- &amp; webassistenten","sv2.a.p":"Antwoorden in gewone taal op vragen over uw eigen documenten en databases, met de bron aan elk antwoord gekoppeld.",
    "sv2.b.h":"Beslisondersteuning","sv2.b.p":"Regels en modellen die uw team helpen consistente beslissingen te nemen op terugkerende gevallen, zonder te verbergen hoe het antwoord tot stand kwam.",
    "sv3.short":"Documentextractie","sv3.tag1":"OCR","sv3.tag2":"Extractie","sv3.h3":"Document- &amp; data-extractie",
    "sv3.deck":"Pdf&rsquo;s, scans, bonnen en bijlagen omgezet naar schone, gestructureerde data. Geen sjablonen om bij te houden.",
    "sv3.a.h":"Contracten &amp; beleid","sv3.a.p":"Partijen, data, clausules, verlengingstermijnen en bedragen eruit gehaald in een doorzoekbare bibliotheek waar u in gewone taal aan kunt vragen.",
    "sv3.b.h":"Bonnen &amp; formulieren","sv3.b.p":"Foto's en scans omgezet in gestructureerde records voor de boekhouder, met de originele afbeelding bewaard als bewijs.",
    "sv4.short":"Platformen &amp; SaaS","sv4.tag1":"SaaS","sv4.tag2":"Volledig product","sv4.h3":"Platformen &amp; SaaS",
    "sv4.deck":"Een volledig werkend product, van begin tot eind: operationele software of een SaaS om te verkopen.",
    "sv4.a.h":"Operationele platformen","sv4.a.p":"Werkordersystemen, service- en dispatch-platformen, personeels- en voorraadtools op maat van hoe uw bedrijf werkelijk werkt.",
    "sv4.b.h":"Webapps &amp; SaaS","sv4.b.p":"Volledige productbouw met accounts, facturering, rechten en alles wat een moderne SaaS nodig heeft, geprijsd na een echt scoping-gesprek.",
    "sv5.short":"Integraties","sv5.tag1":"API","sv5.tag2":"Systemen","sv5.h3":"Integraties",
    "sv5.deck":"Twee systemen die moeten praten maar dat niet doen. Wij bouwen de brug die blijft werken.",
    "sv5.a.h":"CRM, ERP, betalingen","sv5.a.p":"De tools die uw team al gebruikt aan elkaar knopen zodat een wijziging in de één ook in de andere verschijnt, zonder de copy-paste-ronde.",
    "sv5.b.h":"Berichten &amp; notificaties","sv5.b.p":"WhatsApp, e-mail en sms gekoppeld aan uw systemen zodat de juiste persoon op het juiste moment iets hoort, en geen minuut eerder.",
    "sv6.short":"Dashboards","sv6.tag1":"Rapportage","sv6.tag2":"Metrics","sv6.h3":"Dashboards",
    "sv6.deck":"Cijfers die u kunt vertrouwen, op één plek, die iemand ook echt kan uitleggen.",
    "sv6.a.h":"Operationele dashboards","sv6.a.p":"Live inzicht in wat er vandaag in uw bedrijf gebeurt, zodat de beslissingen in de vergadering van deze week niet op de cijfers van vorige maand worden gemaakt.",
    "sv6.b.h":"Directie-rapporten","sv6.b.p":"Korte, eerlijke rapporten voor de persoon die de cheques tekent: wat gaat omhoog, wat omlaag, en wat wij eraan doen.",

    "ins.label":"Inzichten","ins.h2":"Zie het werken.",
    "ins.deck":"Live demo&rsquo;s die u zelf kunt proberen. Geen inloggen, geen verkoopgesprek. Past er één bij wat u nodig heeft, dan plant u een gesprek.",
    "ins.t1.tag":"Documentextractie","ins.t1.h":"Core Parse",
    "ins.t1.p":"Upload een pdf, scan of e-mail. Zie het eruitkomen als schone, gestructureerde data.",
    "ins.t1.cta":"Probeer de live demo →",
    "ins.t2.tag":"Vraag uw data","ins.t2.h":"Core Insight",
    "ins.t2.p":"Laad een dataset, stel in gewone taal een vraag, zie het antwoord en de analyse.",
    "ins.t2.cta":"Probeer de live demo →",
    "ins.t3.tag":"Foto naar data","ins.t3.h":"Core Scan",
    "ins.t3.p":"Maak een foto van een bon, formulier of notitie. U krijgt gestructureerde data terug, klaar om te kopiëren of in Excel te openen.",
    "ins.t3.cta":"Scan uw eigen foto →",
    "ins.note":"Core Parse en Core Insight draaien op illustratieve data. Core Scan leest de foto die u uploadt met Google Gemini, en wij bewaren die niet.",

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

    "ab.s1":"Opgericht in Suriname, wereldwijd actief.",
    "ab.s2":"Direct contact met de persoon die uw systeem bouwt.",
    "ab.s3":"Gedocumenteerd en overgedragen. Uw data, uw code.",

    "rd.cta2b":"Of bekijk de diensten",
    "rd.h3b":"Dit op uw eigen data laten bouwen?",
    "rd.pb":"Plan een gratis gesprek. Wij zeggen eerlijk of het past bij wat u nodig heeft.",

    /* about &amp; insights — quiet layout */
    "ab.cta1":"Plan een gesprek","ab.cta2":"Bekijk onze diensten",
    "ab.cap":"Intellect Core · oplevering, gedocumenteerd",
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
    "f.interest.p3":"Core Scan (foto naar data)",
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
    "ft.where":"Paramaribo, Suriname",

    /* ── aanvraagflow ─────────────────────────────────────────── */
    "nav.request":"Aanvraag starten",
    "rq.label":"Aanvraag starten",
    "rq.h1":"Vertel ons wat u nodig heeft.",
    "rq.p":"Zes korte stappen, ongeveer vijf minuten. U hoeft de oplossing nog niet te weten. Aan het eind krijgt u een samenvatting van uw eigen aanvraag, en wij reageren binnen \u00e9\u00e9n werkdag.",
    "rq.s1":"Uw vraag","rq.s2":"Oplossing","rq.s3":"Details",
    "rq.s4":"Gegevens","rq.s5":"Waarde","rq.s6":"Controleren",
    "rq.back":"Terug","rq.next":"Volgende",
    "rq.done.h":"Uw aanvraag staat bij ons.",
    "rq.done.p":"Wij lezen elke aanvraag zelf en reageren binnen \u00e9\u00e9n werkdag. Hieronder staat de samenvatting van wat u heeft verstuurd, zodat u het zwart op wit heeft.",
    "rq.copy":"Samenvatting kopi\u00ebren","rq.print":"Opslaan als pdf","rq.mailme":"Mail het naar mezelf",
    "rq.foot":"Liever gewoon even bellen? <a href=\"/book-a-free-call\">Plan een gesprek</a> of stuur een bericht via <a href=\"https://wa.me/5978174543\" target=\"_blank\" rel=\"noopener\">WhatsApp</a>.",
    "q.opt":"(optioneel)",

    "q1.h":"Uw vraag",
    "q1.d":"In uw eigen woorden. U hoeft de oplossing nog niet te weten.",
    "q1.name":"Geef uw aanvraag een korte naam",
    "q1.name.ph":"bijv. bankafschriften maandelijks in de boekhouding",
    "q1.need":"Wat wilt u oplossen of makkelijker maken?",
    "q1.need.ph":"Beschrijf de situatie en wat er nu ontbreekt.",
    "q1.a1":"Elke maand kost het ons veel tijd om&nbsp;\u2026",
    "q1.a2":"Wij typen dezelfde gegevens over in&nbsp;\u2026",
    "q1.a3":"Wij kunnen de cijfers over \u2026 niet vertrouwen",
    "q1.a4":"Mensen blijven mij vragen naar&nbsp;\u2026",
    "q1.now":"Hoe doet u dit nu?",
    "q1.n1":"In Excel","q1.n2":"Met de hand op papier","q1.n3":"Via e-mail of WhatsApp",
    "q1.n4":"In een bestaand systeem","q1.n5":"Iemand doet dit fulltime","q1.n6":"Nog helemaal niet",

    "q2.h":"Soort oplossing",
    "q2.d":"Kies wat er het dichtst bij komt. Past iets anders beter, dan zeggen wij dat eerlijk.",
    "q2.goal":"Wat wilt u kunnen?",
    "q2.g1":"Cijfers en trends volgen",
    "q2.g2":"Vragen stellen in mijn eigen woorden",
    "q2.g3":"Documenten sneller verwerken",
    "q2.g4":"Gegevens invoeren, controleren of goedkeuren",
    "q2.g5":"Het werk vanzelf laten lopen",
    "q2.g6":"Iets anders",
    "q2.kind":"Wat voor oplossing is dat?",
    "q2.k1.n":"Automatisering","q2.k1.d":"Werk dat vanzelf loopt",
    "q2.k2.n":"AI-assistent","q2.k2.d":"Antwoorden uit uw eigen documenten",
    "q2.k3.n":"Documentverwerking","q2.k3.d":"Facturen, afschriften, bonnen",
    "q2.k4.n":"Dashboard of rapport","q2.k4.d":"Cijfers in \u00e9\u00e9n oogopslag",
    "q2.k5.n":"Applicatie","q2.k5.d":"Schermen waarin uw team werkt",
    "q2.k6.n":"Weet ik niet","q2.k6.d":"Kijk mee en adviseer mij",

    "q3.h":"Details",
    "q3.d":"Een inschatting is genoeg. Deze antwoorden laten zien hoe groot het werk echt is.",
    "q3.pick":"Kies\u2026","q3.dk":"Weet ik niet",
    "q3.freq":"Hoe vaak gebeurt dit?",
    "q3.f1":"Meerdere keren per dag","q3.f2":"Dagelijks","q3.f3":"Wekelijks",
    "q3.f4":"Maandelijks","q3.f5":"Een paar keer per jaar",
    "q3.time":"Hoeveel tijd kost het per keer?",
    "q3.t1":"Minder dan 30 minuten","q3.t2":"Een half uur tot twee uur",
    "q3.t3":"Een halve dag","q3.t4":"Een of meer dagen",
    "q3.pain":"Wat gaat er nu mis?",
    "q3.p1":"Het kost te veel tijd","q3.p2":"Er glippen fouten doorheen",
    "q3.p3":"Het is altijd te laat","q3.p4":"Wij kunnen dingen niet terugvinden",
    "q3.p5":"Mensen wachten op elkaar","q3.p6":"Het zit alleen in het hoofd van \u00e9\u00e9n persoon",
    "q3.may":"Wat mag de oplossing doen?",
    "q3.m1":"Alleen tonen of melden","q3.m2":"Ook handelen: versturen, boeken, aanmaken",
    "q3.m3":"Weet ik nog niet",

    "q4.h":"Gegevens",
    "q4.d":"\u201cWeet ik niet\u201d is ook een goed antwoord. Stuur ons via dit formulier geen vertrouwelijke bestanden.",
    "q4.where":"Waar staat de informatie nu?",
    "q4.w1":"Excel of SharePoint","q4.w2":"E-mail","q4.w3":"WhatsApp",
    "q4.w4":"Boekhoudpakket","q4.w5":"Pdf\u2019s of scans","q4.w6":"Op papier",
    "q4.w7":"Een database of bestaand systeem",
    "q4.src":"Weet u welk bestand, rapport of scherm? <i data-i18n=\"q.opt\">(optioneel)</i>",
    "q4.src.ph":"bijv. de maandexport uit het bankportaal",
    "q4.sens":"Zit er gevoelige informatie in?",
    "q4.s0":"Nee","q4.s1":"Persoonsgegevens","q4.s2":"Salaris- of HR-gegevens",
    "q4.s3":"Financi\u00eble gegevens","q4.s4":"Contracten of leveranciersprijzen",
    "q4.host":"Waar moet het draaien?",
    "q4.h1":"Op onze eigen systemen","q4.h2":"In de cloud is prima",
    "q4.h3":"Niets mag het land uit",

    "q5.h":"Gebruik en waarde",
    "q5.d":"Dit helpt ons bepalen wat het eerst gebouwd moet worden.",
    "q5.team":"Voor welk team is het?",
    "q5.team.ph":"bijv. financi\u00ebn, operatie",
    "q5.users":"Hoeveel mensen gaan het gebruiken?",
    "q5.u1":"Alleen ik","q5.u2":"2 tot 5","q5.u3":"6 tot 20","q5.u4":"Meer dan 20",
    "q5.val":"Wat moet het opleveren?",
    "q5.v1":"Tijd besparen","q5.v2":"Minder fouten","q5.v3":"Lagere kosten",
    "q5.v4":"Beter overzicht","q5.v5":"Verplicht voor wet of audit",
    "q5.v6":"Minder afhankelijk van \u00e9\u00e9n persoon",
    "q5.conc":"Kunt u dat concreet maken? <i data-i18n=\"q.opt\">(optioneel)</i>",
    "q5.conc.ph":"bijv. bespaart drie mensen ongeveer vier uur per maand",
    "q5.when":"Wanneer heeft u het nodig?",
    "q5.w1":"Zo snel mogelijk","q5.w2":"Binnen een maand",
    "q5.w3":"Dit kwartaal","q5.w4":"Geen vaste datum",

    "q6.h":"Controleren en versturen",
    "q6.d":"Lees het na en verstuur. Wij reageren binnen \u00e9\u00e9n werkdag.",
    "q6.co":"Bedrijf","q6.co.ph":"Uw bedrijf",
    "q6.tel":"Telefoon of WhatsApp <i data-i18n=\"q.opt\">(optioneel)</i>",
    "q6.sum":"Uw aanvraag",
    "q6.send":"Verstuur mijn aanvraag",
    "c.alt":"Liever eerst uitschrijven? <a href=\"/request\">Beschrijf uw aanvraag in zes korte stappen.</a>",
    "ct.alt":"Nog niet zeker wat u nodig heeft? <a href=\"/request\">Doorloop een aanvraag in zes korte stappen.</a>"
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

/* ── REQUEST WIZARD ──────────────────────────────────────────────
   Six panels, one at a time. Nothing leaves the browser until the
   visitor has read their own summary back on the last step.
   The question labels are read from the DOM, so the summary follows
   whichever language the page is in.
   ──────────────────────────────────────────────────────────────── */
(function(){
  var form=document.getElementById("reqForm");
  if(!form)return;

  var panels=[].slice.call(form.querySelectorAll(".wz-panel")),
      rail=[].slice.call(document.querySelectorAll("#wzSteps li")),
      back=document.getElementById("wzBack"),
      next=document.getElementById("wzNext"),
      count=document.getElementById("wzCount"),
      nav=document.getElementById("wzNav"),
      card=document.getElementById("wzCard"),
      done=document.getElementById("wzDone"),
      err=document.getElementById("rqErr"),
      btn=document.getElementById("rqBtn"),
      LAST=panels.length,
      cur=1;

  function isNL(){return document.documentElement.getAttribute("data-lang")==="nl"}
  function t(en,nl){return isNL()?nl:en}

  /* one shared validation message, parked above the step buttons */
  var bad=document.createElement("p");
  bad.className="wz-bad";bad.setAttribute("role","alert");
  nav.parentNode.insertBefore(bad,nav);

  /* ── reading the answers back out of the form ─────────────────── */

  function groupLabel(g){
    var l=g.querySelector(":scope > label");
    if(!l)return null;
    var c=l.cloneNode(true),i=c.querySelector("i");
    if(i)i.parentNode.removeChild(i);
    return (c.textContent||"").replace(/\s+/g," ").replace(/[:?]\s*$/,"").trim();
  }

  function groupValue(g){
    var picked=[].slice.call(g.querySelectorAll("input[type=checkbox]:checked,input[type=radio]:checked"));
    if(picked.length){
      return picked.map(function(inp){
        var lab=inp.closest("label"),
            nm=lab&&lab.querySelector(".pick-name");
        return ((nm||lab).textContent||"").replace(/\s+/g," ").trim();
      }).join(", ");
    }
    var f=g.querySelector("input[type=text],input[type=email],input[type=tel],textarea,select");
    if(!f)return "";
    if(f.tagName==="SELECT")return f.selectedIndex>0?(f.options[f.selectedIndex].textContent||"").trim():"";
    return (f.value||"").trim();
  }

  function collect(){
    var out=[];
    panels.forEach(function(p){
      [].slice.call(p.querySelectorAll(".fg,.fg-col")).forEach(function(g){
        var k=groupLabel(g);if(!k)return;
        var v=groupValue(g);if(!v)return;
        out.push([k,v]);
      });
    });
    return out;
  }

  function fillList(dl,rows){
    dl.textContent="";
    if(!rows.length){
      var d=document.createElement("dd");
      d.className="empty";d.textContent=t("Nothing filled in yet.","Nog niets ingevuld.");
      dl.appendChild(d);return;
    }
    rows.forEach(function(r){
      var dt=document.createElement("dt"),dd=document.createElement("dd");
      dt.textContent=r[0];dd.textContent=r[1];
      dl.appendChild(dt);dl.appendChild(dd);
    });
  }

  function asText(rows){
    return rows.map(function(r){return r[0]+": "+r[1]}).join("\n");
  }

  /* ── steps ────────────────────────────────────────────────────── */

  function show(n){
    cur=Math.max(1,Math.min(LAST,n));
    panels.forEach(function(p,i){p.hidden=(i+1)!==cur});
    rail.forEach(function(li,i){
      li.classList.toggle("is-now",(i+1)===cur);
      li.classList.toggle("is-done",(i+1)<cur);
      if((i+1)===cur)li.setAttribute("aria-current","step");else li.removeAttribute("aria-current");
    });
    back.hidden=cur===1;
    next.hidden=cur===LAST;
    count.textContent=cur+" / "+LAST;
    bad.classList.remove("show");
    if(cur===LAST)fillList(document.getElementById("wzSumList"),collect());
    var h=document.querySelector(".wz-steps");
    if(h&&window.scrollY>h.getBoundingClientRect().top+window.scrollY)
      h.scrollIntoView({block:"start"});
    var first=panels[cur-1].querySelector("input:not([type=hidden]),textarea,select");
    if(first&&cur>1)first.focus({preventScroll:true});
  }

  function validate(){
    var p=panels[cur-1],ok=true,firstBad=null;
    [].slice.call(p.querySelectorAll(".fg,.fg-col")).forEach(function(g){
      g.classList.remove("is-bad");
      var req=g.querySelector("[required]");
      if(!req)return;
      var filled;
      if(req.type==="radio"||req.type==="checkbox")
        filled=!!g.querySelector("input[name='"+req.name+"']:checked");
      else
        filled=(req.value||"").trim().length>0&&req.checkValidity();
      if(!filled){ok=false;g.classList.add("is-bad");if(!firstBad)firstBad=g}
    });
    if(!ok){
      bad.textContent=t("Please fill in the highlighted fields to continue.",
                        "Vul de gemarkeerde velden in om verder te gaan.");
      bad.classList.add("show");
      if(firstBad){
        var f=firstBad.querySelector("input:not([type=hidden]),textarea,select");
        if(f)f.focus({preventScroll:true});
        firstBad.scrollIntoView({block:"center"});
      }
    }
    return ok;
  }

  next.addEventListener("click",function(){if(validate())show(cur+1)});
  back.addEventListener("click",function(){show(cur-1)});
  rail.forEach(function(li,i){
    li.addEventListener("click",function(){if(i+1<cur)show(i+1)});
  });

  /* clear the red as soon as the visitor starts fixing it */
  form.addEventListener("input",function(e){
    var g=e.target.closest(".fg,.fg-col");
    if(g&&g.classList.contains("is-bad")){g.classList.remove("is-bad");bad.classList.remove("show")}
  });
  form.addEventListener("change",function(e){
    var g=e.target.closest(".fg,.fg-col");
    if(g&&g.classList.contains("is-bad")){g.classList.remove("is-bad");bad.classList.remove("show")}
  });

  /* suggestion chips drop a sentence opener into the textarea */
  [].slice.call(form.querySelectorAll(".chip-add")).forEach(function(b){
    b.addEventListener("click",function(){
      var ta=b.closest(".fg").querySelector("textarea");
      if(!ta)return;
      var v=ta.value.replace(/\s+$/,"");
      var add=(isNL()&&b.getAttribute("data-add-nl"))||b.getAttribute("data-add");
      ta.value=(v?v+"\n":"")+add;
      ta.focus();
      ta.setSelectionRange(ta.value.length,ta.value.length);
    });
  });

  /* ── draft, so a reload does not throw the work away ───────────── */
  var KEY="ic-req-draft";
  function saveDraft(){
    try{
      var d={};
      [].slice.call(form.elements).forEach(function(f){
        if(!f.name||f.type==="hidden"||f.name==="botcheck")return;
        if(f.type==="checkbox"||f.type==="radio"){if(f.checked)(d[f.name]=d[f.name]||[]).push(f.value)}
        else if(f.value)d[f.name]=f.value;
      });
      localStorage.setItem(KEY,JSON.stringify(d));
    }catch(e){}
  }
  function loadDraft(){
    var d=null;
    try{d=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){}
    if(!d)return;
    [].slice.call(form.elements).forEach(function(f){
      if(!f.name||f.type==="hidden")return;
      var v=d[f.name];if(v===undefined)return;
      if(f.type==="checkbox"||f.type==="radio")f.checked=[].concat(v).indexOf(f.value)>-1;
      else if(typeof v==="string")f.value=v;
    });
  }
  loadDraft();
  form.addEventListener("input",saveDraft);
  form.addEventListener("change",saveDraft);

  /* on the last step the summary follows what is being typed */
  function refresh(){if(cur===LAST)fillList(document.getElementById("wzSumList"),collect())}
  form.addEventListener("input",refresh);
  form.addEventListener("change",refresh);

  /* ── sending ──────────────────────────────────────────────────── */
  var key=(CONFIG.web3formsKey||"").trim();
  var usable=key.length>=10&&!/REPLACE|YOUR_/i.test(key);
  if(usable)document.getElementById("rqKey").value=key;

  function finish(rows){
    form.hidden=true;done.hidden=false;
    fillList(document.getElementById("wzSumDoneList"),rows);
    var text=asText(rows);
    document.getElementById("wzMail").href=
      "mailto:?subject="+encodeURIComponent(t("My request to Intellect Core","Mijn aanvraag bij Intellect Core"))
      +"&body="+encodeURIComponent(text.slice(0,1800));
    document.getElementById("wzCopy").addEventListener("click",function(){
      var b=this,prev=b.textContent;
      function flash(){b.textContent=t("Copied","Gekopieerd");setTimeout(function(){b.textContent=prev},1600)}
      if(navigator.clipboard&&navigator.clipboard.writeText)
        navigator.clipboard.writeText(text).then(flash,function(){});
      else flash();
    });
    document.getElementById("wzPrint").addEventListener("click",function(){window.print()});
    try{localStorage.removeItem(KEY)}catch(e){}
    card.scrollIntoView({block:"start"});
  }

  form.addEventListener("submit",function(e){
    e.preventDefault();
    if(!validate())return;
    var rows=collect(),
        title=(document.getElementById("qTitle").value||"").trim(),
        email=(document.getElementById("qEmail").value||"").trim();

    document.getElementById("rqMessage").value=asText(rows);
    document.getElementById("rqSubject").value="New request: "+(title||"intellectcore.net");
    document.getElementById("rqReply").value=email;

    /* No key configured: still show the summary, and let them send it
       themselves rather than losing five minutes of work. */
    if(!usable){finish(rows);return}

    err.classList.remove("show");
    var lbl=btn.querySelector("[data-i18n]"),prev=lbl.textContent;
    btn.disabled=true;lbl.textContent=t("Sending…","Versturen…");
    fetch(form.action,{method:"POST",headers:{Accept:"application/json"},body:new FormData(form)})
      .then(function(r){return r.json().then(function(d){return r.ok&&d.success})})
      .then(function(good){
        btn.disabled=false;lbl.textContent=prev;
        if(good)finish(rows);else err.classList.add("show");
      })
      .catch(function(){btn.disabled=false;lbl.textContent=prev;err.classList.add("show")});
  });

  show(1);
})();
