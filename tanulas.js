/* TANULÁS (Laci, 2026. dec. 29.): egy gomb mindennek, ami a tanuláshoz kell – falu és csata nélkül.
   Témánként: 🗺 Térképlap (egylapos összefoglaló), fogalom (a Könyvtár lapja), gyakorlás (a meglévő Gyakorlás).
   A Térképlapért nem jár XP és arany, és a hibája nem kerül a Bestiáriumba. A szörnyek sorrendje az S.best harapásaiból jön.
   Az index.html motorját használja (genFel, checkFel, partsHTML…); az index.html fő szkriptje előtt töltődik be. */
const LRN={view:'home',from:false,sel:null,lvl:1,t:null,miss:0,done:false};
/* A diákoknál jan. 4-től él (a Fogadóval együtt); addig a Gyakorlás gomb marad. */
const LRN_ON=()=>INN_ON();
/* Szerkesztések Térképlapjai (terkeplap-szerk.js). Melyik lapot melyik tanári kapcsoló nyitja (config.szerk):
   a négy Szerkesztőasztal-fajta lapja a fajtával együtt nyílik, a másik háromnak saját kapcsolója van. */
const LRN_SZK={szakasz:'l_szakasz',szog:'l_szog',felezomeroleges:'fm','meroleges-kulso':'mb','meroleges-pontban':'mb',magassag:'mb',szogfelezo:'sf',haromszog:'l_haromszog'};
const LRN_LIB={T1:'felezomeroleges',T2:'szogfelezo',T3:'magassag'},LRN_NV={fm:'felezomeroleges',sf:'szogfelezo',mb:'meroleges-kulso'};
let LRN_CFG=null;
const lrnApply=cfg=>{LRN_CFG=cfg.szerk&&typeof cfg.szerk==='object'?cfg.szerk:null};
const lrnSzOpen=id=>islOpen(3)&&(LRN_CFG?LRN_CFG[LRN_SZK[id]]==='open':!ACC||TESTER());
const lrnLibLap=id=>!LRN_ON()?'':id==='K5'?'<p><button type="button" class="btn" data-lrn="lap">🗺 Térképlap</button></p>':LRN_LIB[id]&&lrnSzOpen(LRN_LIB[id])?`<p><button type="button" class="btn" data-lrn="sz:${LRN_LIB[id]}">🗺 Térképlap</button></p>`:'';
function lrnNvLap(){const o=nvKinds(),id=LRN_NV[o.length===1?o[0]:S.ndir];return LRN_ON()&&id&&lrnSzOpen(id)?`<p style="margin:8px 0 0"><button type="button" class="btn ghost" data-lrn="sz:${id}">🗺 Térképlap</button></p>`:''}
const lrnSzHTML=()=>`<section class="ltp"><h4>Térképlapok a szerkesztésekhez</h4><div class="lszl">${TLS.MAPS.map(m=>lrnSzOpen(m.id)?`<button type="button" class="btn" data-lrn="sz:${m.id}">🗺 ${m.cim}</button>`:`<button type="button" class="btn ghost" disabled title="A tanár nyitja meg, amikor órán sorra kerül">🔒 ${m.cim}</button>`).join('')}</div></section>`;
/* a szerkesztés lapja saját elemben él, hogy egy háttérszinkron ne törölje a beírt mérést */
function lrnRender(v){
  if(LRN.view!=='sz'||!lrnSzOpen(LRN.sz)){if(LRN.view==='sz')LRN.view='home';v.innerHTML=learnHTML();return}
  if(LRN.node&&LRN.node._id===LRN.sz){if(!v.contains(LRN.node)){v.innerHTML='';v.append(LRN.node)}return}
  const m=TLS.MAPS.find(x=>x.id===LRN.sz),k=LRN_SZK[m.id],d=document.createElement('div');d._id=m.id;d.className='lrn';
  d.innerHTML='<button type="button" class="btn ghost" data-lrn="home">← Tanulás</button><div id="lrnSz"></div>';
  const vid=vtLista0('szerkesztes'),as=nvKinds().includes(k),ex=(as?`<button type="button" data-lrn="go:3:nv:${k}">Gyakorlás az Asztalon</button>`:'')+(vid?` <button type="button" data-lrn="vid:${m.video[0]}">▶ Videó: ${m.video[1]}</button>`:'');
  TLS.mount(d.querySelector('#lrnSz'),{id:m.id,img:Object.fromEntries(Object.entries(TLS.MON).map(([c,[,f]])=>[c,`Szornyek/${f}.webp`])),extra:(ex?`<div class="tl-ch" style="margin-top:14px">${ex}</div>`:'')+lrnPdf(m.id)});
  LRN.node=d;v.innerHTML='';v.append(d)}
const vtLista0=id=>VIDEOK.some(v=>v.id===id&&(!v.tol||isoDay()>=v.tol||V21())&&(!v.sziget||islOpen(v.sziget)));
/* laponként külön PDF, hogy a még zárt lapok ne látszanak előre */
const lrnPdf=id=>`<p class="lpdf"><a class="btn ghost" href="Terkeplapok/${id}-A4.pdf" target="_blank" rel="noopener">🖨 Nyomtatható lap (PDF)</a></p>`;
const LRN_TOPICS=[
 {isl:2,n:'Alapfogalmak',ids:['K1','K2','8','18']},
 {isl:2,n:'Összevonás és helyettesítés',ids:['K3','K4'],go:['betus']},
 {isl:2,n:'Zárójelbontás',ids:['K5'],go:['zk','fel'],lap:1},
 {isl:2,n:'Kiemelés',ids:['K6'],go:['zk','ki']}];
const LRN_MON={
 ELO:{b:'−2(<i>a</i> − 4) = −2<i>a</i> − 8',g:'−2(<i>a</i> − 4) = −2<i>a</i> + 8',r:'A mínusz minden tag előjelét megfordítja, nem csak az elsőét.'},
 SZO:{b:'3(<i>x</i> + 4) = 3<i>x</i> + 4',g:'3(<i>x</i> + 4) = 3<i>x</i> + 12',r:'A szorzónak a második tagig is el kell érnie.'},
 KEV:{b:'3<i>x</i> + 12 = 15<i>x</i>',g:'3<i>x</i> + 12 már kész',r:'Betűs tagot számmal nem lehet összevonni.'},
 EGY:{b:'5<i>x</i> − (<i>x</i> − 2) = 5<i>x</i> + 2',g:'5<i>x</i> − (<i>x</i> − 2) = 4<i>x</i> + 2',r:'Az <i>x</i> azt jelenti: 1<i>x</i>. Azt is le kell vonni.'}};
const lrnBites=c=>((S.best||{})[c]||{}).bites||0;
const lrnMons=()=>['ELO','SZO','KEV','EGY'].map(c=>BEST.find(m=>m.c===c)).sort((a,b)=>lrnBites(b.c)-lrnBites(a.c));
/* a sziget altémái: a II. szigeten a fenti lista, a III.-on a Könyvtár csoportjai (a 2. csoporthoz van gyakorlás is) */
function lrnTopics(isl){if(isl===2)return LRN_TOPICS;
  const cs=LIB_CONCEPTS.filter(c=>c.island===isl);
  return [...new Set(cs.map(c=>c.grp))].map(g=>({isl,n:g.replace(/^\d+\.\s*/,''),ids:cs.filter(c=>c.grp===g).map(c=>c.id),go:/^2\./.test(g)?['nv']:null}))}
function learnHTML(){
  if(LRN.view==='lap')return lrnLapHTML();
  /* szigetenként külön fül (Laci, jan. 1.); az a sziget nyílik meg, amelyiken a diák jár */
  const op=[2,3].filter(islOpen),cur=op.includes(LRN.isl)?LRN.isl:op.includes(+S.island)?+S.island:op[0];
  return `<div class="lrn"><h2 class="lt1">Tanulás</h2>${op.length>1?`<div class="ltabs" role="group" aria-label="Melyik sziget?">${op.map(i=>`<button type="button" data-lrn="isl:${i}" aria-pressed="${i===cur}">${islById(i).name}</button>`).join('')}</div>`:`<h3>${islById(cur).name}</h3>`}<p>Válassz témát. Itt nincs csata és nincs tét.</p>`+[cur].map(isl=>(isl===3?lrnSzHTML():'')+lrnTopics(isl).map((t,i)=>{
    const libs=t.ids.map(id=>`<button type="button" class="btn ghost" data-lrn="lib:${id}">${t.ids.length>1?LIB_BY_ID[id].title:'Fogalom'}</button>`).join('');
    return `<section class="ltp"><h4>${t.n}</h4><div class="lbt">${t.lap?'<button type="button" class="btn" data-lrn="lap">🗺 Térképlap</button>':''}${t.go?`<button type="button" class="btn ${t.lap?'ghost':''}" data-lrn="go:${isl}:${t.go.join(':')}">Gyakorlás</button>`:''}${t.ids.length>1?'':libs}</div>${t.ids.length>1?`<details><summary>Fogalmak (${t.ids.length})</summary><div class="lbt">${libs}</div></details>`:''}</section>`}).join('')).join('')+
   `<p class="tiny">A szóbelire a Könyvtárban készülsz: ott van a Könyvtáros kikérdezése és a pecsét.</p></div>`}
function lrnLapHTML(){
  const ms=lrnMons(),any=ms.some(m=>lrnBites(m.c)),sel=LRN.sel||ms[0].c,m=LRN_MON[sel],M=h=>`<span class="lm">${h}</span>`;
  if(!LRN.t)lrnNew();
  return `<div class="lrn"><button type="button" class="btn ghost" data-lrn="home">← Tanulás</button><h2 class="lt1">Zárójelbontás</h2>
  <p><b>A szorzó a zárójelben minden tagot megszoroz.</b> Ha negatív, minden tag előjele megfordul.</p>
  <svg viewBox="0 0 340 122" role="img" aria-label="−3(x − 5) felbontva: −3x + 15. A −3 az x-et és a −5-öt is megszorozza.">
<text x="85" y="62" class="r">−3</text><text x="113" y="62">(</text><text x="145" y="62" style="font-style:italic">x</text><text x="207" y="62">− 5</text><text x="243" y="62">)</text>
<path d="M88 34Q116 8 142 38"/><path d="M84 34Q146-26 206 34"/>
<path d="M145 71v13M207 71v13"/>
<text x="138" y="112" class="r">−3<tspan style="font-style:italic">x</tspan></text><text x="207" y="112" class="r">+ 15</text></svg>
  <h3>Így csináld</h3><ol class="lst"><li><span>A feladat</span>${M('4(<i>x</i> + 2) − 3(<i>x</i> − 5)')}</li><li><span>Szorozz be minden tagot</span>${M('4<i>x</i> + 8 − 3<i>x</i> + 15')}</li><li><span>Vond össze az egyneműeket</span>${M('<b><i>x</i> + 23</b>')}</li><li><span>Próba, ha <i>x</i> = 1</span>${M('12 + 12 = 24 &nbsp;és&nbsp; 1 + 23 = 24')}</li></ol>
  <h3>${any?'Elöl, aki téged már megharapott':'Szörnyek, akik itt lesnek rád'}</h3>
  <div class="lmon">${ms.map(x=>`<button type="button" data-lrn="mon:${x.c}" aria-pressed="${x.c===sel}"><img src="${bestImg(x)}" alt="">${x.n}${lrnBites(x.c)?`<span class="lbad">${lrnBites(x.c)} harapás</span>`:''}</button>`).join('')}</div>
  <div class="lbox"><p class="lbad lx">✗ ${M(m.b)}</p><p class="lok">✓ ${M(m.g)}</p><p>${m.r}</p></div>
  <div class="l2"><div><h3 class="lok">Mikor bontsd fel?</h3><p>Ha a zárójel miatt nem tudsz összevonni.</p><p>Ha összeg alakot kérnek.</p></div>
  <div><h3 class="lbad">Mikor ne?</h3><p>Ha szorzat alakot kérnek: ${M('3(<i>a</i> + 2)')} már kész.</p><p>Ha csak az érték kell: ${M('4(<i>x</i> − 3)')}, ha <i>x</i> = 13, az ${M('4 · 10 = 40')}.</p></div></div>
  <h3>Így kérdezik a szakaszvizsgán</h3><p><b>Írásbelin:</b> „Bontsd fel a zárójelet, és vond össze!” vagy „Keresd meg a hibát!”</p><p><b>Szóbelin:</b> mondd el a szabályt, és mutasd meg egy saját példán, negatív szorzóval is.</p>
  <section class="ltp" id="lrnChk">${lrnChkHTML()}</section>${lrnPdf('zarojelbontas')}</div>`}
function lrnNew(){LRN.t=genFel(LRN.lvl);LRN.miss=0;LRN.done=false;LRN.fb=''}
function lrnChkHTML(){const t=LRN.t;
  return `<h3>Na, megy?</h3><div class="lbt">${[1,2,3].map(l=>`<button type="button" class="btn ${l===LRN.lvl?'':'ghost'}" data-lrn="lvl:${l}" aria-label="${l}. fokozat">${'★'.repeat(l)}</button>`).join('')}</div>
  <div class="lq">${partsHTML(t.parts)}</div><label for="lrnA" class="tiny">Zárójel nélkül, összevonva</label><input id="lrnA" autocomplete="off" autocapitalize="none" spellcheck="false">
  <div class="lbt">${[...t.vars,'+','−'].map(k=>`<button type="button" class="btn ghost" data-lrn="key:${k}">${k}</button>`).join('')}</div>
  <div id="lrnF" aria-live="polite">${LRN.fb||''}</div><div class="lbt"><button type="button" class="btn" data-lrn="check">Ellenőrzöm</button><button type="button" class="btn ghost" data-lrn="new">Másik feladat</button></div>`}
const lrnFb=h=>{LRN.fb=h;$('lrnF').innerHTML=h};
function lrnCheck(){if(LRN.done)return;const t=LRN.t,r=checkFel(t,$('lrnA').value);
  if(r.status==='invalid'||r.status==='unsimplified')return lrnFb(r.msg);
  if(r.status==='correct'){LRN.done=true;return lrnFb('<b class="lok">Jó! Minden tag a helyén.</b>'+(LRN.lvl<3?' Mehet egy csillaggal nehezebb?':''))}
  LRN.miss++;const m=BEST.find(b=>LRN_MON[b.c]&&b.err.includes(r.err));
  let h=`<b class="lbad">${m?m.n+' lesett rád.':r.err+'.'}</b> ${r.explain}`;
  if(LRN.miss>1){LRN.done=true;h+=`<p>Felbontva: <span class="lm">${exprHTML(t.products)}</span>${t.combine?`<br>Összevonva: <b class="lm">${exprHTML(mapToTerms(t.target))}</b>`:''}</p>`}else h+=' <b>Próbáld újra!</b>';
  lrnFb(m?`<div class="lhit"><img src="${bestImg(m)}" alt=""><div>${h}</div></div>`:h)}
/* „← Tanulás” a Könyvtár lapján és a Gyakorlásban, ha innen jött a diák */
const lrnBack=()=>LRN.from?'<p style="margin:0 0 8px"><button type="button" class="btn ghost" data-lrn="home">← Tanulás</button></p>':'';
function lrnGoLap(){LRN.view='lap';LRN.sel=null;lrnNew();S.battle=null;S.mode='learn';render();scrollTo(0,0)}
/* másik sziget témájánál csak a megjelenített sziget vált (az S.island csak hajózáskor); kilépéskor visszaáll */
function lrnLeave(){LRN.from=false;if(+CUR_ISLAND===(+S.island||2))return;islFix();const ts=islandTopics();if(ts.length&&!ts.includes(S.topic))setTopic(ts[0])}
document.addEventListener('click',e=>{
  const mt=e.target.closest('[data-m],[data-fq],[data-fb]');if(mt&&LRN.from)lrnLeave();if(mt&&mt.dataset.m==='learn'){LRN.view='home';LRN.isl=null}
  const el=e.target.closest('[data-lrn]');if(!el)return;const [a,x,...r]=el.dataset.lrn.split(':');
  if(a==='home'){LRN.view='home';lrnLeave();S.mode='learn';render();scrollTo(0,0)}
  else if(a==='isl'){LRN.isl=+x;renderMode();const b=document.querySelector(`[data-lrn="isl:${x}"]`);if(b)b.focus({preventScroll:true})}
  else if(a==='lap'){LRN.isl=2;lrnGoLap()}
  else if(a==='sz'){LRN.isl=3;LRN.view='sz';LRN.sz=x;LRN.node=null;S.battle=null;S.mode='learn';render();scrollTo(0,0)}
  else if(a==='vid'){vtOpen('szerkesztes');const o=$('vtOv');if(o)o._vissza=+x}
  else if(a==='lib'){const c=LIB_BY_ID[x];if(!libIsOpen(x)){banner('Ezt a fogalmat a tanár nyitja meg, amikor órán sorra kerül.');return}
    LRN.isl=c.island;if(c.island!==CUR_ISLAND)CUR_ISLAND=c.island;LRN.from=true;Object.assign(LIBV,{view:'card',id:x,tab:'lap',qs:null,deck:null});S.mode='lib';render();scrollTo(0,0)}
  else if(a==='go'){LRN.isl=+x;if(+x!==CUR_ISLAND)CUR_ISLAND=+x;LRN.from=true;S.battle=null;setTopic(r[0],r[1]);S.mode='practice';render();scrollTo(0,0)}
  else if(a==='mon'){LRN.sel=x;const v=$('lrnA').value;renderMode();$('lrnA').value=v}
  else if(a==='lvl'){LRN.lvl=+x;lrnNew();$('lrnChk').innerHTML=lrnChkHTML()}
  else if(a==='new'){lrnNew();$('lrnChk').innerHTML=lrnChkHTML()}
  else if(a==='key'){const i=$('lrnA'),p=i.selectionStart;i.value=i.value.slice(0,p)+x+i.value.slice(i.selectionEnd);i.focus();i.setSelectionRange(p+1,p+1)}
  else if(a==='check')lrnCheck()},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='lrnA'){e.preventDefault();lrnCheck()}});
