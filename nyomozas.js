/* ================= A SZIGET REJTÉLYE: A NYOMOZÓNAPLÓ (2027. január 18. – február 15.) =================
   Itt nincs történet és nincs megfejtés: minden szöveget a szerver ad ki, és csak akkor, amikor a diák megszerezte.
   Az ablakot és a Könyvet a sziget.js adja (szRender, SZV.v==='nagy'). A napló csak belépve működik.
   Mentés: S.nyj={w: hány hét jutalma van kifizetve, t: {nyom száma: 1} kész szerkesztések a térképen}. */
const NY_TOL='2027-01-18',NY_ARANY=50,NY_XP=75;
const NY_ON=()=>!!ACC&&islOpen(3)&&(isoDay()>=NY_TOL||TESTER());
let NY={d:null,at:0,busy:false,err:'',ful:'nyom',ki:'',biz:'',msg:null,task:null,val:{}};
const nyS=()=>S.nyj&&typeof S.nyj==='object'&&S.nyj.t?S.nyj:(S.nyj={w:0,t:{}});
const nyRajz=()=>{if(SZV&&SZV.v==='nagy')szRender();else if(S.mode==='inn'&&!SZV)innRender()};
const nyHet=n=>Math.floor((n-1)/3)+1;
function nyVesz(d,csend){const volt=NY.d&&NY.d.clues?NY.d.clues.length:null;NY.d=d;NY.at=Date.now();NY.err='';if(!d||!d.clues)return;
  const s=nyS(),w=Math.floor(d.clues.length/3);
  if(w>s.w){const k=w-s.w;s.w=w;S.gold+=k*NY_ARANY;addXP(k*NY_XP);if(typeof sfx==='function')sfx('coin');banner(`🕵️ Megvan a hét mindhárom nyoma! +${k*NY_XP} XP, +${k*NY_ARANY} ${T().cur}`);save();renderChar()}
  else if(!csend&&volt!==null&&d.clues.length>volt)banner('🕵️ Új nyomot szereztél! A Csorba Kupában olvashatod el.')}
async function nyFetch(teszt){if(!NY_ON()||NY.busy)return;NY.busy=true;
  try{if(NET.out.length)await sync({silent:true});nyVesz(await rpc('student_case',{p_token:ACC.token,...(teszt?{p_teszt:teszt}:{})}),!!teszt)}
  catch(e){NY.err=/PGRST202|Could not find|does not exist/i.test(e.message||'')?'nincs':'net'}
  finally{NY.busy=false}
  nyRajz()}
/* szinkron után: ha új megoldások mentek fel, legfeljebb két percenként megnézi, lett-e új nyom */
function nyAuto(n){if(n&&NY_ON()&&!NY.err&&Date.now()-NY.at>12e4&&(!NY.d||NY.d.next&&NY.d.next.parts||NY.d.soon))nyFetch()}
const nyReszek={jo:n=>`${n} jó megoldás${nvKinds().length?' a szerkesztésekből':''}`,nap:n=>`legalább ${n} különböző napon`,nehez:n=>`${n} jó megoldás legalább ★★ szinten`,sor:n=>`ebből ${n} egymás után`,szorny:n=>`${n} legyőzött szörny a Bestiáriumban`,csillag:n=>`${n} jó ★★★ megoldás`};
const nyNap=d=>new Date(d+'T12:00:00').toLocaleDateString('hu-HU',{month:'long',day:'numeric',weekday:'long'});
function nyKovHTML(rovid){const x=NY.d.next;if(!x)return rovid?(NY.d.end?'Kiderült az igazság!':NY.d.final?'Leadtad a megoldásodat. Február 15-én kiderül!':'Mind a 12 nyom megvan. Ki volt a tettes?'):'';
  if(x.from)return rovid?`A következő nyom: ${nyNap(x.from)}`:`<div class="sznyom zart"><b>🔒 ${x.n}. nyom</b><p>Ezt ${nyNap(x.from)} kezdheted keresni. Addig nézd át újra a nyomokat és a cédulákat!</p></div>`;
  const P=x.parts||[];if(rovid)return `A következő nyomhoz: ${P.map(p=>`${p.have} / ${p.need}`).join(' · ')}`;
  return `<div class="sznyom zart"><b>🔒 ${x.n}. nyom</b><ul class="nykell">${P.map(p=>`<li class="${p.have>=p.need?'ok':''}"><span>${p.have>=p.need?'✓':'○'} ${nyReszek[p.t](p.need)}</span><b>${p.have} / ${p.need}</b></li>`).join('')}</ul><p class="tiny">Segítséggel megoldott feladat nem számít bele.</p></div>`}
function nyUgyHTML(){if(!NY_ON())return '';const d=NY.d;
  if(!d)return NY.err&&(NY.err==='net'||TESTER())?`<p class="tiny">🕵️ A nyomozónapló most nem érhető el.${NY.err==='nincs'?' (A szerveren még nem futott le az SQL.)':''}</p>`:'';
  if(d.soon)return '';
  return `<button type="button" class="szugy" data-ny="nyit"><span aria-hidden="true">🕵️</span><span><b>A Sziget Rejtélye: nyomozónapló</b><em>${nyKovHTML(true)}</em></span></button>`}
/* a hét cédulái a Hirdetőfalra */
const nyCedulak=()=>NY_ON()&&NY.d&&NY.d.notes&&!NY.d.end?NY.d.notes.filter(c=>c.week===NY.d.het):[];
const nyCedHTML=c=>`<div class="nyced"><p>„${esc(c.body)}”</p><em>${esc(c.who)}</em></div>`;
function nyNyomokHTML(){const d=NY.d,hetek=[...new Set([...d.notes.map(c=>c.week),...d.clues.map(c=>nyHet(c.n))])].sort((a,b)=>b-a);
  return `<details class="nyeset" ${d.clues.length?'':'open'}><summary>Az eset</summary><p>${esc(d.eset)}</p></details>
   ${d.ossz?`<div class="szkerd"><b>Eddig ezt tudjuk</b><p>${esc(d.ossz)}</p></div>`:''}${nyKovHTML()}
   ${hetek.map((w,i)=>`<details class="nyhet" ${i<1||hetek.length<3&&i<2?'open':''}><summary>${w}. hét</summary>
     ${d.clues.filter(c=>nyHet(c.n)===w).reverse().map(c=>`<div class="sznyom"><b>${c.n}. nyom: ${esc(c.title)}</b><p>${esc(c.body)}</p>${c.step&&!nyS().t[c.n]?'<p><button type="button" class="btn ghost sm" data-ny="ful:terkep">🗺️ Megszerkesztem a térképen</button></p>':''}</div>`).join('')}
     ${d.notes.some(c=>c.week===w)?`<p class="nycim">📌 Cédulák a Hirdetőfalról</p>${d.notes.filter(c=>c.week===w).map(nyCedHTML).join('')}`:''}</details>`).join('')}`}
function nyGyanuHTML(){const d=NY.d,ki=d.suspects.filter(s=>s.out).length,tilt=!d.tries&&!d.teszt;
  const biz=()=>[...d.clues.map(c=>['n'+c.n,`${c.n}. nyom: ${c.title}`]),...d.notes.map(c=>['c'+c.n,`Cédula (${c.who}): „${c.body.slice(0,38).trim()}…”`])];
  return `<p class="szal">Ha egy nyom vagy cédula bizonyítja, hogy valaki ártatlan, zárd ki! Nem elég, hogy valaki nem tűnik gyanúsnak. A Könyv is segít. <b>${ki} kizárva, ${d.suspects.length-ki} maradt.</b></p>
   <p class="tiny">${tilt?'Ma már kétszer tévedtél, holnap próbálkozhatsz újra.':`Ma még ${d.teszt?'bármennyiszer':['','egyszer','kétszer'][d.tries]} tévedhetsz.`}</p>
   <div class="nygy">${d.suspects.map(s=>`<div class="${s.out?'ki':''}"><p><span aria-hidden="true">${s.ic}</span> <b>${esc(s.name)}</b></p><p>${s.out?`✗ Kizárva. ${esc(s.said||'')}`:esc(s.why)}</p>
     ${s.out||d.end?'':NY.ki===s.k?`<label>Mi bizonyítja, hogy ártatlan?<select data-nyv="biz"><option value="">Válassz bizonyítékot!</option>${biz().map(([k,t])=>`<option value="${k}" ${NY.biz===k?'selected':''}>${esc(t)}</option>`).join('')}</select></label><p class="szgomb"><button type="button" class="btn sm" data-ny="kizar" ${NY.busy?'disabled':''}>Kizárom</button><button type="button" class="btn ghost sm" data-ny="ki:">Mégsem</button></p>`
      :tilt||!biz().length?'':`<button type="button" class="btn ghost sm" data-ny="ki:${s.k}">Kizárom, mert…</button>`}</div>`).join('')}</div>`}
/* térkép: a szerver adja az ábrát ([név,x,y,ikon,felirat] pontok, [fajta,x1,y1,x2,y2,név] vonalak) */
const nyLep=()=>NY.d.clues.filter(c=>c.step);
function nyFeladat(c){const s=c.step,gp=s.gp.map(([n,x,y,ic,l])=>({n,x,y,ic,l})),P=(x,y)=>gp.find(p=>Math.abs(p.x-x)<.01&&Math.abs(p.y-y)<.01)||{x,y},
    go=s.go.map(([t,a,b,e,f,name])=>({t,p:P(a,b),q:P(e,f),...(name?{name}:t==='l'?{halv:1}:{})})),pt=go.find(o=>o.name),
    yy=x=>pt.p.y+(x-pt.p.x)*(pt.q.y-pt.p.y)/(pt.q.x-pt.p.x);
  return {topic:'nv',kind:'asztal',level:1,uid:'ny'+c.n,done:false,hint:0,g:{gp,go,objs:[],others:[],min:s.min,vertex:s.vertex&&gp.find(p=>p.n===s.vertex),target:{p:{x:s.p[0],y:s.p[1]},d:{x:s.d[0],y:s.d[1]},name:s.nev},
    bg:`<rect width="${GEO.W}" height="${GEO.H}" fill="#f2ecd6"/><path d="M0 ${yy(0)}L${GEO.W} ${yy(GEO.W)}V${GEO.H}H0z" fill="#bfdbe3"/><path d="M30 395q12-9 24 0t24 0M180 425q12-9 24 0t24 0M310 385q12-9 24 0t24 0" fill="none" stroke="#7fb0be" stroke-width="2"/>`}}}
function nyTerkepHTML(){const L=nyLep(),t=nyS().t,c=L.find(x=>!t[x.n]);
  if(!L.length)return '<p class="szal">A térkép még üres. Az első szerkesztés a 2. hét utolsó nyomához tartozik.</p>';
  return `<p class="szal">K a kikötő, T a világítótorony, F a Csorba Kupa. A part az erősen rajzolt vonal a víznél.</p><ol class="nylep">${L.map(x=>`<li class="${t[x.n]?'ok':''}">${esc(x.step.text)}${t[x.n]?`<br><span>✓ ${esc(x.step.ok)}</span>`:x===c?'<br><b>Melyik szerkesztés kell hozzá? Rajzold meg!</b>':''}</li>`).join('')}</ol>
   <div id="nyBoard"></div>${c?'<p><button type="button" class="btn ghost sm" data-ny="ujrajz">Elölről rajzolom</button></p>':''}`}
function nyBoard(){const el=document.getElementById('nyBoard');if(!el)return;const L=nyLep(),t=nyS().t,c=L.find(x=>!t[x.n])||L[L.length-1],kesz=!!t[c.n];
  if(!NY.task||NY.task.uid!=='ny'+c.n||NY.task.done!==kesz){NY.task=nyFeladat(c);if(kesz){NY.task.done=true;NY.task.g.showSol=NY.task.g.target}}
  GEO.Board(el,NY.task,{view:kesz,onSolve:()=>{if(nyS().t[c.n])return;NY.task.done=true;nyS().t[c.n]=1;save();if(typeof sfx==='function')sfx('ok');NY.msg={c:'jo',t:'Pontos szerkesztés! '+esc(c.step.ok)};szRender(true)}})}
function nyVegHTML(){const d=NY.d,f=d.final||{},v={...f,...NY.val},R=(k,cim,o)=>`<fieldset><legend>${cim}</legend>${o.map(([x,t])=>`<label><input type="radio" name="ny_${k}" data-nyv="${k}" value="${x}" ${String(v[k])===String(x)?'checked':''} ${d.end?'disabled':''}> ${esc(t)}</label>`).join('')}</fieldset>`;
  let h='';if(d.end){const j=d.end.jo,jo=d.final&&['ki','miert','hol'].filter(k=>String(d.final[k])===String(j[k])).length;
    h=`<div class="szvege"><b>${d.final?jo===3?'🏅 Megoldottad a rejtélyt! Mostantól te vagy a sziget Nyomozója.':`Három kérdésből ${jo} válaszod volt jó.`:'A rejtély megoldása'}</b>${d.end.szoveg.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`}
  if(!d.kerdes)return h;
  const maradt=d.suspects.filter(s=>!s.out).length;
  return h+`${d.end?'':`<p class="szal">Minden nyom nálad van. Válaszolj a három kérdésre! Február 15-ig átírhatod, és akkor derül ki, igazad volt-e. Addig ne áruld el senkinek!</p>${maradt>1?`<p class="tiny">Még ${maradt} gyanúsítottad van. Előbb próbálj kizárni mindenkit, akit lehet!</p>`:''}`}
   <div class="nyveg">${R('ki','Ki volt a tettes?',d.suspects.filter(s=>!s.out||s.k===f.ki).map(s=>[s.k,s.name]))}${R('miert','Miért tette?',d.kerdes.miert.map((t,i)=>[i,t]))}${R('hol','Hol van az alapítók kincse?',d.kerdes.hol.map((t,i)=>[i,t]))}</div>
   ${d.end?'':`<p><button type="button" class="btn" data-ny="lead" ${NY.busy?'disabled':''}>${d.final?'Átírom a megoldásomat':'Leadom a megoldásomat'}</button></p>`}`}
function nyLapHTML(){const d=NY.d;if(!d||!d.clues)return '<p>A napló most nem érhető el.</p>';
  const F=[['nyom','Nyomok'],['gyanu','Gyanúsítottak'],['terkep','Térkép'],...(d.kerdes||d.end?[['veg','Megoldás']]:[])];
  return `<div class="nyful" role="tablist">${F.map(([k,n])=>`<button type="button" role="tab" aria-selected="${NY.ful===k}" data-ny="ful:${k}">${n}</button>`).join('')}</div>
   <div role="status" class="szmsg ${NY.msg?'on '+NY.msg.c:''}">${NY.msg?NY.msg.t:''}</div>
   ${{nyom:nyNyomokHTML,gyanu:nyGyanuHTML,terkep:nyTerkepHTML,veg:nyVegHTML}[NY.ful]()}
   <p class="szgomb"><button type="button" class="btn ghost sm" data-sz="konyv">📖 Kinyitom a Könyvet</button></p>
   ${d.teszt?'<p class="tiny">Próba (csak a Tanuló fiók látja): <button type="button" class="btn ghost sm" data-ny="teszt:nyom">Kérek egy nyomot</button> <button type="button" class="btn ghost sm" data-ny="teszt:ujra">Elölről</button></p>':''}`}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.nyv;if(!k)return;if(k==='biz')NY.biz=e.target.value;else NY.val[k]=k==='ki'?e.target.value:+e.target.value});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-ny]');if(!b)return;const [a,x]=b.dataset.ny.split(':');
  if(a==='nyit'){SZV={v:'nagy'};NY.msg=null;NY.ful=NY.d.end?'veg':'nyom';szRender(true);return}
  if(!SZV)return;
  if(a==='ful'){NY.ful=x;NY.msg=null;szRender(true);return}
  if(a==='ki'){NY.ki=x;NY.biz='';NY.msg=null;szRender();return}
  if(a==='ujrajz'){NY.task=null;szRender();return}
  if(NY.busy)return;
  if(a==='teszt'){if(x==='ujra'){S.nyj=null;NY.task=null;NY.val={};NY.ki='';save()}NY.msg=null;NY.ful='nyom';await nyFetch(x);return}
  const hiba=m=>{NY.msg={c:'rossz',t:m};szRender(true)};
  let fn,arg;
  if(a==='kizar'){if(!NY.biz){hiba('Előbb válassz bizonyítékot!');return}fn='student_case_out';arg={p_k:NY.ki,p_proof:NY.biz}}
  else if(a==='lead'){const v={...(NY.d.final||{}),...NY.val};if(v.ki==null||v.miert==null||v.hol==null){hiba('Mindhárom kérdésre válaszolj!');return}fn='student_case_final';arg={p_ki:v.ki,p_miert:+v.miert,p_hol:+v.hol}}
  else return;
  NY.busy=true;b.disabled=true;
  try{const d=await rpc(fn,{p_token:ACC.token,...arg});nyVesz(d,true);
    if(fn==='student_case_final'){NY.val={};NY.msg={c:'jo',t:d.end?'A megoldásodat elmentettem.':'A megoldásodat elmentettem. Február 15-én kiderül az igazság!'}}
    else if(d.ok){const s=d.suspects.find(q=>q.k===arg.p_k);NY.msg={c:'jo',t:`<b>${esc(s.name)} ártatlan.</b> ${esc(s.said||'')}`};NY.ki='';if(typeof sfx==='function')sfx('ok')}
    else NY.msg={c:'rossz',t:d.tries||d.teszt?'Ez nem bizonyítja, hogy ártatlan. Olvasd el újra a nyomot, és nézd meg a Könyvben is!':'Ez sem bizonyítja. Mára elfogyott a két próbálkozásod, holnap újra próbálhatod.'}}
  catch(err){NY.msg={c:'rossz',t:/case_locked/.test(err.message)?'Ma már kétszer tévedtél, holnap próbálkozhatsz újra.':/case_closed/.test(err.message)?'A rejtély már megoldódott, a válasz nem írható át.':'Most nem sikerült elküldeni. Próbáld újra egy kicsit később!'}}
  finally{NY.busy=false}
  if(SZV)szRender(true)});
