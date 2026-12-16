/* =====================================================================
   Matek-kaland v1.11 – TERVEZŐK SZIGETE: Szerkesztőasztal + gyors geometriai feladatok
   - Szerkesztőasztal (Gyakorlás, Próba): körző és egyenes, a 13. lecke euklideszi szabályai szerint.
     Egyenes csak megszerkesztett pontokon át; a metszéspontok maguktól keletkeznek; a sugár tizedcentire kerekedik.
   - Gyors feladatok (Aréna, Küszöbőr, Próba): melyik vonal ez, hova esik a metszéspont, mi a következő lépés, szögszámítás.
   A játékmotor (index.html) a GEO objektumon keresztül használja. Topic kód: 'nv' (A háromszög nevezetes vonalai).
   ===================================================================== */
(function(){
const W=400,H=460,U=40;                       // rajzlap: 400×460 egység, 1 cm = 40 egység (10 cm széles)
const cm=r=>(r/U).toFixed(1).replace('.',','),quant=r=>Math.round(r/U*10)*U/10;
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y}),add=(a,b)=>({x:a.x+b.x,y:a.y+b.y}),mul=(a,k)=>({x:a.x*k,y:a.y*k}),dot=(a,b)=>a.x*b.x+a.y*b.y,cr=(a,b)=>a.x*b.y-a.y*b.x,
  dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),unit=a=>mul(a,1/Math.hypot(a.x,a.y)),rot=a=>({x:-a.y,y:a.x}),mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),
  rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pk=a=>a[Math.floor(Math.random()*a.length)],
  inView=(p,m)=>p.x>m&&p.x<W-m&&p.y>m&&p.y<H-m,deg=r=>r*180/Math.PI,rad=d=>d*Math.PI/180;
const art=w=>/^[AEIOUÁÉÍÓÖŐÚÜŰ]/.test(w)?'az':'a',Art=w=>art(w)==='az'?'Az':'A';
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);

/* ---------- metszéspontok ---------- */
const okT=(o,t)=>o.t==='s'?t>=-1e-9&&t<=1+1e-9:o.t==='r'?t>=-1e-9:true;
function inter(o1,o2){
  if(o1.t!=='c'&&o2.t!=='c')return ll(o1,o2);
  if(o1.t==='c'&&o2.t==='c')return cc(o1,o2);
  return o1.t==='c'?lc(o2,o1):lc(o1,o2);
}
function ll(a,b){const d1=sub(a.q,a.p),d2=sub(b.q,b.p),den=cr(d1,d2);if(Math.abs(den)<1e-9)return[];
  const w=sub(b.p,a.p),t=cr(w,d2)/den,u=cr(w,d1)/den;return okT(a,t)&&okT(b,u)?[add(a.p,mul(d1,t))]:[]}
function lc(l,c){const d=sub(l.q,l.p),f=sub(l.p,c.c),a=dot(d,d),b=2*dot(f,d),k=dot(f,f)-c.r*c.r,D=b*b-4*a*k;if(D<0)return[];
  const s=Math.sqrt(D);return[(-b-s)/(2*a),(-b+s)/(2*a)].filter(t=>okT(l,t)).map(t=>add(l.p,mul(d,t)))}
function cc(a,b){const d=dist(a.c,b.c);if(d<1e-9||d>a.r+b.r+1e-9||d<Math.abs(a.r-b.r)-1e-9)return[];
  const x=(a.r*a.r-b.r*b.r+d*d)/(2*d),h=Math.sqrt(Math.max(0,a.r*a.r-x*x)),u=unit(sub(b.c,a.c)),m=add(a.c,mul(u,x));
  return h<1e-9?[m]:[add(m,mul(rot(u),h)),sub(m,mul(rot(u),h))]}
function onObj(p,o){if(o.t==='c')return Math.abs(dist(p,o.c)-o.r)<0.6;const d=sub(o.q,o.p);return Math.abs(cr(sub(p,o.p),unit(d)))<0.6&&okT(o,dot(sub(p,o.p),d)/dot(d,d))}
function same(l,t){const u=unit(sub(l.q,l.p)),d=unit(t.d);return{par:Math.abs(cr(u,d))<0.012,thru:Math.abs(cr(sub(t.p,l.p),u))<1.2}}

/* ---------- a háromszög kilenc nevezetes vonala ---------- */
function triLines(P){
  const L=[];
  for(let i=0;i<3;i++){
    const V=P[i],X=P[(i+1)%3],Y=P[(i+2)%3],vn=V.n,side=X.n<Y.n?X.n+Y.n:Y.n+X.n;
    L.push({k:'fm',v:vn,side,p:mid(X,Y),d:rot(unit(sub(Y,X))),name:`${art(side)} ${side} oldal felezőmerőlegese`,acc:`${art(side)} ${side} oldal felezőmerőlegesét`});
    L.push({k:'sf',v:vn,p:V,d:unit(add(unit(sub(X,V)),unit(sub(Y,V)))),name:`${art(vn)} ${vn} csúcsnál lévő szögfelező`,acc:`${art(vn)} ${vn} csúcsnál lévő szögfelezőt`});
    const u=unit(sub(Y,X)),s=dot(sub(V,X),u),foot=add(X,mul(u,s));
    L.push({k:'m',v:vn,p:V,d:rot(u),foot,out:s<0||s>dist(X,Y),name:`${art(vn)} ${vn} csúcsból induló magasságvonal`,acc:`${art(vn)} ${vn} csúcsból induló magasságvonalat`});
  }
  return L;
}
const angAt=(P,i)=>{const V=P[i],X=P[(i+1)%3],Y=P[(i+2)%3];return deg(Math.acos(Math.max(-1,Math.min(1,dot(unit(sub(X,V)),unit(sub(Y,V)))))))};
function randTri(opt={}){
  for(let k=0;k<800;k++){
    const P=[0,1,2].map(i=>({x:rnd(40,360),y:rnd(70,420),n:'ABC'[i]}));
    const ok=[0,1,2].every(i=>dist(P[(i+1)%3],P[(i+2)%3])>150&&angAt(P,i)>25);if(!ok)continue;
    const mx=Math.max(...[0,1,2].map(i=>angAt(P,i)));
    if(opt.acute&&mx>82)continue;if(opt.obtuse&&mx<100)continue;
    if(cr(sub(P[1],P[0]),sub(P[2],P[0]))>0)[P[1].n,P[2].n]=[P[2].n,P[1].n];   // óramutatóval ellentétes betűzés
    return P;
  }
}

/* =====================================================================
   SZERKESZTŐASZTAL – feladatok
   level 1 (★): kész ábra, önálló alapszerkesztés, Segítség kérhető
   level 2 (★★): háromszögben, hegyes- és tompaszögűben is, Segítség nélkül
   level 3 (★★★): adatokból indul (szakasz hossza, 60°-os szög, merőleges állítása, háromszög három oldalból)
   dir: 'fm' felezőmerőleges · 'sf' szögfelező · 'mb' merőleges/magasság · 'tri' háromszög · 'mix' vegyes
   ===================================================================== */
const DIRS={fm:'Felezőmerőleges',sf:'Szögfelező',mb:'Merőleges, magasság',tri:'Háromszög vonalai',mix:'Vegyes'};
function mkTask(g,level,sub){return {topic:'nv',kind:'asztal',level,sub,g:{...g,objs:[]},uid:uid(),done:false,hint:0,fb:null,input:''}}
function genAsztal(level,dir){
  dir=DIRS[dir]?dir:'mix';
  if(level===1){
    const k=dir==='fm'?'bis':dir==='sf'?'ang':dir==='mb'?'perp':dir==='tri'?'tri1':pk(['bis','ang','perp']);
    return mkTask(k==='tri1'?gTri({acute:true}):k==='bis'?gBis():k==='ang'?gAng():gPerp(),1,k);
  }
  if(level===2){const want=dir==='fm'?'fm':dir==='sf'?'sf':dir==='mb'?'m':null;
    return mkTask(gTri({kind:want,obtuseOk:true}),2,'tri')}
  const k=dir==='fm'?'dfm':dir==='sf'?'d60':dir==='mb'?'dall':dir==='tri'?'dtri':pk(['dfm','d60','dall','dtri']);
  return mkTask(k==='dfm'?gDataFm():k==='d60'?gData60():k==='dall'?gDataAll():gDataTri(),3,k);
}
function gBis(){for(;;){const len=rnd(130,220),a=rad(rnd(-70,70)),c={x:rnd(180,220),y:rnd(210,270)},d={x:Math.cos(a)*len/2,y:Math.sin(a)*len/2};
  const A={...sub(c,d),n:'A'},B={...add(c,d),n:'B'};
  return{gp:[A,B],go:[{t:'s',p:A,q:B}],min:3,ab:[A,B],target:{p:mid(A,B),d:rot(unit(sub(B,A))),name:'az AB szakasz felezőmerőlegese'},others:[],
    text:'Szerkeszd meg az <b>AB szakasz felezőmerőlegesét</b>!',plain:'Az AB szakasz felezőmerőlegese',
    why:'A két egyforma kör metszéspontjai A-tól és B-től egyenlő távolságra vannak, ezért mindkettő a felezőmerőlegesen van.'}}}
function gAng(){for(;;){const open=rad(rnd(40,140)),b=rnd(0,2*Math.PI),bd={x:Math.cos(b),y:Math.sin(b)},C={...add({x:200,y:240},mul(bd,-80)),n:'C'};
  const P=add(C,mul({x:Math.cos(b-open/2),y:Math.sin(b-open/2)},200)),Q=add(C,mul({x:Math.cos(b+open/2),y:Math.sin(b+open/2)},200));
  if(!inView(P,15)||!inView(Q,15)||!inView(C,40))continue;
  return{gp:[C],go:[{t:'r',p:C,q:P},{t:'r',p:C,q:Q}],min:4,vertex:C,target:{p:C,d:bd,name:'a C csúcsú szög szögfelezője'},others:[],
    text:'Szerkeszd meg a <b>C csúcsú szög szögfelezőjét</b>!',plain:'A C csúcsú szög szögfelezője',
    why:'A csúcs körüli kör a két szárból egyenlő hosszú darabot vág le. Az ezek végpontjaitól egyenlő távolságra lévő pontok a szögfelezőn vannak.'}}}
function gPerp(){for(;;){const a=rad(rnd(-35,35)),u={x:Math.cos(a),y:Math.sin(a)},c={x:200,y:rnd(250,300)},side=Math.random()<.5?-1:1;
  const P={...add(add(c,mul(u,rnd(-60,60))),mul(rot(u),side*rnd(90,140))),n:'P'};if(!inView(P,30))continue;
  return{gp:[P],go:[{t:'l',p:c,q:add(c,u),name:'e'}],min:4,vertex:P,target:{p:P,d:rot(u),name:'a P-ből az e-re bocsátott merőleges'},others:[],
    text:'Bocsáss <b>merőlegest a P pontból az e egyenesre</b>!',plain:'Merőleges bocsátása P-ből az e egyenesre',
    why:'A P körüli kör az e-ből egy szakaszt vág ki. Ennek a szakasznak a felezőmerőlegese átmegy P-n, és merőleges e-re.'}}}
function gTri(opt={}){
  for(let k=0;k<200;k++){
    const P=randTri({acute:opt.acute});if(!P)continue;
    const L=triLines(P);let c=L;if(opt.kind)c=c.filter(x=>x.k===opt.kind);
    const t=pk(c);if(t.k==='m'&&t.out&&!opt.obtuseOk)continue;
    const min=t.k==='fm'?3:t.k==='m'&&t.out?5:4;
    return{gp:P,go:[0,1,2].map(i=>({t:'s',p:P[i],q:P[(i+1)%3]})),min,tri:t,vertex:t.k==='fm'?null:P.find(p=>p.n===t.v),target:t,others:L.filter(x=>x!==t),
      text:`Szerkeszd meg <b>${t.acc}</b>!`,plain:`${Art(t.name)}${t.name.slice(art(t.name).length)}`,
      why:{fm:'A felezőmerőleges minden pontja egyenlő távolságra van az oldal két végpontjától.',sf:'A szögfelező minden pontja egyenlő távolságra van a szög két szárától.',
        m:t.out?'Tompaszögű háromszögben ennek a magasságnak a talppontja az oldal meghosszabbításán van, ezért kellett az oldalegyenes.':'A magasságvonal a csúcsból a szemközti oldalegyenesre bocsátott merőleges.'}[t.k]};
  }
}
/* ★★★ – adatokból */
function gDataFm(){const L=pk([4,4.5,5,5.5,6,6.5,7]);
  return{gp:[],go:[],data:{k:'fm',L},min:6,target:null,others:[],free:true,
    text:`Szerkessz egy <b>${String(L).replace('.',',')} cm</b> hosszú <b>AB</b> szakaszt, és szerkeszd meg a <b>felezőmerőlegesét</b>!<br><span class="tiny">A végpontokat jelöld meg a Címke eszközzel (A, B).</span>`,plain:`${String(L).replace('.',',')} cm-es szakasz és a felezőmerőlegese`,
    why:'Előbb a hosszt mérted fel körzővel egy félegyenesre, aztán két egyforma körrel megkaptad a felezőmerőlegest.'}}
function gData60(){
  return{gp:[],go:[],data:{k:'60'},min:7,target:null,others:[],free:true,
    text:'Szerkessz egy <b>60°-os szöget</b>, és szerkeszd meg a <b>szögfelezőjét</b>!',plain:'60°-os szög és a szögfelezője',
    why:'A 60°-os szög egy szabályos háromszög szöge: két egyforma körrel kapod meg. A felezője 30°-os szögeket ad.'}}
function gDataAll(){for(;;){const a=rad(rnd(-30,30)),u={x:Math.cos(a),y:Math.sin(a)},c={x:200,y:rnd(250,330)};
  const P={...add(c,mul(u,rnd(-80,80))),n:'P'};if(!inView(P,60))continue;
  return{gp:[P],go:[{t:'l',p:c,q:add(c,u),name:'e'}],min:4,vertex:P,target:{p:P,d:rot(u),name:'az e egyenesre a P pontban állított merőleges'},others:[],
    text:'Állíts <b>merőlegest az e egyenesre a P pontban</b>!',plain:'Merőleges állítása az e egyenes P pontjában',
    why:'A P körüli kör az e-ből egy olyan szakaszt vág ki, amelynek P a felezőpontja. Ennek a felezőmerőlegese a keresett merőleges.'}}}
function gDataTri(){
  for(;;){const s=[ri(8,14),ri(8,14),ri(8,14)].map(x=>x/2);const [a,b,c]=s;
    if(new Set(s).size<3||a+b<=c+1||a+c<=b+1||b+c<=a+1)continue;
    const cosA=(b*b+c*c-a*a)/(2*b*c),cosB=(a*a+c*c-b*b)/(2*a*c),cosC=(a*a+b*b-c*c)/(2*a*b);if(Math.min(cosA,cosB,cosC)<-0.6||Math.max(cosA,cosB,cosC)>0.92)continue;
    const kind=pk(['fm','sf','m']),v=pk(['A','B','C']),sideOf={A:'BC',B:'CA',C:'AB'}[v],sn=sideOf==='CA'?'AC':sideOf;
    const line=kind==='fm'?`${art(sn)} ${sn} oldal felezőmerőlegesét`:kind==='sf'?`${art(v)} ${v} csúcsnál lévő szögfelezőt`:`${art(v)} ${v} csúcsból induló magasságvonalat`;
    const f=x=>String(x).replace('.',',');
    return{gp:[],go:[],data:{k:'tri',a,b,c,kind,v,side:sn},min:kind==='fm'?8:kind==='sf'?11:10,target:null,others:[],free:true,
      text:`Szerkessz háromszöget: <b>a = ${f(a)} cm, b = ${f(b)} cm, c = ${f(c)} cm</b>! Utána szerkeszd meg <b>${line}</b>!<br><span class="tiny">a = BC, b = CA, c = AB. A csúcsokat jelöld meg a Címke eszközzel (A, B, C) – az oldalak betűi maguktól odakerülnek. Az oldalakat szakasszal (vagy egyenessel) is meghúzhatod.</span>`,
      plain:`Háromszög (a=${f(a)}, b=${f(b)}, c=${f(c)} cm) és ${line}`,
      why:'A háromszöget két körrel szerkesztetted meg (a harmadik csúcs mindkét körön rajta van), utána jöhetett a nevezetes vonal.'}}
}

/* ---------- a pontok újraszámolása ---------- */
function rebuildPts(g,prev){
  const pts=[...g.gp],all=[...g.go,...g.objs];prev=prev||[];
  for(const o of g.objs)if(o.t==='pt'&&!pts.some(q=>dist(o.p,q)<0.5))pts.push(prev.find(q=>dist(o.p,q)<0.5)||o.p);
  const lines=all.filter(o=>o.t!=='pt');
  for(let i=1;i<lines.length;i++)for(let j=0;j<i;j++)for(const p of inter(lines[i],lines[j]))if(!pts.some(q=>dist(p,q)<0.5))pts.push(prev.find(q=>dist(p,q)<0.5)||p);
  return pts;
}
const nSteps=g=>g.objs.length;

/* ---------- ellenőrzés: egy egyenes jó-e? ---------- */
function lineVerdict(g,l,pts){
  // ★★★: a célvonalat a diák saját szerkesztéséből számoljuk
  if(g.data){
    const d=g.data,tol=2.5;
    const lineLike=g.objs.filter(o=>o.t==='l'||o.t==='r'||o.t==='s');
    if(d.k==='fm'){const lc=lblCheck(g,pts);if(!lc.ok)return lc;
      {const s=same(l,{p:mid(lc.P.A,lc.P.B),d:rot(unit(sub(lc.P.B,lc.P.A)))});if(s.par&&s.thru)return{ok:true}}
      let wrongLen=null;
      for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){const P=pts[i],Q=pts[j];
        if(!lineLike.some(o=>onObj(P,o)&&onObj(Q,o)))continue;
        const s=same(l,{p:mid(P,Q),d:rot(unit(sub(Q,P)))});if(!(s.par&&s.thru))continue;
        if(Math.abs(dist(P,Q)-d.L*U)<=tol)return{ok:true};wrongLen=dist(P,Q)}
      if(wrongLen)return{ok:false,err:'Rossz hossz',msg:`Ez egy ${cm(wrongLen)} cm-es szakasz felezőmerőlegese, de ${String(d.L).replace('.',',')} cm-es szakasz kellett. Mérd fel a hosszt körzővel!`};
      return{ok:false,msg:'Ez az egyenes nem egy megszerkesztett szakasz felezőmerőlegese. Előbb mérd fel a szakaszt egy félegyenesre!'};
    }
    if(d.k==='60'){
      const rays=g.objs.filter(o=>o.t==='r');
      for(const r1 of rays)for(const r2 of rays){if(r1===r2||dist(r1.p,r2.p)>0.6)continue;
        const u1=unit(sub(r1.q,r1.p)),u2=unit(sub(r2.q,r2.p)),ang=deg(Math.acos(Math.max(-1,Math.min(1,dot(u1,u2)))));
        if(Math.abs(ang-60)>0.6)continue;const s=same(l,{p:r1.p,d:unit(add(u1,u2))});if(s.par&&s.thru)return{ok:true}}
      const hasAng=rays.some(r1=>rays.some(r2=>r1!==r2&&dist(r1.p,r2.p)<0.6&&Math.abs(deg(Math.acos(Math.max(-1,Math.min(1,dot(unit(sub(r1.q,r1.p)),unit(sub(r2.q,r2.p)))))))-60)<0.6));
      return{ok:false,msg:hasAng?'Megvan a 60°-os szög, de ez az egyenes nem a felezője.':'Előbb szerkessz 60°-os szöget két félegyenessel (közös kezdőponttal)! Tipp: a szabályos háromszög minden szöge 60°.'};
    }
    if(d.k==='tri'){if(!findTri(pts,d))return{ok:false,msg:'Még nincs meg a háromszög a megadott oldalakkal. A harmadik csúcs két kör metszéspontja.'};
      const lc=lblCheck(g,pts);if(!lc.ok)return lc;const T=lc.T;
      const L=triLines(T),t=L.find(x=>x.k===d.kind&&(d.kind==='fm'?x.side===d.side||x.side===d.side.split('').reverse().join(''):x.v===d.v));
      const s=same(l,t);if(s.par&&s.thru)return{ok:true,tri:T,target:t};
      for(const o of L){const so=same(l,o);if(so.par&&so.thru)return{ok:false,err:'Rossz nevezetes vonal',msg:`Ez ${o.name}, nem ${t.name}.`}}
      return verdictMsg(s,t,g);
    }
  }
  const s=same(l,g.target);if(s.par&&s.thru)return{ok:true};
  for(const o of g.others){const so=same(l,o);if(so.par&&so.thru)return{ok:false,err:'Rossz nevezetes vonal',msg:`Ez ${o.name}, nem ${g.target.name}.`}}
  return verdictMsg(s,g.target,g,l);
}
function verdictMsg(s,t,g,l){
  if(g.tri&&g.tri.k==='m'&&g.tri.out&&!g.objs.some(o=>o.t==='l'&&g.gp.filter(p=>p.n!==g.tri.v).every(p=>onObj(p,o))))
    return{ok:false,err:'Talppont a szakaszon kívül',msg:'A tompaszögű háromszögben ennek a magasságnak a talppontja az oldal meghosszabbításán van. Húzd meg az oldalegyenest!'};
  if(s.par)return{ok:false,err:'Eltérő körzőnyílás',msg:'Jó irányú, de el van tolva. Egyforma volt a két körzőnyílás?'};
  if(s.thru)return{ok:false,msg:'A jó ponton megy át, de az iránya nem jó.'};
  return{ok:false,msg:'Ez az egyenes nem a keresett vonal. Melyik két ponton kell átmennie?'};
}
function findTri(pts,d){const tol=2.5,A=d.a*U,B=d.b*U,C=d.c*U;   // a = BC, b = CA, c = AB
  for(const p of pts)for(const q of pts){if(p===q||Math.abs(dist(p,q)-A)>tol)continue;   // p = B, q = C
    for(const r of pts){if(r===p||r===q)continue;if(Math.abs(dist(r,q)-B)<=tol&&Math.abs(dist(r,p)-C)<=tol)return[{...r,n:'A'},{...p,n:'B'},{...q,n:'C'}]}}
  return null}
/* v1.11n: CÍMKÉK (Laci kérése) – a diák a Címke eszközzel betűzi a csúcsokat; az oldalak (a, b, c) ebből jönnek.
   A címkézés nem lépés. ★★★-on kötelező: háromszögnél A, B, C; szakasznál A, B. */
const az=w=>/^[aeiouáéíóöőúüű]/i.test(w)?'az':'a';
const lblNeed=g=>g.data&&(g.data.k==='tri'?['A','B','C']:g.data.k==='fm'?['A','B']:null);
function lblPts(g,pts){const L=g.lbl||{},o={};for(const k of Object.keys(L)){const p=pts.find(q=>dist(q,L[k])<0.6);if(p)o[k]=p}return o}
function lblCheck(g,pts){const need=lblNeed(g);if(!need)return{ok:true};const P=lblPts(g,pts),miss=need.filter(k=>!P[k]);
  if(miss.length)return{ok:false,msg:`Előbb jelöld meg ${need.length===3?'a csúcsokat':'a szakasz végpontjait'} a Címke eszközzel (${need.join(', ')})! Hiányzik: ${miss.join(', ')}.`};
  const f=x=>String(x).replace('.',','),d=g.data;
  if(d.k==='fm'){const l=dist(P.A,P.B);if(Math.abs(l-d.L*U)>2.5)return{ok:false,err:'Rossz hossz',msg:`Az AB szakasz ${cm(l)} cm hosszú, de ${f(d.L)} cm kellett. Nézd meg a címkéket, vagy mérd fel újra a hosszt!`};return{ok:true,P}}
  const sides=[['a','B','C',d.a],['b','C','A',d.b],['c','A','B',d.c]];
  for(const [n,X,Y,v] of sides){const l=dist(P[X],P[Y]);if(Math.abs(l-v*U)>2.5)return{ok:false,msg:`A címkék nem illenek az adatokhoz: ${az(n)} ${n} oldal ${az(X)} ${X} és ${Y} csúcs közötti oldal, ${f(v)} cm-nek kell lennie, de a te ábrádon ${cm(l)} cm. (${az(n)==='az'?'Az':'A'} ${n} oldal ${az(n)} ${n.toUpperCase()} csúccsal szemben van.)`}}
  return{ok:true,P,T:[{...P.A,n:'A'},{...P.B,n:'B'},{...P.C,n:'C'}]}}
function solutionLine(g,pts){   // a helyes vonal (a ★★★-nál csak ha már megvan a kiinduló ábra)
  if(g.target)return g.target;const d=g.data;
  if(d.k==='tri'){const lc=lblCheck(g,pts),T=lc.ok&&lc.T||findTri(pts,d);if(!T)return null;return triLines(T).find(x=>x.k===d.kind&&(d.kind==='fm'?x.side===d.side||x.side===d.side.split('').reverse().join(''):x.v===d.v))}
  return null}

/* ---------- Segítség (csak ★): a következő lépéshez szükséges pontok villognak ---------- */
function circAt(g,P,f){return g.objs.find(o=>o.t==='c'&&dist(o.c,P)<0.5&&(!f||f(o)))}
function farPair(a){let b=[a[0],a[1]],d=0;for(const p of a)for(const q of a)if(dist(p,q)>d){d=dist(p,q);b=[p,q]}return b}
function pairStep(g,X,Y){
  const h=dist(X,Y)/2,big=o=>o.r>h+0.3;let c1=circAt(g,X,big);if(!c1){c1=circAt(g,Y,big);if(c1)[X,Y]=[Y,X]}
  if(!c1)return{p:[X,Y],t:`Körző az egyik kiemelt pontba. A nyílás legyen nagyobb, mint a két pont távolságának fele (${cm(h)} cm).`};
  const c2=circAt(g,Y,o=>Math.abs(o.r-c1.r)<0.5);
  if(!c2)return{p:[Y],t:`Ugyanekkora nyílással (r = ${cm(c1.r)} cm) rajzolj kört a másik kiemelt pont körül!`};
  return{p:cc(c1,c2),t:'Egyenes: koppints a kiemelt pontokra.'};
}
function hintFor(t,pts){
  const g=t.g;if(!g.target)return null;
  const k=t.sub==='tri1'||t.sub==='tri'?g.tri.k:t.sub,tg=g.target,u=unit(tg.d);
  const onT=pts.filter(p=>Math.abs(cr(sub(p,tg.p),u))<0.3);
  if(onT.length>=2&&onT.some(p=>onT.some(q=>dist(p,q)>5)))return{p:onT,t:'Egyenes: a kiemelt pontokon át – ezek mind a keresett vonalon vannak.'};
  if(k==='bis')return pairStep(g,...g.ab);
  if(k==='fm'){const [X,Y]=g.gp.filter(p=>p.n!==g.tri.v);return pairStep(g,X,Y)}
  const C=g.vertex;
  if(k==='sf'||k==='ang'){
    const arms=g.go.filter(o=>o.t==='r'||o.p===C||o.q===C),cC=circAt(g,C);
    if(!cC)return{p:[C],t:'Körző a szög csúcsába, tetszőleges nyílással: a kör messe mindkét szárat.'};
    const ap=pts.filter(p=>p!==C&&onObj(p,cC)&&arms.some(o=>onObj(p,o)));
    if(ap.length<2)return{p:[C],t:'Ez a kör nem metszi mindkét szárat. Próbáld kisebb nyílással!'};
    return pairStep(g,...farPair(ap));
  }
  let base=g.go[0];
  if(k==='m'){const [X,Y]=g.gp.filter(p=>p!==C),ln=g.objs.find(o=>o.t==='l'&&onObj(X,o)&&onObj(Y,o));
    if(g.tri.out&&!ln)return{p:[X,Y],t:'A talppont az oldalon kívül esik: előbb húzd meg az oldalegyenest (Egyenes a két kiemelt csúcson át).'};
    base=ln||g.go.find(o=>onObj(X,o)&&onObj(Y,o))}
  const cs=g.objs.filter(o=>o.t==='c'&&dist(o.c,C)<0.5);
  let bp=[];for(const c of cs){bp=pts.filter(p=>onObj(p,c)&&onObj(p,base));if(bp.length>=2)break}
  if(!cs.length)return{p:[C],t:`Körző a ${C.n} pontba, akkora nyílással, hogy kétszer messe ${k==='perp'?'az e egyenest':'a szemközti oldalt'}.`};
  if(bp.length<2){if(k==='m'&&base.t==='s')return{p:g.gp.filter(p=>p!==C),t:'A kör csak egyszer metszi az oldalt. Húzd meg az oldalegyenest (Egyenes a két kiemelt csúcson át), akkor kétszer metszi.'};
    return{p:[C],t:'Ez a kör nem metszi kétszer a vonalat. Nagyobb nyílás kell.'}}
  return pairStep(g,...farPair(bp));
}

/* =====================================================================
   A RAJZLAP (egy példány egyszerre). opts: {exam, help, onSolve(info), onWrong(err,msg), onChange()}
   ===================================================================== */
const CSS=`
.gb{margin-top:6px}.gb .gtools{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.gb .gtools button{min-height:42px;padding:0 12px;border-radius:10px;border:1.5px solid #9fb3bd;background:#fff;color:#14303d;font:600 14px inherit;cursor:pointer}
.gb .gtools button[aria-pressed=true]{background:#14303d;color:#fff;border-color:#14303d}
.gb .gtools .lock[aria-pressed=true]{background:#b07d1a;border-color:#b07d1a;color:#fff}
.gb .gtools .sp{flex:1}
.gb .gboard{background:#fff;border:1.5px solid #9fb3bd;border-radius:14px;overflow:hidden}
.gb svg.gsvg{display:block;width:100%;max-width:560px;margin:0 auto;aspect-ratio:400/460;touch-action:none;user-select:none;-webkit-user-select:none}
.gb .gstat{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:2px 0 6px;min-height:2.8em;align-items:flex-start;font-size:.92rem;color:#14303d}
.gb .gboard{position:relative}.gb .glbar{position:absolute;top:6px;left:6px;right:6px;z-index:2;display:flex;gap:6px;align-items:center;flex-wrap:wrap;background:rgba(255,255,255,.96);border:1.5px solid #2f6fb0;border-radius:12px;padding:6px 8px;box-shadow:0 3px 10px rgba(0,0,0,.15)}.gb .glbar:empty{display:none}.gb .glbar button{min-width:44px;min-height:40px;border-radius:10px;border:1.5px solid #2f6fb0;background:#fff;color:#14303d;font:800 16px inherit;cursor:pointer}
.gb .gmsg.bad{color:#b3361f}
.menet{background:#fffdf6;border:1.5px solid #d8c9a3;border-radius:14px;padding:10px 14px;margin-top:10px;color:#14303d}.menet h4{margin:0 0 6px}.menet ol{margin:4px 0 8px;padding-left:22px}.menet li{margin:3px 0;line-height:1.45}
.menet .mblank{font:700 15px inherit;width:3.2em;text-align:center;padding:2px 4px;border:1.5px solid #9fb3bd;border-radius:6px}.menet .mblank.bad{border-color:#b3361f;background:#fbe5e0}
.menet .mitem{display:block;width:100%;text-align:left;margin:5px 0;padding:8px 10px;border-radius:10px;border:1.5px solid #9fb3bd;background:#fff;color:#14303d;font:15px inherit;cursor:pointer}.menet .mitem.in{border-color:#1f7a4d;background:#e3f5ea}.menet .mpool{margin:6px 0 10px;padding-top:6px;border-top:1px dashed #d8c9a3}
.gmsg.ok{color:#1f7a4d}.gmsg.bad{color:#b3361f}.gb .gmsg.ok{color:#1f7a4d}.gb .gsteps{opacity:.7}
.gq .gfig{background:#fff;border:1.5px solid #9fb3bd;border-radius:14px;max-width:420px;margin:6px auto}
.gq .gfig svg{display:block;width:100%}
.gq .gopts{display:grid;gap:8px;margin-top:10px}.gq .gopts button{min-height:46px;text-align:left;padding:8px 14px;border-radius:10px;border:1.5px solid #9fb3bd;background:#fff;color:#14303d;font:600 15px inherit;cursor:pointer}
.gq .gopts button.sel{background:#14303d;color:#fff}.gq .gopts button.good{border-color:#1f7a4d;background:#e3f5ea;color:#14303d}.gq .gopts button.badx{border-color:#b3361f;background:#fbe5e0;color:#14303d}
.gq .gnum{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}.gq .gnum input{font-size:1.2rem;width:7em;padding:8px;border-radius:10px;border:1.5px solid #9fb3bd}
.gacts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
body.scifi .gb .gboard,body.scifi .gq .gfig{filter:none}
`;
function injectCSS(){if(document.getElementById('geoCSS'))return;const s=document.createElement('style');s.id='geoCSS';s.textContent=CSS;document.head.appendChild(s)}

function Board(el,t,opts){
  injectCSS();const g=t.g;opts=opts||{};
  const tools=[['circ','Körző'],['line','Egyenes'],...(g.free?[['seg','Szakasz'],['pt','Pont'],['ray','Félegyenes']]:[]),...(lblNeed(g)?[['lbl','Címke']]:[])];   // v1.11m: Szakasz (Laci kérése)
  let mode=g.mode||(g.free&&!g.objs.length?'pt':'circ'),lock=false,lastR=null,comp=null,lineP=null,rayP=null,segP=null,lblP=null,preview=null,pts=rebuildPts(g),fresh=[],goodLine=-1,hintOn=!!opts.help&&!!g.helpOn;
  el.innerHTML=`<div class="gb"><div class="gtools">${tools.map(([k,n])=>`<button type="button" data-gt="${k}" aria-pressed="${k===mode}">${n}</button>`).join('')}
    <button type="button" class="lock" data-gt="lock" aria-pressed="false">Nyílás megtartása</button><span class="sp"></span>
    <button type="button" data-gt="undo">Vissza</button>${opts.help?`<button type="button" data-gt="help" aria-pressed="${hintOn}">Segítség</button>`:''}</div>
    <div class="gstat"><span class="gmsg"></span><span class="gsteps"></span></div>
    <div class="gboard"><div class="glbar"></div><svg class="gsvg" viewBox="0 0 ${W} ${H}"></svg></div></div>`;
  const svg=el.querySelector('svg'),msgEl=el.querySelector('.gmsg'),stepsEl=el.querySelector('.gsteps'),lbEl=el.querySelector('.glbar');
  const say=(m,c)=>{msgEl.textContent=m||'';msgEl.className='gmsg'+(c?' '+c:'')};
  const svgPt=e=>{const r=svg.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
  const tol=()=>26*W/svg.getBoundingClientRect().width;
  const snap=p=>{let best=null,bd=tol();for(const q of pts){const d=dist(p,q);if(d<bd){bd=d;best=q}}return best};
  const snapObj=p=>{let best=null,bd=tol()*.7;for(const o of [...g.go,...g.objs]){if(o.t==='pt')continue;let q;
      if(o.t==='c'){const v=sub(p,o.c),n=Math.hypot(v.x,v.y);if(n<1e-6)continue;q=add(o.c,mul(v,o.r/n))}
      else{const d=sub(o.q,o.p),tt=dot(sub(p,o.p),d)/dot(d,d);if(!okT(o,tt))continue;q=add(o.p,mul(d,tt))}
      const dd=dist(p,q);if(dd<bd){bd=dd;best=q}}return best};
  function rebuild(){const prev=pts;pts=rebuildPts(g,prev);fresh=g.objs.length?pts.filter(p=>!g.gp.includes(p)&&!prev.includes(p)):[];draw();opts.onChange&&opts.onChange()}
  function lbl(x,y,tx,fs,c,strong){x=Math.min(Math.max(x,50),W-50);y=Math.min(Math.max(y,20),H-10);return `<text x="${x}" y="${y}" text-anchor="middle" font-family="inherit" font-weight="${strong?700:400}" font-size="${fs}" paint-order="stroke" stroke-width="4" stroke="#fff" fill="${c}">${tx}</text>`}
  function far(p,q,both){const d=unit(sub(q,p));const a=both?sub(p,mul(d,2000)):p,b=add(p,mul(d,2000));return[a.x,a.y,b.x,b.y].map(v=>v.toFixed(1))}
  function draw(){
    const ink='#14303d',soft='#c4d2d9',brass='#b07d1a',ok='#1f7a4d';
    let h=`<defs><pattern id="gdot" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="0.9" fill="${soft}"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#gdot)"/>`;
    g.objs.forEach((o,i)=>{
      if(o.t==='c')h+=`<circle cx="${o.c.x}" cy="${o.c.y}" r="${o.r}" fill="none" stroke="${ink}" stroke-width="1.2" opacity=".7"/>`;
      else if(o.t==='s')h+=`<line x1="${o.p.x}" y1="${o.p.y}" x2="${o.q.x}" y2="${o.q.y}" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`;
      else if(o.t!=='pt'){const f=far(o.p,o.q,o.t==='l');h+=`<line x1="${f[0]}" y1="${f[1]}" x2="${f[2]}" y2="${f[3]}" stroke="${i===goodLine?ok:ink}" stroke-width="${i===goodLine?3:1.4}"/>`}});
    if(g.showSol){const f=far(g.showSol.p,add(g.showSol.p,g.showSol.d),true);h+=`<line x1="${f[0]}" y1="${f[1]}" x2="${f[2]}" y2="${f[3]}" stroke="${ok}" stroke-width="3" stroke-dasharray="10 7"/>`}
    if(preview&&comp)h+=`<circle cx="${comp.c.x}" cy="${comp.c.y}" r="${preview}" fill="none" stroke="${brass}" stroke-width="1.5" stroke-dasharray="5 5"/><line x1="${comp.c.x}" y1="${comp.c.y}" x2="${comp.c.x+preview}" y2="${comp.c.y}" stroke="${brass}" stroke-width="1.5"/>`;
    for(const o of g.go){
      if(o.t==='s')h+=`<line x1="${o.p.x}" y1="${o.p.y}" x2="${o.q.x}" y2="${o.q.y}" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`;
      else{const f=far(o.p,o.q,o.t==='l');h+=`<line x1="${f[0]}" y1="${f[1]}" x2="${f[2]}" y2="${f[3]}" stroke="${ink}" stroke-width="3"/>`;
        if(o.name){const p=add(o.p,mul(unit(sub(o.q,o.p)),150));h+=lbl(p.x,p.y-12,o.name,18,ink,true)}}}
    if(g.ab)h+=lbl(mid(...g.ab).x+14,mid(...g.ab).y+24,'AB = '+cm(dist(...g.ab))+' cm',13,'#5b7380');
    const ht=hintOn&&!t.done?hintFor(t,pts):null;
    if(ht)for(const p of ht.p)h+=`<circle cx="${p.x}" cy="${p.y}" r="14" fill="none" stroke="${brass}" stroke-width="2.5"><animate attributeName="r" values="10;17;10" dur="1.4s" repeatCount="indefinite"/></circle>`;
    const cen=g.gp.length===3?{x:(g.gp[0].x+g.gp[1].x+g.gp[2].x)/3,y:(g.gp[0].y+g.gp[1].y+g.gp[2].y)/3}:null;
    for(const p of pts){const big=g.gp.includes(p),nw=fresh.includes(p);
      h+=`<circle cx="${p.x}" cy="${p.y}" r="${big?5:nw?4.6:3.2}" fill="${big?ink:brass}" ${nw||big?'':'opacity=".8"'}/>`;
      if(nw)h+=`<circle cx="${p.x}" cy="${p.y}" r="8" fill="none" stroke="${brass}" stroke-width="1.5" opacity=".7"/>`;
      if(big&&p.n){const o=cen?unit(sub(p,cen)):g.ab?{x:p===g.gp[0]?-1:1,y:-0.6}:{x:-0.7,y:-0.7};
        h+=`<text x="${p.x+o.x*18}" y="${p.y+o.y*18+6}" text-anchor="middle" font-family="inherit" font-weight="700" font-size="17" fill="${ink}">${p.n}</text>`}}
    g.objs.forEach(o=>{if(o.t==='c')h+=lbl(o.c.x+o.r*0.71,o.c.y-o.r*0.71,'r = '+cm(o.r)+' cm',13,ink)});
    if(preview&&comp)h+=lbl(comp.c.x+preview/2,comp.c.y-12,'r = '+cm(preview)+' cm',18,brass,true);
    const sel=comp?comp.c:lineP||rayP||segP;
    if(sel)h+=`<circle cx="${sel.x}" cy="${sel.y}" r="11" fill="none" stroke="${brass}" stroke-width="3"/>`;
    {const need=lblNeed(g);if(need){const P=lblPts(g,pts),cen=P.A&&P.B&&P.C?{x:(P.A.x+P.B.x+P.C.x)/3,y:(P.A.y+P.B.y+P.C.y)/3}:null;
      for(const k of need)if(P[k]){const o=cen?unit(sub(P[k],cen)):{x:-0.7,y:-0.7};h+=`<text x="${(P[k].x+o.x*22).toFixed(1)}" y="${(P[k].y+o.y*22+7).toFixed(1)}" text-anchor="middle" font-weight="800" font-size="20" paint-order="stroke" stroke="#fff" stroke-width="5" fill="#14303d">${k}</text>`}
      if(cen)for(const [n,X,Y] of [['a','B','C'],['b','C','A'],['c','A','B']]){const m=mid(P[X],P[Y]),o=unit(sub(m,cen));h+=`<text x="${(m.x+o.x*20).toFixed(1)}" y="${(m.y+o.y*20+7).toFixed(1)}" text-anchor="middle" font-style="italic" font-weight="700" font-size="19" paint-order="stroke" stroke="#fff" stroke-width="5" fill="#b07d1a">${n}</text>`}
      if(lblP)h+=`<circle cx="${lblP.x}" cy="${lblP.y}" r="12" fill="none" stroke="#2f6fb0" stroke-width="3"/>`}}
    for(const q of g.nm||[]){if(Object.values(g.lbl||{}).some(v=>dist(v,q)<0.6))continue;if(!pts.some(p=>dist(p,q)<0.6))continue;
      h+=`<text x="${(q.x+11).toFixed(1)}" y="${(q.y-9).toFixed(1)}" font-weight="700" font-size="15" paint-order="stroke" stroke="#fff" stroke-width="4" fill="#8a5a00">${q.n}</text>`}
    svg.innerHTML=h;stepsEl.textContent=`Lépések: ${nSteps(g)}`;
    if(lbEl){const need=lblNeed(g);lbEl.innerHTML=lblP&&need?`<span class="tiny">Melyik betű legyen ez a pont?</span> ${need.map(k=>`<button type="button" data-gl="${k}">${k}</button>`).join('')} <button type="button" data-gl="-">✕ Nincs</button>`:''}
    if(ht)say(ht.t);
  }
  function setMode(m){mode=m;g.mode=m;comp=null;lineP=null;rayP=null;segP=null;lblP=null;preview=null;el.querySelectorAll('[data-gt]').forEach(b=>{if(['circ','line','seg','pt','ray','lbl'].includes(b.dataset.gt))b.setAttribute('aria-pressed',b.dataset.gt===m)});draw();
    if(!hintOn)say({circ:'Körző: koppints egy pontra (középpont), majd húzd ki a nyílást.',line:'Egyenes: koppints két megszerkesztett pontra.',seg:'Szakasz: koppints a két végpontjára (megszerkesztett pontok).',lbl:'Címke: koppints egy pontra, és válaszd ki a betűjét. Nem számít lépésnek.',pt:'Pont: koppints oda, ahová új pontot teszel (vonalra is teheted).',ray:'Félegyenes: koppints a kezdőpontra, aztán arra, amerre menjen.'}[m])}
  function useName(p){if(!p||ptName(g,p))return;g.nm=g.nm||[];const used=new Set([...g.gp.map(q=>q.n),...Object.keys(g.lbl||{}),...g.nm.map(q=>q.n)]);
    const n=NAME_POOL.find(x=>!used.has(x))||('P'+(g.nm.length+1));g.nm.push({x:p.x,y:p.y,n})}   // v1.11p: a pont az első használatkor kap nevet
  function addObj(o){if(t.done)return;g.objs.push(o);rebuild()}
  function addCircle(c,r){if(r<4){say('Ez túl kicsi kör. Húzd ki jobban a körzőt!','bad');return}
    const before=pts.length;useName(c);addObj({t:'c',c:{x:c.x,y:c.y},r});lastR=r;comp=null;preview=null;draw();
    if(opts.exam)return;
    const disj=g.objs.some(o=>o.t==='c'&&o!==g.objs[g.objs.length-1]&&dist(o.c,c)>o.r+r+0.5&&Math.abs(o.r-r)<0.5);
    if(disj){if(opts.onWrong)opts.onWrong('Túl kicsi körzőnyílás');say('Ez a két egyforma kör nem metszi egymást: a körzőnyílás legyen nagyobb, mint a két középpont távolságának fele.','bad')}
    else if(pts.length===before)say('Ez a kör semmit nem metsz, így nem kaptál új pontot. Más nyílás kell.','bad')
    else{const eq=g.objs.filter(o=>o.t==='c'&&o!==g.objs[g.objs.length-1]&&Math.abs(o.r-r)<0.5);if(!hintOn)say(eq.length?`Új metszéspontok. Ugyanakkora nyílás, mint egy korábbi körnél (r = ${cm(r)} cm).`:`Új metszéspontok (r = ${cm(r)} cm).`)}}
  function addLine(p,q){useName(p);useName(q);addObj({t:'l',p:{x:p.x,y:p.y},q:{x:q.x,y:q.y}});lineP=null;draw();if(opts.exam)return;judge(g.objs.length-1)}
  function judge(i){const l=g.objs[i],v=lineVerdict(g,l,pts);
    if(v.ok){goodLine=i;draw();opts.onSolve&&opts.onSolve({steps:nSteps(g)});return}
    if(g.data&&g.data.k==='tri'&&!v.err&&!findTri(pts,g.data)&&g.objs.filter(o=>o.t==='l').length<=3){say('Oldalegyenes kész. '+v.msg);return}
    const TV=g.tri?g.gp:g.data&&g.data.k==='tri'?findTri(pts,g.data):null;
    if(TV&&[0,1,2].some(k=>{const X=TV[k],Y=TV[(k+1)%3];return onObj(X,l)&&onObj(Y,l)})){say('Meghúztad az oldalegyenest. Ez segédvonal, most jöhet a szerkesztés.');return}
    say(v.msg,'bad');if(v.err&&opts.onWrong)opts.onWrong(v.err,v.msg)}
  svg.addEventListener('pointerdown',e=>{
    if(t.done)return;e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch(_){}const p=svgPt(e);
    if(mode!=='circ')return;
    if(!comp){const s=snap(p);if(!s){say(pts.length?'A körző hegyét egy meglévő pontba szúrd!':'A lap még üres: előbb tegyél le egy pontot a Pont eszközzel.','bad');return}
      if(lock&&lastR){comp={c:s};addCircle(s,lastR);return}
      comp={c:s,fresh:true,down:p};preview=null;draw();say('Húzd ki a nyílást, vagy koppints oda, ameddig érjen.')}
    else comp.fresh=false});
  svg.addEventListener('pointermove',e=>{if(!comp||t.done)return;const p=svgPt(e),s=snap(p);preview=s&&s!==comp.c?dist(comp.c,s):quant(dist(comp.c,p));draw()});
  svg.addEventListener('pointerup',e=>{
    if(t.done)return;const p=svgPt(e);
    if(mode==='circ'){if(!comp)return;if(comp.fresh&&dist(comp.down,p)<tol()){draw();return}
      const s=snap(p);addCircle(comp.c,s&&s!==comp.c?dist(comp.c,s):quant(dist(comp.c,p)));return}
    if(mode==='pt'){if(snap(p)){say('Itt már van pont.','bad');return}const q=snapObj(p)||p;addObj({t:'pt',p:{x:q.x,y:q.y}});say('Új pont.');return}
    if(mode==='lbl'){const s=snap(p);if(!s){say('Koppints egy megszerkesztett pontra!','bad');return}lblP=s;draw();return}
    if(mode==='seg'){const s=snap(p);if(!s){say(pts.length?'A szakasz két megszerkesztett pont között húzható: koppints egy pontra!':'A lap még üres: előbb tegyél le pontokat a Pont eszközzel.','bad');return}
      if(!segP){segP=s;draw();say('Most a szakasz másik végpontja.');return}
      if(s===segP)return;useName(segP);useName(s);addObj({t:'s',p:{x:segP.x,y:segP.y},q:{x:s.x,y:s.y}});const L=dist(segP,s);segP=null;draw();if(!opts.exam&&!hintOn)say(`Szakasz kész (${cm(L)} cm).`);return}
    if(mode==='ray'){if(!rayP){const s=snap(p);if(!s){say(pts.length?'A félegyenes egy meglévő pontból indul: koppints egy pontra!':'A lap még üres: előbb tegyél le egy pontot a Pont eszközzel, abból indul a félegyenes.','bad');return}rayP=s;draw();say('Most koppints arra, amerre a félegyenes menjen.');return}
      const s=snap(p),q=s&&s!==rayP?s:p;if(dist(q,rayP)<8)return;useName(rayP);if(s&&s!==rayP)useName(s);addObj({t:'r',p:{x:rayP.x,y:rayP.y},q:{x:q.x,y:q.y}});rayP=null;draw();if(!opts.exam&&!hintOn)say('Félegyenes kész.');return}
    const s=snap(p);if(!s){say(pts.length?'Egyenest csak megszerkesztett pontokon át húzhatsz.':'A lap még üres: előbb tegyél le pontokat a Pont eszközzel.','bad');return}
    if(!lineP){lineP=s;draw();say('Most a második pont.');return}
    if(s===lineP)return;addLine(lineP,s)});
  lbEl.addEventListener('click',e=>{const b=e.target.closest('[data-gl]');if(!b||!lblP||t.done)return;const k=b.dataset.gl;g.lbl=g.lbl||{};
    for(const x of Object.keys(g.lbl))if(dist(g.lbl[x],lblP)<0.6)delete g.lbl[x];
    if(k!=='-')g.lbl[k]={x:lblP.x,y:lblP.y};lblP=null;draw();opts.onChange&&opts.onChange();
    const need=lblNeed(g),P=lblPts(g,pts),miss=need.filter(x=>!P[x]);say(miss.length?`Még jelöld meg: ${miss.join(', ')}.`:need.length===3?'Megvannak a csúcsok – az oldalak betűi is a helyükön.':'Megvannak a végpontok.')});
  el.querySelector('.gtools').addEventListener('click',e=>{const b=e.target.closest('[data-gt]');if(!b)return;const k=b.dataset.gt;
    if(k==='lock'){lock=!lock;b.setAttribute('aria-pressed',lock);if(lock&&!lastR)say('Az első kör után ugyanazt a nyílást használja.');return}
    if(k==='help'){hintOn=!hintOn;g.helpOn=hintOn;b.setAttribute('aria-pressed',hintOn);if(hintOn&&opts.onHelp)opts.onHelp();draw();if(!hintOn)say('');return}
    if(k==='undo'){if(t.done)return;if(comp||lineP||rayP||segP||lblP){comp=null;lineP=null;rayP=null;segP=null;lblP=null;preview=null;draw();return}if(!g.objs.length)return;g.objs.pop();goodLine=-1;rebuild();say('Visszavontam az utolsó lépést.');return}
    setMode(k)});
  setMode(mode);if(g.free&&!g.objs.length&&!t.done&&!hintOn)say('Üres a lap: az ábrát az adatokból te veszed fel. Kezdd egy ponttal, abból indíthatod a félegyenest.');if(t.done&&t.okLine!=null){goodLine=t.okLine;draw();if(!opts.exam)say('Kész – megvan a vonal!','ok')}else if(t.done&&g.showSol)say('A helyes vonal zöld szaggatott vonallal látszik.')
  return{draw,pts:()=>pts,say,setGood:i=>{goodLine=i;draw()}};
}
/* Próbán: a beadott szerkesztés értékelése (az utolsó jó egyenes számít) */
function evaluate(t){const g=t.g,pts=rebuildPts(g);
  for(let i=g.objs.length-1;i>=0;i--){const o=g.objs[i];if(o.t!=='l')continue;const v=lineVerdict(g,o,pts);if(v.ok)return{ok:true,steps:nSteps(g),line:i}}
  let err='';for(const o of g.objs){if(o.t!=='l')continue;const v=lineVerdict(g,o,pts);if(v.err){err=v.err;break}}
  return{ok:false,steps:nSteps(g),err}}

/* =====================================================================
   GYORS FELADATOK (harc) – level 1: melyik vonal ez? · level 2: hova esik / mi a következő lépés · level 3: szögszámítás
   ===================================================================== */
function figTri(P,extra){let h=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#fff"/>`;
  h+=`<polygon points="${P.map(p=>p.x+','+p.y).join(' ')}" fill="#f2f6f8" stroke="#14303d" stroke-width="3" stroke-linejoin="round"/>`;
  h+=extra||'';const c={x:(P[0].x+P[1].x+P[2].x)/3,y:(P[0].y+P[1].y+P[2].y)/3};
  for(const p of P){const o=unit(sub(p,c));h+=`<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#14303d"/><text x="${p.x+o.x*20}" y="${p.y+o.y*20+6}" text-anchor="middle" font-weight="700" font-size="18" fill="#14303d">${p.n}</text>`}
  return h+'</svg>'}
function markRight(at,u,v){const a=add(at,mul(u,14)),b=add(add(at,mul(u,14)),mul(v,14)),c=add(at,mul(v,14));return `<polyline points="${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y}" fill="none" stroke="#b07d1a" stroke-width="2"/>`}
function tick(p,dir){const n=rot(dir),a=add(p,mul(n,7)),b=sub(p,mul(n,7));return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#b07d1a" stroke-width="2.5"/>`}
function arcAt(V,u1,u2,r){const a=add(V,mul(u1,r)),b=add(V,mul(u2,r));return `<path d="M${a.x} ${a.y} A${r} ${r} 0 0 ${cr(u1,u2)>0?1:0} ${b.x} ${b.y}" fill="none" stroke="#b07d1a" stroke-width="2"/>`}
function clipLine(p,d){const f=[sub(p,mul(d,2000)),add(p,mul(d,2000))];return `<line x1="${f[0].x}" y1="${f[0].y}" x2="${f[1].x}" y2="${f[1].y}" stroke="#2f6fb0" stroke-width="2.5" stroke-dasharray="9 6"/>`}
function drawNotable(P,t){
  let h=clipLine(t.p,unit(t.d));const byN=n=>P.find(p=>p.n===n);
  if(t.k==='fm'){const [X,Y]=t.side.split('').map(byN),M=mid(X,Y),u=unit(sub(Y,X));h+=tick(mid(X,M),u)+tick(mid(M,Y),u)+markRight(M,u,unit(t.d))}
  if(t.k==='sf'){const V=byN(t.v),o=P.filter(p=>p!==V),u1=unit(sub(o[0],V)),u2=unit(sub(o[1],V)),b=unit(t.d);h+=arcAt(V,u1,b,30)+arcAt(V,b,u2,36)}
  if(t.k==='m'){const V=byN(t.v),o=P.filter(p=>p!==V),u=unit(sub(o[1],o[0]));
    if(t.out){h+=`<line x1="${o[0].x}" y1="${o[0].y}" x2="${t.foot.x}" y2="${t.foot.y}" stroke="#14303d" stroke-width="1.5" stroke-dasharray="4 5"/><line x1="${o[1].x}" y1="${o[1].y}" x2="${t.foot.x}" y2="${t.foot.y}" stroke="#14303d" stroke-width="1.5" stroke-dasharray="4 5"/>`}
    const vv=unit(sub(V,t.foot));h+=markRight(t.foot,dot(u,sub(o[0],t.foot))>0?u:mul(u,-1),vv)}
  return h}
const KNAME={fm:'oldalfelező merőleges',sf:'szögfelező',m:'magasságvonal'};
function qMelyik(){const P=randTri({});const L=triLines(P),t=pk(L.filter(x=>!(x.k==='m'&&x.out)||Math.random()<.5));
  const opts=['oldalfelező merőleges','szögfelező','magasságvonal'];
  return{key:'m'+uid(),q:'Melyik nevezetes vonal ez a szaggatott egyenes? (A jelölések segítenek.)',fig:figTri(P,drawNotable(P,t)),opts,ans:KNAME[t.k],errOf:()=> 'Rossz nevezetes vonal',
    plain:`Melyik vonal? (${KNAME[t.k]})`,sol:`Ez ${t.name}.`}}
function qHova(){
  const kind=pk(['m','m','fm','sf']),shape=pk(['hegyes','derek','tompa']);
  let al,be,ga;for(;;){if(shape==='derek'){ga=90;al=ri(25,65);be=90-al}else if(shape==='tompa'){ga=ri(100,140);al=ri(15,80-ga+100);be=180-ga-al}else{al=ri(45,80);be=ri(45,80);ga=180-al-be}
    if(al>=10&&be>=10&&ga>=10&&(shape!=='hegyes'||ga<88))break}
  const pt={m:'a három magasságvonal metszéspontja (a magasságpont)',fm:'a három oldalfelező merőleges metszéspontja',sf:'a három szögfelező metszéspontja'}[kind];
  const ans=kind==='sf'?'a háromszög belsejében':shape==='hegyes'?'a háromszög belsejében':shape==='tompa'?'a háromszögön kívül':kind==='m'?'a derékszögű csúcsban':'az átfogó felezőpontjában';
  const opts=['a háromszög belsejében','a háromszögön kívül',kind==='m'?'a derékszögű csúcsban':'az átfogó felezőpontjában'];
  if(!opts.includes(ans))opts.push(ans);
  return{q:`Egy háromszög szögei: <b>${al}°, ${be}° és ${ga}°</b>. Hol van ${pt}?`,opts,ans,errOf:a=>kind==='m'&&shape==='tompa'&&a!==ans?'Talppont a szakaszon kívül':'',
    plain:`Hova esik? (${al}°, ${be}°, ${ga}°)`,sol:`${ans[0].toUpperCase()+ans.slice(1)}${kind==='sf'?' – a szögfelezők metszéspontja mindig belül van.':shape==='tompa'?' – tompaszögű háromszögben kívül esik.':shape==='derek'?' – derékszögű háromszögben ez nevezetes pont.':' – hegyesszögű háromszögben belül van.'}`}}
const NEXT=[
  {s:'Szögfelező szerkesztése. A csúcs körüli kör kimetszette a két szárból a P és a Q pontot.',a:'P és Q körül ugyanakkora (elég nagy) nyílással egy-egy kör',w:['Egyenes P-n és Q-n át','Kör a csúcs körül nagyobb nyílással','Egyenes a csúcson és P-n át']},
  {s:'Szakaszfelező merőleges. Az A és a B pont körül megrajzoltad a két egyforma kört, ezek két pontban metszik egymást.',a:'Egyenes a két metszésponton át',w:['Egyenes A-n és a metszésponton át','Még egy kör a felezőpont körül','Egyenes A-n és B-n át']},
  {s:'Merőleges bocsátása a P pontból az e egyenesre. Mi az első lépés?',a:'Kör P körül, hogy kétszer messe az e egyenest',w:['Kör az e egyenes egy tetszőleges pontja körül','Egyenes P-n át, szemmértékre merőlegesen','Kör P körül, ami nem éri el az e-t']},
  {s:'Magasságvonal tompaszögű háromszögben: a csúcs körüli kör csak egyszer metszi a szemközti oldalt.',a:'Meghosszabbítom az oldalt (oldalegyenes), és azon keresem a második metszéspontot',w:['Kisebb kört rajzolok','Ennek a magasságnak nincs talppontja','A szemközti csúcsból szerkesztek inkább']},
  {s:'Szakaszfelező merőleges. Az A pont körül 2 cm-es kört rajzoltál, de az AB szakasz 6 cm hosszú.',a:'Nagyobb nyílás kell: több mint 3 cm',w:['Jó így, jöhet a B körüli kör 2 cm-rel','B körül 4 cm-es kör kell','Az egyenes A-n és a felezőponton megy át']},
  {s:'Merőleges állítása az e egyenes P pontjában. A P körüli kör az e-ből kimetszette a Q és az R pontot.',a:'Q és R körül egyforma, a PQ-nál nagyobb nyílással egy-egy kör',w:['Egyenes Q-n és R-en át','Kör P körül nagyobb nyílással','Egyenes P-n át, szemmértékre merőlegesen']},
  {s:'Merőleges bocsátása a P pontból az e egyenesre. A P körüli kör az e-ből kimetszette a Q és az R pontot.',a:'Q és R körül egyforma nyílással egy-egy kör (a QR szakasz felezőmerőlegese kell)',w:['Egyenes P-n és Q-n át','Kör P körül kisebb nyílással','Egyenes Q-n és R-en át']},
  {s:'60°-os szög szerkesztése. Az A csúcs körüli kör a félegyenesből kimetszette a B pontot.',a:'B körül ugyanakkora nyílással egy kör – a két kör metszéspontja adja a másik szárat',w:['B körül fele akkora nyílással egy kör','Egyenes A-n át, szemmértékre 60°-ban','A körül még egy, kétszer akkora kör']},
  {s:'Szögfelező szerkesztése. A P és a Q körüli két egyforma kör az R pontban metszi egymást.',a:'Félegyenes a szög csúcsából R-en át',w:['Egyenes P-n és R-en át','Egyenes P-n és Q-n át','Még egy kör R körül']},
  {s:'Hegyesszögű háromszögben a C csúcsból induló magasságot szerkeszted. Mi az első lépés?',a:'Kör C körül, hogy kétszer messe az AB oldalt',w:['Kör az AB oldal felezőpontja körül','Egyenes C-n és az AB felezőpontján át','Egyenes C-n és A-n át']},
  {s:'A C csúcsból induló súlyvonalat szerkeszted. Mi kell hozzá először?',a:'Az AB oldal felezőpontja (az AB felezőmerőlegesével)',w:['A C-nél lévő szög felezője','A C-ből induló magasság talppontja','Az AC oldal felezőpontja']},
  {s:'Az AB szakasz felezőmerőlegese már megvan. Hol van az AB szakasz felezőpontja?',a:'Ahol a felezőmerőleges metszi az AB szakaszt',w:['A két kör egyik metszéspontjában','Az A körüli kör középpontjában','Ahol a két kör metszi az AB-t']},
  {s:'Háromszöget szerkesztesz három oldalból: a c = AB oldal már megvan. Hogyan kapod meg a C csúcsot?',a:'A körül b, B körül a sugarú kör – a metszéspontjuk a C',w:['A körül a, B körül b sugarú kör','A körül b sugarú kör, a C bárhol lehet rajta','B körül c sugarú kör']},
  {s:'A háromszög három oldalfelező merőlegesét akarod megszerkeszteni, kettő már megvan.',a:'A harmadik is átmegy a két egyenes metszéspontján – ez a köré írt kör középpontja',w:['A harmadik párhuzamos lesz a másodikkal','A harmadikhoz új háromszög kell','A harmadik mindig az egyik csúcson megy át']}];
function qNext(){const i=Math.floor(Math.random()*NEXT.length),n=NEXT[i];return{key:'n'+i,q:`${n.s}<br><b>Mi a következő lépés?</b>`,opts:[n.a,...n.w],ans:n.a,errOf:()=>'',plain:'Mi a következő lépés?',sol:`A következő lépés: ${n.a}.`}}
/* v1.11l: méretarányos ábra a szögszámításhoz (telefonon nem tud rajzolni a diák) */
function triAng(a,b){const ra=rad(a),rb=rad(b),t=Math.sin(rb)/Math.sin(ra+rb);let A={x:0,y:0},B={x:1,y:0},C={x:t*Math.cos(ra),y:-t*Math.sin(ra)};
  const xs=[A.x,B.x,C.x],ys=[A.y,B.y,C.y],mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
  const k=Math.min(290/(mxx-mnx),300/(mxy-mny)),ox=200-k*(mnx+mxx)/2,oy=250-k*(mny+mxy)/2;
  const f=(p,n)=>({x:ox+k*p.x,y:oy+k*p.y,n});return[f(A,'A'),f(B,'B'),f(C,'C')]}
const footOf=(P,X,Y)=>{const d=sub(Y,X),t=dot(sub(P,X),d)/dot(d,d);return add(X,mul(d,t))};
function segD(p,q,c){return `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}" stroke="${c||'#2f6fb0'}" stroke-width="2.5" stroke-dasharray="9 6"/>`}
function angMark(V,P,Q,txt,r,col){const u1=unit(sub(P,V)),u2=unit(sub(Q,V)),b=unit(add(u1,u2));r=r||30;
  const a=add(V,mul(u1,r)),c=add(V,mul(u2,r));
  return `<path d="M${a.x.toFixed(1)} ${a.y.toFixed(1)} A${r} ${r} 0 0 ${cr(u1,u2)>0?1:0} ${c.x.toFixed(1)} ${c.y.toFixed(1)}" fill="none" stroke="${col||'#b07d1a'}" stroke-width="2.5"/>`+
    `<text x="${(V.x+b.x*(r+20)).toFixed(1)}" y="${(V.y+b.y*(r+20)+6).toFixed(1)}" text-anchor="middle" font-weight="700" font-size="${txt==='?'?22:15}" paint-order="stroke" stroke="#fff" stroke-width="4" fill="${col||'#b07d1a'}">${txt}</text>`}
function ptLbl(p,n,dx,dy){return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#2f6fb0"/><text x="${(p.x+dx).toFixed(1)}" y="${(p.y+dy).toFixed(1)}" text-anchor="middle" font-weight="700" font-size="17" fill="#2f6fb0">${n}</text>`}
function figSzog(kind,a,b){const P=triAng(a,b),[A,B,C]=P,red='#c0392b';let h=angMark(A,B,C,a+'°',34)+angMark(B,C,A,b+'°',34);
  if(kind==='sfAB'){const ua=unit(add(unit(sub(B,A)),unit(sub(C,A)))),ub=unit(add(unit(sub(A,B)),unit(sub(C,B))));
    const t=cr(sub(B,A),ub)/cr(ua,ub),I=add(A,mul(ua,t));h+=segD(A,I)+segD(B,I)+ptLbl(I,'I',0,-12)+angMark(I,A,B,'?',22,red)}
  if(kind==='mAB'){const Ta=footOf(A,B,C),Tb=footOf(B,A,C),d1=sub(Ta,A),d2=sub(Tb,B),t=cr(sub(B,A),d2)/cr(d1,d2),M=add(A,mul(d1,t));
    h+=segD(A,Ta)+segD(B,Tb)+markRight(Ta,unit(sub(C,Ta)),unit(sub(A,Ta)))+markRight(Tb,unit(sub(C,Tb)),unit(sub(B,Tb)))+ptLbl(M,'M',0,-12)+angMark(M,A,B,'?',22,red)}
  if(kind==='mOld'){const T=footOf(A,B,C);h+=segD(A,T)+markRight(T,unit(sub(C,T)),unit(sub(A,T)))+ptLbl(T,'T',10,18)+angMark(A,B,T,'?',58,red)}
  return figTri(P,h)}
function qSzog(){const kind=pk(['sfAB','mAB','mOld']);
  if(kind==='sfAB'){let a,b;do{a=2*ri(15,45);b=2*ri(15,45)}while(a+b>150);const x=180-a/2-b/2;
    return{num:true,fig:figSzog('sfAB',a,b),q:`Egy ABC háromszögben <b>α = ${a}°</b> és <b>β = ${b}°</b>. Az A-nál és a B-nél lévő szögfelező az I pontban metszi egymást. Mekkora az <b>AIB szög</b>?`,ans:x,plain:`AIB szög (α=${a}°, β=${b}°)`,sol:`AIB = 180° − α/2 − β/2 = 180° − ${a/2}° − ${b/2}° = ${x}°.`}}
  if(kind==='mAB'){let a,b,c;do{a=ri(45,80);b=ri(45,80);c=180-a-b}while(c<40||c>85);const x=180-c;
    return{num:true,fig:figSzog('mAB',a,b),q:`Egy hegyesszögű ABC háromszögben <b>α = ${a}°</b> és <b>β = ${b}°</b>. Az A-ból és a B-ből induló magasságvonal az M pontban metszi egymást. Mekkora az <b>AMB szög</b>?`,ans:x,plain:`AMB szög (α=${a}°, β=${b}°)`,sol:`γ = ${c}°, és AMB = 180° − γ = ${x}° (a CA₁MB₁ négyszögben két derékszög van).`}}
  let a,b;do{a=ri(40,80);b=ri(40,80)}while(180-a-b<35||180-a-b>85);const x=90-b;
  return{num:true,fig:figSzog('mOld',a,b),q:`Egy hegyesszögű ABC háromszögben <b>α = ${a}°</b> és <b>β = ${b}°</b>. Mekkora szöget zár be az A csúcsból induló magasságvonal (AT) az <b>AB oldallal</b>?`,ans:x,plain:`magasság és AB szöge (β=${b}°)`,sol:`A magasság talppontjánál derékszög van, így a szög 90° − β = 90° − ${b}° = ${x}°.`}}
let QRECENT=[];   // v1.11l: az utóbbi gyors feladatok – ugyanaz ne jöjjön újra hamar
function genQuick(level,which){
  const f=which||(level===1?'melyik':level===2?pk(['hova','next']):'szog');
  let q;for(let k=0;k<25;k++){q=f==='melyik'?qMelyik():f==='hova'?qHova():f==='next'?qNext():qSzog();if(!QRECENT.includes(q.key||q.plain))break}
  QRECENT.push(q.key||q.plain);QRECENT=QRECENT.slice(-8);
  if(q.opts)q.opts=q.opts.slice().sort(()=>Math.random()-.5);
  return{topic:'nv',kind:'gyors',qf:f,level,quick:q,uid:uid(),done:false,hint:0,fb:null,input:''};
}
/* gyors feladat kirajzolása; onAnswer(r, answerText) */
function quickHTML(t,opts){const q=t.quick;injectCSS();
  return `<div class="gq"><div class="gqtext">${q.q}</div>${q.fig?`<div class="gfig">${q.fig}</div>`:''}
   ${q.opts?`<div class="gopts">${q.opts.map((o,i)=>{const chosen=t.input===o,show=t.done&&!opts.exam;
      return `<button type="button" data-gq="${i}" class="${show?(o===q.ans?'good':chosen?'badx':''):chosen?'sel':''}" ${t.done?'disabled':''}>${esc(o)}</button>`}).join('')}</div>`
    :`<div class="gnum"><input id="gqNum" inputmode="numeric" placeholder="fok" value="${esc(t.input||'')}" ${t.done?'disabled':''}> <b>°</b> ${t.done||opts.exam?'':'<button type="button" class="btn" data-gq="num">Ellenőrzés</button>'}</div>`}</div>`}
function judgeQuick(t,raw){const q=t.quick;
  if(q.num){const v=parseFloat(String(raw).replace(',','.'));if(!isFinite(v))return{status:'invalid',msg:'Írj be egy számot (fokban)!'};
    return Math.abs(v-q.ans)<0.01?{status:'correct'}:{status:'wrong',err:'Hibás szögszámítás',explain:q.sol}}
  return raw===q.ans?{status:'correct'}:{status:'wrong',err:q.errOf(raw)||'Rossz válasz',explain:q.sol}}


/* =====================================================================
   A TERVEZŐK SZIGETE – ideiglenes, kódból rajzolt térkép (2576×1438, mint az Alkimista-sziget képe).
   A Gemini-kép elkészülte után elég a `img`-et a fájlra cserélni, a helyszínek koordinátái maradhatnak.
   ===================================================================== */
const IW3=2576,IH3=1449,P3=(x,y)=>[x/IW3*100,y/IH3*100],MX=x=>IW3-x;
const ISL3_SPOTS={   // v1.11k: Laci Gemini-térképéhez igazítva (Képek/tervezok-sziget.webp, 2576×1449)
  home:{p:P3(1040,1250),lbl:P3(1288,1335),ic:'⚓'},
  alap:{p:P3(585,1035),lbl:P3(585,1300)},
  torony:{p:P3(480,600),lbl:P3(480,860)},
  kert:{p:P3(830,400),lbl:P3(830,175)},
  hid:{p:P3(1288,775),lbl:P3(1288,965)},
  szoros:{p:P3(1288,385),lbl:P3(1288,95)},
  rozsa:{p:P3(1850,390),lbl:P3(2250,250)},
  muhely:{p:P3(2060,680),lbl:P3(2330,560)},
  castle:{p:P3(1985,1035),lbl:P3(1985,1300)}};
const ISL3_ROAD={j1:P3(1085,765),j2:P3(1500,765),j3:P3(640,760)};
const ISL3_EDGES=[['home','alap'],['alap','j3'],['j3','torony'],['torony','kert'],['kert','szoros'],['j3','j1'],['j1','hid'],['hid','j2'],['j2','muhely'],['szoros','rozsa'],['rozsa','muhely'],['muhely','castle']];
function island3SVG(){
  let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const ink='#5b4a32',stone='#efe7d2',grass='#cfe0b0',sea='#3f86b8';
  const lobe='M1206 170 C 900 80, 520 130, 380 380 C 255 600, 300 905, 430 1135 C 560 1335, 900 1365, 1206 1290 Z';
  const lobeR=lobe.replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g,(m,x,y)=>`${MX(+x)} ${y}`);
  let h=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${IW3} ${IH3}"><rect width="${IW3}" height="${IH3}" fill="${sea}"/>`;
  for(let i=0;i<140;i++){const x=R()*IW3,y=R()*IH3;h+=`<path d="M${x.toFixed(0)} ${y.toFixed(0)} q 14 -9 28 0 q 14 9 28 0" fill="none" stroke="#e8f4fb" stroke-width="4" stroke-linecap="round" opacity=".55"/>`}
  for(const L of [lobe,lobeR])h+=`<path d="${L}" fill="#d9c9a0" transform="translate(10 16)" opacity=".5"/><path d="${L}" fill="${stone}" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>`;
  // füves foltok (tükrösen)
  for(const [x,y,rx,ry] of [[560,520,170,120],[820,880,190,110],[520,1000,120,80],[980,560,110,150]])h+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${grass}"/><ellipse cx="${MX(x)}" cy="${y}" rx="${rx}" ry="${ry}" fill="${grass}"/>`;
  // a kövekbe vésett szerkesztési vonalak (körívek, egyenesek)
  for(const [cx,cy,r] of [[640,300,140],[1000,1220,120],[420,760,90]])for(const X of [cx,MX(cx)])h+=`<circle cx="${X}" cy="${cy}" r="${r}" fill="none" stroke="#b9a678" stroke-width="3" stroke-dasharray="14 10" opacity=".8"/>`;
  // utak
  const pt=k=>{const s=ISL3_SPOTS[k]||{p:ISL3_ROAD[k]};const p=s.p||s;return[p[0]/100*IW3,p[1]/100*IH3]};
  for(const [a,b] of ISL3_EDGES){const [x1,y1]=pt(a),[x2,y2]=pt(b);h+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#b49a68" stroke-width="16" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f7f0dc" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 22"/>`}
  // hidak a szoroson
  for(const y of [330,800])h+=`<rect x="1170" y="${y-34}" width="236" height="68" rx="10" fill="#e6dcc2" stroke="${ink}" stroke-width="6"/>`;
  h+=`<circle cx="1288" cy="800" r="58" fill="#d8b25a" stroke="${ink}" stroke-width="6"/><circle cx="1288" cy="800" r="30" fill="none" stroke="${ink}" stroke-width="4"/>`;
  // világítótornyok a szoros két oldalán (tükörképek)
  for(const X of [1150,1426])h+=`<path d="M${X-22} 300 L${X-14} 200 L${X+14} 200 L${X+22} 300 Z" fill="#fff" stroke="${ink}" stroke-width="5"/><rect x="${X-18}" y="182" width="36" height="20" fill="#d8b25a" stroke="${ink}" stroke-width="4"/>`;
  // Körzőtorony
  h+=`<rect x="650" y="600" width="100" height="150" rx="6" fill="#fff" stroke="${ink}" stroke-width="6"/><path d="M640 600 L700 560 L760 600 Z" fill="#c9b07a" stroke="${ink}" stroke-width="5"/>
   <g stroke="#b07d1a" stroke-width="12" stroke-linecap="round"><line x1="700" y1="470" x2="662" y2="568"/><line x1="700" y1="470" x2="738" y2="568"/></g><circle cx="700" cy="466" r="14" fill="#b07d1a"/>`;
  // Alapkövek tere
  for(let i=0;i<9;i++){const x=840+(i%3)*42,y=1010+Math.floor(i/3)*36;h+=`<rect x="${x}" y="${y}" width="38" height="32" rx="4" fill="#fff" stroke="${ink}" stroke-width="3"/>`}
  // Formák kertje
  h+=`<path d="M800 420 l40 -70 l40 70 z" fill="#7fae5c" stroke="${ink}" stroke-width="4"/><rect x="890" y="360" width="60" height="60" fill="#7fae5c" stroke="${ink}" stroke-width="4"/><path d="M760 380 l50 -25 l20 50 l-50 25 z" fill="#7fae5c" stroke="${ink}" stroke-width="4"/>`;
  // Rózsaablak
  h+=`<rect x="1660" y="360" width="112" height="110" fill="#fff" stroke="${ink}" stroke-width="6"/><circle cx="1716" cy="360" r="56" fill="#fff" stroke="${ink}" stroke-width="6"/>`;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;h+=`<line x1="1716" y1="360" x2="${1716+38*Math.cos(a)}" y2="${360+38*Math.sin(a)}" stroke="#2f6fb0" stroke-width="4"/>`}
  h+=`<circle cx="1716" cy="360" r="38" fill="none" stroke="#2f6fb0" stroke-width="5"/>`;
  // Mesterműhely
  h+=`<rect x="1810" y="680" width="140" height="90" fill="#fff" stroke="${ink}" stroke-width="6"/><path d="M1800 680 L1880 630 L1960 680 Z" fill="#c9b07a" stroke="${ink}" stroke-width="5"/><g stroke="${ink}" stroke-width="4"><line x1="1965" y1="770" x2="1965" y2="610"/><line x1="1995" y1="770" x2="1995" y2="610"/><line x1="1965" y1="650" x2="1995" y2="650"/><line x1="1965" y1="700" x2="1995" y2="700"/></g>`;
  // Próbaterem (a Főgonosz vára)
  h+=`<path d="M1610 1110 V1010 H1635 V990 H1660 V1010 H1692 V990 H1717 V1010 H1742 V1110 Z" fill="#fff" stroke="${ink}" stroke-width="6"/><rect x="1662" y="1060" width="28" height="50" rx="14" fill="${ink}"/>`;
  // kikötő: móló és hajó
  h+=`<rect x="1120" y="1240" width="336" height="34" fill="#c9b07a" stroke="${ink}" stroke-width="5"/><path d="M1190 1300 h200 l-30 40 h-140 z" fill="#8a5a33" stroke="${ink}" stroke-width="5"/><line x1="1290" y1="1300" x2="1290" y2="1180" stroke="${ink}" stroke-width="6"/><path d="M1294 1186 L1380 1290 L1294 1290 Z" fill="#fff" stroke="${ink}" stroke-width="4"/>`;
  return h+'</svg>';
}
let ISL3_IMG=null;
const island3=()=>{if(!ISL3_IMG)ISL3_IMG='Képek/tervezok-sziget.webp';   // v1.11k: Gemini-térkép (a kódból rajzolt island3SVG tartalék marad)
  return{W:IW3,H:IH3,spots:ISL3_SPOTS,road:ISL3_ROAD,edges:ISL3_EDGES,img:ISL3_IMG}};

/* =====================================================================
   v1.11p: A SZERKESZTÉS MENETE (Laci kérése) – a diák lépéseiből, a tankönyv stílusában (Geometria I., 13. lecke).
   ★: az app élőben írja · ★★: a megoldás után kitölti a hiányzó részeket · ★★★: sorba rakja a saját lépéseit (+2 hamis mondat)
   ===================================================================== */
const NAME_POOL='PQRSTUVWXYZKLMNDEFGH'.split('');
const azL=n=>/^[AEFILMNORSUXÁÉÍÓÖŐÚÜŰ]/.test(String(n))?'az':'a';   // a betű kiejtése szerint: az F (ef), az M (em) …
const Az=n=>azL(n)==='az'?'Az':'A';
function ptName(g,p){if(!p)return null;const gp=g.gp.find(q=>dist(q,p)<0.6);if(gp&&gp.n)return gp.n;
  for(const [k,v] of Object.entries(g.lbl||{}))if(dist(v,p)<0.6)return k;const m=(g.nm||[]).find(q=>dist(q,p)<0.6);return m?m.n:null}
function targetName(g,pts){if(g.target&&g.target.name)return g.target.name;const d=g.data;if(!d)return '';
  if(d.k==='fm')return 'az AB szakasz felezőmerőlegese';if(d.k==='60')return 'a 60°-os szög szögfelezője';
  if(d.k==='tri'){const s=solutionLine(g,pts);return s&&s.name||''}return ''}
const TK=(k,v)=>`\u0001${k}|${v}\u0002`,TKstrip=x=>x.replace(/\u0001\w\|([^\u0002]*)\u0002/g,'$1');
function menetSteps(g,okLine){const out=[];let prev=rebuildPts({...g,objs:[]});
  g.objs.forEach((o,i)=>{const now=rebuildPts({...g,objs:g.objs.slice(0,i+1)},prev);
    const made=now.filter(p=>!prev.some(q=>dist(p,q)<0.5)).map(p=>ptName(g,p)).filter(Boolean);
    const nm=p=>ptName(g,p)||'?',uses=[],creates=[...made];let raw='';
    if(o.t==='pt'){const n=ptName(g,o.p);if(n)creates.push(n);raw=n?`Felvesszük ${azL(n)} ${n} pontot.`:'Felveszünk egy pontot.'}
    else if(o.t==='c'){const n=nm(o.c),r=cm(o.r);if(n)uses.push(n);raw=`Megrajzoljuk ${azL(n)} ${TK('n',n)} középpontú, ${TK('r',r)} cm sugarú kört.`}
    else if(o.t==='r'){const n=nm(o.p),m=ptName(g,o.q);if(n)uses.push(n);if(m)uses.push(m);raw=`Rajzolunk egy ${TK('n',n)} kezdőpontú félegyenest${m?` ${azL(m)} ${m} ponton át`:''}.`}
    else if(o.t==='s'){const n=nm(o.p),m=nm(o.q);uses.push(n,m);raw=`Megrajzoljuk ${azL(n)} ${TK('n',n)}${TK('n',m)} szakaszt.`}
    else if(o.t==='l'){const n=nm(o.p),m=nm(o.q);uses.push(n,m);raw=`Megrajzoljuk ${azL(n)} ${TK('n',n)} és ${azL(m)} ${TK('n',m)} ponton átmenő egyenest.`}
    const fresh=made.filter(n=>!(o.t==='pt'&&n===ptName(g,o.p)));
    if(fresh.length)raw+=` Így kapjuk ${fresh.map(n=>`${azL(n)} ${n}`).join(' és ')} pontot.`;
    if(i===okLine){const tn=targetName(g,rebuildPts(g));if(tn)raw+=` Ez ${tn}.`}
    out.push({i,raw,txt:TKstrip(raw),uses:uses.filter(Boolean),creates:creates.filter(Boolean),o});prev=now});
  return out}
// ★★: kitöltős mondat – a középpont, a sugár és az egyenes pontjainak helyén üres mező
function menetBlanks(st){let k=0;return st.map(s=>{const keys=[];
  const html=esc(s.raw).replace(/\u0001(\w)\|([^\u0002]*)\u0002/g,(_,kind,v)=>{const id='mb'+(k++);keys.push({id,v,num:kind==='r'});
    return kind==='r'?`<input class="mblank" data-mb="${id}" inputmode="decimal" size="4">`:`<input class="mblank" data-mb="${id}" size="2" maxlength="3" autocapitalize="characters">`});
  return {...s,html,keys}})}
// ★★★: hamis mondatok
function menetFakes(st,g){const f=[],circ=st.filter(s=>s.o.t==='c'),lin=st.filter(s=>s.o.t==='l');
  if(circ.length){const s=pk(circ),r=s.o.r/U,dr=r>2?pk([-1,1]):1,n=ptName(g,s.o.c);f.push({fake:true,txt:`Megrajzoljuk ${azL(n)} ${n} középpontú, ${String(Math.round((r+dr)*10)/10).replace('.',',')} cm sugarú kört.`})}
  const names=[...new Set(st.flatMap(s=>s.creates.concat(s.uses)))];
  if(names.length>=3){for(let k=0;k<20&&f.length<2;k++){const a=pk(names),b=pk(names);if(a===b)continue;
    if(st.some(s=>s.uses.includes(a)&&s.uses.includes(b))||st.some(s=>s.creates.includes(a)&&s.uses.includes(b)||s.creates.includes(b)&&s.uses.includes(a)))continue;const txt=`Megrajzoljuk ${azL(a)} ${a} és ${azL(b)} ${b} ponton átmenő egyenest.`;if(!f.some(x=>x.txt===txt))f.push({fake:true,txt})}}
  while(f.length<2&&names.length){const a=pk(names);f.push({fake:true,txt:`Megrajzoljuk ${azL(a)} ${a} középpontú, ${pk(['1','1,5','10'])} cm sugarú kört.`})}
  return f.slice(0,2)}
function menetOrderOk(st,order,given){const have=new Set(given);
  for(const i of order){const s=st[i];if(!s||s.fake)return{ok:false,msg:'Van a listádban olyan lépés, amit nem csináltál meg – két hamis mondat is van a dobozban!'};
    const miss=s.uses.filter(n=>!have.has(n));if(miss.length)return{ok:false,msg:`Ez a lépés még nem jöhet: „${s.txt}” – ${miss.map(n=>`${azL(n)} ${n}`).join(', ')} pont ekkor még nincs meg.`};s.creates.forEach(n=>have.add(n))}
  const real=st.map((s,i)=>i).filter(i=>!st[i].fake),left=real.filter(i=>!order.includes(i));
  if(left.length)return{ok:false,msg:`Még ${left.length} lépés hiányzik a leírásodból.`};return{ok:true}}
/* A menet doboza. mode: 'live' | 'fill' | 'order'. t.men tárolja az állapotot; onDone(): ha a kitöltés/sorrend jó */
function Menete(el,t,opts){injectCSS();const g=t.g,mode=opts.mode;t.men=t.men||{};const M=t.men;
  const st=menetSteps(g,t.okLine!=null?t.okLine:-1);
  if(mode==='live'){el.innerHTML=st.length?`<div class="menet"><h4>📝 A szerkesztés menete</h4><ol>${st.map(s=>`<li>${esc(s.txt)}</li>`).join('')}</ol></div>`:'';return}
  if(mode==='fill'){const bl=menetBlanks(st);M.vals=M.vals||{};
    el.innerHTML=`<div class="menet"><h4>📝 A szerkesztés menete – egészítsd ki!</h4><p class="tiny">Nézd meg a rajzodat: melyik pont körül, mekkora sugárral, melyik pontokon át? ${M.ok?'':'(+ bónusz, ha hibátlan)'}</p><ol>${bl.map(s=>`<li>${s.html}</li>`).join('')}</ol>
      ${M.ok?'<p class="gmsg ok">✔ Hibátlan leírás!</p>':`<button type="button" class="btn" data-men="check">Ellenőrzöm</button> <span class="gmsg mmsg"></span>`}</div>`;
    const keys=bl.flatMap(s=>s.keys);el.querySelectorAll('[data-mb]').forEach(inp=>{const k=keys.find(x=>x.id===inp.dataset.mb);inp.value=M.vals[k.id]||'';if(M.ok){inp.value=k.v;inp.disabled=true}
      inp.addEventListener('input',()=>{M.vals[k.id]=inp.value;inp.classList.remove('bad')})});
    const btn=el.querySelector('[data-men=check]');if(btn)btn.addEventListener('click',()=>{let bad=0;
      el.querySelectorAll('[data-mb]').forEach(inp=>{const k=keys.find(x=>x.id===inp.dataset.mb),v=String(inp.value||'').trim().replace('.',',');
        const ok=k.num?Math.abs(parseFloat(v.replace(',','.'))-parseFloat(String(k.v).replace(',','.')))<0.051:v.toUpperCase()===String(k.v).toUpperCase();inp.classList.toggle('bad',!ok);if(!ok)bad++});
      if(bad){el.querySelector('.mmsg').className='gmsg mmsg bad';el.querySelector('.mmsg').textContent=`${bad} helyen nem stimmel – nézd meg a rajzon!`;M.tries=(M.tries||0)+1;return}
      M.ok=true;Menete(el,t,opts);opts.onDone&&opts.onDone(M.tries||0)});
    return}
  // order
  if(!M.pool){const fk=menetFakes(st,g);M.items=[...st.map(s=>({txt:s.txt})),...fk];M.pool=M.items.map((x,i)=>i).sort(()=>Math.random()-.5);M.list=[]}
  const all=[...st,...M.items.slice(st.length).map(x=>({...x,uses:[],creates:[]}))];
  const given=[...g.gp.map(p=>p.n).filter(Boolean)];
  el.innerHTML=`<div class="menet"><h4>📝 A szerkesztés menete – rakd sorba a lépéseidet!</h4><p class="tiny">Koppints a mondatokra a helyes sorrendben. Vigyázz: két mondat nem a te szerkesztésedből való. ${M.ok?'':'(+ bónusz, ha jó)'}</p>
    <ol class="mlist">${M.list.map(i=>`<li><button type="button" class="mitem in" data-mo="${i}" ${M.ok?'disabled':''}>${esc(M.items[i].txt)}</button></li>`).join('')||'<li class="tiny" style="list-style:none;opacity:.7">(még üres)</li>'}</ol>
    ${M.ok?'<p class="gmsg ok">✔ Pontos leírás!</p>':`<div class="mpool">${M.pool.filter(i=>!M.list.includes(i)).map(i=>`<button type="button" class="mitem" data-mo="${i}">${esc(M.items[i].txt)}</button>`).join('')}</div>
    <button type="button" class="btn" data-men="check">Ellenőrzöm</button> <span class="gmsg mmsg"></span>`}</div>`;
  el.querySelectorAll('[data-mo]').forEach(b=>b.addEventListener('click',()=>{if(M.ok)return;const i=+b.dataset.mo;M.list=M.list.includes(i)?M.list.filter(x=>x!==i):[...M.list,i];Menete(el,t,opts)}));
  const btn=el.querySelector('[data-men=check]');if(btn)btn.addEventListener('click',()=>{const r=menetOrderOk(all,M.list,given);
    if(!r.ok){const m=el.querySelector('.mmsg');m.className='gmsg mmsg bad';m.textContent=r.msg;M.tries=(M.tries||0)+1;return}
    M.ok=true;Menete(el,t,opts);opts.onDone&&opts.onDone(M.tries||0)})}

window.GEO={Menete,menetSteps,island3,W,H,U,DIRS,genAsztal,genQuick,Board,evaluate,quickHTML,judgeQuick,rebuildPts,lineVerdict,solutionLine,triLines,hintFor,cm,
  _test:{inter,cc,same,findTri,rebuildPts,lineVerdict,hintFor,quant,dist,sub,unit,cr,mul,add,onObj,triLines}};
})();
