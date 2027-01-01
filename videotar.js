/* ================= LÁTÓKŐ – belső videótár a Könyvtárban =================
   Új videó felvétele:
   1. a videó (720p mp4, legfeljebb 95 MB) és a borítóképe (webp) a Videok/ mappába kerül;
   2. a feliratfájl (Videok/<azonosító>.js) a VIDEO_FELIRAT-ba tölti a feliratot – ez elhagyható;
   3. egy új sor az alábbi VIDEOK listába.
   sziget: csak akkor látszik, ha az a sziget nyitva van (0 = mindig). tol: ettől a naptól látják a diákok (elhagyható). A név egyetlen helyen cserélhető: VT_NEV. */
const VT_NEV='Látókő';
const VIDEOK=[
 {id:'szerkesztes',sziget:3,tol:'2027-01-04',cim:'Szerkesztés körzővel és vonalzóval',leiras:'A Szerkesztőasztal eszközeitől a füzetig, lépésről lépésre.',
  src:'Videok/szerkesztes.mp4',kep:'Videok/szerkesztes.webp',felirat:'Videok/szerkesztes.js',hossz:551,fejezetek:[[0.0,"Bevezető"],[20.9,"Mit jelent szerkeszteni?"],[55.1,"Hol találod?"],[82.2,"A körző"],[120.2,"Egyenes és metszéspontok"],[165.8,"Felezőmerőleges"],[198.5,"Két gyakori hiba"],[220.7,"Szögfelező"],[253.1,"Merőleges egyenes"],[289.5,"Szerkesztés háromszögben"],[328.0,"Csak adatokból: szakasz"],[368.0,"Háromszög és 60°"],[412.3,"A szerkesztés menete"],[438.5,"Csillagok, Segítség, Próba"],[471.9,"Szerkesztés a füzetben"],[507.1,"Füzet-küldetés"],[529.0,"Ha elakadsz"]]},
];
const VIDEO_FELIRAT=window.VIDEO_FELIRAT=window.VIDEO_FELIRAT||{};
let VIDEO_SZOL=false;   // amíg a videó szól, a játék zenéje hallgat (lásd musicPlay)
const vtT=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const vtKey=()=>'mk-video-'+(typeof ACC!=='undefined'&&ACC?ACC.id:'g');
function vtGet(){try{return JSON.parse(localStorage.getItem(vtKey())||'{}')||{}}catch(e){return {}}}
function vtSet(id,p){const a=vtGet();a[id]={...a[id],...p};try{localStorage.setItem(vtKey(),JSON.stringify(a))}catch(e){}}
const vtLista=()=>VIDEOK.filter(v=>(!v.tol||isoDay()>=v.tol||V21())&&(!v.sziget||v.sziget===CUR_ISLAND&&islOpen(v.sziget)));
function vtShelfHTML(){
  const L=vtLista();if(!L.length)return '';const st=vtGet();
  return `<h4 class="libh">🔮 ${VT_NEV} <span class="vtsub">magyarázó videók</span></h4><div class="vtgrid">${L.map(v=>{const s=st[v.id]||{};
    return `<button type="button" class="vtcard" data-vt="open:${v.id}"><span class="vtimg"><img src="${v.kep}" alt="" loading="lazy"><i>▶</i><b>${vtT(v.hossz)}</b>${s.t>5?`<u style="width:${Math.min(100,100*s.t/v.hossz)}%"></u>`:''}</span>
     <span class="vttx"><b>${esc(v.cim)}</b><span>${esc(v.leiras)}</span><em>${s.kesz?'✓ Megnézted, bármikor újranézheted':s.t>5?'Folytatás innen: '+vtT(s.t):v.fejezetek.length+' fejezet, felirattal'}</em></span></button>`}).join('')}</div>`;
}
function vtFeliratTolt(v,cb){if(!v.felirat||VIDEO_FELIRAT[v.id]){cb();return}const s=document.createElement('script');s.src=v.felirat;s.onload=cb;s.onerror=()=>{};document.head.appendChild(s)}
function vtClose(){const o=document.getElementById('vtOv');if(!o)return;const el=o.querySelector('video');if(el){o._ment&&o._ment();el.pause();el.removeAttribute('src');el.load()}
  o.remove();document.body.style.overflow='';VIDEO_SZOL=false;if(typeof SND!=='undefined'&&SND.unlocked)musicSync();
  if(typeof libRender==='function')libRender();const c=document.querySelector(`[data-vt="open:${o.dataset.id}"]`);if(c)c.focus({preventScroll:true})}
function vtOpen(id){
  const v=VIDEOK.find(x=>x.id===id);if(!v)return;vtClose();
  const st=vtGet()[id]||{},rates=[.75,1,1.25,1.5],o=document.createElement('div');o.id='vtOv';o.className='vtov';o.dataset.id=id;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',v.cim);
  o.innerHTML=`<div class="vtbox"><div class="vthead"><b>🔮 ${esc(v.cim)}</b><button type="button" class="btn ghost sm" data-vt="close">✕ Bezárom</button></div>
   <div class="vtmain"><div class="vtvid"><video controls playsinline preload="metadata" poster="${v.kep}" src="${v.src}"></video>
     <div class="vterr" hidden>A videó most nem tölthető be. Ellenőrizd az internetet, aztán <button type="button" class="btn sm" data-vt="retry">próbáld újra</button></div>
     <div class="vtbar"><button type="button" class="vtb" data-vt="skip:-10">−10 mp</button><button type="button" class="vtb" data-vt="skip:10">+10 mp</button>
      <button type="button" class="vtb" data-vt="cc" aria-pressed="false">Felirat</button><span class="vtrate" role="group" aria-label="Sebesség">${rates.map(r=>`<button type="button" class="vtb ${r===1?'on':''}" data-vt="rate:${r}">${String(r).replace('.',',')}×</button>`).join('')}</span></div></div>
    ${v.fejezetek.length?`<div class="vtch"><h4>Fejezetek</h4><ol>${v.fejezetek.map(([t,n],i)=>`<li><button type="button" data-vt="seek:${t}" data-i="${i}"><span>${vtT(t)}</span>${esc(n)}</button></li>`).join('')}</ol></div>`:''}</div></div>`;
  document.body.appendChild(o);document.body.style.overflow='hidden';
  const el=o.querySelector('video');let last=0;
  o._ment=()=>{if(!el.duration)return;const veg=el.currentTime>el.duration-12;if(veg)vtSet(id,{t:0,kesz:1});else if(el.currentTime>5)vtSet(id,{t:Math.round(el.currentTime)})};
  const fej=()=>{let k=0;v.fejezetek.forEach(([t],i)=>{if(el.currentTime>=t-.3)k=i});if(o._k===k)return;o._k=k;o.querySelectorAll('.vtch button').forEach((b,i)=>{b.classList.toggle('on',i===k);if(i===k){b.setAttribute('aria-current','true');const l=b.closest('ol');l.scrollTop=Math.max(0,b.offsetTop-l.offsetTop-l.clientHeight/2+20)}else b.removeAttribute('aria-current')})};
  el.addEventListener('loadedmetadata',()=>{o.querySelector('.vterr').hidden=true;const t=o._vissza??(st.t||0);o._vissza=null;if(t>5&&t<el.duration-12)el.currentTime=t;fej()});
  el.addEventListener('play',()=>{VIDEO_SZOL=true;musicStop()});
  el.addEventListener('pause',()=>o._ment());
  el.addEventListener('ended',()=>{vtSet(id,{t:0,kesz:1})});
  el.addEventListener('timeupdate',()=>{fej();if(Math.abs(el.currentTime-last)>5){last=el.currentTime;o._ment()}});
  el.addEventListener('error',()=>{if(el.getAttribute('src'))o.querySelector('.vterr').hidden=false});
  vtFeliratTolt(v,()=>{const F=VIDEO_FELIRAT[id];if(!F||!o.isConnected)return;const tr=el.addTextTrack('subtitles','Magyar','hu');
    F.forEach(([a,b,s])=>{try{tr.addCue(new VTTCue(a,b,s))}catch(e){}});tr.mode=vtGet().cc===false?'hidden':'showing';
    const upd=()=>{const on=tr.mode==='showing',b=o.querySelector('[data-vt=cc]');if(b){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}};upd();el.textTracks.addEventListener&&el.textTracks.addEventListener('change',upd);o._tr=tr;o._upd=upd});
  o.querySelector('[data-vt=close]').focus();
}
document.addEventListener('click',e=>{
  if(e.target.id==='vtOv'){vtClose();return}
  const b=e.target.closest('[data-vt]');if(!b)return;const [a,x]=b.dataset.vt.split(':');
  if(a==='open'){vtOpen(x);return}
  const o=document.getElementById('vtOv');if(!o)return;const el=o.querySelector('video');
  if(a==='close')vtClose();
  else if(a==='seek'){el.currentTime=+x+.05;const p=el.play();if(p)p.catch(()=>{})}
  else if(a==='skip')el.currentTime=Math.max(0,Math.min((el.duration||1e9)-.1,el.currentTime+ +x));
  else if(a==='rate'){el.playbackRate=+x;o.querySelectorAll('[data-vt^=rate]').forEach(y=>y.classList.toggle('on',y===b))}
  else if(a==='cc'&&o._tr){o._tr.mode=o._tr.mode==='showing'?'hidden':'showing';const m=vtGet();m.cc=o._tr.mode==='showing';try{localStorage.setItem(vtKey(),JSON.stringify(m))}catch(_){}o._upd()}
  else if(a==='retry'){o._vissza=el.currentTime||undefined;const v=VIDEOK.find(y=>y.id===o.dataset.id);el.src=v.src;el.load()}
});
document.addEventListener('keydown',e=>{const o=document.getElementById('vtOv');if(!o)return;
  if(e.key==='Escape'&&!document.fullscreenElement){e.preventDefault();vtClose()}
  else if(e.key==='Tab'){const f=[...o.querySelectorAll('button,video')].filter(x=>x.offsetParent),i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
