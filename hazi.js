/* =====================================================================
   Matek-kaland v1.13 – HÁZI FELADAT: a közös mag (diák-app és tanári felület)
   - feladatsor készítése a diák saját magjából (házi azonosítója + diák azonosítója) és a szintjéből,
   - javítás hibatípusokkal (a Bestiárium szörnyei), a feladatok kirajzolása, állapot, fokozat.
   A diák felülete: hazi-diak.js · a tanáré: hazi-tanar.js · szerver: supabase/v1.13-hazi.sql
   A feladatsor az első megnyitáskor a szerverre kerül (homework_subs.tasks), utána mindenhol onnan jön – így egy későbbi
   kiadás nem írja át a már kiadott házikat, és a tanár pontosan azt látja, amit a diák kapott.
   ===================================================================== */
(function(){
const H=36e5,DAY=24*H;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TOP={fm:'Felezőmerőleges',sf:'Szögfelező',m:'Magasság',v:'Vegyes'},SUBS=['fm','sf','m'];
const LN={fm:'felezőmerőleges',sf:'szögfelező',m:'magasságvonal',sv:'súlyvonal'};
const MON={NVL:['Alakváltó','összekeverte a nevezetes vonalakat'],KUR:['Kurtakezű','túl kicsi körzőnyílás'],KAN:['FeleMás','nem egyforma a két körzőnyílás'],
  SZP:['A Szakasz Foglya','szakaszban gondolkodik egyenes / meghosszabbítás helyett'],SZAM:['Számolási hiba','elszámolta a szöget'],FOG:['Fogalmi hiba','nem tudta a vonal tulajdonságát'],
  PONT:['Pontatlan mérés','a mért érték 2 mm-nél többel eltér'],SZERK:['Hibás szerkesztés','nem a keresett vonalat kapta']};
const CHIPS=['Nem egyforma a körzőnyílás','Túl kicsi a körzőnyílás','Hiányzik a szerkesztés menete','Hiányos a betűzés','Pontatlan metszéspont','Szabadkézi vonal – vonalzót!','Szép, pontos munka!'];
const STAR=l=>l==='v'?'vegyes':'★'.repeat(+l||0);

/* ---------- véletlen a magból ---------- */
function rngOf(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}let a=h>>>0;
  return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const shuf=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- feladatbank: q(r) → {q, o:[[helyes],[rossz,szörny]…], e} – az első válasz a helyes ---------- */
const DEF={   // ★ – mit tud a vonal
 fm:[()=>({q:'Melyik pontok vannak az AB szakasz felezőmerőlegesén?',o:[['Amelyek A-tól és B-től egyenlő távolságra vannak'],['Az AB szakasz pontjai','SZP'],['Csak az AB szakasz felezőpontja','SZP'],['Amelyek az AB egyenestől egyenlő távolságra vannak','FOG']],e:'A felezőmerőleges minden pontja egyenlő távolságra van a szakasz két végpontjától – és csak ezek a pontok ilyenek.'}),
     r=>{const x=2*ri(r,2,6);return{q:`A P pont az AB szakasz felezőmerőlegesén van, és PA = ${x} cm. Mekkora a PB távolság?`,o:[[`${x} cm`],[`${x/2} cm`,'FOG'],[`${2*x} cm`,'FOG'],['Ennyi adatból nem lehet tudni','FOG']],e:`A felezőmerőleges pontjai egyenlő távolságra vannak A-tól és B-től, ezért PB = PA = ${x} cm.`}},
     ()=>({q:'Hány közös pontja van egy szakasznak és a felezőmerőlegesének?',o:[['Egy: a szakasz felezőpontja'],['Kettő: a szakasz két végpontja','FOG'],['Végtelen sok','FOG'],['Egy sincs','FOG']],e:'A felezőmerőleges a felezőpontban, derékszögben metszi a szakaszt.'})],
 sf:[()=>({q:'Melyik pontok vannak egy szög szögfelezőjén?',o:[['A szögtartomány azon pontjai, amelyek a két szártól egyenlő távolságra vannak'],['Amelyek a szög csúcsától egyenlő távolságra vannak','FOG'],['Csak a szög csúcsa','FOG'],['Amelyek az egyik száron vannak','FOG']],e:'A szögfelező minden pontja egyenlő távolságra van a szög két szárától.'}),
     r=>{const a=pick(r,[20,25,30,35,40,50,55,65,70]);return{q:`Egy szög ${2*a}°-os. Mekkora szöget zár be a szögfelezője a szög egyik szárával?`,o:[[`${a}°`],[`${2*a}°`,'SZAM'],[`${180-2*a}°`,'SZAM'],['90°','NVL']],e:`A szögfelező két egyenlő részre osztja a szöget: ${2*a}° : 2 = ${a}°.`}},
     ()=>({q:'Az ABC háromszögben a C csúcsnál lévő szögfelező az AB oldalt a D pontban metszi. Melyik állítás igaz biztosan?',o:[['ACD∢ = DCB∢'],['AD = DB','NVL'],['CD merőleges AB-re','NVL'],['CD az AB felével egyenlő','FOG']],e:'A szögfelező a szöget felezi, nem az oldalt, és általában nem merőleges rá.'})],
 m:[()=>({q:'Mi igaz a C csúcsból induló magasságvonalra?',o:[['Átmegy C-n, és merőleges az AB egyenesre'],['Átmegy C-n és az AB felezőpontján','NVL'],['Az AB felezőpontjában merőleges AB-re','NVL'],['Felezi a C csúcsnál lévő szöget','NVL']],e:'A magasságvonal a csúcsból a szemközti oldalegyenesre bocsátott merőleges.'}),
    ()=>({q:'Az ABC háromszögben C-nél derékszög van. Hol van az A csúcsból induló magasság talppontja?',o:[['A C csúcsban'],['A BC oldal felezőpontjában','NVL'],['Az AB oldalon','FOG'],['A BC oldal meghosszabbításán','SZP']],e:'Az AC befogó merőleges a BC befogóra, ezért az A-ból induló magasság maga az AC, a talppontja pedig C.'}),
    r=>{const ob=r()<.6;let a,b,c;if(ob){c=ri(r,100,130);a=ri(r,15,180-c-15);b=180-a-c}else{a=ri(r,50,75);b=ri(r,50,75);c=180-a-b}
      return{q:`Egy háromszög szögei: ${a}°, ${b}° és ${c}°. Hány magasságának a talppontja esik az oldal meghosszabbítására?`,o:ob?[['Kettőnek'],['Egynek','SZP'],['Egynek sem','SZP'],['Mindháromnak','SZP']]:[['Egynek sem'],['Egynek','SZP'],['Kettőnek','SZP'],['Mindháromnak','SZP']],
        e:ob?'Tompaszögű háromszögben a két hegyesszögű csúcsból induló magasság talppontja az oldal meghosszabbítására esik.':'Hegyesszögű háromszögben mindhárom talppont az oldalon van.'}}]};
const NXT={   // ★★ – a szerkesztés menete
 fm:[r=>{const f=ri(r,2,5);return{q:`Az AB szakasz ${2*f} cm hosszú, a felezőmerőlegesét szerkesztjük. Mekkora legyen az A és a B középpontú kör sugara?`,o:[[`${f} cm-nél nagyobb, pl. ${f+1} cm`],[`${f-1} cm`,'KUR'],[`Pontosan ${f} cm`,'KUR'],['Bármekkora jó, csak egyforma legyen','KUR']],e:`A két körnek két pontban kell metszenie egymást, ezért a sugár legyen nagyobb a szakasz felénél, vagyis ${f} cm-nél.`}},
     r=>{const f=ri(r,2,5),x=f+ri(r,1,2);return{q:`Az AB = ${2*f} cm-es szakasz felezőmerőlegeséhez megrajzoltuk az A középpontú, ${x} cm sugarú kört. Mi a következő lépés?`,o:[[`B középpontú, ${x} cm sugarú kör`],[`B középpontú, ${x+1} cm sugarú kör`,'KAN'],['Merőleges szemmértékre az AB közepén','FOG'],[`A középpontú, ${x+1} cm sugarú kör`,'KAN']],e:`Ugyanakkora (${x} cm-es) körzőnyílással kell a másik végpontból is kört rajzolni.`}},
     ()=>({q:'Az A és a B középpontú egyforma kör a P és a Q pontban metszi egymást. Mi az AB szakasz felezőmerőlegese?',o:[['A P-n és Q-n átmenő egyenes'],['A PQ szakasz','SZP'],['Az A-n és P-n átmenő egyenes','NVL'],['A P-n át AB-vel párhuzamos egyenes','NVL']],e:'A felezőmerőleges egyenes: a PQ szakaszon túl is folytatódik mindkét irányban.'}),
     r=>{const f=ri(r,2,4);return{q:`Az AB = ${2*f} cm-es szakasz felezőmerőlegeséhez valaki A körül ${f+1} cm, B körül ${f+2} cm sugarú kört rajzolt. Mi a baj?`,o:[['A két sugár nem egyforma, a metszéspontok nem a felezőmerőlegesen vannak'],['Semmi, ez így jó','KAN'],['Túl kicsik a körök, nem metszik egymást','KUR'],['Az A körüli kört kellett volna nagyobbra venni','KAN']],e:'A metszéspontok csak akkor vannak A-tól és B-től egyenlő távolságra, ha a két sugár egyforma.'}},
     ()=>({q:'Egy ABC háromszög AB oldalának felezőmerőlegesét szerkesztjük. Mely pontok körül rajzolunk kört?',o:[['A és B körül'],['A és C körül','NVL'],['C és az AB felezőpontja körül','NVL'],['Mindhárom csúcs körül','NVL']],e:'Az AB oldal két végpontja kell; a C csúcsnak ehhez a vonalhoz nincs köze.'})],
 sf:[()=>({q:'A C csúcsú szög felezőjét szerkesztjük. Mi az első lépés?',o:[['Kör C körül, amely mindkét szárat metszi'],['Kör az egyik szár egy tetszőleges pontja körül','FOG'],['Merőleges C-ből az egyik szárra','NVL'],['Egyenes a szög közepén, szemmértékre','FOG']],e:'A csúcs körüli kör a két szárból egyenlő hosszú darabot vág le – ebből indul a szerkesztés.'}),
     ()=>({q:'A C csúcs körüli kör a szög szárait P-ben és Q-ban metszi. Mi a következő lépés?',o:[['P és Q körül egyforma sugarú kör'],['P és Q körül különböző sugarú kör','KAN'],['P-t és Q-t összekötő egyenes – ez a szögfelező','NVL'],['Csak P körül rajzolunk még egy kört','KAN']],e:'P és Q körül egyforma körzőnyílással rajzolunk; a két kör metszéspontja adja a szögfelező egy pontját.'}),
     ()=>({q:'A C csúcsú szög szárain P és Q egyenlő távolságra van C-től. A P és Q körüli egyforma körök a szögtartományban az R pontban metszik egymást. Mi a szögfelező?',o:[['A C kezdőpontú, R-en átmenő félegyenes'],['A CR szakasz','SZP'],['A P-n és R-en átmenő egyenes','NVL'],['A P-n és Q-n átmenő egyenes','NVL']],e:'A szögfelező a csúcsból induló félegyenes, nem áll meg R-nél.'}),
     r=>{const f=ri(r,2,4);return{q:`Szögfelezőt szerkesztünk. A csúcs körüli kör P-ben és Q-ban metszi a szárakat, PQ = ${2*f} cm. P és Q körül ${f-1} cm-es kört rajzoltunk. Mi a baj?`,o:[[`A két kör nem metszi egymást, ${f} cm-nél nagyobb sugár kell`],['Semmi, ez így jó','KUR'],['A két sugárnak különböznie kell','KAN'],['A PQ szakaszt kell meghosszabbítani','SZP']],e:`Két egyforma kör csak akkor metszi egymást két pontban, ha a sugaruk nagyobb a középpontok távolságának felénél (${f} cm).`}},
     r=>{const x=ri(r,3,5);return{q:`Szögfelezőnél a szárakon kapott P pont körül ${x} cm-es, Q körül ${x+1} cm-es kört rajzoltunk. Mi a baj?`,o:[['A metszéspontjuk nem lesz a szögfelezőn, mert a két sugár különböző'],['Semmi, elég, hogy metszik egymást','KAN'],['Túl kicsi a körzőnyílás','KUR'],['Q körül nem is kell kör','KAN']],e:'A metszéspontnak P-től és Q-tól egyenlő távolságra kell lennie, ezért egyforma nyílás kell.'}}],
 m:[()=>({q:'A C-ből induló magasságot szerkesztjük. A C körüli kör az AB egyenest P-ben és Q-ban metszi. Mi a következő lépés?',o:[['P és Q körül egyforma sugarú kör'],['P és Q körül különböző sugarú kör','KAN'],['C-t összekötjük az AB felezőpontjával','NVL'],['A és B körül egyforma sugarú kör','NVL']],e:'P és Q körül egyforma köröket rajzolunk, és a metszéspontjukat összekötjük C-vel (merőleges bocsátása).'}),
    ()=>({q:'Az ABC háromszög B-nél tompaszögű. Hol van az A-ból induló magasság talppontja?',o:[['A BC oldal meghosszabbításán'],['A BC oldalon','SZP'],['A B csúcsban','SZP'],['Ennek a magasságnak nincs talppontja','SZP']],e:'Tompaszögű háromszögben a két hegyesszögű csúcsból induló magasság talppontja az oldal meghosszabbítására esik.'}),
    ()=>({q:'A C-ből induló magasságot szerkesztjük, de a C körüli kör sehol nem metszi az AB egyenest. Mi a hiba?',o:[['Túl kicsi a sugár, nagyobb kör kell'],['Túl nagy a sugár','KUR'],['Ilyenkor nincs magasság','SZP'],['A-ból kellett volna kört rajzolni','NVL']],e:'A C körüli körnek két pontban kell metszenie az AB egyenest: a sugár legyen nagyobb, mint C és AB távolsága.'}),
    ()=>({q:'Tompaszögű háromszögben a C körüli kör az AB oldalt csak egy pontban metszi. Mit teszünk?',o:[['Meghosszabbítjuk az AB oldalt, és azon keressük a másik metszéspontot'],['Kisebb kört rajzolunk','KUR'],['Semmit: ennek a csúcsnak nincs magassága','SZP'],['C-t összekötjük ezzel az egy ponttal','NVL']],e:'A magasság az oldalegyenesre merőleges, a talppontja lehet az oldalon kívül is.'}),
    ()=>({q:'A C körüli kör az AB egyenest P-ben és Q-ban metszi. A P és Q körüli egyforma körök egyik (C-től különböző) metszéspontja R. Mi a C-ből induló magasságvonal?',o:[['A C-n és R-en átmenő egyenes'],['A P-n és R-en átmenő egyenes','NVL'],['A C-t és az AB felezőpontját összekötő egyenes','NVL'],['A P-n és Q-n átmenő egyenes','NVL']],e:'C és R is egyenlő távolságra van P-től és Q-tól, ezért a CR egyenes merőleges az AB egyenesre.'})]};
const ANG={   // ★★★ – szögszámítás
 fm:[r=>{const x=ri(r,30,64);return{q:`Az ABC háromszögben ABC∢ = ${x}°. Az AB oldal felezőmerőlegese a BC oldalt a P pontban metszi. Mekkora az APC∢?`,a:2*x,e:`P a felezőmerőlegesen van, ezért PA = PB, így PAB∢ = PBA∢ = ${x}°. Az APC∢ az ABP háromszög külső szöge: ${x}° + ${x}° = ${2*x}°.`}},
     r=>{const x=ri(r,25,70);return{q:`P az AB szakasz felezőmerőlegesén van (nem az AB-n), és PAB∢ = ${x}°. Mekkora az APB∢?`,a:180-2*x,e:`PA = PB, ezért a PAB háromszög egyenlő szárú: PBA∢ is ${x}°, így APB∢ = 180° − 2 · ${x}° = ${180-2*x}°.`}}],
 sf:[r=>{const a=2*ri(r,20,37),b=2*ri(r,20,37);return{q:`Az ABC háromszögben α = ${a}°, β = ${b}°. Az A-nál és a B-nél lévő szög felezője az I pontban metszi egymást. Mekkora az AIB∢?`,a:180-(a+b)/2,e:`IAB∢ = ${a/2}°, IBA∢ = ${b/2}°, így AIB∢ = 180° − ${a/2}° − ${b/2}° = ${180-(a+b)/2}°.`}},
     r=>{const a=ri(r,40,75),g=2*ri(r,20,42);return{q:`Az ABC háromszögben α = ${a}°, γ = ${g}°. A C-nél lévő szögfelező az AB oldalt a D pontban metszi. Mekkora az ADC∢?`,a:180-a-g/2,e:`ACD∢ = ${g}° : 2 = ${g/2}°, így az ADC háromszögben ADC∢ = 180° − ${a}° − ${g/2}° = ${180-a-g/2}°.`}}],
 m:[r=>{const a=ri(r,35,78);return{q:`Egy hegyesszögű ABC háromszögben α = ${a}°. A C-ből induló magasság talppontja T. Mekkora az ACT∢?`,a:90-a,e:`Az ATC háromszög T-nél derékszögű, ezért ACT∢ = 90° − ${a}° = ${90-a}°.`}},
    r=>{const g=ri(r,40,85);return{q:`Egy hegyesszögű ABC háromszögben γ = ${g}°. Az A-ból és a B-ből induló magasság az M pontban metszi egymást. Mekkora az AMB∢?`,a:180-g,e:`Ha a két talppont A₁ és B₁, akkor a CB₁MA₁ négyszögben két derékszög van, így A₁MB₁∢ = 180° − ${g}°. Az AMB∢ ennek csúcsszöge: ${180-g}°.`}}]};

/* ---------- a diák saját feladatsora ---------- */
const r1=x=>Math.round(x*10)/10;
function mkTask(r,st,tp,seen,nth){
  for(let k=0;k<40;k++){let t;
    if(st===1&&nth%2===0){const P=GEO.withSeed(r,()=>GEO.randTri({})).map(p=>({x:r1(p.x),y:r1(p.y),n:p.n})),line=r()<.5?tp:pick(r,['fm','sf','m','sv'].filter(x=>x!==tp));
      t={t:'which',star:1,tp,line,P,v:pick(r,['A','B','C']),ord:shuf(r,['fm','sf','m','sv'])};
      if(seen.lines&&seen.lines===line&&k<12)continue;seen.lines=line;return t}
    if(st<=2){const q=pick(r,(st===1?DEF:NXT)[tp])(r);t={t:'next',star:st,tp,q:q.q,o:q.o,e:q.e,ord:shuf(r,[0,1,2,3])}}
    else{const q=pick(r,ANG[tp])(r);t={t:'ang',star:3,tp,q:q.q,a:q.a,e:q.e}}
    const key=st===3?t.q.replace(/\d+/g,'#')+(k>15?t.q:''):t.q.replace(/\d+/g,'#');
    if(seen.has(key)&&k<39)continue;seen.add(key);return t}}
/* hw: a házi adatai · lv: {fm:'1'|'2'|'3'|'v',…} · seed: diák azonosító */
function genTasks(hw,lv,seed){const r=rngOf(hw.id+'|'+seed),tasks=[],seen=new Set(),nth={};
  for(let i=0;i<hw.n_app;i++){const tp=hw.topic==='v'?SUBS[i%3]:hw.topic,l=lv[tp]||'v',st=l==='v'?[1,2,3][(i+Math.floor(i/3)*(hw.topic==='v'?1:0))%3]:(i%3===2&&+l>1?+l-1:+l);
    const k=tp+st;nth[k]=(nth[k]??-1)+1;tasks.push(mkTask(r,st,tp,seen,nth[k]))}
  if(hw.asztal){const tp=hw.topic==='v'?pick(r,SUBS):hw.topic,l=lv[tp]||'v',st=l==='v'?2:+l,a=GEO.withSeed(r,()=>GEO.genAsztal(st,tp==='m'?'mb':tp));
    tasks.push({t:'asztal',tp,star:st,sub:a.sub,g:a.g})}
  let fz=null;if(hw.fuzet){const tp=hw.topic==='v'?pick(r,SUBS):hw.topic;fz=GEO.withSeed(r,()=>GEO.nbGen(tp))}
  return JSON.parse(JSON.stringify({v:1,tasks,fz}))}

/* ---------- javítás ---------- */
const ERRMON={'Rossz nevezetes vonal':'NVL','Eltérő körzőnyílás':'KAN','Talppont a szakaszon kívül':'SZP','Rossz hossz':'PONT'};
const empty=(t,a)=>a==null||a===''||t.t==='asztal'&&!(a.objs&&a.objs.length);
function asztalTask(t,a,n){const g=GEO.hydrate(JSON.parse(JSON.stringify(t.g)));if(a){g.objs=JSON.parse(JSON.stringify(a.objs||[]));if(n!=null)g.objs=g.objs.slice(0,n);g.lbl=a.lbl?JSON.parse(JSON.stringify(a.lbl)):{};g.nm=a.nm?JSON.parse(JSON.stringify(a.nm)):[]}
  return{topic:'nv',kind:'asztal',level:t.star,sub:t.sub,g,uid:'hw',done:false,hint:0,fb:null,input:''}}
function grade(t,a){
  if(empty(t,a)){const c=t.t==='which'?LN[t.line]:t.t==='next'?t.o[0][0]:t.t==='ang'?t.a+'°':'';return{ok:false,none:true,mon:null,cor:c,e:t.t==='which'?WHY[t.line]:t.e||''}}
  if(t.t==='which'){const ok=a===t.line;return{ok,mon:ok?null:'NVL',cor:LN[t.line],e:WHY[t.line]}}
  if(t.t==='next'){const ok=+a===0;return{ok,mon:ok?null:(t.o[+a]||[])[1]||'FOG',cor:t.o[0][0],e:t.e}}
  if(t.t==='ang'){const v=parseFloat(String(a).replace(',','.').replace('°','')),ok=Math.abs(v-t.a)<0.01;return{ok,mon:ok?null:'SZAM',cor:t.a+'°',e:t.e}}
  const at=asztalTask(t,a),ev=GEO.evaluate(at),O=at.g.objs;let mon=null;
  if(!ev.ok){mon=ERRMON[ev.err]||null;if(!mon)for(let i=0;i<O.length&&!mon;i++)for(let j=0;j<i;j++){const c=O[i],d=O[j];if(c.t==='c'&&d.t==='c'&&Math.abs(c.r-d.r)<0.5&&Math.hypot(c.c.x-d.c.x,c.c.y-d.c.y)>c.r+d.r+0.5){mon='KUR';break}}
    /* két különböző nyílású (nem a csúcsból rajzolt) kör metszéspontján át húzta a vonalat → FeleMás */
    if(!mon){const V=at.g.vertex,C=O.filter(o=>o.t==='c'&&!(V&&Math.hypot(o.c.x-V.x,o.c.y-V.y)<0.6)),L=O.filter(o=>o.t==='l'||o.t==='r'||o.t==='s');
      for(let i=0;i<C.length&&!mon;i++)for(let j=0;j<i&&!mon;j++)if(Math.abs(C[i].r-C[j].r)>0.5)for(const q of GEO.rebuildPts({gp:[],go:[],objs:[C[i],C[j]]}))
        if(L.some(l=>{const dx=l.q.x-l.p.x,dy=l.q.y-l.p.y;return Math.abs((q.x-l.p.x)*dy-(q.y-l.p.y)*dx)/Math.hypot(dx,dy)<0.6})){mon='KAN';break}}
    mon=mon||'SZERK'}
  return{ok:ev.ok,mon,cor:'',line:ev.line,steps:ev.steps,e:ev.ok?t.g.why:'A helyes vonal zöld szaggatott vonallal látszik az ábrán. '+t.g.why}}
const WHY={fm:'Derékszög az oldal felezőpontjában és két egyenlő oldalrész: felezőmerőleges.',sf:'Két egyenlő szög a csúcsnál: szögfelező.',m:'A csúcsból indul, és derékszögben éri el az oldalegyenest: magasságvonal.',sv:'A csúcsot a szemközti oldal felezőpontjával köti össze, de nincs derékszög-jelölés: súlyvonal.'};
const TLAB=t=>({which:'Melyik vonal ez?',next:t.star===1?'Mit tud ez a vonal?':'A szerkesztés menete',ang:'Szögszámítás',asztal:'Szerkesztőasztal'})[t.t];

/* ---------- kirajzolás ---------- */
function whichFig(t){const P=t.P,V=P.find(p=>p.n===t.v),o=P.filter(p=>p.n!==t.v),M={x:(o[0].x+o[1].x)/2,y:(o[0].y+o[1].y)/2};
  const L=t.line==='sv'?{k:'sv',v:t.v,p:V,d:{x:M.x-V.x,y:M.y-V.y}}:GEO.triLines(P).find(x=>x.k===t.line&&x.v===t.v),X=[...P,...(L.foot?[L.foot]:[])];
  const x0=Math.min(...X.map(p=>p.x))-36,x1=Math.max(...X.map(p=>p.x))+36,y0=Math.min(...X.map(p=>p.y))-36,y1=Math.max(...X.map(p=>p.y))+36;
  return GEO.figTri(P,GEO.drawNotable(P,L)).replace(/viewBox="[^"]*"/,`class="hwfig" viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}"`)}
/* mode: 'do' (kitölthető) · 'rev' (javított) · 'lock' (csak olvasható, javítás nélkül) */
function taskHTML(t,i,a,mode,pre){pre=pre||'';const R=mode==='rev'?grade(t,a):null,dis=mode!=='do'?'disabled':'';let b='';
  const opt=(val,txt,cor)=>{const on=a!=null&&a!==''&&String(a)===String(val);return `<label class="hwopt ${R?(val===cor?'c':on?'w':''):on?'on':''}"><input type="radio" name="hwq${pre}${i}" data-hwa="${i}" value="${val}" ${on?'checked':''} ${dis}><span>${esc(txt)}</span></label>`};
  if(t.t==='which')b=whichFig(t)+'<div>Melyik nevezetes vonal a szaggatott egyenes? (A jelölések segítenek.)</div>'+t.ord.map(l=>opt(l,LN[l],t.line)).join('');
  if(t.t==='next')b=`<div>${esc(t.q)}</div>`+t.ord.map(k=>opt(k,t.o[k][0],0)).join('');
  if(t.t==='ang')b=`<div>${esc(t.q)}</div><div class="hwrow" style="margin-top:6px"><input class="hwnum" type="text" inputmode="decimal" autocomplete="off" data-hwa="${i}" value="${esc(a??'')}" ${dis}> °</div>`;
  if(t.t==='asztal')b=`<div>${t.g.text}</div><div data-hwb="${i}"></div>`;
  const rv=R?`<div style="margin-top:6px">${R.ok?'<b class="hwok">✓ Jó</b>':`<b class="hwbad">✗ ${R.none?'Nem válaszoltál':'Nem jó'}</b>${R.cor?` – helyes: <b>${esc(R.cor)}</b>`:''}${R.mon?` <span class="hwmon">${MON[R.mon][0]}: ${MON[R.mon][1]}</span>`:''}`}</div>${R.e?`<div class="hwexpl">${esc(R.e)}</div>`:''}`:'';
  return `<div class="hwtask"><div class="hwhd">${i+1}. ${TLAB(t)} <span class="hwmut">${STAR(t.star)} · ${TOP[t.tp]}</span></div>${b}${rv}</div>`}
/* az Asztal-feladatok rajzlapjai: do → rajzolható (visszajelzés nélkül, mint a Próbán); rev → lépésenként visszajátszható */
function mountBoards(root,tasks,ans,mode,onChange){root.querySelectorAll('[data-hwb]').forEach(el=>{const i=+el.dataset.hwb,t=tasks[i];if(!t)return;const a=(ans||{})[i];
  if(mode==='do'){const bt=asztalTask(t,a);GEO.Board(el,bt,{exam:true,onChange:()=>onChange&&onChange(i,{objs:bt.g.objs,lbl:bt.g.lbl||{},nm:bt.g.nm||[]})});return}
  const n=a&&a.objs?a.objs.length:0,R=mode==='rev'&&n?grade(t,a):null;let k=n;
  el.innerHTML=`<div class="hwbd"></div>${n?`<div class="hwrow hwplay"><button type="button" data-k="0">⏮</button><button type="button" data-k="-">◀</button><span></span><button type="button" data-k="+">▶</button><button type="button" data-k="n">⏭</button></div>`:mode==='rev'?'<p class="hwmut">Üres lap.</p>':''}`;
  const show=()=>{const bt=asztalTask(t,a,k);bt.done=true;if(R&&R.ok&&k===n)bt.okLine=R.line;if(mode==='rev'&&!(R&&R.ok)&&k===n)bt.g.showSol=GEO.solutionLine(bt.g,GEO.rebuildPts(bt.g));GEO.Board(el.querySelector('.hwbd'),bt,{exam:true,view:true});const s=el.querySelector('.hwplay span');if(s)s.textContent=`${k}. lépés / ${n}`};
  const p=el.querySelector('.hwplay');if(p)p.onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const v=b.dataset.k;k=v==='0'?0:v==='n'?n:Math.max(0,Math.min(n,k+(v==='+'?1:-1)));show()};
  show()})}

/* ---------- állapot, idő, fokozat ---------- */
const eff=(hw,u)=>Date.parse(u&&u.ext||hw.deadline);
const needApp=hw=>hw.n_app>0||hw.asztal;
const isDone=(hw,u)=>!!u&&(!needApp(hw)||!!u.submitted_at)&&(!hw.fuzet||!!u.photo_first_at);   // késve a szerver nem fogad el semmit, így ami beérkezett, az időbeni
const status=(hw,u,now)=>isDone(hw,u)?'ok':now>eff(hw,u)?'miss':'open';
function fokozat(list,now){let due=0,ok=0;for(const {hw,u} of list){const s=status(hw,u,now);if(s==='open')continue;due++;if(s==='ok')ok++}const miss=due-ok;return{due,ok,miss,b:!ok?null:miss===0?'gold':miss===1?'silver':null}}
const fokHTML=f=>f.b==='gold'?'<span class="hwfok gold">Arany · Szorgalmas Írnok</span>':f.b==='silver'?'<span class="hwfok silver">Ezüst fokozat</span>':'<span class="hwmut">még nincs fokozat</span>';
const fmtT=t=>{const d=new Date(t);return d.toLocaleDateString('hu-HU',{month:'short',day:'numeric',weekday:'short'})+' '+d.toLocaleTimeString('hu-HU',{hour:'2-digit',minute:'2-digit'})};
function untilTxt(t,now){const d=new Date(t),n=new Date(now),day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),k=Math.round((day(d)-day(n))/DAY),h=d.toLocaleTimeString('hu-HU',{hour:'2-digit',minute:'2-digit'});
  return (k===0?'ma':k===1?'holnap':k>1&&k<7?d.toLocaleDateString('hu-HU',{weekday:'long'}):d.toLocaleDateString('hu-HU',{month:'long',day:'numeric'}))+' '+h+'-ig'}
function leftTxt(t,now){const ms=t-now;if(ms<=0)return 'lejárt';const h=Math.floor(ms/H),m=Math.floor(ms%H/6e4);return h>=24?`${Math.floor(h/24)} nap${h%24?` ${h%24} óra`:''}`:h?`${h} óra${m?` ${m} perc`:''}`:`${Math.max(1,m)} perc`}

/* ---------- példamegoldás (demó osztály, 🧪 tesztgomb): csak kész ábrás Asztal-feladathoz ---------- */
function sampleSolve(t,bad){const g=GEO.hydrate(JSON.parse(JSON.stringify(t.g)));if(!g.target)return null;const T=g.target,k=T.k||(g.ab?'bis':g.go.length===2?'ang':'perp'),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),c=(p,r)=>({t:'c',c:{x:p.x,y:p.y},r}),u=v=>{const l=Math.hypot(v.x,v.y);return{x:v.x/l,y:v.y/l}},ad=(p,v,s)=>({x:p.x+v.x*s,y:p.y+v.y*s});
  const pair=(X,Y,first,through)=>{const D=d(X,Y),r=Math.max(D*0.62,22),r2=bad==='KAN'?r*1.25:bad==='KUR'?D*0.38:r,rr=bad==='KUR'?D*0.38:r,a=c(X,rr),b=c(Y,r2);if(bad==='KUR')return{objs:[...first,a,b]};
    const I=GEO.rebuildPts({gp:[],go:[],objs:[a,b]});if(I.length<2)return{objs:[...first,a,b]};const far=through?I.reduce((p,q)=>d(p,through)>d(q,through)?p:q):null;
    return{objs:[...first,a,b,{t:'l',p:through?{x:through.x,y:through.y}:I[0],q:through?far:I[1]}]}};
  if(k==='bis')return pair(g.ab[0],g.ab[1],[]);
  if(k==='fm'){const [X,Y]=g.gp.filter(p=>p.n!==T.v);return pair(X,Y,[])}
  const V=g.vertex;
  if(k==='sf'||k==='ang'){const rays=k==='ang'?g.go.map(o=>u({x:o.q.x-o.p.x,y:o.q.y-o.p.y})):g.gp.filter(p=>p.n!==T.v).map(p=>u({x:p.x-V.x,y:p.y-V.y})),R=80;return pair(ad(V,rays[0],R),ad(V,rays[1],R),[c(V,R)],V)}
  const b=k==='m'?g.gp.filter(p=>p.n!==T.v):[g.go[0].p,g.go[0].q],w=u({x:b[1].x-b[0].x,y:b[1].y-b[0].y}),s=(V.x-b[0].x)*w.x+(V.y-b[0].y)*w.y,F=ad(b[0],w,s),h=d(V,F),R=Math.max(h*1.25,h+20,30),q=Math.sqrt(R*R-h*h),first=[];
  if(k==='m')first.push({t:'l',p:{x:b[0].x,y:b[0].y},q:{x:b[1].x,y:b[1].y}});first.push(c(V,R));const X=ad(F,w,-q),Y=ad(F,w,q);
  if(h<1){const z=pair(X,Y,first);return z}return pair(X,Y,first,V)}
const goodAns=t=>t.t==='which'?t.line:t.t==='next'?0:t.t==='ang'?String(t.a):sampleSolve(t);

const CSS=`
.hwx{color:#2a1d14}.hwtask{border:1px solid #e0d2b0;border-radius:12px;padding:10px 12px;margin:10px 0;background:#fff;color:#14303d}.hwhd{font-weight:800;margin-bottom:6px}
.hwmut{color:#6b6256;font-size:.86em;font-weight:400}.hwok{color:#1b7a3a}.hwbad{color:#b3361f}
.hwopt{display:flex;gap:8px;align-items:center;padding:8px;border-radius:8px;margin:3px 0;border:1.5px solid #dfe6ea;cursor:pointer;line-height:1.35}.hwopt input{width:20px;height:20px;min-height:0;flex:none;margin:0}.hwopt.on{border-color:#14303d}
.hwopt.c{border-color:#1b7a3a;background:#e3f5ea}.hwopt.w{border-color:#b3361f;background:#fbe5e0}
.hwmon{display:inline-block;background:#fbe5e0;color:#7c2a18;border-radius:8px;padding:1px 8px;font-size:.88em}.hwexpl{font-size:.94em;margin-top:6px;padding:7px 10px;border-left:4px solid #b07d1a;background:#fffaf0;border-radius:4px}
.hwfig{display:block;width:100%;max-width:320px;max-height:300px;margin:4px auto 8px;background:#fff}.hwrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.hwnum{width:110px;font-size:1.1rem;padding:8px;border-radius:8px;border:1.5px solid #9fb3bd;background:#fff;color:#14303d}
.hwplay{justify-content:center;margin-top:6px}.hwplay button{min-width:42px;min-height:38px;border-radius:9px;border:1.5px solid #9fb3bd;background:#fff;color:#14303d;cursor:pointer;font-size:1rem}
.hwfok{display:inline-block;font-weight:800;padding:2px 12px;border-radius:99px;color:#fff}.hwfok.gold{background:#a87300}.hwfok.silver{background:#66717c}
`;
function css(){if(document.getElementById('hwCSS'))return;const s=document.createElement('style');s.id='hwCSS';s.textContent=CSS;document.head.appendChild(s)}
window.HAZI={H,DAY,TOP,SUBS,LN,MON,CHIPS,STAR,esc,rngOf,pick,genTasks,grade,empty,TLAB,taskHTML,mountBoards,eff,needApp,isDone,status,fokozat,fokHTML,fmtT,untilTxt,leftTxt,sampleSolve,goodAns,css,bank:{DEF,NXT,ANG}};
})();
