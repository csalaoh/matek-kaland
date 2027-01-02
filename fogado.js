/* =====================================================================
   Matek-kaland v2.1 – CSORBA KUPA (Fogadó) + HIRDETŐFAL
   A teremben az osztály pihenő hősei ülnek: becenév és szint látszik, az nem, hogy ki mióta nem gyakorolt.
   A szerver (student_inn) csak azokat küldi, akik 14 napon belül gyakoroltak, de az utolsó 5 percben nem; a sorrend: heti cél (3 nap), aztán a legfrissebb.
   A képrétegek: Képek/fogado/ (háttér, csapos, 6 hős × 21 hely) és a fogado-retegek.json (csak forrás, az app az INN_META-t használja). Rajzolás: elöl=false talpmagasság szerint a csapossal, aztán elöl=true.
   A helyek a belépéskor dőlnek el, és amíg a diák nézi, nem változnak. A saját hős a 17. helyen áll.
   ===================================================================== */
const INN_DIR='Képek/fogado/',INN_OWN=17;
const INN_SEATS=[18,19,20,21,15,16,13,14,12,10,11,9,8,6,5,7,2,3,1,4];   // a legjobb helyektől a galériáig
const INN_CLS={harcos:'harcos',magus:'magus',gyogyito:'gyogyito'};
const innChar=(cls,g)=>INN_CLS[cls]?`${INN_CLS[cls]}-${g==='l'?'lany':'fiu'}`:null;
/* A rétegek helye a kódban van (a Képek/fogado/fogado-retegek.json-ból), mert a gépen fájlként megnyitva a böngésző nem engedi külön letölteni.
   INN_LAP: hős → a 21 hely sorban, [x, y, szélesség, magasság, talpmagasság]. */
const INN_FILES=['01-galeria1.webp','02-galeria2.webp','03-galeria3.webp','04-galeria4.webp','05-falitabla1.webp','06-falitabla2.webp','07-falitabla3.webp','08-lepcso-fent.webp','09-lepcso-lent.webp','10-hatso-asztal-bal.webp','11-hatso-asztal-jobb.webp','12-kandallo-bogres.webp','13-kandallo-bal.webp','14-kandallo-hatso.webp','15-kandallo-elso-szek.webp','16-kandallo-jobb.webp','17-kozep-elol.webp','18-kozep-beszelo.webp','19-kozep-botos.webp','20-bar-ivo.webp','21-bar-pult.webp'];
const INN_LAP={
 'harcos-fiu':[[845,42,61,156,197],[917,36,74,162,197],[1270,39,66,159,197],[1340,40,64,157,196],[777,378,149,265,642],[927,380,106,249,628],[1027,381,101,238,618],[1303,264,112,183,446],[1187,363,97,205,566],[524,433,121,229,661],[620,450,166,364,812],[14,659,253,344,1001],[0,243,269,640,882],[243,528,344,423,950],[368,574,164,355,928],[497,521,114,201,720],[650,529,282,519,1047],[952,502,200,387,888],[1141,517,159,386,902],[1358,463,179,316,777],[1482,514,267,402,914]],
 'harcos-lany':[[845,42,61,156,197],[917,36,74,162,197],[1270,39,66,159,197],[1340,39,66,158,196],[777,378,149,241,618],[927,378,106,252,628],[1027,381,101,241,621],[1303,264,112,184,446],[1192,362,96,208,569],[512,432,128,224,655],[620,449,166,364,812],[14,659,253,344,1001],[0,262,269,617,878],[243,527,343,425,951],[356,574,175,357,929],[497,522,113,200,720],[650,529,285,519,1047],[952,502,200,387,888],[1141,517,159,386,902],[1354,462,183,316,777],[1482,525,267,391,915]],
 'magus-fiu':[[844,42,62,154,195],[917,35,74,163,197],[1271,38,65,159,196],[1340,38,63,159,195],[777,378,149,252,629],[927,379,106,249,627],[1027,382,99,237,618],[1304,263,83,185,446],[1187,362,98,161,522],[507,432,133,215,645],[620,449,150,367,815],[14,659,223,334,992],[0,262,269,624,884],[243,527,343,426,952],[368,574,163,353,926],[497,522,112,195,715],[651,529,287,519,1047],[951,502,201,387,888],[1141,516,158,386,901],[1358,462,182,319,780],[1556,532,193,384,915]],
 'magus-lany':[[845,42,61,153,194],[917,36,75,162,197],[1271,39,65,158,196],[1340,39,63,158,195],[777,378,149,298,675],[927,378,106,250,627],[1027,381,101,240,620],[1305,264,110,183,446],[1179,361,107,190,550],[506,432,134,267,698],[620,449,166,375,822],[14,659,253,344,1001],[0,262,269,621,882],[243,527,343,429,954],[368,574,163,355,928],[497,522,112,200,720],[651,532,292,517,1048],[952,502,200,387,888],[1141,517,159,385,901],[1359,462,182,321,782],[1556,534,193,382,915]],
 'gyogyito-fiu':[[844,42,62,154,195],[917,36,75,162,197],[1271,39,65,158,196],[1340,39,63,158,195],[777,378,149,241,618],[921,380,112,247,626],[1027,382,101,238,619],[1305,264,111,182,445],[1179,362,105,182,543],[512,432,128,222,653],[620,449,166,365,813],[14,659,253,344,1001],[0,263,269,637,899],[243,527,343,441,966],[369,574,162,354,927],[497,522,112,200,721],[651,528,285,521,1048],[952,502,200,387,888],[1141,516,159,386,901],[1360,462,179,321,782],[1556,531,193,385,915]],
 'gyogyito-lany':[[844,42,62,153,194],[917,36,75,162,197],[1271,39,65,158,196],[1340,39,63,158,195],[777,379,149,267,645],[927,382,106,247,628],[1027,382,101,240,621],[1305,264,110,182,445],[1179,363,106,181,543],[506,432,134,262,693],[620,449,166,364,812],[14,659,253,344,1001],[0,287,269,598,884],[243,527,343,424,950],[369,574,164,352,924],[497,522,111,200,720],[651,532,285,517,1048],[952,502,200,387,888],[1141,517,158,385,901],[1360,462,177,312,773],[1480,525,269,391,915]],
};
const INN_META={kepmeret:[1920, 1073],hatter:'fogado-nappal-hatter.webp',csapos:{"fajl": "csapos.webp", "x": 1676, "y": 415, "w": 150, "h": 214, "talp_y": 628},helyek:INN_FILES.map((f,i)=>({id:i+1,elol:[12, 15, 16, 17, 18, 19].includes(i+1)})),
  retegek:Object.fromEntries(Object.entries(INN_LAP).map(([k,L])=>[k,Object.fromEntries(L.map(([x,y,w,h,talp_y],i)=>[i+1,{fajl:`${k}/${INN_FILES[i]}`,x,y,w,h,talp_y}]))]))};
let INN={meta:INN_META,bad:false,data:null,seats:null,layers:[],busy:false,off:false,draft:'',msg:'',at:0},INN_HIT={};

/* a rejtély jelei: dátum szerint, név nélkül */
const INN_SIGNS=[
  {from:'2027-01-18',to:'2027-01-24',ic:'🦷',h:'Mi történt a sarokkal?',t:'Valami megrágta a Hirdetőfal sarkát. A Fogadós esküszik, hogy este még ép volt.'},
  {from:'2027-01-25',to:'2027-01-31',ic:'📦',h:'NE NYISSÁTOK KI!',t:'Lezárt láda érkezett a kikötőből, feladó nélkül. Szellőzőlyukak vannak rajta. Néha megmozdul.'},
  {from:'2027-02-01',to:'2027-02-07',ic:'🪵',h:'A láda üres',t:'Reggelre felnyílt. A Fogadós megnézte a deszkákat: nem kívülről törték fel, hanem belülről.'},
  {from:'2027-02-08',to:'2027-02-14',ic:'ship',h:'Valami közeledik',t:'A világítótorony őre hajót látott a ködben. Nem kereskedőhajó, és nem válaszol a jelzésekre.',until:'2027-02-15'}];
const innSign=(d=isoDay())=>INN_SIGNS.find(s=>d>=s.from&&d<=s.to);
const INN_FACTS=[
  'Az egyenlőségjelet Robert Recorde találta ki 1557-ben. Azért két egyforma vonal, mert szerinte „nincs két dolog, ami egyenlőbb lehetne”.',
  'Az algebra szó egy arab könyv címéből jön: al-Hvárizmi írta Bagdadban, a 9. században. Az ő nevéből lett az algoritmus is.',
  'Ismeretlenre az x betűt René Descartes tette szokássá 1637-ben.',
  'A + és a − jel nyomtatásban először 1489-ben jelent meg, Johannes Widmann német számtankönyvében.',
  'Körzővel és vonalzóval nem lehet minden szöget három egyenlő részre osztani. Kétezer évig próbálták, mire Pierre Wantzel 1837-ben bebizonyította, hogy lehetetlen.',
  'Gauss 18 évesen jött rá, hogy a szabályos 17-szög megszerkeszthető körzővel és vonalzóval.',
  'Amit körzővel és vonalzóval meg lehet szerkeszteni, annak minden pontja csak körzővel is megszerkeszthető.',
  'Ha egy háromszög nem szabályos, akkor a súlypontja, a magasságpontja és a körülírt körének középpontja egy egyenesen van. Ez az Euler-egyenes.',
  'Eukleidész könyvéből, az Elemekből több mint kétezer évig tanultak geometriát.',
  'Bolyai János 21 éves sem volt, amikor ezt írta az apjának a felfedezéséről: „semmiből egy ujj, más világot teremtettem”.',
  'A Rubik-kockának több mint 43 trillió állása van, mégis bármelyikből legfeljebb 20 forgatással kirakható.',
  'Bármilyen térkép kiszínezhető négy színnel úgy, hogy a szomszédos országok színe eltérjen. A bizonyításhoz 1976-ban számítógép kellett.'];
const innFact=()=>INN_FACTS[Math.floor(Date.parse(isoDay()+'T12:00:00Z')/864e5)%INN_FACTS.length];
/* minta az előnézethez (vendégként, elozetes=1): kitalált hősök */
const INN_DEMO=()=>({heroes:['Holdfény','Villám','Kavics','Szikra','Morzsa','Északi','Pixel','Füge','Zápor','Kormos','Mandula','Tüske','Gomba','Csillám'].map((nick,i)=>({nick,clvl:1+(i*5)%9,cls:Object.keys(INN_CLS)[i%3],g:i%2?'l':'f'})),
  board:{news:[{body:'Ez egy mintahír. Az igaziakat a tanári felületen, a Hirdetőfal fülön írod.'}],tests:[{body:'Szerkesztések (minta)',day:'2027-01-28'}],kids:[{body:'Megvan az első Mérnöki pecsétem!',nick:'Holdfény'}],week:{heroes:14,tasks:312,pct:74},up:'Szikra',mine:{week:0,pending:0}}});

async function innFetch(){
  if(INN.busy)return;INN.busy=true;INN.off=false;
  const jobs=[];
  if(ACC&&SB_ON())jobs.push(rpc('student_inn',{p_token:ACC.token}).then(d=>{INN.data=d}).catch(()=>{INN.off=true}));
  else INN.data=/[?&]elozetes=1/.test(location.search)?INN_DEMO():{heroes:[],board:{}};
  await Promise.all(jobs);INN.busy=false;innSeat();if(S.mode==='inn'){innRender();innCenter()}}
function innSeat(){const L=[],hs=(INN.data&&INN.data.heroes||[]).slice(0,INN_SEATS.length);hs.forEach((h,i)=>L.push({...h,id:INN_SEATS[i]}));
  if(S.cls)L.push({nick:ACC?ACC.nick:'Te',clvl:S.clvl,cls:S.cls,g:S.gender,id:INN_OWN,me:true});INN.seats=L}
const innLayer=(c,id)=>{const r=INN.meta&&INN.meta.retegek[c];return r?Array.isArray(r)?r.find(x=>+x.id===id):r[id]||r[String(id).padStart(2,'0')]:null};
/* rajzolási sorrend: hátsó sor + csapos talpmagasság szerint, aztán az elöl állók */
function innLayers(){const M=INN.meta;if(!M)return [];const front=id=>{const h=(Array.isArray(M.helyek)?M.helyek:Object.values(M.helyek||{})).find(x=>+x.id===id);return !!(h&&h.elol)};
  const L=(INN.seats||[]).map(s=>{const l=innLayer(innChar(s.cls,s.g),s.id);return l&&{...l,s,front:front(s.id)}}).filter(Boolean);
  if(M.csapos)L.push({...M.csapos,s:null,front:false});
  return L.sort((a,b)=>a.front-b.front||a.talp_y-b.talp_y)}
const innSize=()=>{const k=INN.meta&&INN.meta.kepmeret;return Array.isArray(k)?k:k?[k.w||k.szelesseg||1920,k.h||k.magassag||1073]:[1920,1073]};
const innSrc=f=>INN_DIR+String(f).split('/').map(encodeURIComponent).join('/');

function innRoomHTML(){
  if(INN.bad)return '<p class="introbox">A Fogadó képe most nem töltődött be. Lehet, hogy gyenge a net. <button type="button" class="btn sm" data-inn="retry">Próbáld újra</button></p>';
  const [W,H]=innSize(),bg=INN.meta.hatter&&(INN.meta.hatter.fajl||INN.meta.hatter)||'fogado-nappal-hatter.webp',night=NIGHT();
  INN.layers=night?[]:innLayers();
  const me=INN.layers.find(l=>l.s&&l.s.me);
  return `<div class="innwrap" id="innWrap"><div class="inn ${night?'night':''}" id="innRoom" style="aspect-ratio:${W}/${H}"><img class="innbg" src="${innSrc(bg)}" alt="A Csorba Kupa terme" draggable="false" onerror="innNoBg(this)">
    ${INN.layers.map((l,i)=>`<img class="innl ${l.s&&l.s.me?'me':''}" data-i="${i}" src="${innSrc(l.fajl)}" alt="${l.s?esc(l.s.nick):''}" draggable="false" style="left:${l.x/W*100}%;top:${l.y/H*100}%;width:${l.w/W*100}%;height:${l.h/H*100}%" onerror="innImgRetry(this)">`).join('')}
    ${me?`<span class="innme" style="left:${(me.x+me.w/2)/W*100}%;top:${me.y/H*100}%">▼ Te</span>`:''}
    ${night?'<span class="innz" style="left:44%;top:12%">z z z</span><span class="innz" style="left:66%;top:9%">z z</span><div class="innclosed"><b>„A falu alszik, vándor. Zárva vagyunk, nyitás hajnalban.”</b><br>A hősöd is alszik, reggel 6:30-kor ébred.</div>':''}
    <span class="inntip" id="innTip"></span></div></div>`}
/* egy-egy kép letöltése elakadhat: a háttér háromszor, a hősök egyszer próbálják újra; csak azután jön a hibaszöveg, illetve marad ki a hős */
const innAgain=(im,n)=>{const u=im.src.split('?')[0];setTimeout(()=>{if(im.isConnected)im.src=`${u}?u=${n}`},700*n)};
function innNoBg(im){const n=+(im.dataset.u||0);if(n<3){im.dataset.u=n+1;innAgain(im,n+1);return}INN.bad=true;if(S.mode==='inn')innRender()}
function innImgRetry(im){if(im.dataset.u){im.remove();return}im.dataset.u=1;innAgain(im,1)}
function innCenter(){const w=$('innWrap');if(!w)return;const l=INN.layers.find(x=>x.s&&x.s.me),[W]=innSize();w.scrollLeft=(l?(l.x+l.w/2)/W:.42)*w.scrollWidth-w.clientWidth/2}

const innShip=`<svg viewBox="0 0 220 90" aria-hidden="true" style="width:100%;border-radius:6px;background:linear-gradient(#8fa3ad,#c9d3d6)"><path d="M40 62h140l-16 18H58z" fill="#3c4a52" opacity=".75"/><path d="M108 14v48M108 18c22 6 30 22 30 38h-30zM102 24c-18 6-26 18-28 32h28z" stroke="#3c4a52" stroke-width="2" fill="#52626b" opacity=".6"/><rect y="50" width="220" height="16" fill="#dfe6e8" opacity=".55"/><rect y="70" width="220" height="20" fill="#dfe6e8" opacity=".8"/></svg>`;
function innBoardHTML(){
  const b=(INN.data&&INN.data.board)||{},P=[],p=(cls,ic,h,t)=>P.push(`<div class="innp ${cls}"><b>${ic} ${h}</b><div>${t}</div></div>`);
  const day=d=>new Date(d+'T12:00:00').toLocaleDateString('hu-HU',{month:'long',day:'numeric',weekday:'long'}),left=d=>petDays(isoDay(),d);
  (b.tests||[]).forEach(t=>{const n=left(t.day);p('test','📝','Dolgozat',`${esc(t.body)}<br><b>${day(t.day)}</b> (${n<=0?'ma':n===1?'holnap':`${n} nap múlva`})`)});
  (b.news||[]).forEach(n=>p('master','📜','A Mester híre',esc(n.body).replace(/\n/g,'<br>')));
  const sg=innSign();if(sg)p('sign',sg.ic==='ship'?'🌫️':sg.ic,sg.h,`${sg.ic==='ship'?innShip:''}${sg.t}${sg.until?`<br><b>Még ${left(sg.until)} nap.</b>`:''}`);
  if(typeof nyCedulak==='function')nyCedulak().forEach(c=>p('kid','📌',esc(c.who),`„${esc(c.body)}”`));
  if(b.week&&b.week.tasks)p('','📊','Ezen a héten',`<b>${b.week.heroes}</b> hős gyakorolt, együtt <b>${b.week.tasks}</b> feladatot oldottatok meg. <b>${b.week.pct}%</b> lett jó.`);
  if(b.up)p('up','🚀','Lendületben',`<b>${esc(b.up)}</b> ezen a héten pontosabb, mint az előző kettőben. Szép munka!`);
  (b.kids||[]).forEach(k=>p('kid','✏️',`${esc(k.nick)} írta`,esc(k.body)));
  p('','💡','Tudtad?',innFact());
  const m=b.mine||{},full=(m.week||0)>=3;
  const form=!ACC?'<p class="tiny">Hírt csak belépve küldhetsz.</p>':NIGHT()?'':`<div class="innform"><b>✏️ Van egy híred az osztálynak?</b>${full?'<p class="tiny">Ezen a héten már három hírt küldtél. Hétfőtől újra lehet.</p>'
    :`<textarea id="innNews" maxlength="160" rows="2" placeholder="Legfeljebb 160 karakter">${esc(INN.draft)}</textarea><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button type="button" class="btn sm" data-inn="send">Elküldöm</button><span class="tiny"><span id="innCnt">${INN.draft.length}</span> / 160 · a Mester nézi át, utána kerül ki · a héten még ${3-(m.week||0)}</span></div>`}
    ${m.pending?`<p class="tiny">⏳ ${m.pending} híred vár jóváhagyásra.</p>`:''}${INN.msg?`<p class="tiny"><b>${INN.msg}</b></p>`:''}</div>`;
  return `<h3 class="innh" id="innBoard">📌 Hirdetőfal</h3>${INN.off?'<p class="tiny">A hírek most nem töltődtek be. Próbáld újra egy kicsit később!</p>':''}<div class="innboard">${P.join('')}</div>${form}`}
function innRender(){const v=$('modeView'),f=$('modeFoot');if(!v||S.mode!=='inn')return;const w=$('innWrap'),sl=w?w.scrollLeft:null,foc=document.activeElement&&document.activeElement.id==='innNews';
  const n=(INN.seats||[]).filter(s=>!s.me).length;
  v.innerHTML=`<div class="lvl story-l">🍺 Csorba Kupa</div><p class="introbox">${NIGHT()?'Éjszaka üres a terem. A Hirdetőfalat azért elolvashatod.':`Itt pihennek a hősök két kaland között.${n?` Most <b>${n}</b> társad van bent. Koppints rájuk!`:''}`}</p>${typeof nyUgyHTML==='function'?nyUgyHTML():''}${typeof szUgyHTML==='function'?szUgyHTML():''}${innRoomHTML()}${innBoardHTML()}<p><button class="btn ghost" data-m="falu">Vissza a faluba</button></p>`;
  if(f)f.innerHTML='';const w2=$('innWrap');if(w2&&sl!==null)w2.scrollLeft=sl;else innCenter();if(foc&&$('innNews')){$('innNews').focus();$('innNews').setSelectionRange(INN.draft.length,INN.draft.length)}}
/* belépéskor: friss lista és új ülésrend; közben már látszik a legutóbbi */
function innEnter(){if(typeof nyFetch==='function')nyFetch();INN.msg='';INN.bad=false;if(Date.now()-INN.at<15000&&INN.data){innRender();return}INN.at=Date.now();INN.seats=null;innRender();innFetch()}

/* koppintás / egér: a legfelső hős, akinek a képe ott nem átlátszó */
function innAlpha(i,x,y){const l=INN.layers[i];let c=INN_HIT[l.fajl];
  if(!c){const im=document.querySelector(`.innl[data-i="${i}"]`);if(!im||!im.complete||!im.naturalWidth)return false;
    c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0);INN_HIT[l.fajl]=c}
  try{return c.getContext('2d',{willReadFrequently:true}).getImageData(Math.floor((x-l.x)/l.w*c.width),Math.floor((y-l.y)/l.h*c.height),1,1).data[3]>40}catch(e){return true}}
function innPoint(e){const r=$('innRoom');if(!r||NIGHT())return;const tip=$('innTip'),b=r.getBoundingClientRect(),[W,H]=innSize(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;
  for(let i=INN.layers.length-1;i>=0;i--){const l=INN.layers[i];if(x<l.x||y<l.y||x>=l.x+l.w||y>=l.y+l.h||!innAlpha(i,x,y))continue;
    tip.innerHTML=l.s?`<b>${esc(l.s.nick)}</b> · ${l.s.clvl}. szint${l.s.me?' · ez te vagy':''}`:'<b>A Fogadós</b> · „Jó újra látni, vándor!”';
    tip.style.left=Math.max(8,Math.min(92,(l.x+l.w/2)/W*100))+'%';tip.style.top=Math.max(9,l.y/H*100)+'%';tip.classList.add('on');return}
  tip.classList.remove('on')}
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.target.closest&&e.target.closest('#innRoom'))innPoint(e)});
document.addEventListener('input',e=>{if(e.target.id==='innNews'){INN.draft=e.target.value;const c=$('innCnt');if(c)c.textContent=INN.draft.length}});
document.addEventListener('click',async e=>{const c=e.target.closest;if(!c)return;
  if(e.target.closest('#innRoom')){innPoint(e);return}
  const b=e.target.closest('[data-inn]');if(!b)return;if(b.dataset.inn==='retry'){INN.bad=false;innRender();return}if(b.dataset.inn!=='send')return;
  const t=INN.draft.trim();if(t.length<5){INN.msg='Írj legalább néhány szót!';innRender();return}
  b.disabled=true;
  try{const bd=await rpc('student_news_add',{p_token:ACC.token,p_body:t});if(INN.data)INN.data.board=bd;INN.draft='';INN.msg='Elküldve. Ha a Mester jóváhagyja, kikerül a falra.'}
  catch(x){INN.msg=/news_limit/.test(x.message)?'Ezen a héten már három hírt küldtél. Hétfőtől újra lehet.':/news_long/.test(x.message)?'Ez túl hosszú: legfeljebb 160 karakter lehet.':'Most nem sikerült elküldeni. Próbáld újra egy kicsit később!'}
  innRender()});
