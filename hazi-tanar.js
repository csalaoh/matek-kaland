/* =====================================================================
   Matek-kaland v1.13 – HÁZI FELADAT, a tanári „📜 Házi” fül: kiadás, óra eleji 3 perc, mátrix, füzetfotók, szintek, fokozatok.
   A tanar.html globálisait használja (V, rpc, render, esc, toast, saveConfig, curClass), a közös mag a hazi.js.
   Demó osztály: 21 kitalált diák, csak ebben a böngészőben él (az oldal újratöltéséig), az adatbázisba semmi nem kerül belőle.
   ===================================================================== */
let HWT=null,HWOFFT=0;                                        // HWT: a szerver adatai {homeworks,students,subs}
const HWU={tab:'besz',demo:null,hw:null,sel:null,form:null,prev:null,pl:'2',chips:{},note:{},ph:{},ask:false};
const hwNowT=()=>Date.now()+(HWU.demo?0:HWOFFT);
const hwD=()=>HWU.demo||HWT;
async function hwLoad(){if(!V.cls)return;try{const d=await rpc('teacher_hw_list',{p_class:V.cls});HWT=d;HWOFFT=Date.parse(d.now)-Date.now()}catch(e){HWT={err:e.message}}}
const hwPending=()=>HWT&&HWT.subs?HWT.subs.filter(s=>s.nb_status==='sent').length:0;
const LESSON_DAYS=()=>{const c=curClass(),d=c&&c.config&&c.config.lesson_days;return Array.isArray(d)&&d.length?d:[1,3,4]};   // a 7.b matekórái: H, Sze, Cs

/* ---------- segédek ---------- */
const hwTargets=h=>hwD().students.filter(s=>h.target==='all'||h.target==='test'&&s.nick==='Tanuló'||h.target==='list'&&(h.student_ids||[]).includes(s.id));
const hwSub=(h,sid)=>hwD().subs.find(s=>s.homework_id===h.id&&s.student_id===sid)||null;
const hwPrevLv=l=>({fm:l,sf:l,m:l});
/* a feladatsor, amit a diák kapott – vagy (ha még nem nyitotta meg) semmi */
const hwLvTxt=(h,s,u)=>{const lv=u&&u.lv||Object.fromEntries(HAZI.SUBS.map(k=>[k,s.lv[k].lv]));return h.topic==='v'?HAZI.SUBS.map(k=>`<span title="${HAZI.TOP[k]}">${HAZI.STAR(lv[k])}</span>`).join(' / '):HAZI.STAR(lv[h.topic])};
/* alap határidő: a következő óra előtti nap 20:00 (ha addig legalább 3 óra van) */
function hwDefDeadline(from){const days=LESSON_DAYS(),n=new Date(from);for(let k=0;k<15;k++){const d=new Date(n.getFullYear(),n.getMonth(),n.getDate()+k,20,0),nx=new Date(d);nx.setDate(nx.getDate()+1);if(days.includes(nx.getDay())&&d-n>3*HAZI.H&&!hwBreak(nx))return d}
  const d=new Date(n);d.setDate(d.getDate()+1);d.setHours(20,0,0,0);return d}
const hwBreak=d=>BREAKS_T.some(([a,b])=>{const s=d.toLocaleDateString('sv');return s>=a&&s<b});
const hwIn=d=>{const x=new Date(d);return {d:x.toLocaleDateString('sv'),t:x.toLocaleTimeString('hu-HU',{hour:'2-digit',minute:'2-digit',hour12:false})}};
const hwAt=(d,t)=>{const [y,m,k]=String(d).split('-').map(Number),[h,i]=String(t||'20:00').split(':').map(Number);const x=new Date(y,m-1,k,h,i);return isNaN(x)?null:x};
function hwForm(){if(!HWU.form){const d=hwIn(hwDefDeadline(hwNowT()));HWU.form={title:'',topic:'v',n_app:4,asztal:false,fuzet:true,dd:d.d,dt:d.t,pub:false,pd:hwIn(hwNowT()).d,pt:'08:00',target:'all',ids:[]}}return HWU.form}
const hwTitle=f=>f.title.trim()||`${HAZI.TOP[f.topic]==='Vegyes'?'Nevezetes vonalak':HAZI.TOP[f.topic]} – házi`;

/* ---------- a fül ---------- */
function hwTabHTML(){HAZI.css();
  if(!HWU.demo){if(!HWT)return '<p class="muted">Betöltés…</p>';if(HWT.err)return `<h2>📜 Házi</h2><p class="err">Nem érhető el: ${esc(HWT.err)}. Lefuttattad a <b>supabase/v1.13-hazi.sql</b> fájlt?</p><p><button class="btn ghost" data-ht="demo">Demó osztály megnézése</button></p>`}
  const tabs=[['besz','Beadások'],['kiad','+ Új házi'],['szint','Szintek'],['fok','Fokozatok']];
  return `<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h2 style="margin:0">📜 Házi${HWU.demo?' <span class="pill y">DEMÓ – kitalált diákok</span>':''}</h2><span>${HWU.demo?'<button class="btn sm" data-ht="demo">Vissza a valódi osztályhoz</button>':'<button class="btn ghost sm" data-ht="demo" title="21 kitalált diák beadásokkal, csak ebben a böngészőben">🧪 Demó osztály</button> <button class="btn ghost sm" data-ht="ptest" title="Csak a Tanuló beadásait és a csak neki kiadott házikat törli">Teszt-házik törlése</button> <button class="btn ghost sm" data-ht="ref">⟳ Frissítés</button>'}</span></div>
   <p style="margin:10px 0">${tabs.map(([k,n])=>`<button class="btn ${HWU.tab===k?'':'ghost'} sm" data-ht="tab:${k}">${n}</button>`).join(' ')}</p>${({besz:hwBeszHTML,kiad:hwKiadHTML,szint:hwSzintHTML,fok:hwFokHTML})[HWU.tab]()}`}
/* rajzlapok és fotók a kirajzolás után */
function hwAfter(){document.querySelectorAll('[data-hwroot]').forEach(el=>{const [k,sid]=el.dataset.hwroot.split(':');
    if(k==='prev'){if(HWU.prev)HAZI.mountBoards(el,HWU.prev.tasks,{},'lock');return}
    const u=hwD().subs.find(s=>s.homework_id===k&&s.student_id===sid);if(u&&u.tasks)HAZI.mountBoards(el,u.tasks.tasks,u.ans,'rev')});hwPhotoLoad()}
async function hwPhotoLoad(){const el=document.querySelector('[data-hwph]');if(!el)return;const [h,s]=el.dataset.hwph.split(':'),u=hwD().subs.find(x=>x.homework_id===h&&x.student_id===s);if(!u||!u.has_photo)return;const key=h+s+u.photo_at;
  if(HWU.ph[key]===undefined){HWU.ph[key]=null;try{HWU.ph[key]=HWU.demo?u.demo_photo:await rpc('teacher_hw_photo',{p_hw:h,p_student:s})||''}catch(e){delete HWU.ph[key];toast('Hiba: '+e.message)}}
  const e2=document.querySelector(`[data-hwph="${h}:${s}"]`);if(e2&&HWU.ph[key])e2.innerHTML=`<img src="${HWU.ph[key]}" alt="Füzetoldal" data-ht="zoom" style="max-width:100%;max-height:520px;border-radius:8px;border:1px solid var(--line);cursor:zoom-in">`}

/* ---------- + Új házi ---------- */
function hwKiadHTML(){const f=hwForm(),D=hwD(),real=D.students.filter(s=>!s.test),n=f.target==='all'?real.length:f.target==='list'?f.ids.length:1,edit=f.id;
  const dl=hwAt(f.dd,f.dt),hw={topic:f.topic};
  return `<div class="box"><div class="grid2">
    <div><label>Cím<br><input data-hf="title" value="${esc(f.title)}" placeholder="${esc(hwTitle({...f,title:''}))}" style="width:100%"></label>
     ${edit?'<p class="small muted">Kiadott házinál a cím, a határidő és – amíg senki nem nyitotta meg – a megjelenés ideje módosítható.</p>':`<p style="margin:10px 0 4px">Altéma</p><div class="chips" style="margin:0">${Object.entries(HAZI.TOP).map(([k,v])=>`<button class="chip ${f.topic===k?'on':''}" data-ht="ft:${k}">${v}</button>`).join('')}</div>
     <p style="margin:10px 0 4px">Appbeli feladatok száma</p><div class="chips" style="margin:0">${[0,2,3,4,5,6].map(k=>`<button class="chip ${f.n_app===k?'on':''}" data-ht="fn:${k}">${k}</button>`).join('')}</div>
     <p style="margin:10px 0 0"><label><input type="checkbox" data-hf="asztal" ${f.asztal?'checked':''}> Szerkesztőasztal-feladat is</label><br><label><input type="checkbox" data-hf="fuzet" ${f.fuzet?'checked':''}> Füzetes feladat (szerkesztés papíron, mérés ±2 mm, fotó)</label></p>`}</div>
    <div><label>Határidő (szerveridő szerint zár)<br><input type="date" data-hf="dd" value="${f.dd}"> <input type="time" data-hf="dt" value="${f.dt}"></label>
     <p class="small muted" style="margin:4px 0 0">Alap: a következő óra előtti nap 20:00. Matekórák: ${[[1,'H'],[2,'K'],[3,'Sze'],[4,'Cs'],[5,'P']].map(([d,l])=>`<label style="margin-right:6px;white-space:nowrap"><input type="checkbox" data-hday="${d}" ${LESSON_DAYS().includes(d)?'checked':''} ${HWU.demo?'disabled':''}>${l}</label>`).join('')}</p>
     ${edit&&edit.opened?'':`<p style="margin:10px 0 0"><label><input type="checkbox" data-hf="pub" ${f.pub?'checked':''}> Később jelenjen meg a diákoknál</label>${f.pub?`<br><input type="date" data-hf="pd" value="${f.pd}"> <input type="time" data-hf="pt" value="${f.pt}">`:''}</p>`}
     ${edit?'':`<p style="margin:10px 0 4px">Kinek</p><div class="chips" style="margin:0">${[['all',`Egész osztály (${real.length})`],['list','Kiválasztott diákok'],['test','Csak Tanuló (teszt)']].map(([k,v])=>`<button class="chip ${f.target===k?'on':''}" data-ht="fk:${k}">${v}</button>`).join('')}</div>
     ${f.target==='list'?`<div class="chips" style="margin:8px 0 0">${D.students.map(s=>`<button class="chip ${f.ids.includes(s.id)?'on':''}" data-ht="fs:${s.id}">${esc(s.nick)}</button>`).join('')}</div>`:''}`}</div></div>
    <p style="margin:14px 0 0;display:flex;gap:8px;flex-wrap:wrap;align-items:center">${edit?`<button class="btn" data-ht="issue">Mentés</button><button class="btn ghost" data-ht="fx">Mégsem</button>`
      :HWU.ask?`<b>${f.target==='test'?'Csak a Tanuló fiók kapja meg':`${n} diák kapja meg`}${f.pub?`, ${HAZI.fmtT(hwAt(f.pd,f.pt)||0)}-kor`:' most azonnal'}, határidő ${HAZI.fmtT(dl||0)}.</b> <button class="btn" data-ht="issue">Igen, kiadom</button><button class="btn ghost" data-ht="noask">Mégsem</button>`
      :`<button class="btn" data-ht="ask">Kiadom…</button><button class="btn ghost" data-ht="prev">Megnézem diákként</button>`}</p>
    ${edit?'':'<p class="small muted" style="margin:8px 0 0">Mindenki saját számokat kap, a szintje altémánként a gyakorlásából jön (Szintek fül). A hat feladatból minden harmadik eggyel könnyebb. XP, arany és jegy nem jár érte, ezért Téli álom alatt is kiadható.</p>'}</div>
   ${HWU.prev&&!edit?`<h3>Előnézet: ${esc(hwTitle(f))}</h3><p>${[['1','★'],['2','★★'],['3','★★★'],['v','vegyes (aki nem gyakorolt)']].map(([k,v])=>`<button class="chip ${HWU.pl===k?'on':''}" data-ht="pl:${k}">${v}</button>`).join(' ')} <button class="chip" data-ht="prev">↻ másik számok</button></p><div class="hwx" style="max-width:640px" data-hwroot="prev">${HWU.prev.tasks.map((t,i)=>HAZI.taskHTML(t,i,null,'lock','p')).join('')}${HWU.prev.fz?`<div class="hwtask"><div class="hwhd">Füzetes feladat</div>${GEO.nbTextHTML(HWU.prev.fz)}<div class="hwmut">Mérendő: ${HWU.prev.fz.ans.map(a=>a.key).join(', ')} · utána fotó a füzetoldalról</div></div>`:''}</div>`:''}`}
function hwMakePrev(){const f=hwForm();HWU.prev=HAZI.genTasks({id:'prev'+Math.random(),topic:f.topic,n_app:f.n_app,asztal:f.asztal,fuzet:f.fuzet},hwPrevLv(HWU.pl),'x')}

/* ---------- Beadások ---------- */
function hwRows(h){return hwTargets(h).map(s=>{const u=hwSub(h,s.id),st=HAZI.status(h,u,hwNowT()),T=u&&u.tasks;return{s,u,st,T,res:u&&u.submitted_at&&T?T.tasks.map((t,i)=>HAZI.grade(t,u.ans[i])):null}})}
function hwBeszHTML(){const D=hwD(),now=hwNowT(),L=D.homeworks;if(!L.length)return '<p>Még nem adtál ki házit. <button class="btn sm" data-ht="tab:kiad">+ Új házi</button></p><p class="muted small">Ha előbb látni szeretnéd, hogyan néz ki beadásokkal, nyisd meg fent a Demó osztályt.</p>';
  const h=L.find(x=>x.id===HWU.hw)||[...L].sort((a,b)=>(Date.parse(a.publish_at)>now)-(Date.parse(b.publish_at)>now)||Math.abs(Date.parse(a.deadline)-now)-Math.abs(Date.parse(b.deadline)-now))[0];HWU.hw=h.id;
  const all=hwRows(h),rows=h.target==='all'?all.filter(r=>!r.s.test):all,tests=h.target==='all'?all.filter(r=>r.s.test&&r.u):[],past=now>Date.parse(h.deadline),fut=Date.parse(h.publish_at)>now;
  const tgt={all:'egész osztály',list:`${hwTargets(h).length} kiválasztott diák`,test:'csak Tanuló (teszt)'}[h.target];
  let o=`<p style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select id="hwSel">${L.map(x=>`<option value="${x.id}" ${x.id===h.id?'selected':''}>${esc(x.title)} – ${HAZI.fmtT(x.deadline)}${x.target==='test'?' (teszt)':''}</option>`).join('')}</select>
    <button class="btn ghost sm" data-ht="edit">Határidő, cím módosítása</button> <button class="btn ghost sm" data-ht="del">Törlés</button></p>
   <p class="small muted" style="margin:0 0 10px">${HAZI.TOP[h.topic]} · ${[h.n_app?`${h.n_app} appbeli feladat`:'',h.asztal?'Szerkesztőasztal':'',h.fuzet?'füzetes szerkesztés':''].filter(Boolean).join(' + ')} · ${tgt} · határidő: <b>${HAZI.fmtT(h.deadline)}</b> (${past?'lejárt':'még '+HAZI.leftTxt(Date.parse(h.deadline),now)})${fut?` · <b>megjelenik: ${HAZI.fmtT(h.publish_at)}</b>`:''}</p>`;
  return o+hw3HTML(h,rows,past)+hwMatrixHTML(h,rows,tests)}
/* „Óra eleji 3 perc” */
function hw3HTML(h,rows,past){const ok=rows.filter(r=>r.st==='ok').length,miss=rows.filter(r=>r.st==='miss'),op=rows.filter(r=>r.st==='open'),wait=rows.filter(r=>r.u&&r.u.nb_status==='sent').length;
  const mc={},bt={};const add=(k,n)=>{(mc[k]=mc[k]||new Set()).add(n)},cnt=(k,g)=>{const b=bt[k]=bt[k]||[0,0];b[1]++;if(g)b[0]++};
  rows.forEach(r=>{(r.res||[]).forEach((x,i)=>{const t=r.T.tasks[i];if(x.mon)add(x.mon,r.s.nick);cnt(`${HAZI.TLAB(t)} · ${HAZI.TOP[t.tp].toLowerCase()}`,x.ok)});if(r.u&&r.u.nb_ok!=null){cnt('Füzetes mérés',r.u.nb_ok);if(!r.u.nb_ok)add('PONT',r.s.nick)}});
  const top=Object.entries(mc).sort((a,b)=>b[1].size-a[1].size).slice(0,3),bl=Object.entries(bt).map(([k,[a,n]])=>[k,a/n,n]).filter(x=>x[2]>=Math.min(3,rows.length)).sort((a,b)=>a[1]-b[1]);
  const part=r=>r.u&&(r.u.submitted_at||r.u.photo_first_at)?` (${r.u.submitted_at?'a füzetes rész hiányzik':'az appbeli rész hiányzik'})`:'';
  return `<h3 style="margin-top:4px">Óra eleji 3 perc</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
   <div class="box" style="margin:0"><div style="font-size:1.8rem;font-weight:800;line-height:1.1">${ok} / ${rows.length}</div><div>időben beadta${op.length?` · ${op.length} még dolgozhat rajta`:''}</div>${miss.length?`<p style="margin:8px 0 0"><b class="err">Nem adta be:</b> ${miss.map(r=>esc(r.s.nick)+part(r)).join(', ')}</p>`:past&&!op.length?'<p style="margin:8px 0 0">Mindenki beadta. 🎉</p>':''}${wait?`<p style="margin:8px 0 0">📷 <b>${wait}</b> füzetfotó vár ellenőrzésre</p>`:''}</div>
   <div class="box" style="margin:0"><b>Leggyakoribb hibák</b>${top.length?top.map(([m,s])=>`<p style="margin:8px 0 0"><b>${HAZI.MON[m][0]}</b> – ${s.size} diák<br><span class="small">${HAZI.MON[m][1]}</span><br><span class="small muted">${[...s].map(esc).join(', ')}</span></p>`).join(''):'<p class="muted small">Még nincs adat.</p>'}</div>
   <div class="box" style="margin:0"><b>Hol akadtak el?</b> <span class="small muted">(legnehezebb elöl)</span>${bl.slice(0,5).map(([k,p,n])=>`<div style="margin-top:7px" class="small">${k} <span class="muted">(${n})</span><div style="display:flex;gap:8px;align-items:center"><div class="bar ok" style="flex:1"><i style="width:${Math.round(p*100)}%"></i></div><b>${Math.round(p*100)}%</b></div></div>`).join('')||'<p class="muted small">Még nincs adat.</p>'}</div></div>`}
function hwMatrixHTML(h,rows,tests){const nT=h.n_app+(h.asztal?1:0),R=[...rows,...tests];
  const row=r=>{const u=r.u,sel=HWU.sel===r.s.id;return `<tr class="click" data-hrow="${r.s.id}" style="${sel?'background:#f5ead2':''}"><td><b>${esc(r.s.nick)}</b>${r.s.test?' <span class="pill">teszt</span>':''}</td><td>${hwLvTxt(h,r.s,u)}</td>
     ${Array.from({length:nT},(_,i)=>`<td>${r.res&&r.res[i]?(r.res[i].ok?'<span class="hwok">✓</span>':r.res[i].none?'<span class="muted">üres</span>':`<span class="hwbad" title="${r.res[i].mon?HAZI.MON[r.res[i].mon][0]:''}">✗</span>`):'<span class="muted">–</span>'}</td>`).join('')}
     ${h.fuzet?`<td>${!u||u.nb_ok==null?'<span class="muted">–</span>':u.nb_ok?'<span class="hwok">✓</span>':'<span class="hwbad">✗</span>'}</td><td>${{none:'<span class="muted">–</span>',sent:'<span class="pill r">📷 vár</span>',ok:'<span class="pill g">🏅</span>',redo:'<span class="pill y">↺</span>'}[u?u.nb_status:'none']}</td>`:''}
     <td style="white-space:nowrap">${{ok:'<span class="pill g">időben</span>',miss:'<span class="pill r">hiányzik</span>',open:`<span class="pill">${u&&u.tasks?'elkezdte':'nem nyitotta meg'}</span>`}[r.st]}${u&&u.ext?' <span class="pill y" title="hosszabbítva">+idő</span>':''}</td></tr>${sel?`<tr><td colspan="${3+nT+(h.fuzet?2:0)}" style="background:#fffaf0">${hwDetailHTML(h,r)}</td></tr>`:''}`};
  return `<h3>Diákonként</h3><p class="small muted" style="margin:0 0 6px">Kattints egy sorra: a diák saját feladatai a válaszaival, a füzetfotó, hosszabbítás. Mindenkinek más feladatai vannak, a sorszám csak a helyüket jelöli.</p><div class="tw"><table class="hwm"><thead><tr><th>Diák</th><th>Szint</th>${Array.from({length:nT},(_,i)=>`<th>${i<h.n_app?i+1+'.':'Asztal'}</th>`).join('')}${h.fuzet?'<th>Mérés</th><th>Fotó</th>':''}<th>Állapot</th></tr></thead><tbody>${R.map(row).join('')||'<tr><td>Nincs címzett.</td></tr>'}</tbody></table></div>`}
function hwDetailHTML(h,r){const u=r.u,s=r.s,k=h.id+':'+s.id,e=HAZI.eff(h,u),x=hwIn(hwAt(hwIn(hwNowT()+HAZI.DAY).d,'20:00'));
  let o=`<div class="small muted">Határidő: ${HAZI.fmtT(e)}${u&&u.ext?' (hosszabbítva)':''}${u&&u.submitted_at?` · beadta: ${HAZI.fmtT(u.submitted_at)}`:''}</div>`;
  if(r.st!=='ok')o+=`<p style="margin:8px 0">Hosszabbítás eddig: <input type="date" id="hxd" value="${x.d}"> <input type="time" id="hxt" value="${x.t}"> <button class="btn sm" data-ht="ext:${s.id}">Hosszabbítom</button>${u&&u.ext?` <button class="btn ghost sm" data-ht="unext:${s.id}">Visszavonás</button>`:''} <span class="small muted">A hosszabbítással beadott házi időbeninek számít.</span></p>`;
  if(r.res)o+=`<details ${h.fuzet&&u.nb_status==='sent'?'':'open'} style="margin-top:6px"><summary><b>Appbeli feladatok: ${r.res.filter(q=>q.ok).length} / ${r.res.length} jó</b></summary><div class="hwx" style="max-width:640px" data-hwroot="${k}">${r.T.tasks.map((t,i)=>HAZI.taskHTML(t,i,u.ans[i],'rev','t')).join('')}</div></details>`;
  else if(HAZI.needApp(h))o+='<p class="muted">Az appbeli részt még nem adta be.</p>';
  if(h.fuzet&&r.T&&r.T.fz){const d=r.T.fz,m=u.nb_meas||{},ch=HWU.chips[k]||u.chips||[],f=v=>String(Math.round(v*10)/10).replace('.',',');
    o+=`<div style="margin-top:12px"><b>Füzetes feladat</b> – a = ${f(d.a)}, b = ${f(d.b)}, c = ${f(d.c)} cm · ${HAZI.TOP[d.k].toLowerCase()} · mérés: ${d.ans.map(a=>`${a.key} = <b>${m[a.key]==null?'–':String(m[a.key]).replace('.',',')}</b> (pontos: ${f(a.val)})`).join(', ')} ${u.nb_ok==null?'':u.nb_ok?'<b class="hwok">✓</b>':'<b class="hwbad">✗ kétszer sem</b>'}</div>
     <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-top:8px;align-items:start"><div data-hwph="${k}">${u.has_photo?'<p class="muted small">Fotó betöltése…</p>':'<p class="muted small">Még nincs fotó.</p>'}</div>
      <div><div class="small"><b>A helyes szerkesztés</b> (ugyanezekkel az adatokkal)</div>${GEO.nbFigure(d,{w:380})}<details class="small"><summary>A szerkesztés menete – minta</summary><ol style="margin:6px 0;padding-left:20px">${GEO.nbMenet(d).map(z=>`<li>${esc(z)}</li>`).join('')}</ol></details></div></div>
     ${u.has_photo?`<div style="margin-top:10px"><b class="small">Visszajelzés</b> <span class="small muted">(kattints, többet is lehet)</span><div class="chips" style="margin:6px 0">${HAZI.CHIPS.map((c,i)=>`<button class="chip ${ch.includes(c)?'on':''}" data-ht="chip:${s.id}:${i}">${esc(c)}</button>`).join('')}</div>
      <input data-hnote="${k}" maxlength="300" placeholder="Saját megjegyzés (nem kötelező)" value="${esc(HWU.note[k]??u.note??'')}" style="width:100%;margin-bottom:8px"><button class="btn" data-ht="ok:${s.id}">✓ Mérnöki pecsét</button> <button class="btn ghost" data-ht="redo:${s.id}" title="A diák kijavítja, és a határidő után is küldhet új fotót">↺ Javítsd</button>${u.reviewed_at?` <span class="small muted">utoljára értékelve: ${HAZI.fmtT(u.reviewed_at)}</span>`:''}</div>`:''}`}
  return `<div style="padding:6px 2px 10px">${o}</div>`}

/* ---------- Szintek, Fokozatok ---------- */
function hwSzintHTML(){return `<p class="small muted">A házi szintje altémánként a <b>Szerkesztőasztal gyakorlásából</b> jön. Azt a legmagasabb csillagot nézzük, amelyen legalább 3 feladatot megoldott: ha ott az utolsó 10 feladatból legalább 7 jó (segítség nélkül), eggyel feljebb lép; ha kevesebb, marad. Aki nem gyakorolt, vegyes feladatsort kap. Itt felülírhatod – a már megnyitott házikra nem hat vissza.</p>
   <div class="tw"><table><thead><tr><th>Diák</th>${HAZI.SUBS.map(k=>`<th>${HAZI.TOP[k]}</th>`).join('')}</tr></thead><tbody>${hwD().students.map(s=>`<tr><td><b>${esc(s.nick)}</b>${s.test?' <span class="pill">teszt</span>':''}</td>${HAZI.SUBS.map(k=>{const l=s.lv[k];
     return `<td><select data-hlv="${s.id}:${k}" style="${l.over?'border-color:var(--acc);font-weight:700':''}"><option value="">auto: ${HAZI.STAR(l.auto)}</option>${[['1','★'],['2','★★'],['3','★★★'],['v','vegyes']].map(([v,n])=>`<option value="${v}" ${l.over&&l.lv===v?'selected':''}>${n}</option>`).join('')}</select><div class="small muted">${l.star?`${HAZI.STAR(l.star)}: ${l.good} / ${l.n} jó`:'nem gyakorolt'}</div></td>`}).join('')}</tr>`).join('')}</tbody></table></div>`}
function hwFokHTML(){const D=hwD(),now=hwNowT(),hs=D.homeworks.filter(h=>h.island===3&&h.target!=='test'&&Date.parse(h.publish_at)<=now);
  return `<p class="small muted">Tervezők szigete. Csak presztízs, játékelőny nem jár vele: <b>arany</b> („Szorgalmas Írnok”), ha minden házi időben megvan; <b>ezüst</b>, ha legfeljebb egy hiányzik. A még le nem járt házi nem számít bele.</p><div class="tw"><table><thead><tr><th>Diák</th><th>Időben / esedékes</th><th>Fokozat</th></tr></thead><tbody>${D.students.filter(s=>!s.test).map(s=>{const f=HAZI.fokozat(hs.filter(h=>hwTargets(h).includes(s)).map(h=>({hw:h,u:hwSub(h,s.id)})),now);return `<tr><td><b>${esc(s.nick)}</b></td><td>${f.ok} / ${f.due}</td><td>${HAZI.fokHTML(f)}</td></tr>`}).join('')}</tbody></table></div>`}

/* ---------- műveletek (valódi: RPC · demó: helyben) ---------- */
async function hwDo(fn,args,msg){
  if(HWU.demo){hwDemoDo(fn,args);if(msg)toast(msg+' (demó)');render();return true}
  try{HWT=await rpc(fn,args);HWOFFT=Date.parse(HWT.now)-Date.now();if(msg)toast(msg);render();return true}
  catch(e){toast(/bad_deadline/.test(e.message)?'A határidő a múltban van, vagy a megjelenés előtt.':/empty/.test(e.message)?'Nincs benne feladat.':'Hiba: '+e.message);return false}}
function hwDemoDo(fn,a){const D=HWU.demo,get=()=>{let u=D.subs.find(s=>s.homework_id===a.p_hw&&s.student_id===a.p_student);if(!u){u={homework_id:a.p_hw,student_id:a.p_student,ans:{},nb_tries:0,nb_ok:null,nb_status:'none',chips:[]};D.subs.push(u)}return u};
  if(fn==='teacher_hw_review')Object.assign(get(),{nb_status:a.p_ok?'ok':'redo',chips:a.p_chips,note:a.p_note,reviewed_at:new Date().toISOString()});
  if(fn==='teacher_hw_ext')get().ext=a.p_until;
  if(fn==='teacher_hw_level'){const l=D.students.find(s=>s.id===a.p_student).lv[a.p_sub];l.over=!!a.p_lv;l.lv=a.p_lv||l.auto}
  if(fn==='teacher_hw_delete'){D.homeworks=D.homeworks.filter(h=>h.id!==a.p_id);D.subs=D.subs.filter(s=>s.homework_id!==a.p_id)}
  if(fn==='teacher_hw_save'){if(a.p_id)Object.assign(D.homeworks.find(h=>h.id===a.p_id),{title:a.p_data.title,deadline:a.p_data.deadline});else{const h={id:'demo'+Date.now(),island:3,student_ids:[],created_at:new Date().toISOString(),...a.p_data};D.homeworks.unshift(h);if(Date.parse(h.publish_at)<=Date.now())hwDemoFill(D,h,false)}}}
const HW_DEMO_N=['Tűzróka','Csillagász','Zöldsárkány','Ködlovag','Vasököl','Szélvész','Bükkmakk','Holdfény','Pirosmacska','Kőgolem','Árnyék','Bölcsbagoly','Kristály','Mennydörgés','Vízesés','Szikla','Napraforgó','Hópihe','Tölgy','Pöttyös','Zivatar'];
function hwDemoFill(D,h,past){for(const s of D.students.filter(s=>h.target==='all'||(h.student_ids||[]).includes(s.id))){const r=HAZI.rngOf('demo'+h.id+s.id),x=r();if(x<(past?.12:.35))continue;
    const lv=Object.fromEntries(HAZI.SUBS.map(k=>[k,s.lv[k].lv])),T=HAZI.genTasks(h,lv,s.id),dl=Date.parse(h.deadline),at=new Date(past?dl-(1+r()*20)*HAZI.H:Date.now()-r()*HAZI.H).toISOString(),u={homework_id:h.id,student_id:s.id,lv,tasks:T,ans:{},submitted_at:null,nb_tries:0,nb_ok:null,nb_status:'none',photo_first_at:null,chips:[],ext:null,has_photo:false};
    T.tasks.forEach((t,i)=>{const ok=r()<.68;if(t.t==='which')u.ans[i]=ok?t.line:HAZI.pick(r,t.ord.filter(z=>z!==t.line));if(t.t==='next')u.ans[i]=ok?0:1+Math.floor(r()*3);if(t.t==='ang')u.ans[i]=String(ok?t.a:t.a+HAZI.pick(r,[-10,10,20,-20]));if(t.t==='asztal'){const a=HAZI.sampleSolve(t,ok?null:HAZI.pick(r,['KAN','KUR']));if(a)u.ans[i]=a}});
    if(HAZI.needApp(h))u.submitted_at=at;
    if(T.fz&&r()<.93){const ok=r()<.75;u.nb_meas={};T.fz.ans.forEach(a=>u.nb_meas[a.key]=Math.round((a.val+(ok?(r()-.5)*.2:HAZI.pick(r,[.4,-.5,.6])))*10)/10);u.nb_ok=ok;u.nb_tries=ok?1:2;u.photo_first_at=u.photo_at=at;u.has_photo=true;u.nb_status=past&&r()<.6?(r()<.7?'ok':'redo'):'sent';if(u.nb_status==='redo')u.chips=[HAZI.pick(r,HAZI.CHIPS.slice(0,5))];
      u.demo_photo='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 470"><rect width="460" height="470" fill="#fbfaf5"/><g transform="rotate(${(r()*4-2).toFixed(1)} 230 220) translate(20 20)">${GEO.nbFigure(T.fz,{w:420}).replace(/<svg[^>]*>/,'<g>').replace('</svg>','</g>')}</g><text x="230" y="455" text-anchor="middle" font-size="15" fill="#8a7a5a" font-family="cursive">demó „füzetfotó”</text></svg>`)}
    D.subs.push(u)}}
function hwDemoMake(){const D={homeworks:[],subs:[],students:HW_DEMO_N.map((n,i)=>{const r=HAZI.rngOf('lv'+n);return{id:'d'+i,nick:n,test:false,lv:Object.fromEntries(HAZI.SUBS.map(k=>{const x=r();if(x<.2)return[k,{lv:'v',auto:'v',over:false,star:null,n:0,good:0}];const star=1+Math.floor(r()*3),good=4+Math.floor(r()*7),a=String(good>=7?Math.min(3,star+1):star);return[k,{lv:a,auto:a,over:false,star,n:10,good}]}))}})};
  HWU.demo=D;const at=k=>{const d=new Date();d.setDate(d.getDate()+k);d.setHours(20,0,0,0);return d.toISOString()};
  [{id:'demo2',title:'Szögfelező és magasság',topic:'v',n_app:3,asztal:true,fuzet:false,d:-1},{id:'demo1',title:'Felezőmerőleges – 1. házi',topic:'fm',n_app:4,asztal:false,fuzet:true,d:-3}].forEach(h=>{const x={...h,island:3,target:'all',student_ids:[],publish_at:at(h.d-2),deadline:at(h.d),created_at:at(h.d-2)};D.homeworks.push(x);hwDemoFill(D,x,true)});
  D.homeworks.sort((a,b)=>Date.parse(b.deadline)-Date.parse(a.deadline))}

document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-ht]');
  if(!b){const tr=e.target.closest('[data-hrow]');if(tr){HWU.sel=HWU.sel===tr.dataset.hrow?null:tr.dataset.hrow;render()}return}
  const [a,x,y]=b.dataset.ht.split(':'),f=HWU.form,h=hwD()&&hwD().homeworks&&hwD().homeworks.find(q=>q.id===HWU.hw),k=h&&h.id+':'+x;
  if(a==='tab'){HWU.tab=x;HWU.ask=false;if(x==='kiad'&&f&&f.id)HWU.form=null;render()}
  else if(a==='demo'){if(HWU.demo)HWU.demo=null;else hwDemoMake();Object.assign(HWU,{tab:'besz',hw:null,sel:null,form:null,prev:null,chips:{},note:{},ph:{},ask:false});render()}
  else if(a==='ref'){await hwLoad();render()}
  else if(a==='ptest'){if(confirm('Törlöd a teszt-házikat? Csak a Tanuló fiók beadásai és a csak neki kiadott házik törlődnek, a diákoké nem.'))hwDo('teacher_hw_purge_test',{p_class:V.cls},'Teszt-házik törölve')}
  else if(a==='ft'){f.topic=x;HWU.prev=null;HWU.ask=false;render()}
  else if(a==='fn'){f.n_app=+x;HWU.prev=null;HWU.ask=false;render()}
  else if(a==='fk'){f.target=x;HWU.ask=false;render()}
  else if(a==='fs'){f.ids=f.ids.includes(x)?f.ids.filter(i=>i!==x):[...f.ids,x];HWU.ask=false;render()}
  else if(a==='pl'){HWU.pl=x;hwMakePrev();render()}
  else if(a==='prev'){if(!f.n_app&&!f.asztal&&!f.fuzet){toast('Nincs benne feladat.');return}hwMakePrev();render()}
  else if(a==='fx'){HWU.form=null;HWU.tab='besz';render()}
  else if(a==='noask'){HWU.ask=false;render()}
  else if(a==='ask'){const d=hwAt(f.dd,f.dt),p=f.pub?hwAt(f.pd,f.pt):null;
    if(!f.n_app&&!f.asztal&&!f.fuzet)toast('Nincs benne feladat.');else if(!d||d.getTime()<=hwNowT())toast('A határidő a múltban van.');else if(p&&p>=d)toast('A megjelenés a határidő utánra esik.');else if(f.target==='list'&&!f.ids.length)toast('Válassz ki legalább egy diákot!');else{HWU.ask=true;render()}}
  else if(a==='issue'){const d=hwAt(f.dd,f.dt);if(!d){toast('Adj meg határidőt!');return}b.disabled=true;
    const data={title:f.id&&!f.title.trim()?h.title:hwTitle(f),topic:f.topic,n_app:f.n_app,asztal:f.asztal,fuzet:f.fuzet,target:f.target,student_ids:f.target==='list'?f.ids:[],deadline:d.toISOString(),publish_at:(f.pub&&hwAt(f.pd,f.pt)||(f.id?new Date(f.id.pub):new Date(hwNowT()))).toISOString()};
    const old=new Set(hwD().homeworks.map(q=>q.id)),id=f.id&&f.id.id;HWU.ask=false;HWU.tab='besz';
    if(await hwDo('teacher_hw_save',{p_class:V.cls,p_id:id||null,p_data:data},id?'Módosítva':'Kiadva')){const nw=hwD().homeworks.find(q=>!old.has(q.id));if(nw)HWU.hw=nw.id;HWU.sel=null;HWU.form=null;HWU.prev=null}else HWU.tab='kiad';render()}
  else if(a==='edit'&&h){const d=hwIn(h.deadline),p=hwIn(h.publish_at),op=hwD().subs.some(s=>s.homework_id===h.id);HWU.form={id:{id:h.id,opened:op,pub:h.publish_at},title:h.title,topic:h.topic,n_app:h.n_app,asztal:h.asztal,fuzet:h.fuzet,target:h.target,ids:h.student_ids||[],dd:d.d,dt:d.t,pub:Date.parse(h.publish_at)>hwNowT(),pd:p.d,pt:p.t};HWU.tab='kiad';render()}
  else if(a==='del'&&h){const n=hwD().subs.filter(s=>s.homework_id===h.id&&(s.submitted_at||s.photo_first_at)).length;if(confirm(`Törlöd ezt a házit: „${h.title}”?${n?` ${n} diák beadása (fotókkal együtt) is elvész!`:''} Nem vonható vissza.`)){HWU.hw=HWU.sel=null;hwDo('teacher_hw_delete',{p_id:h.id},'Törölve')}}
  else if(a==='ext'){const d=hwAt($('hxd').value,$('hxt').value);if(!d||d.getTime()<=hwNowT()){toast('A hosszabbítás a múltban van.');return}hwDo('teacher_hw_ext',{p_hw:h.id,p_student:x,p_until:d.toISOString()},'Hosszabbítva')}
  else if(a==='unext')hwDo('teacher_hw_ext',{p_hw:h.id,p_student:x,p_until:null},'Visszavonva')
  else if(a==='chip'){const u=hwSub(h,x),c=HAZI.CHIPS[+y],cur=HWU.chips[k]||u.chips||[];HWU.chips[k]=cur.includes(c)?cur.filter(q=>q!==c):[...cur,c];b.classList.toggle('on')}
  else if(a==='ok'||a==='redo'){const u=hwSub(h,x),ch=HWU.chips[k]||u.chips||[],nt=(HWU.note[k]??u.note??'').trim();if(a==='redo'&&!ch.length&&!nt&&!confirm('Visszajelzés nélkül kérsz javítást? A diák nem fogja tudni, mi a gond.'))return;
    if(await hwDo('teacher_hw_review',{p_hw:h.id,p_student:x,p_ok:a==='ok',p_chips:ch,p_note:nt||null},a==='ok'?'🏅 Pecsét megadva':'↺ Javítást kértél')){delete HWU.chips[k];delete HWU.note[k];
      const rs=hwRows(h),i=rs.findIndex(r=>r.s.id===x),nx=[...rs.slice(i+1),...rs.slice(0,i)].find(r=>r.u&&r.u.nb_status==='sent');if(nx){HWU.sel=nx.s.id;render();const el=document.querySelector(`[data-hrow="${nx.s.id}"]`);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})}}}   // ugrás a következő várakozó fotóra
  else if(a==='zoom'){const m=document.createElement('div');m.className='modal';m.style.cursor='zoom-out';m.innerHTML=`<img src="${b.src}" style="max-width:96vw;max-height:94vh;border-radius:8px;background:#fff">`;m.onclick=()=>m.remove();document.body.appendChild(m)}
});
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;
  if(t.id==='hwSel'){HWU.hw=t.value;HWU.sel=null;render()}
  else if(d.hlv!==undefined){const [s,k]=d.hlv.split(':');hwDo('teacher_hw_level',{p_student:s,p_sub:k,p_lv:t.value||null},t.value?'Szint felülírva':'Vissza az automatikusra')}
  else if(d.hday){const v=[1,2,3,4,5].filter(k=>{const c=document.querySelector(`[data-hday="${k}"]`);return c&&c.checked});try{await saveConfig({lesson_days:v});const x=hwIn(hwDefDeadline(hwNowT()));HWU.form.dd=x.d;HWU.form.dt=x.t;render();toast('Mentve')}catch(x){toast('Hiba: '+x.message)}}
  else if(d.hf&&HWU.form){HWU.form[d.hf]=t.type==='checkbox'?t.checked:t.value;if(t.type==='checkbox'){HWU.prev=null;HWU.ask=false;render()}else if(HWU.ask){HWU.ask=false;render()}}});
document.addEventListener('input',e=>{const d=e.target.dataset;if(d.hnote)HWU.note[d.hnote]=e.target.value;if(d.hf==='title'&&HWU.form)HWU.form.title=e.target.value});
