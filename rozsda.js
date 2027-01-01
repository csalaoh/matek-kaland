/* =====================================================================
   Matek-kaland v2.1 – ROZSDÁTLANÍTÓ + VISSZAVÁGÓ
   Naponta egyszer, a Tervezők falujából: 4 gyakorlófeladat a korábbi szigetről + 1 fogalomkérdés a Könyvtárból.
   - Csak olyan típust kérdez, amit a diák már gyakorolt (student_rust: a szerver feladatnaplója; vendégként és szerver nélkül a helyi mentés).
   - Sorrend: élő szörnyek → visszavágó (a 7 napja legyőzött szörny visszatér: jó válasz = végleg legyőzve, rossz = feltámad) → leggyengébb típus.
   - Teljes XP és arany, zsákmány és jegy nincs; a napi időkeretbe nem számít bele, az AP-hez kellő napi 5 feladatba igen. A kihagyásnak nincs következménye.
   - Akinek egy típus nem ment, ★-on kezd; két hiba után könnyebb jön.
   Az index.html globálisait használja (S, gen, bestFits, TRAP, LIBV…). A kör állapota (S.rz) a mentésbe kerül, frissítés után folytatható.
   ===================================================================== */
const RZ_N=5,RZ_REMATCH=7,RZ_LIB={g:5,x:10};
const RZ_TYPES=[{k:'betus',isl:2,tp:'betus',kind:''},{k:'zk-fel',isl:2,tp:'zk',kind:'fel'},{k:'zk-ki',isl:2,tp:'zk',kind:'ki'}];
let RZT={i:-1,task:null,done:false},RZ_BUSY=false,RZ_MSG='';
const rzToday=()=>!!(S.rz&&S.rz.d===isoDay()&&Array.isArray(S.rz.plan));
const rzDone=()=>rzToday()&&S.rz.res.length>=S.rz.plan.length;
const rzRunning=()=>rzToday()&&!rzDone();
const rzOldTypes=()=>RZ_TYPES.filter(t=>t.isl<CUR_ISLAND);
const rzAvail=()=>V21()&&CUR_ISLAND===3&&!FROZEN()&&rzOldTypes().length>0;
const rzCur=()=>RZT.i>=0&&rzToday()&&RZT.i<S.rz.plan.length?RZT.task:null;

/* helyi becslés, ha nincs szerveradat: a mentésben lévő fokozatokból */
function rzLocal(){const P={...S.prog,[S.topic]:{level:S.level,max:S.max}};
  return rzOldTypes().filter(t=>P[t.tp]).map(t=>({tp:t.tp,kind:t.kind,level:Math.max(1,Math.min(3,P[t.tp].max||1)),n:3,ok:2}))}
/* típusonként: gyakorolta-e, mennyire megy (p), melyik fokozaton kezdjen (lv) */
function rzStats(rows){return rzOldTypes().map(t=>{const L=(rows||[]).filter(r=>r.tp===t.tp&&(r.kind||'')===t.kind),n=L.reduce((a,r)=>a+ +r.n,0),ok=L.reduce((a,r)=>a+ +r.ok,0);
  const good=L.filter(r=>r.n>=3&&r.ok/r.n>=.6).map(r=>+r.level);
  return {...t,n,p:(ok+1)/(n+2),lv:good.length?Math.max(...good):1}}).filter(t=>t.n>0)}
/* a visszavágóra érett szörny: 7 napja legyőzött, még nem végleg */
const rzRipe=m=>{const b=S.best&&S.best[m.c];return !!(b&&b.bites&&!b.alive&&!b.perm&&b.wins&&(b.wonAt||b.last)&&petDays(b.wonAt||b.last,isoDay())>=RZ_REMATCH)};
function rzPlan(rows){
  const ty=rzStats(rows);if(!ty.length)return null;
  const of=m=>ty.filter(t=>(m.tp==='*'||m.tp===t.tp)&&m.k.includes(t.kind));
  const mons=BEST.filter(m=>bestIsl(m)<CUR_ISLAND&&of(m).length);
  const slot=(m,rv)=>{const t=pick(of(m));return {k:t.k,lv:m.l3?3:t.lv,m:m.c,rv:rv?1:0}};
  const live=shuffle(mons.filter(m=>S.best&&S.best[m.c]&&S.best[m.c].alive)),ripe=shuffle(mons.filter(rzRipe));
  const con=rzConcept(),need=con?RZ_N-1:RZ_N;
  // élő szörnyekből legfeljebb 2, hogy a visszavágó és a gyenge típus is sorra kerüljön
  const plan=[...live.slice(0,2).map(m=>slot(m)),...ripe.slice(0,2).map(m=>slot(m,true))].slice(0,need);
  const weak=[...ty].sort((a,b)=>a.p-b.p);
  for(let i=0;plan.length<need;i++){const t=weak[i%weak.length];plan.push({k:t.k,lv:t.lv})}
  if(con)plan.push({con});
  return plan}
/* fogalom: csak a tanár által megnyitottakból; előbb az, amivel a diák már próbálkozott, de még nincs meg a pecsétje */
function rzConcept(){if(typeof LIB_CONCEPTS==='undefined')return null;
  const past=(S.rz&&S.rz.cq)||[],open=LIB_CONCEPTS.filter(c=>libIsOpen(c.id)&&libQuiz(c.id).length);if(!open.length)return null;
  const fresh=open.filter(c=>!past.includes(c.id)),L=fresh.length?fresh:open,st=c=>(S.lib&&S.lib[c.id])||{};
  const a=L.filter(c=>st(c).tries&&!st(c).seal),b=L.filter(c=>st(c).tries);
  return pick(a.length&&Math.random()<.6?a:b.length&&Math.random()<.7?b:L).id}

async function rzOpen(){
  if(!rzAvail())return;S.battle=null;S.mode='rozsda';RZ_MSG='';
  if(NIGHT()&&!rzRunning()){render();return}
  if(!rzToday()){
    if(RZ_BUSY)return;RZ_BUSY=true;render();
    let rows=null;if(ACC&&SB_ON())try{rows=await rpc('student_rust',{p_token:ACC.token})}catch(e){}
    RZ_BUSY=false;const plan=rzPlan(Array.isArray(rows)?rows:rzLocal());
    if(!plan){RZ_MSG='Előbb gyakorolj egy kicsit az Alkimisták szigetén: a Rozsdátlanító csak olyat kérdez, amit már csináltál.'}
    else{S.rz={d:isoDay(),plan,res:[],miss:0,xp:0,g:0,cq:((S.rz&&S.rz.cq)||[]).slice(-4)};RZT={i:-1,task:null,done:false};save()}
    if(S.mode!=='rozsda')return}
  render();focusAns();window.scrollTo({top:0,behavior:'smooth'})}

function rzGen(s){
  const ty=RZ_TYPES.find(t=>t.k===s.k),m=s.m&&BEST.find(x=>x.c===s.m),lv=Math.max(1,s.lv-(m&&m.l3?0:S.rz.down||0)),trap=m&&TRAP[m.err[0]];let t=null;
  for(let i=0;i<150;i++){t=gen(lv,ty.tp,ty.kind||undefined);if(!m||bestFits(m,t)&&(!trap||trap(t)))break}
  if(m){t.rzm=m.c;if(s.rv)t.rv=1}
  return t}
/* az aktuális feladat előkészítése (a render hívja) */
function rzPrep(){const R=S.rz,i=RZT.done?RZT.i:R.res.length;
  if(RZT.i===i&&(RZT.task||RZT.con))return;
  if(i>=R.plan.length){RZT={i,task:null,done:false};return}
  const s=R.plan[i];RZT={i,task:null,done:false};
  if(s.con){const q=pick(libQuiz(s.con));RZT.con=s.con;LIBV.id=s.con;LIBV.view='card';LIBV.tab='quiz';LIBV.qs=[q];LIBV.i=0;LIBV.res=[];LIBV.sel=[];LIBV.fb=null;LIBV.raw=null}
  else RZT.task=rzGen(s)}
function rzRecord(ok,part,x,g){const R=S.rz;R.res.push(ok?1:part?.5:0);R.xp+=x;R.g+=g;RZT.done=true;
  if(ok||part)return;R.miss++;if(R.miss>=2){R.miss=0;R.down=(R.down||0)+1}}
/* gyakorlófeladat eredménye (az onCheck hívja a practiceResult helyett) */
function rzResult(t,r,entry){
  const th=T();entry.where=`Rozsdátlanító ${t.level}`;let x=0,g=0;
  const ok=r.status==='correct',part=r.status==='partial';
  if(ok||part){const f=HINT_F[hintCost(t)]*(t.half||part?.5:1);
    g=Math.round(BASE[t.level]*f*goldMul());x=Math.round(XPB[t.level]*f*xpMul(t.level));S.gold+=g;addXP(x);entry.gain=`+${g}`;
    const healed=healHP((ok?HEAL_OK:HEAL_PART)*(S.cls==='gyogyito'?2:1)),hp=healed?` · <b>+${healed} HP</b>`:'';
    t.fb=ok?{cls:'ok',html:`<b class="big">${pick(th.ok)}</b> +${g} ${th.cur}, +${x} XP${hintCost(t)?` (${hintCost(t)===1?'fél':'negyed'} jutalom a segítség miatt)`:''}${t.half?' (fél jutalom: elsőre félúton akadtál)':''}${r.note?`<br><span class="tiny">💡 ${r.note}</span>`:''}${hp}`}
      :{cls:'info',html:`<b class="big">Részben jó – fél jutalom.</b> +${g} ${th.cur}, +${x} XP${hp}<br>${stepReport(r)}${myAnsHTML(t)}<div class="anssol">✅ ${solutionHTML(t)}</div>`}}
  else{entry.gain='';t.fb={cls:'bad',html:`${isTwo(t)?stepReport(r):`<b>${r.err}.</b> ${r.explain}`}${myAnsHTML(t)}<div class="anssol">✅ ${solutionHTML(t)}</div>`}}
  rzRecord(ok,part,x,g)}
/* visszavágó: a bestOnAnswer hívja a feladat szörnyére; igaz = elintézve */
function rzRematch(m,t,r,bit){const b=S.best[m.c];
  if(r.status==='correct'&&!t.hint&&!t.half){b.perm=isoDay();b.streak=0;sfx('win');
    bestPop(m,`Végleg legyőzted: ${m.n}!`,'Egy hét után sem felejtetted el. Ő már nem támad fel többé.','win')}
  else if(r.status==='wrong'&&!bit){b.alive=true;b.streak=0;b.last=isoDay();sfx('bite');
    bestPop(m,'Feltámadt!',`<b>${m.n}</b> visszatért. ${m.rule}<br><span class="tiny">Győzd le: ${BEST_WIN} jó válasz egymás után, segítség nélkül, ilyen feladatban.</span>`,'bite')}}
/* fogalomkérdés eredménye (a libAnswer hívja) */
function rzLibResult(ok){const x=ok?RZ_LIB.x:0,g=ok?RZ_LIB.g:0;if(ok){S.gold+=g;addXP(x)}
  S.rz.cq=[...(S.rz.cq||[]),RZT.con].slice(-5);rzRecord(ok,false,x,g);apTick({status:ok?'correct':'wrong'},'');S.lastAct=isoDay();save();renderChar();$('gold').textContent=S.gold}
function rzNext(){RZT.done=false;if(S.rz&&S.rz.res.length>=S.rz.plan.length){RZT={i:-1,task:null,done:false};LIBV.qs=null;const n=S.rz.res.filter(x=>x===1).length;sfx(n>=3?'win':'ok')}}
const rzNextLabel=()=>S.rz&&S.rz.res.length>=S.rz.plan.length?'Eredmény →':'Következő →';

const rzDots=()=>`<span class="dots">${S.rz.plan.map((_,i)=>`<span class="dot ${i<S.rz.res.length?(S.rz.res[i]===1?'g':S.rz.res[i]?'h':'r'):''} ${i===RZT.i?'cur':''}"></span>`).join('')}</span>`;
function rzHTML(){
  const top=`<div class="lvl story-l">🔧 Rozsdátlanító</div>`,back='<p><button class="btn ghost" data-m="falu">Vissza a faluba</button></p>';
  if(RZ_BUSY)return top+'<p class="introbox">Összeszedem a feladataidat…</p>';
  if(!rzToday())return `${top}<p class="introbox">${RZ_MSG||'A mai kör még nem indult el.'}</p>${RZ_MSG?'':'<p><button class="btn" data-rz="open">Kezdem</button></p>'}${back}`;
  rzPrep();const R=S.rz;
  if(!RZT.task&&!RZT.con)return rzEndHTML();
  const s=R.plan[RZT.i],m=s.m&&BEST.find(x=>x.c===s.m),head=`<div class="rzhead"><b>🔧 Rozsdátlanító</b>${rzDots()}<span class="tiny">${RZT.i+1} / ${R.plan.length}</span></div>`;
  if(RZT.con)return `${head}<p class="introbox">Egy fogalom a Könyvtárból: <b>${LIB_BY_ID[RZT.con].title}</b>. Jó válaszért +${RZ_LIB.x} XP és +${RZ_LIB.g} ${T().cur} jár.</p>${libQuizHTML(LIB_BY_ID[RZT.con])}`;
  const st='★'.repeat(RZT.task.level),img=m?`<img src="${bestImg(m)}" alt="" onerror="this.remove()">`:'';
  return `${head}<div class="rzcard ${m?'mon':''}">${img}<div>${s.rv?`<b>Visszavágó: ${m.n}</b><br>Egyszer már legyőzted, most visszatért. Ha jól oldod meg, segítség nélkül, végleg legyőzted. Ha elrontod, feltámad.`
    :m?`<b>${m.n} még él.</b><br>Ez az ő feladata. ${BEST_WIN} jó válasz egymás után legyőzi.`:'<b>Egy régi ismerős a lezárt szigetről. Megy még?</b>'} <span class="tiny">${st} · teljes XP jár érte.</span></div></div>`}
function rzEndHTML(){const R=S.rz,n=R.res.filter(x=>x===1).length;
  const perm=R.plan.filter(s=>s.rv&&S.best[s.m]&&S.best[s.m].perm===R.d).map(s=>BEST.find(m=>m.c===s.m).n);
  return `<div class="frz"><div class="frzic">🔧</div><h2>${n>=3?'Lekerült a rozsda.':'Ma több volt a rozsda, de már kevesebb.'}</h2>
    <p>${R.plan.length} feladatból <b>${n} jó</b>${R.res.includes(.5)?`, ${R.res.filter(x=>x===.5).length} részben jó`:''} · <b>+${R.xp} XP</b>, <b>+${R.g} ${T().cur}</b></p>
    ${perm.length?`<p>🏆 Végleg legyőzted: <b>${perm.join(', ')}</b></p>`:''}<p>Holnap új kör vár. Ha kihagyod, nem történik semmi.</p><p><button class="btn" data-m="falu">Vissza a faluba</button></p></div>`}
/* kártya a faluban */
function rzCardHTML(){if(!rzAvail())return '';
  if(rzDone())return `<div class="rzcard done"><div>✓ <b>Rozsdátlanító:</b> ma megvolt (${S.rz.res.filter(x=>x===1).length} / ${S.rz.plan.length} jó). Holnap új kör vár.</div></div>`;
  const run=rzRunning();
  return `<div class="rzcard"><span class="evic">🔧</span><div><b>Rozsdátlanító</b><br>${run?`Félbehagytad a ${S.rz.res.length+1}. feladatnál.`:'5 rövid feladat a régi szigetről, teljes XP-ért. Kb. 6 perc, naponta egyszer.'}</div><button type="button" class="btn" data-rz="open">${run?'Folytatom':'Kezdem'}</button></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rz]');if(b&&b.dataset.rz==='open')rzOpen()});
