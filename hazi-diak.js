/* =====================================================================
   Matek-kaland v1.13 – HÁZI FELADAT, a diák oldala: szalag a falu / térkép tetején, a házik ablaka, beadás, füzetes rész.
   Az index.html globálisait használja (ACC, SB_ON, rpc, S, TESTER, banner, sfx, nbCompress), a közös mag a hazi.js.
   A házi mellékvágány: nem ír a feladatnaplóba, nem ad XP-t, aranyat, AP-t, jegyet – ezért Téli álom és lezárt sziget alatt is megy.
   A határidőt a szerver órája méri (HWOFF: a szerver és a telefon órájának különbsége).
   ===================================================================== */
let HWL=null,HWOFF=0,HW_AT=0,HWV=null,HW_T=null;   // HWL: a szerver listája · HWV: a nyitott ablak {id,ans,at,msg,busy,confirm,img,vals}
const hwNow=()=>Date.now()+HWOFF;
const hwItem=id=>(HWL||[]).find(x=>x.id===id);
const hwKey=id=>`mk-hw-${ACC?ACC.id:''}-${id}`;
function hwApply(d){if(!d||!Array.isArray(d.items))return;HWL=d.items;HWOFF=Date.parse(d.now)-Date.now()}
async function hwFetch(force){if(!ACC||!SB_ON()||typeof HAZI==='undefined')return;if(!force&&Date.now()-HW_AT<60000)return;HW_AT=Date.now();
  try{hwApply(await rpc('student_hw_list',{p_token:ACC.token}));hwBannerUpdate()}catch(e){}}   // ha az SQL még nem futott le: csendben kihagyjuk
const hwOpenItems=()=>(HWL||[]).filter(h=>HAZI.status(h,h.sub,hwNow())==='open').sort((a,b)=>HAZI.eff(a,a.sub)-HAZI.eff(b,b.sub));
const hwRedo=()=>(HWL||[]).filter(h=>h.sub&&h.sub.nb_status==='redo');
function hwBannerInner(){if(!HWL)return '';
  const op=hwOpenItems(),re=hwRedo();
  return op.map(h=>{const t=HAZI.eff(h,h.sub),soon=t-hwNow()<4*HAZI.H,part=h.sub&&(h.sub.submitted_at||h.sub.photo_first_at);
      return `<button type="button" class="hwban ${soon?'soon':''}" data-hw="open:${h.id}"><span class="hwi">📜</span><span class="hwt"><b>Házi – ${HAZI.untilTxt(t,hwNow())}</b><span>${esc(h.title)} · még ${HAZI.leftTxt(t,hwNow())}${part?` · ${h.sub.submitted_at?'a füzetes rész hiányzik':'az appbeli rész hiányzik'}`:''}</span></span><span class="hwg">Megnyitom ›</span></button>`}).join('')
    +re.map(h=>`<button type="button" class="hwban soon" data-hw="open:${h.id}"><span class="hwi">↺</span><span class="hwt"><b>A Mester javítást kér a füzetedben</b><span>${esc(h.title)}</span></span><span class="hwg">Megnézem ›</span></button>`).join('')
    +(HWL.length&&!op.length&&!re.length?`<button type="button" class="hwban calm" data-hw="list"><span class="hwi">📜</span><span class="hwt"><span>Nincs nyitott házid.</span></span><span class="hwg">Korábbi házik ›</span></button>`:'')}
const hwBannerHTML=()=>`<div class="hwbans" id="hwBans">${typeof HAZI==='undefined'?'':hwBannerInner()}</div>`;
function hwBannerUpdate(){const b=document.getElementById('hwBans');if(b)b.innerHTML=hwBannerInner()}
const hwFok=()=>HAZI.fokozat((HWL||[]).filter(h=>h.island===3&&(h.target!=='test')).map(h=>({hw:h,u:h.sub})),hwNow());
/* a Hősöm lapra: szigetenkénti fokozat (csak presztízs) */
function hwHeroHTML(){if(!HWL||!HWL.length)return '';const f=TESTER()?HAZI.fokozat(HWL.map(h=>({hw:h,u:h.sub})),hwNow()):hwFok();if(!f.due)return '';
  return `<div class="hcard"><h3>📜 Házi – Tervezők szigete</h3><p style="margin:4px 0">${HAZI.fokHTML(f)}</p><div class="hnote">${f.ok} / ${f.due} időben. Arany: minden házi megvan · ezüst: legfeljebb egy hiányzik. Új szigeten tiszta lappal indulsz.</div></div>`}

/* ---------- az ablak ---------- */
function hwOv(){let o=document.getElementById('hwOv');if(!o){o=document.createElement('div');o.id='hwOv';o.className='nbov';document.body.appendChild(o)}return o}
function hwClose(){hwFlush();HWV=null;const o=document.getElementById('hwOv');if(o)o.remove();hwBannerUpdate();hwFetch(true)}
async function hwOpen(id){
  if(typeof NIGHT==='function'&&NIGHT()){banner(`🌙 Éjszakai csend: a házi reggel ${NIGHT_TO}-kor nyit újra.`);return}   // v2.1
  HAZI.css();if(!id){HWV={id:null};hwRender();return}
  HWV={id,ans:{},at:0,msg:null,busy:true,vals:{}};hwRender();
  try{let h=hwItem(id);
    if(!h||!h.sub||!h.sub.tasks){hwApply(await rpc('student_hw_open',{p_token:ACC.token,p_hw:id}));h=hwItem(id);
      if(h&&!h.sub.tasks){const ts=HAZI.genTasks(h,h.sub.lv,ACC.id);hwApply(await rpc('student_hw_tasks',{p_token:ACC.token,p_hw:id,p_tasks:ts}))}}
    else hwFetch(true);
    if(!HWV||HWV.id!==id)return;h=hwItem(id);const u=h.sub;let loc=null;try{loc=JSON.parse(localStorage.getItem(hwKey(id))||'null')}catch(e){}
    const sv=u.ans||{};HWV.ans=u.submitted_at||!loc||(+sv._at||0)>=(+loc._at||0)?{...sv}:loc;HWV.busy=false}
  catch(e){if(HWV){HWV.busy=false;HWV.msg={cls:'bad',html:'Most nem értem el a szervert. Próbáld újra egy kicsit később!'}}}
  if(HWV&&HWV.id===id)hwRender()}
/* piszkozat: azonnal a böngészőbe, pár másodperc múlva a szerverre (másik eszközön is folytatható) */
function hwDraft(i,v){if(!HWV||!HWV.id)return;if(v===null||v==='')delete HWV.ans[i];else HWV.ans[i]=v;HWV.ans._at=Math.round(hwNow());HWV.dirty=true;
  try{localStorage.setItem(hwKey(HWV.id),JSON.stringify(HWV.ans))}catch(e){}clearTimeout(HW_T);HW_T=setTimeout(hwFlush,3500);const c=document.getElementById('hwCnt');if(c)c.textContent=hwCntTxt()}
async function hwFlush(){clearTimeout(HW_T);const v=HWV;if(!v||!v.id||!v.dirty||v.busy)return;const h=hwItem(v.id);if(!h||h.sub.submitted_at)return;v.dirty=false;
  try{const d=await rpc('student_hw_save',{p_token:ACC.token,p_hw:v.id,p_ans:v.ans,p_submit:false});const keep=v.busy;if(!keep)hwApply(d)}catch(e){if(/late/.test(e.message)&&HWV===v){await hwFetch(true);hwRender()}else v.dirty=true}}
const hwEmptyN=()=>{const h=hwItem(HWV.id);return h.sub.tasks.tasks.filter((t,i)=>HAZI.empty(t,HWV.ans[i])).length};
const hwCntTxt=()=>{const n=hwItem(HWV.id).sub.tasks.tasks.length,e=hwEmptyN();return `${n-e} / ${n} feladat kitöltve`};
function hwRender(){if(!HWV)return;const o=hwOv(),sc=o.scrollTop;
  const head=t=>`<div class="nbhead"><b>📜 ${t}</b><span style="white-space:nowrap">${HWV.id?'<button type="button" class="btn ghost sm" data-hw="list">‹ Házik</button> ':''}<button type="button" class="btn ghost sm" data-hw="close">✕ Bezár</button></span></div>`;
  const msg=HWV.msg?`<div class="fb show ${HWV.msg.cls}" style="margin:10px 0">${HWV.msg.html}</div>`:'';
  if(!HWV.id){o.innerHTML=`<div class="nbbox hwx">${head('Házi feladatok')}${hwListHTML()}</div>`;return}
  const h=hwItem(HWV.id);if(!h||!h.sub||!h.sub.tasks){o.innerHTML=`<div class="nbbox hwx">${head('Házi feladat')}${msg||'<p>Feladatsor előkészítése…</p>'}</div>`;return}
  const u=h.sub,T=u.tasks,now=hwNow(),t=HAZI.eff(h,u),lock=now>t,subm=!!u.submitted_at,mode=subm?'rev':lock?'lock':'do',ans=subm?u.ans:HWV.ans,app=HAZI.needApp(h),done=HAZI.isDone(h,u);
  const lvs=[...new Set(T.tasks.map(x=>x.tp))].map(k=>`${HAZI.TOP[k].toLowerCase()}: ${HAZI.STAR(u.lv&&u.lv[k]||'v')}`).join(' · ');
  let b=`<p class="hwmut" style="margin:0 0 6px"><b>Határidő: ${HAZI.fmtT(t)}</b>${u.ext?' (hosszabbítás)':''} · ${lock?'<b class="hwbad">lezárva</b>':`<span id="hwLeft">még ${HAZI.leftTxt(t,now)}</span>`}${app&&lvs?`<br>Neked szabva a gyakorlásod alapján – ${lvs}. Mindenki más számokat kap.`:''}</p>`;
  if(done)b+=`<div class="fb show ok" style="margin:8px 0"><b>✓ Beadva, időben.</b> ${u.nb_status==='redo'?'A füzetedben még javítást kér a Mester – lásd lent.':'Nincs vele több dolgod – alább átnézheted.'}</div>`;
  else if(lock)b+=`<div class="fb show bad" style="margin:8px 0">A határidő lejárt, ${subm||u.photo_first_at?'a hiányzó rész':'ez a házi'} már nem adható be. Ha beteg voltál, vagy technikai gond volt, szólj a Mesternek: ő tud hosszabbítani.</div>`;
  if(app){if(subm){const R=T.tasks.map((x,i)=>HAZI.grade(x,ans[i])),n=R.filter(x=>x.ok).length;b+=`<h3 class="hwh3">${h.fuzet?'1. Feladatok az appban':'Feladatok'} – ${n} / ${R.length} jó</h3><p class="hwmut" style="margin:0">Beadtad: ${HAZI.fmtT(u.submitted_at)}. Minden feladatnál látod, mi a jó megoldás – jegy nem jár érte, ebből tanulsz.</p>`}
    else b+=`<h3 class="hwh3">${h.fuzet?'1. Feladatok az appban':'Feladatok'}</h3>${lock?'':'<p class="hwmut" style="margin:0">A válaszaid közben mentődnek, félbe is hagyhatod. A javítást a beadás után látod.</p>'}`;
    b+=T.tasks.map((x,i)=>HAZI.taskHTML(x,i,ans[i],mode)).join('');
    if(!subm&&!lock){const e=hwEmptyN();b+=HWV.confirm?`<div class="nbpaper"><b>Biztosan beadod?</b> ${e?`<b class="hwbad">${e} feladat még üres.</b> `:''}Beadás után nem módosíthatsz rajta.<div class="hwrow" style="margin-top:8px"><button class="btn" type="button" data-hw="submit" ${HWV.busy?'disabled':''}>Igen, beadom</button><button class="btn ghost" type="button" data-hw="unconf">Mégsem</button></div></div>`
      :`<div class="hwrow"><button class="btn" type="button" data-hw="conf">Beadom</button><span class="hwmut" id="hwCnt">${hwCntTxt()}</span>${TESTER()?'<button class="btn ghost sm" type="button" data-hw="fill">🧪 Teszt: helyes válaszok</button>':''}</div>`}}
  if(h.fuzet&&T.fz)b+=hwFuzetHTML(h,u,T.fz,lock,app);
  o.innerHTML=`<div class="nbbox hwx">${head(esc(h.title))}${b}${msg}</div>`;o.scrollTop=sc;
  HAZI.mountBoards(o,T.tasks,ans,mode,(i,v)=>hwDraft(i,v.objs.length?v:null));
  const f=o.querySelector('[data-hw=file]');if(f)f.addEventListener('change',()=>hwPick(f.files&&f.files[0]))}
function hwListHTML(){const L=(HWL||[]);if(!L.length)return '<p>Még nem kaptál házit.</p>';const now=hwNow(),f=TESTER()?HAZI.fokozat(L.map(h=>({hw:h,u:h.sub})),now):hwFok();
  return `<p style="margin:4px 0 8px">${HAZI.fokHTML(f)} <span class="hwmut">${f.due?`${f.ok} / ${f.due} időben · `:''}arany: minden házi megvan, ezüst: legfeljebb egy hiányzik</span></p><div class="nbrows">${L.map(h=>{const u=h.sub,s=HAZI.status(h,u,now),t=HAZI.eff(h,u);
    return `<button type="button" class="nbrow" data-hw="open:${h.id}"><span class="nbic">${s==='ok'?'✓':s==='miss'?'–':'📜'}</span><span class="nbn"><b>${esc(h.title)}</b><span class="tiny">${s==='open'?`${HAZI.untilTxt(t,now)} · még ${HAZI.leftTxt(t,now)}`:s==='ok'?'időben beadva':'nem adtad be – ha hosszabbítás kellene, szólj a Mesternek'}${u&&u.nb_status==='redo'?' · <b class="hwbad">↺ javítást kér a Mester</b>':u&&u.nb_status==='ok'?' · 🏅 Mérnöki pecsét':''}</span></span><span class="nbgo">›</span></button>`}).join('')}</div>`}
function hwFuzetHTML(h,u,d,lock,app){const M=GEO.NB_MEAS[d.k],left=2-(u.nb_tries||0),redo=u.nb_status==='redo';
  let b=`<h3 class="hwh3">${app?'2. ':''}Füzetes feladat</h3><div class="nbpaper">📓 <b>Ezt a füzetedben szerkeszted meg</b>, körzővel és vonalzóval, elejétől a végéig. A rajz alá írd le a <b>szerkesztés menetét</b> is.</div><div class="nvq nbtask">${GEO.nbTextHTML(d)}</div>`;
  if(u.nb_ok==null)b+=lock?'':`<div class="nbmeas"><p style="margin:8px 0 4px"><b>Kész a rajz? Mérd le, és írd be (cm-ben, pl. 5,3):</b></p>${M.map(([k,l])=>`<label class="nbin"><span><b>${k}</b> = <span class="tiny">${l}</span></span><span style="white-space:nowrap"><input type="text" inputmode="decimal" autocomplete="off" data-hwm="${k}" value="${esc(HWV.vals[k]||'')}" placeholder="?"> cm</span></label>`).join('')}
      <p class="tiny" style="margin:4px 0 8px">${left>1?'±2 mm-t elfogadok. Ha nem stimmel, egyszer még javíthatsz.':'<b class="hwbad">Az előbbi nem stimmelt.</b> Nézd át a rajzot, és mérj újra – ez az utolsó próbálkozás.'}</p>
      <div class="hwrow"><button class="btn" type="button" data-hw="meas" ${HWV.busy?'disabled':''}>Ellenőrzöm</button>${TESTER()?'<button class="btn ghost sm" type="button" data-hw="mtest">🧪 Teszt: helyes értékek</button>':''}</div></div>`;
  if(u.nb_ok===true)b+=`<div class="fb show ok" style="margin:10px 0"><b>📏 Pontos mérés!</b> ${u.photo_first_at?'':'Most fotózd le a füzetoldalt, hogy a rajz és a szerkesztés menete is látsszon.'}</div>`;
  if(u.nb_ok===false)b+=`<div class="fb show info" style="margin:10px 0">A mérés kétszer sem stimmelt. A helyes értékek: <b>${d.ans.map(x=>`${x.key} = ${String(Math.round(x.val*10)/10).replace('.',',')} cm`).join(', ')}</b>. ${u.photo_first_at?'':'Nézd meg, hol csúszott el, javítsd a füzetedben, és így küldd el a fotót.'}</div>${GEO.nbFigure(d)}`;
  if(u.nb_status==='redo'||u.nb_status==='ok')b+=`<div class="fb show ${redo?'bad':'ok'}" style="margin:10px 0"><b>${redo?'↺ A Mester javítást kér':'🏅 Mérnöki pecsét!'}</b>${(u.chips||[]).length?`<br>${u.chips.map(esc).join(' · ')}`:''}${u.note?`<br>„${esc(u.note)}”`:''}${redo?'<br>Javítsd ki a füzetedben, és küldj új fotót – ez a határidő után is megy.':''}</div>`;
  if(u.nb_status==='sent')b+=`<div class="fb show info" style="margin:10px 0"><b>⏳ A fotód a Mesternél van.</b></div>`;
  if(u.nb_ok!=null&&u.nb_status!=='ok'&&(!lock||redo))b+=`<div class="nbphoto"><p class="tiny" style="margin:6px 0">Csak a füzetoldal legyen a képen – arc, név, más nem. Egyenesen felülről, jó fényben.</p><label class="btn ghost nbpick">📷 ${u.photo_first_at?'Másik fotót küldök':'Fotó a füzetoldalról'}<input type="file" accept="image/*" capture="environment" data-hw="file" hidden></label>
      ${HWV.img?`<div class="nbprev"><img src="${HWV.img}" alt="A füzetoldal"></div><p class="tiny">Jól olvasható? Ha nem, válassz másikat.</p><button class="btn" type="button" data-hw="send" ${HWV.busy?'disabled':''}>Elküldöm a Mesternek</button>`:''}</div>`;
  else if(lock&&!u.photo_first_at)b+='<p class="hwmut">A füzetes rész lezárult.</p>';
  return b}
async function hwPick(file){if(!file||!HWV)return;const v=HWV;v.busy=true;v.msg={cls:'info',html:'Kép előkészítése…'};hwRender();
  try{v.img=await nbCompress(file);v.msg=null}catch(e){v.msg={cls:'bad',html:'Ezt a képet nem tudtam megnyitni. Próbáld újra a fényképezővel!'}}v.busy=false;if(HWV===v)hwRender()}
const HW_ERR=e=>/late/.test(e.message)?'A határidő közben lejárt, ezt már nem tudtam elfogadni. Ha gond volt, szólj a Mesternek!':/too_big/.test(e.message)?'A kép túl nagy. Válassz egy kisebbet!':'Most nem értem el a szervert – a munkád megmaradt ezen az eszközön, próbáld újra!';
async function hwCall(fn,args,ok){const v=HWV;if(!v||v.busy)return;v.busy=true;v.msg=null;hwRender();
  try{hwApply(await rpc(fn,{p_token:ACC.token,p_hw:v.id,...args}));ok&&ok(hwItem(v.id).sub)}catch(e){v.msg={cls:'bad',html:HW_ERR(e)};sfx('bad');if(/late/.test(e.message))await hwFetch(true)}
  v.busy=false;v.confirm=false;if(HWV===v)hwRender()}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-hw]');if(!b||b.dataset.hw==='file')return;const [a,id]=b.dataset.hw.split(':');
  if(a==='open'){hwFlush();hwOpen(id);return}
  if(a==='list'){hwFlush();hwOpen(null);return}
  if(!HWV)return;const h=HWV.id&&hwItem(HWV.id);
  if(a==='close')hwClose();
  else if(a==='conf'||a==='unconf'){HWV.confirm=a==='conf';hwRender()}
  else if(a==='submit'){clearTimeout(HW_T);const v=HWV;hwCall('student_hw_save',{p_ans:v.ans,p_submit:true},()=>{v.dirty=false;try{localStorage.removeItem(hwKey(v.id))}catch(x){}sfx('ok');const o=document.getElementById('hwOv');if(o)o.scrollTop=0})}
  else if(a==='fill'&&TESTER()){h.sub.tasks.tasks.forEach((t,i)=>{const g=HAZI.goodAns(t);if(g!=null)hwDraft(i,g)});hwRender()}
  else if(a==='mtest'&&TESTER()){h.sub.tasks.fz.ans.forEach(x=>HWV.vals[x.key]=String(Math.round(x.val*10)/10).replace('.',','));hwRender()}
  else if(a==='meas'){const r=GEO.nbCheck(h.sub.tasks.fz,HWV.vals);if(!r.ready){HWV.msg={cls:'info',html:r.items.some(x=>x.status==='invalid')?'Számot írj be, centiméterben (pl. 5,3).':'Mindkét távolságot írd be!'};hwRender();return}
    const vals={};r.items.forEach(x=>vals[x.key]=Math.round(x.v*100)/100);hwCall('student_hw_measure',{p_vals:vals},u=>sfx(u.nb_ok?'ok':'bad'))}
  else if(a==='send'&&HWV.img){const v=HWV;hwCall('student_hw_photo',{p_img:v.img},()=>{v.img=null;v.msg={cls:'ok',html:'📨 Elküldve! A Mester megnézi, és itt jelzi, mit gondol.'};sfx('coin')})}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(HWV&&d&&d.hwa!=null&&e.target.type==='radio'){hwDraft(+d.hwa,isNaN(+e.target.value)?e.target.value:+e.target.value);
  const box=e.target.closest('.hwtask');if(box)box.querySelectorAll('.hwopt').forEach(l=>l.classList.toggle('on',l.contains(e.target)))}});
document.addEventListener('input',e=>{const d=e.target.dataset;if(!HWV||!d)return;if(d.hwa!=null&&e.target.type!=='radio')hwDraft(+d.hwa,e.target.value.trim());if(d.hwm!=null)HWV.vals[d.hwm]=e.target.value});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hwFlush();else hwFetch()});
setInterval(()=>{if(document.hidden)return;hwFetch();if(!HWV)hwBannerUpdate();else if(HWV.id){const h=hwItem(HWV.id),l=document.getElementById('hwLeft');
  if(l&&h){const t=HAZI.eff(h,h.sub);if(hwNow()>t){hwFlush();hwRender()}else l.textContent='még '+HAZI.leftTxt(t,hwNow())}}},30000);
if(typeof HAZI!=='undefined')HAZI.css();
setTimeout(()=>hwFetch(true),1200);
