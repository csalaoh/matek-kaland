/* =====================================================================
   Matek-kaland v1.10 – A Kikötő (Alkimista-sziget): „A Kereskedők hajója” képregény
   és A Kapitány próbája (órai számonkérés: szöveges feladatok összevonással,
   behelyettesítéssel, zárójelbontással és kiemeléssel).
   A tanár nyitja meg a tanári felületen; a diák egyszer kezdheti el, a kezdéstől 25 perce van.
   A feladatokat a szervertől kapott seedből generáljuk (frissítés után is ugyanazok).
   Az index.html globálisait használja (Q, combine, parseFactored, parseNum, rpc, S, ACC …).
   ===================================================================== */
let CAP=null,STAMPS={};
const CAP_IMG='Kepregeny/';

/* ---------- képregény ---------- */
const COMIC=[
  {img:'kikoto-1.webp',cap:{t:'A mólón idegen hajó horgonyoz. A zászlaján arany mérleg.',pos:'top'}},
  {img:'kikoto-2.webp',bub:{t:'Üzleti levelek a Kereskedők szigetéről. Minden alku így kezdődik: <b>„Egy kalmár x aranyért vesz…”</b> vagy <b class="nw">„A bevétel 20%-a…”</b>',st:'left:47%;right:2.5%;top:2.5%',tail:'bl'}},
  {img:'kikoto-3.webp',cap:{t:'A betűket ismered. A kifejezéseket is. De minden sor végén egyenlőségjel áll – és utána valami, amit neked kellene kideríteni.',pos:'bottom'}},
  {img:'kikoto-4.webp',bub:{t:'Az algebrát már beszéled. Nálunk viszont a mondatok <b>nyitottak</b>: valami hiányzik belőlük. Ezt a nyelvet a Kereskedők szigetén tanítják.',st:'left:3%;right:42%;top:2.5%',tail:'r'}},
  {img:'kikoto-5.webp',cap:{t:'A hajó kifut. A mólón egyetlen levél marad. A pecsétjén: 5.',pos:'top'}}
];
let comicI=0;
function comicOpen(i){comicI=i||0;try{localStorage.setItem('mk-kikoto-seen','1')}catch(e){}comicRender()}
function comicClose(){const o=document.getElementById('comicov');if(o)o.remove();if(typeof render==='function'&&S.mode==='map')render()}
function capStatusHTML(){
  const me=CAP&&CAP.me;
  if(!ACC)return `<p class="tiny">Vendégként kipróbálhatod – ez nem számít, és nem megy a Mesterhez.</p><p><button class="btn" data-cap="guest">⚓ Kipróbálom a próbát</button></p>`;
  if(me&&me.finished_at)return `<p>⚓ A próbát beadtad: <b>${fmtPt(me.score)} / ${me.max} pont</b>.</p><p><button class="btn ghost" data-cap="result">Megnézem a válaszaimat</button></p>`;
  if(me&&!me.finished_at)return `<p>⏳ A próbád folyamatban van.</p><p><button class="btn" data-cap="go">Folytatom</button></p>`;
  if(CAP&&CAP.open)return `<p><b>⚓ A Kapitány próbája nyitva!</b> ${CAP.tasks||8} feladat, ${CAP.minutes||25} perced lesz rá, és csak egyszer csinálhatod meg.</p><p><button class="btn" data-cap="start">Kezdés</button></p>`;
  return `<p class="tiny">🔒 A Kapitány próbáját a Mester nyitja meg az órán.</p>`;
}
function comicRender(){
  let o=document.getElementById('comicov');
  if(!o){o=document.createElement('div');o.id='comicov';o.className='overlay show comicov';document.body.appendChild(o)}
  const n=COMIC.length,last=comicI>=n;
  let body;
  if(!last){const p=COMIC[comicI];
    body=`<div class="cpanel"><img src="${CAP_IMG+p.img}" alt="">
      ${p.cap?`<div class="ccap ${p.cap.pos}">${p.cap.t}</div>`:''}${p.bub?`<div class="cbub t-${p.bub.tail}" style="${p.bub.st}">${p.bub.t}</div>`:''}</div>`}
  else body=`<div class="cfinal"><img class="ckap" src="${CAP_IMG}kapitany.webp" alt="A Kapitány" onerror="this.remove()">
      <div><div class="cbub t-l static">Mielőtt a Kereskedők szigetére jössz, mutasd meg, hogy az algebrát tényleg beszéled. A leveleink <b>bal oldalát</b> már most meg tudod írni.</div>
      <div class="cstat">${capStatusHTML()}</div>
      <p class="tiny clock">🔒 A Kikötő a <b>Kereskedők szigetén</b> nyílik meg: százalékszámítás, egyenletek, szöveges feladatok.</p></div></div>`;
  o.innerHTML=`<div class="cwrap"><div class="chead"><b>⚓ A Kereskedők hajója</b><button class="btn ghost sm" data-comic="x">Bezár ✕</button></div>${body}
    <div class="cnav"><button class="btn ghost sm" data-comic="prev" ${comicI?'':'disabled'}>‹ Vissza</button>
     <span class="cdots">${Array.from({length:n+1},(_,i)=>`<i class="${i===comicI?'on':''}"></i>`).join('')}</span>
     ${last?`<button class="btn ghost sm" data-comic="0">Újra</button>`:`<button class="btn sm" data-comic="next">Tovább ›</button>`}</div></div>`;
}
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-comic]');if(c){const a=c.dataset.comic;
    if(a==='x')comicClose();else if(a==='prev'){comicI=Math.max(0,comicI-1);comicRender()}else if(a==='next'){comicI++;comicRender()}else{comicI=0;comicRender()}return}
  if(e.target.id==='comicov')comicClose();
});
document.addEventListener('keydown',e=>{if(!document.getElementById('comicov')||document.getElementById('capov'))return;
  if(e.key==='ArrowRight'&&comicI<COMIC.length){comicI++;comicRender()}else if(e.key==='ArrowLeft'&&comicI>0){comicI--;comicRender()}else if(e.key==='Escape')comicClose()});

/* ---------- általános kifejezés-értelmező (zárójel, szorzás, számmal osztás) ---------- */
// polinom: Map(betűk ábécérendben, pl. 'nx', 'aa' -> Q)
const pAdd=(A,B)=>{const m=new Map(A);for(const [k,c] of B)m.set(k,(m.get(k)||new Q(0)).add(c));for(const [k,c] of [...m])if(c.zero)m.delete(k);return m};
const pMul=(A,B)=>{const m=new Map();for(const [k1,c1] of A)for(const [k2,c2] of B){const k=(k1+k2).split('').sort().join('');m.set(k,(m.get(k)||new Q(0)).add(c1.mul(c2)))}for(const [k,c] of [...m])if(c.zero)m.delete(k);return m};
const pConst=q=>{const m=new Map();if(!q.zero)m.set('',q);return m};
const pEq=(A,B)=>A.size===B.size&&[...B].every(([k,c])=>A.has(k)&&A.get(k).eq(c));
const pEval=(A,vals)=>{let s=new Q(0);for(const [k,c] of A){let p=c;for(const ch of k)p=p.mul(vals[ch]);s=s.add(p)}return s};
const pFromTerms=terms=>{let m=new Map();for(const t of terms)m=pAdd(m,new Map([[t.k,t.c]]));return m};
function parseAny(raw,allowed){
  const s=norm(raw);if(!s)return {err:'Üres.'};
  if(/[^0-9a-z.+\-():/]/.test(s))return {err:'Ezt a jelet nem értem.'};
  let i=0;const peek=()=>s[i];
  function num(){const m=s.slice(i).match(/^\d+(\.\d+)?/);if(!m)return null;i+=m[0].length;return Q.parseDec(m[0])}
  function factor(){
    const ch=peek();
    if(ch==='('){i++;const e=expr();if(e.err)return e;if(peek()!==')')return {err:'Hiányzik egy zárójel.'};i++;return e}
    if(ch&&/[0-9.]/.test(ch)){const q=num();if(!q)return {err:'Ezt a számot nem értem.'};return {p:pConst(q)}}
    if(ch&&/[a-z]/.test(ch)){i++;if(allowed&&!allowed.includes(ch))return {err:`A(z) „${ch}” betű nem szerepel a feladatban.`};return {p:new Map([[ch,new Q(1)]])}}
    return {err:'Ezt nem tudom értelmezni.'};
  }
  function term(){
    let f=factor();if(f.err)return f;let p=f.p;
    for(;;){const ch=peek();
      if(ch===':'||ch==='/'){i++;const d=factor();if(d.err)return d;
        if(d.p.size>1||(d.p.size===1&&!d.p.has('')))return {err:'Csak számmal osztunk.'};
        const q=d.p.get('');if(!q)return {err:'Nullával nem osztunk.'};p=pMul(p,pConst(new Q(q.d,q.n)))}
      else if(ch&&/[0-9a-z.(]/.test(ch)){const g=factor();if(g.err)return g;p=pMul(p,g.p)}
      else break}
    return {p};
  }
  function expr(){
    let p=new Map(),first=true;
    for(;;){let sg=1;const ch=peek();
      if(ch==='+'||ch==='-'){sg=ch==='-'?-1:1;i++}else if(!first)break;
      const t=term();if(t.err)return t;p=pAdd(p,sg<0?pMul(t.p,pConst(new Q(-1))):t.p);first=false;
      if(peek()!=='+'&&peek()!=='-')break}
    return {p};
  }
  const r=expr();if(r.err)return r;if(i<s.length)return {err:'Ezt nem tudom értelmezni.'};
  for(const k of r.p.keys())if(k.length>2)return {err:'Ilyen magas hatvány nem kell.'};
  return r;
}

/* ---------- feladatok (seedelt véletlen) ---------- */
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const NAMES_G=['Zénó','Kelemen','Marcell','Kristóf','Dénes','Tihamér','Szilárd','Kálmán'],NAMES_E=['Anna','Bence','Dóri','Lilla','Peti','Réka','Máté','Zsófi'];
const P=o=>{const m=new Map();for(const k in o){const v=o[k];const q=v instanceof Q?v:new Q(v);if(!q.zero)m.set(k.split('').sort().join(''),q)}return m};
const nf=q=>{const v=q instanceof Q?q:new Q(q);const d=decStr(v);return (v.n<0?'−':'')+(v.d===1?String(Math.abs(v.n)):d?d.replace('-',''):Math.abs(v.n)+'/'+v.d)};
const SUF_VAL={1:'gyel',2:'vel',3:'mal',4:'gyel',5:'tel',6:'tal',7:'tel',8:'cal',9:'cel',10:'zel'},SUF_ACC={1:'et',2:'t',3:'at',4:'et',5:'öt',6:'ot',7:'et',8:'at',9:'et',10:'et'};
const nv=n=>`${n}-${SUF_VAL[n]}`,na=n=>`${n}-${SUF_ACC[n]}`,TIMES={2:'kétszer',3:'háromszor',4:'négyszer'};
const ft=n=>n<10000?String(n):String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
function capTasksNeh(seed){   // az 1. csoport (dec. 16., 1. óra) feladatsora – az újrapontozáshoz megmarad
  const r=mulberry(seed);for(let k=0;k<5;k++)r();const ri=(a,b,st=1)=>a+st*Math.floor(r()*((b-a)/st+1)),pk=a=>a[Math.floor(r()*a.length)];
  const used=new Set(),name=pool=>{let n;do n=pk(pool);while(used.has(n));used.add(n);return n};
  const T=[];
  { // 1. összevonás + behelyettesítés: mozi
    const d=ri(300,600,100),u=ri(250,400,50),k=ri(1,3),X=ri(2000,2600,200),N=name(NAMES_E);
    const ex=P({x:3,'':k*u-d});
    T.push({h:'Mozi',t:`Egy mozijegy <i>x</i> Ft, a pattogatott kukorica ${d} Ft-tal olcsóbb, mint egy jegy, egy üdítő ${u} Ft. ${N} két jegyet, egy kukoricát és ${k} üdítőt vesz.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel, mennyit fizet, és vond össze!',p:ex,sol:`2x + (x − ${d}) + ${k}·${u} = ${polyStr(ex)}`},
                   {k:'val',l:`b) Mennyit fizet, ha x = ${ft(X)}? (Ft)`,of:0,vals:{x:new Q(X)},v:pEval(ex,{x:new Q(X)})}]});
  }
  { // 2. összevonás + behelyettesítés: életkor
    const b=ri(2,6),c=ri(2,4),X=ri(10,14),N=name(NAMES_G);
    const ex=P({x:3,'':b-c});
    T.push({h:'Testvérek',t:`${N} most <i>x</i> éves. A bátyja ${b} évvel idősebb nála, a húga ${c} évvel fiatalabb nála.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel a három testvér életkorának összegét, és vond össze!',p:ex,sol:`x + (x + ${b}) + (x − ${c}) = ${polyStr(ex)}`},
                   {k:'val',l:`b) Mennyi az összeg, ha x = ${X}?`,of:0,vals:{x:new Q(X)},v:pEval(ex,{x:new Q(X)})}]});
  }
  { // 3. zárójelbontás + behelyettesítés: aranyak
    const d=ri(3,9),m=ri(2,3),X=ri(8,15),A=name(NAMES_G),B=name(NAMES_G),C=name(NAMES_G);
    const ex=P({x:m+2,'':(m+1)*d});
    T.push({h:'Aranyak',t:`${A} <i>x</i> aranyat gyűjtött. ${B} ${nv(d)} többet, ${C} ${TIMES[m]} annyit, mint ${B}.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel, mennyi aranyuk van összesen, és vond össze!',p:ex,sol:`x + (x + ${d}) + ${m}(x + ${d}) = ${polyStr(ex)}`},
                   {k:'val',l:`b) Mennyi aranyuk van, ha x = ${X}?`,of:0,vals:{x:new Q(X)},v:pEval(ex,{x:new Q(X)})}]});
  }
  { // 4. zárójelbontás + tizedes tört: téglalap kerülete
    const d=ri(2,6),A=pk([[7,2],[9,2],[11,2],[6,1],[13,2]]),a=new Q(A[0],A[1]);
    const ex=P({a:4,'':2*d});
    T.push({h:'Téglalap',t:`Egy téglalap egyik oldala <i>a</i> cm, a másik oldala ${d} cm-rel hosszabb.`,
      vars:['a'],f:[{k:'expr',l:'a) Írd fel a téglalap kerületét, és vond össze!',p:ex,sol:`2a + 2(a + ${d}) = ${polyStr(ex)}`},
                   {k:'val',l:`b) Mennyi a kerület, ha a = ${nf(a)}? (cm)`,of:0,vals:{a},v:pEval(ex,{a})}]});
  }
  { // 5. zárójelbontás két betűvel: kirándulás
    const v=ri(800,1500,100),k=ri(2,3),Nn=ri(18,24),X=ri(1000,1800,200);
    const ex=P({n:v,nx:1,x:k});
    T.push({h:'Kirándulás',t:`Az osztály <i>n</i> tanulója fejenként ${ft(v)} Ft-os vonatjegyet és <i>x</i> Ft-os belépőt fizet. A ${k} kísérő tanár csak belépőt fizet.`,
      vars:['n','x'],f:[{k:'expr',l:'a) Írd fel a teljes költséget, és bontsd fel a zárójelet!',p:ex,expand:1,sol:`n(${v} + x) + ${k}x = ${polyStr(ex)}`},
                   {k:'val',l:`b) Mennyi a költség, ha n = ${Nn} és x = ${ft(X)}? (Ft)`,of:0,vals:{n:new Q(Nn),x:new Q(X)},v:pEval(ex,{n:new Q(Nn),x:new Q(X)})}]});
  }
  { // 6. kiemelés értelmezéssel: edzés
    const d=ri(3,6),b=ri(10,20,2),N=name(NAMES_G);
    const ex=P({x:d,'':d*b}),inner=P({x:1,'':b});
    T.push({h:'Edzés',t:`${N} ${d} napon át naponta <i>x</i> percet gyakorolt, és előtte minden nap ${b} percet bemelegített.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel, összesen hány percet edzett, és vond össze!',p:ex,sol:polyStr(ex)},
                   {k:'fact',l:'b) Alakítsd szorzattá úgy, hogy a zárójelben egy nap teljes ideje álljon!',p:ex,F:new Map([['',new Q(d)]]),inner,sol:`${d}(x + ${b})`}]});
  }
  { // 7. kiemelés: pékség
    const k=ri(4,8),d=ri(10,30,5);
    const ex=P({x:2*k,'':k*d}),inner=P({x:2,'':d});
    T.push({h:'Pékség',t:`Egy kifli <i>x</i> Ft, egy zsemle ${d} Ft-tal drágább. ${k} kiflit és ${k} zsemlét vettünk.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel, mennyit fizettünk, és vond össze!',p:ex,sol:`${k}x + ${k}(x + ${d}) = ${polyStr(ex)}`},
                   {k:'fact',l:'b) Alakítsd szorzattá úgy, hogy a zárójelben egy kifli és egy zsemle együttes ára álljon!',p:ex,F:new Map([['',new Q(k)]]),inner,sol:`${k}(2x + ${d})`}]});
  }
  { // 8. összevonás + zárójel: matricák
    const m=ri(2,4),a=ri(3,7),b=ri(1,a-1),X=ri(5,12),A=name(NAMES_E),B=name(NAMES_E),C=name(NAMES_E);
    const ex=P({x:2*m+1,'':2*a-b});
    T.push({h:'Matricák',t:`${A} <i>x</i> matricát gyűjtött. ${B} ${TIMES[m]} annyit, mint ${A}, és még ${na(a)}. ${C} ${nv(b)} kevesebbet, mint ${B}.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel, hány matricájuk van összesen, és vond össze!',p:ex,sol:`x + (${m}x + ${a}) + (${m}x + ${a} − ${b}) = ${polyStr(ex)}`},
                   {k:'val',l:`b) Hány matricájuk van, ha x = ${X}?`,of:0,vals:{x:new Q(X)},v:pEval(ex,{x:new Q(X)})}]});
  }
  return T;
}
/* v1.10.3: könnyített feladatsor (2. csoport, dec. 16.) – ugyanaz a 8 helyzet és 16 pont, kisebb lépésekkel:
   kevesebb adat, kerek számok, egész oldal, egy betű a kirándulásban, a kiemelés két lépésre bontva */
function capTasks(seed){
  const r=mulberry(seed);for(let k=0;k<5;k++)r();const ri=(a,b,st=1)=>a+st*Math.floor(r()*((b-a)/st+1)),pk=a=>a[Math.floor(r()*a.length)];
  const used=new Set(),name=pool=>{let n;do n=pk(pool);while(used.has(n));used.add(n);return n};
  const T=[];
  { // 1. mozi: két jegy + egy kukorica (üdítő nélkül)
    const d=ri(200,500,100),X=ri(2000,3000,500),N=name(NAMES_E);
    const ex=P({x:3,'':-d});
    T.push({h:'Mozi',lv:'k',t:`Egy mozijegy <i>x</i> Ft. A pattogatott kukorica ${d} Ft-tal olcsóbb, mint egy jegy, vagyis (<i>x</i> − ${d}) Ft. ${N} két jegyet és egy kukoricát vesz.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel, mennyit fizet, és vond össze!',p:ex,sol:`2x + (x − ${d}) = ${polyStr(ex)}`},
                   {k:'val',l:`b) Mennyit fizet, ha x = ${ft(X)}? (Ft)`,of:0,vals:{x:new Q(X)},v:pEval(ex,{x:new Q(X)})}]});
  }
  { // 2. testvérek
    const b=ri(2,5),c=ri(1,3),X=ri(10,12),N=name(NAMES_G);
    const ex=P({x:3,'':b-c});
    T.push({h:'Testvérek',lv:'k',t:`${N} most <i>x</i> éves. A bátyja ${b} évvel idősebb nála, a húga ${c} évvel fiatalabb nála.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel a három testvér életkorának összegét, és vond össze!',p:ex,sol:`x + (x + ${b}) + (x − ${c}) = ${polyStr(ex)}`},
                   {k:'val',l:`b) Mennyi az összeg, ha x = ${X}?`,of:0,vals:{x:new Q(X)},v:pEval(ex,{x:new Q(X)})}]});
  }
  { // 3. aranyak: csak „kétszer annyi”
    const d=ri(2,5),X=ri(5,10),A=name(NAMES_G),B=name(NAMES_G);
    const ex=P({x:4,'':d});
    T.push({h:'Aranyak',lv:'k',t:`${A} <i>x</i> aranyat gyűjtött. ${B} ${nv(d)} többet gyűjtött, mint ${A}, a harmadik barátjuk pedig kétszer annyit, mint ${A}.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel, mennyi aranyuk van összesen, és vond össze!',p:ex,sol:`x + (x + ${d}) + 2x = ${polyStr(ex)}`},
                   {k:'val',l:`b) Mennyi aranyuk van, ha x = ${X}?`,of:0,vals:{x:new Q(X)},v:pEval(ex,{x:new Q(X)})}]});
  }
  { // 4. téglalap: egész oldal
    const d=ri(2,5),A=ri(4,8);
    const ex=P({a:4,'':2*d});
    T.push({h:'Téglalap',lv:'k',t:`Egy téglalap egyik oldala <i>a</i> cm, a másik oldala ${d} cm-rel hosszabb, vagyis (<i>a</i> + ${d}) cm. (A kerület: a négy oldal összege.)`,
      vars:['a'],f:[{k:'expr',l:'a) Írd fel a téglalap kerületét, és vond össze!',p:ex,sol:`2a + 2(a + ${d}) = ${polyStr(ex)}`},
                   {k:'val',l:`b) Mennyi a kerület, ha a = ${A}? (cm)`,of:0,vals:{a:new Q(A)},v:pEval(ex,{a:new Q(A)})}]});
  }
  { // 5. kirándulás: egy betű, adott létszám
    const v=ri(500,1000,100),k=2,Nn=pk([10,20]),X=ri(1000,1500,500);
    const ex=P({x:Nn+k,'':Nn*v});
    T.push({h:'Kirándulás',lv:'k',t:`Az osztály ${Nn} tanulója fejenként ${ft(v)} Ft-os vonatjegyet és <i>x</i> Ft-os belépőt fizet. A ${k} kísérő tanár csak belépőt fizet.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel a teljes költséget, és bontsd fel a zárójelet!',p:ex,expand:1,sol:`${Nn}(${v} + x) + ${k}x = ${polyStr(ex)}`},
                   {k:'val',l:`b) Mennyi a költség, ha x = ${ft(X)}? (Ft)`,of:0,vals:{x:new Q(X)},v:pEval(ex,{x:new Q(X)})}]});
  }
  { // 6. edzés
    const d=ri(2,5),b=ri(5,15,5),N=name(NAMES_G);
    const ex=P({x:d,'':d*b}),inner=P({x:1,'':b});
    T.push({h:'Edzés',lv:'k',t:`${N} ${d} napon át naponta <i>x</i> percet gyakorolt, és előtte minden nap ${b} percet bemelegített. Egy nap tehát (<i>x</i> + ${b}) percet edzett.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel, összesen hány percet edzett, és vond össze!',p:ex,sol:`${d}x + ${d*b}`},
                   {k:'fact',l:`b) Írd fel szorzatként: a napok száma · egy nap ideje! (pl. 3(x + 5))`,p:ex,F:new Map([['',new Q(d)]]),inner,sol:`${d}(x + ${b})`}]});
  }
  { // 7. pékség: előbb egy pár ára, aztán a szorzat
    const k=ri(3,5),d=ri(10,20,10);
    const ex=P({x:2*k,'':k*d}),pair=P({x:2,'':d});
    T.push({h:'Pékség',lv:'k',t:`Egy kifli <i>x</i> Ft, egy zsemle ${d} Ft-tal drágább, vagyis (<i>x</i> + ${d}) Ft. ${k} kiflit és ${k} zsemlét vettünk, vagyis ${k} „kifli + zsemle” párt.`,
      vars:['x'],f:[{k:'expr',l:'a) Mennyibe kerül EGY kifli és EGY zsemle együtt? Írd fel, és vond össze!',p:pair,sol:`x + (x + ${d}) = ${polyStr(pair)}`},
                   {k:'fact',l:`b) Írd fel szorzatként, mennyit fizettünk a ${k} párért! (pl. 3(2x + 5))`,p:ex,F:new Map([['',new Q(k)]]),inner:pair,sol:`${k}(${polyStr(pair)})`}]});
  }
  { // 8. matricák: kétszer annyi, kis számok
    const a=ri(2,5),b=ri(1,a-1),X=ri(4,8),A=name(NAMES_E),B=name(NAMES_E),C=name(NAMES_E);
    const ex=P({x:5,'':2*a-b});
    T.push({h:'Matricák',lv:'k',t:`${A} <i>x</i> matricát gyűjtött. ${B} kétszer annyit, mint ${A}, és még ${na(a)}, vagyis (2<i>x</i> + ${a}) darabot. ${C} ${nv(b)} kevesebbet, mint ${B}.`,
      vars:['x'],f:[{k:'expr',l:'a) Írd fel, hány matricájuk van összesen, és vond össze!',p:ex,sol:`x + (2x + ${a}) + (2x + ${a} − ${b}) = ${polyStr(ex)}`},
                   {k:'val',l:`b) Hány matricájuk van, ha x = ${X}?`,of:0,vals:{x:new Q(X)},v:pEval(ex,{x:new Q(X)})}]});
  }
  return T;
}
function polyStr(m){const t=[...m].map(([k,c])=>({c,k})).sort((a,b)=>(b.k.length-a.k.length)||(a.k===''?1:0)-(b.k===''?1:0)||a.k.localeCompare(b.k));
  if(!t.length)return '0';
  return t.map((x,i)=>{const neg=x.c.n<0,a=new Q(Math.abs(x.c.n),x.c.d);const co=(x.k&&a.n===1&&a.d===1)?'':nf(a);
    const ks=x.k.replace(/(.)\1/g,'$1²');return (i?(neg?' − ':' + '):(neg?'−':''))+co+ks}).join('')}
const fmtPt=v=>String(+v).replace('.',',');

/* ---------- ellenőrzés ---------- */
// v1.10.2: a válasz előkészítése (az első csoport tapasztalatai, dec. 16.)
//  · mértékegység a végén (7200 Ft, 22 cm, 35 éves) – levágjuk
//  · ezres pont (7.200) – a próbában minden együttható és érték egész, ezért a „pont + 3 jegy” ezres tagolás
//  · szorzásjel két szám között (10*6) – a norm kitörölné, és 106 lenne belőle → 10(6)
//  · egyenlőségjeles lánc (2a + 2(a + 2) = 4a + 4) – tagonként ellenőrizzük; az elején álló címke (K =) elhagyható
const CAP_UNIT=/\s*(ft|forint(ot)?|cm|perc(et)?|éves|év|arany(at|uk)?|db|darab(ot)?|matricá(t|juk)|matrica)\.?\s*$/i;
function capClean(raw){
  let s=String(raw||'').trim().replace(/[•∙]/g,'·');
  for(let k=0;k<2;k++)s=s.replace(CAP_UNIT,'').trim();
  s=s.replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2').replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2');
  s=s.replace(/(\d)\s*[·*×]\s*(\d+(?:[.,]\d+)?)/g,'$1($2)').replace(/(\d)\s*[·*×]\s*(\d+(?:[.,]\d+)?)/g,'$1($2)');
  return s;
}
function capSegs(raw){
  let segs=String(raw||'').split('=').map(x=>capClean(x)).filter(x=>x);
  if(segs.length>1&&!/[0-9+\-−–()·*×:\/]/.test(segs[0]))segs.shift();   // címke: K =, T =, összeg =
  return segs;
}
function capExprOf(raw,vars){const g=capSegs(raw);if(!g.length)return null;   // az utolsó tag (továbbvitt hibához)
  const p=parseAny(g[g.length-1],vars);return p.err?null:p.p}
// v1.10.2: összevont-e a végső alak? Nem összevont, ha ugyanaz a tag (x, a, nx vagy a szám) két külön tagban is előfordul
// (pl. 2a + 2(a + 2), x + (x + 5) + (x − 3), 3x + 600 − 400). A 6x + 10·6 összevont (10·6 egy tag), a 6(x + 10) is.
// Ahol a feladat kéri (bontsd fel), ott betűs zárójel sem maradhat.
function capSimplified(seg,vars,needExpand){
  const s=norm(seg);
  function split(str){const parts=[];let d=0,st=0;
    for(let i=0;i<str.length;i++){const c=str[i];if(c==='(')d++;else if(c===')')d--;else if((c==='+'||c==='-')&&d===0&&i>0&&!/[(:\/]/.test(str[i-1])){parts.push(str.slice(st,i));st=i}}
    parts.push(str.slice(st));return parts}
  function ok(str){const seen=new Set();
    for(const pt of split(str)){if(needExpand&&/\([^)]*[a-z]/.test(pt))return false;
      const q=parseAny(pt,vars);if(q.err)return false;
      for(const k of q.p.keys())if(seen.has(k))return false;
      for(const k of q.p.keys())seen.add(k);
      // a zárójelen belül is összevont legyen: 2(a + a + 2) nem az
      const re=/\(([^()]*)\)/g;let m;while((m=re.exec(pt)))if(!ok(m[1]))return false}
    return true}
  return ok(s);
}
// érték: szám vagy kiszámolható kifejezés (10·6, 3·2400 + 100) – betű nélkül
function capValOf(seg){let q=parseNum(seg);if(q)return q;const p=parseAny(seg,[]);if(p.err)return null;
  if(p.p.size===0)return new Q(0);if(p.p.size===1&&p.p.has(''))return p.p.get('');return null}
function capCheckField(task,fi,ans){
  const f=task.f[fi],raw=(ans[fi]||'').trim();if(!raw)return 0;
  const g=capSegs(raw);if(!g.length)return 0;
  if(f.k==='expr'){for(const x of g){const p=parseAny(x,task.vars);if(p.err||!pEq(p.p,f.p))return 0}
    return capSimplified(g[g.length-1],task.vars,!!f.expand)?1:0.5}
  if(f.k==='val'){const q=capValOf(g[g.length-1]);if(!q)return 0;if(q.eq(f.v))return 1;
    const own=capExprOf(ans[f.of]||'',task.vars);   // továbbvitt hiba: a saját kifejezésébe jól helyettesített
    if(own&&own.size&&q.eq(pEval(own,f.vals)))return 1;return 0}
  if(f.k==='fact'){const last=g[g.length-1];
    for(const x of g.slice(0,-1)){const p=parseAny(x,task.vars);if(p.err||!pEq(p.p,f.p))return 0}
    const p=parseFactored(last,task.vars);if(p.nofactor||p.err)return 0;
    const F=new Map([[p.F.k,p.F.c]]),I=pFromTerms(p.inner);
    return pEq(F,f.F)&&pEq(I,f.inner)?1:0}
  return 0;
}
function capScore(tasks,answers){let s=0,max=0;tasks.forEach((t,i)=>t.f.forEach((f,j)=>{max++;s+=capCheckField(t,j,answers[i]||[])}));return {s,max}}

/* ---------- a próba felülete ---------- */
let CV=null;   // {tasks, answers, i, deadline, guest, attempt}
function capKey(){return 'mk-cap-'+(CV&&CV.guest?'guest':(CAP&&CAP.me&&CAP.me.id))}
function capLoad(){try{return JSON.parse(localStorage.getItem(capKey())||'null')}catch(e){return null}}
function capSave(){try{localStorage.setItem(capKey(),JSON.stringify(CV.answers))}catch(e){}}
function capBegin(guest){
  const me=CAP&&CAP.me;
  let seed,deadline;const nT=Math.max(1,Math.min(8,guest?8:me.tasks||8));   // v2.1: 1–8 feladat, a tanár választja
  if(guest){seed=Math.floor(Math.random()*2e9);deadline=Date.now()+25*60000}
  else{seed=me.seed;const skew=Date.now()-Date.parse(me.now||new Date().toISOString());deadline=Date.parse(me.started_at)+(me.minutes||25)*60000+skew}
  CV={tasks:capTasks(seed).slice(0,nT),answers:[],i:0,deadline,guest};
  const saved=capLoad();CV.answers=Array.isArray(saved)?saved:CV.tasks.map(t=>t.f.map(()=>''));
  const c=document.getElementById('comicov');if(c)c.remove();
  capRender();clearInterval(capBegin.t);capBegin.t=setInterval(capTick,1000);
}
function capTick(){const el=document.getElementById('capclock');if(!CV||!el){clearInterval(capBegin.t);return}
  const left=Math.max(0,CV.deadline-Date.now()),m=Math.floor(left/60000),s=Math.floor(left%60000/1000);
  el.textContent=`⏱ ${m}:${String(s).padStart(2,'0')}`;el.classList.toggle('warn',left<3*60000);
  if(left<=0){clearInterval(capBegin.t);capFinish(true)}}
/* v1.10.2: saját billentyűzet a próbában is (érintőképernyőn alapból bekapcsolva, mint a Gyakorlásban) */
let capKP=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,capAct=0;const capCaret={};
function capKPHTML(t){
  const b=(k,c='')=>`<button type="button" class="${c}" data-capk="${k}">${k}</button>`,ls=[...t.vars];
  const top=[...ls.map(l=>b(l,'l')),b('('),b(')'),b('=')];
  return `<div class="kp show capkp"><div class="row" style="grid-template-columns:repeat(${top.length},1fr)">${top.join('')}</div>
    <div class="row" style="grid-template-columns:repeat(4,1fr)">${['7','8','9','+','4','5','6','−','1','2','3','·','0',',','⌫','C'].map(k=>b(k)).join('')}</div></div>`;
}
document.addEventListener('focusin',e=>{const j=e.target.dataset&&e.target.dataset.capin;if(j!==undefined)capAct=+j});
['keyup','click','select','input','focusin'].forEach(ev=>document.addEventListener(ev,e=>{const el=e.target;if(el&&el.dataset&&el.dataset.capin!==undefined)capCaret[el.dataset.capin]=[el.selectionStart,el.selectionEnd]}));
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('[data-capk]'))e.preventDefault()});   // a gomb ne vegye el a fókuszt
document.addEventListener('click',e=>{
  const tg=e.target.closest&&e.target.closest('[data-capkp]');if(tg&&CV&&!CV.result){capKP=!capKP;capRender();return}
  const kb=e.target.closest&&e.target.closest('[data-capk]');if(!kb||!CV||CV.result)return;
  const a=document.getElementById('capin'+capAct)||document.getElementById('capin0');if(!a)return;
  const k=kb.dataset.capk,v=a.value,c=capCaret[a.dataset.capin];
  const s0=c?Math.min(c[0],v.length):v.length,s1=c?Math.min(c[1],v.length):v.length;let L=v.slice(0,s0),R=v.slice(s1);
  if(k==='C'){L='';R=''}
  else if(k==='⌫'){if(s1===s0){const m=L.match(/ [+−=] $/);L=m?L.slice(0,-3):L.slice(0,-1)}}
  else if(k==='+'||k==='−'||k==='='){L=L.replace(/\s+$/,'');R=R.replace(/^\s+/,'');L+=(L.trim()&&!/\($/.test(L))?' '+k+' ':k}
  else L+=k;
  a.value=L+R;const pos=L.length;capCaret[a.dataset.capin]=[pos,pos];try{a.setSelectionRange(pos,pos)}catch(_){}
  a.dispatchEvent(new Event('input',{bubbles:true}));   // mentés és a pöttyök frissítése a meglévő kezelővel
});
function capRender(){
  let o=document.getElementById('capov');
  if(!o){o=document.createElement('div');o.id='capov';o.className='overlay show capov';document.body.appendChild(o)}
  const t=CV.tasks[CV.i],a=CV.answers[CV.i]||[],n=CV.tasks.length;
  const filled=k=>(CV.answers[k]||[]).filter(x=>String(x||'').trim()).length;
  o.innerHTML=`<div class="capbox"><div class="caphead"><b>⚓ A Kapitány próbája${CV.guest?' <span class="tiny">(próba-kör, nem számít)</span>':''}</b><span id="capclock" class="capclock">⏱</span></div>
    <div class="capdots">${CV.tasks.map((x,k)=>`<button class="${k===CV.i?'on':''} ${filled(k)===x.f.length?'full':filled(k)?'half':''}" data-capgo="${k}">${k+1}</button>`).join('')}</div>
    <div class="captask"><div class="capn">${CV.i+1}. ${t.h}</div><p class="capt">${t.t}</p>
     ${t.f.map((f,j)=>`<label class="capf"><span>${f.l}</span><input id="capin${j}" data-capin="${j}" value="${esc(a[j]||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="${capKP?'none':'text'}" placeholder="${f.k==='val'?'egy szám':f.k==='fact'?'pl. 3(x + 5)':'pl. 3x + 20'}"></label>`).join('')}
     <p class="tiny muted">Szorzásjel nem kell (2x, 3(x + 4)), az osztás jele „:”. Tizedesvessző is jó. <button type="button" class="btn ghost sm" data-capkp="t" style="padding:2px 8px">⌨ ${capKP?'Telefon billentyűzete':'Saját billentyűzet'}</button> <span style="opacity:.6">v1.10.3</span></p>${capKP?capKPHTML(t):''}</div>
    <div class="capnav"><button class="btn ghost" data-capgo="${CV.i-1}" ${CV.i?'':'disabled'}>‹ Előző</button>
     ${CV.i<n-1?`<button class="btn" data-capgo="${CV.i+1}">Következő ›</button>`:''}
     <button class="btn ${CV.i===n-1?'':'ghost'}" data-cap="submit">Beadom</button></div></div>`;
  capTick();
}
document.addEventListener('input',e=>{const j=e.target.dataset&&e.target.dataset.capin;if(j===undefined||!CV)return;
  CV.answers[CV.i]=CV.answers[CV.i]||[];CV.answers[CV.i][+j]=e.target.value;capSave();
  const d=document.querySelector(`[data-capgo="${CV.i}"].on`);if(d){const k=CV.answers[CV.i].filter(x=>String(x||'').trim()).length;d.classList.toggle('full',k===CV.tasks[CV.i].f.length);d.classList.toggle('half',k>0&&k<CV.tasks[CV.i].f.length)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.capin!==undefined){e.preventDefault();
  const nx=document.getElementById('capin'+(+e.target.dataset.capin+1));if(nx)nx.focus();else if(CV&&CV.i<CV.tasks.length-1){CV.i++;capRender();const f=document.getElementById('capin0');if(f)f.focus()}}});
async function capFinish(auto){
  if(!CV||CV.sending)return;
  const {s,max}=capScore(CV.tasks,CV.answers);
  const detail=CV.tasks.map((t,i)=>({h:t.h+(t.lv==='k'?' (könnyített)':''),t:t.t.replace(/<[^>]+>/g,''),f:t.f.map((f,j)=>{const ok=capCheckField(t,j,CV.answers[i]||[]);return {l:f.l+(ok===0.5?' [½ pont: helyes, de nincs összevonva]':''),a:String((CV.answers[i]||[])[j]||'').slice(0,80),ok,sol:f.k==='val'?nf(f.v):f.sol}})}));
  CV.sending=true;
  if(CV.guest){CV.result={score:s,max,detail};capResult();return}
  try{const d=await rpc('student_cap_finish',{p_token:ACC.token,p_answers:detail,p_score:s,p_max:max});CAP=d}
  catch(e){CV.sending=false;if(auto){banner('Lejárt az idő, de a beküldés nem sikerült – nézd meg a netet, és nyomd meg a Beadom gombot!');capRender()}else banner('A beküldés nem sikerült: '+(e.message||e)+' – próbáld újra!');return}
  capReward(s,max);try{localStorage.removeItem(capKey())}catch(e){}
  CV.result={score:s,max,detail};capResult();
}
function capReward(s,max){
  S.capDone=S.capDone||null;if(S.capDone)return;S.capDone=new Date().toISOString().slice(0,10);
  const xp=Math.round(10*s),g=Math.round(5*s);addXP(xp);S.gold+=g;
  if(s>=max/2){S.beaten=S.beaten||[];if(!S.beaten.includes('A Kapitány pecsétje'))S.beaten.push('A Kapitány pecsétje')}
  if(typeof save==='function')save();if(typeof sfx==='function')sfx('level');
  CV.reward={xp,g,seal:s>=max/2};
}
function capResult(){
  clearInterval(capBegin.t);
  let o=document.getElementById('capov');if(!o){o=document.createElement('div');o.id='capov';o.className='overlay show capov';document.body.appendChild(o)}
  const R=CV.result,rw=CV.reward;
  o.innerHTML=`<div class="capbox"><div class="caphead"><b>⚓ A Kapitány próbája – eredmény</b><button class="btn ghost sm" data-cap="close">Bezár ✕</button></div>
    <div class="capsum"><div class="capbig">${fmtPt(R.score)} / ${R.max} pont</div>
     ${CV.guest?'<p class="tiny">Ez csak próba-kör volt, nem ment el a Mesterhez.</p>':`<p class="tiny">A Mester látja a válaszaidat, és ő dönt a jegyről.</p>${rw?`<p>Jutalom: <b>+${rw.xp} XP</b>, <b>+${rw.g} ${T().cur}</b>${rw.seal?' · ⚓ megkaptad <b>A Kapitány pecsétjét</b>!':''}</p>`:''}`}</div>
    ${R.detail.map((t,i)=>`<div class="capres"><div class="capn">${i+1}. ${esc(t.h)}</div><p class="tiny">${esc(t.t)}</p>
      ${t.f.map(f=>`<div class="caprow ${f.ok?'ok':'bad'}"><span>${f.ok===0.5?'½':f.ok?'✔':'✘'}</span><div><div class="tiny">${esc(f.l)}</div>
        <div>✍️ Te írtad: <b>${esc(f.a)||'<i>(üres)</i>'}</b></div>${f.ok===1||f.ok===true?'':`<div>✅ Helyes: <b>${esc(f.sol)}</b></div>`}</div></div>`).join('')}</div>`).join('')}
    <p style="text-align:center"><button class="btn" data-cap="close">Bezár</button></p></div>`;
}
function capResultFromServer(){const me=CAP&&CAP.me;if(!me||!Array.isArray(me.answers))return;
  CV={tasks:[],answers:[],i:0,guest:false,result:{score:+me.score,max:me.max,detail:me.answers}};capResult()}
document.addEventListener('click',async e=>{
  const g=e.target.closest('[data-capgo]');if(g&&CV&&!CV.result){const k=+g.dataset.capgo;if(k>=0&&k<CV.tasks.length){CV.i=k;capRender()}return}
  const b=e.target.closest('[data-cap]');if(!b)return;const a=b.dataset.cap;
  if(a==='guest'){capBegin(true);return}
  if(a==='result'){capResultFromServer();return}
  if(a==='close'){const o=document.getElementById('capov');if(o)o.remove();CV=null;if(typeof render==='function')render();return}
  if(a==='go'){if(CAP&&CAP.me&&!CAP.me.finished_at)capBegin(false);return}
  if(a==='start'){
    if(!confirm(`A Kapitány próbája: ${CAP&&CAP.tasks||8} feladat, ${CAP&&CAP.minutes||25} perc. Csak egyszer csinálhatod meg, és a beadás után nem lehet javítani. Kezded?`))return;
    b.disabled=true;
    try{CAP=await rpc('student_cap_start',{p_token:ACC.token});capBegin(false)}
    catch(x){b.disabled=false;banner(/cap_closed/.test(x.message||'')?'A próba most nincs nyitva – a Mester nyitja meg az órán.':'Nem sikerült elindítani: '+(x.message||x))}
    return}
  if(a==='submit'&&CV){
    const empty=CV.tasks.reduce((n,t,i)=>n+t.f.filter((f,j)=>!String((CV.answers[i]||[])[j]||'').trim()).length,0);
    if(!confirm(empty?`Még ${empty} üres mező van. Biztosan beadod? Utána nem lehet javítani.`:'Biztosan beadod? Utána nem lehet javítani.'))return;
    capFinish(false)}
});
function capApply(d){
  if('cap' in d){CAP=d.cap||null;
    // ha a próba folyamatban van (pl. frissítés után), és még van idő, folytatjuk
    const me=CAP&&CAP.me;if(me&&!me.finished_at&&!document.getElementById('capov')&&!capApply.asked){capApply.asked=true;
      const left=Date.parse(me.started_at)+(me.minutes||25)*60000-Date.parse(me.now||new Date().toISOString());
      if(left>0)setTimeout(()=>{if(!document.getElementById('capov'))capBegin(false)},300);
      else if(Array.isArray(capLoadFor(me.id))){CV={tasks:capTasks(me.seed).slice(0,Math.max(1,Math.min(8,me.tasks||8))),answers:capLoadFor(me.id),i:0,deadline:0,guest:false};capFinish(true)}}}
  if('stamps' in d)STAMPS=d.stamps||{};
}
function capLoadFor(id){try{return JSON.parse(localStorage.getItem('mk-cap-'+id)||'null')}catch(e){return null}}
