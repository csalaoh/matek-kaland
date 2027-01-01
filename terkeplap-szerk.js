/* TÉRKÉPLAPOK A SZERKESZTÉSEKHEZ (Laci, 2027. jan. 1.) – nyolc lap adatai, ábrái és füzetes feladatai.
   Önálló modul: a telefonos lap, az A4-es lap és később a játék is ezt használja (böngészőben TLS, node-ban module.exports).
   Minden metszéspontot a kód számol; az azonos színű (k) körök sugara azonos. Egység: cm, az y tengely felfelé mutat. */
(function(G){
const P=(x,y)=>({x,y}),sub=(a,b)=>P(a.x-b.x,a.y-b.y),add=(a,b)=>P(a.x+b.x,a.y+b.y),mul=(a,t)=>P(a.x*t,a.y*t),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 unit=a=>mul(a,1/Math.hypot(a.x,a.y)),pol=(c,r,d)=>P(c.x+r*Math.cos(d*Math.PI/180),c.y+r*Math.sin(d*Math.PI/180)),dirOf=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
/* két kör metszéspontjai: az a→b iránytól balra eső az első */
function cc(a,ra,b,rb){const d=dist(a,b),x=(ra*ra-rb*rb+d*d)/(2*d),h2=ra*ra-x*x;if(h2<0)throw Error('a két kör nem metszi egymást');
  const h=Math.sqrt(h2),u=unit(sub(b,a)),m=add(a,mul(u,x)),n=P(-u.y*h,u.x*h);return[add(m,n),sub(m,n)]}
/* egyenes (a,b) és kör: a→b irányban előbb a hátsó, aztán az elülső pont */
function lc(a,b,c,r){const u=unit(sub(b,a)),t=(c.x-a.x)*u.x+(c.y-a.y)*u.y,f=add(a,mul(u,t)),h2=r*r-dist(f,c)**2;if(h2<0)throw Error('a kör nem éri el az egyenest');const h=Math.sqrt(h2);return[sub(f,mul(u,h)),add(f,mul(u,h))]}
function ll(a,b,c,d){const r=sub(b,a),s=sub(d,c),t=((c.x-a.x)*s.y-(c.y-a.y)*s.x)/(r.x*s.y-r.y*s.x);return add(a,mul(r,t))}
const foot=(p,a,b)=>{const u=unit(sub(b,a));return add(a,mul(u,(p.x-a.x)*u.x+(p.y-a.y)*u.y))};
const angle=(p,v,q)=>{const a=sub(p,v),b=sub(q,v);return Math.acos(Math.max(-1,Math.min(1,(a.x*b.x+a.y*b.y)/(Math.hypot(a.x,a.y)*Math.hypot(b.x,b.y)))))*180/Math.PI};

/* rajzelemek */
const pt=(n,d=90)=>({t:'p',n,d}),seg=(a,b,o)=>({t:'s',a,b,...o}),ray=(a,b,len,o)=>({t:'r',a,b,len,...o}),line=(a,b,e1,e2,o)=>({t:'l',a,b,e1,e2,...o}),
 circ=(c,r,k,...at)=>({t:'c',c,r,k,at}),ang=(v,p,q,txt,r)=>({t:'a',v,p,q,txt,r}),sq=(v,p,q)=>({t:'q',v,p,q}),len=(a,b,txt,d)=>({t:'t',a,b,txt,d}),name=(at,txt,dx=0,dy=0)=>({t:'n',at,txt,dx,dy});
const RES={res:1},EXT={ext:1};

/* ---- szögek: minden lépés ugyanazzal az r nyílással megy ---- */
function szog(al){
  const r=3,A=P(0,0),p=P(r,0),X=P(1,0),Q=cc(A,r,p,r)[0],R=al>60&&al!==90&&al!==45||al===90||al===45?cc(A,r,Q,r)[0]:null,pts={A,P:p,X,Q};
  const s=[['Húzz egy félegyenest, a kezdőpontja legyen <b>A</b>. Ez a szög egyik szára.',[ray('A','X',5.2),pt('A',-90)]],
   ['Kör <b>A</b> körül, bármekkora nyílással. A félegyenesen megkapod a <b>P</b> pontot.',[circ('A',r,1,'P',pol(A,r,al===180?180:al>60||al===45?128:72)),pt('P',-60)]],
   ['A nyílás marad! Kör <b>P</b> körül: az első körön megkapod a <b>Q</b> pontot.',[circ('P',r,1,'Q'),pt('Q',al===60?165:al===30?100:45)]]];
  let why='Az A, a P és a Q egyenlő távol van egymástól, ezért APQ szabályos háromszög: minden szöge 60°.',box=[-.9,-1,5.6,5.4];
  const kezd=`APQ szabályos háromszög, ezért az A-nál lévő szöge 60°. `;
  if(al===60){s.push(['Félegyenes <b>A</b>-ból <b>Q</b>-n át. Kész a 60°.',[ray('A','Q',5.2,RES),ang('A','P','Q','60°')]]);pts.Z=Q;box=[-.9,-1,5.6,5]}
  if(al===30){pts.K=cc(p,r,Q,r)[1].x>1?cc(p,r,Q,r)[1]:cc(p,r,Q,r)[0];
    s.push(['Kör <b>Q</b> körül is, ugyanezzel a nyílással. A <b>P</b> körüli kört az új <b>K</b> pontban metszi.',[circ('Q',r,1,'K'),{t:'x',c:'P',k:1,at:['K']},pt('K',75)]],['Félegyenes <b>A</b>-ból <b>K</b>-n át: a 60° felezője. Kész a 30°.',[ray('A','K',6,RES),ang('A','P','K','30°',1.5)]]);
    pts.Z=pts.K;box=[-.9,-1,5.9,4.6];why=kezd+'K egyforma távol van P-től és Q-tól, ezért AK a 60° szögfelezője: 60° : 2 = 30°.'}
  if(al>60||al===45){pts.R=R;s.push(['Kör <b>Q</b> körül, még mindig ugyanakkora: az első körön megkapod az <b>R</b> pontot.',[circ('Q',r,1,'R'),pt('R',al===120?190:al===180?110:150)]])}
  if(al===120){s.push(['Félegyenes <b>A</b>-ból <b>R</b>-en át. Kész a 120°.',[ray('A','R',5,RES),ang('A','P','R','120°')]]);pts.Z=R;box=[-3.2,-1,5.6,4.9];why='Kétszer mértél fel 60°-ot egymás mellé: PAQ és QAR is 60°, együtt 120°.'}
  if(al===180){pts.S=cc(A,r,R,r)[0];s.push(['Kör <b>R</b> körül, ugyanakkora: megkapod az <b>S</b> pontot.',[circ('R',r,1,'S'),pt('S',-110)]],['Félegyenes <b>A</b>-ból <b>S</b>-en át. Egyenesbe esik az első szárral: ez a 180°.',[ray('A','S',4.2,RES),ang('A','P','S','180°')]]);
    pts.Z=pts.S;box=[-4.5,-1,5.5,3.9];why='Háromszor 60° egymás mellett: 3 · 60° = 180°, vagyis egyenesszög. Ha S nincs rajta az első szár egyenesén, valahol elmozdult a körző.'}
  if(al===90||al===45){const K=cc(Q,r,R,r).sort((a,b)=>b.y-a.y)[0];pts.K=K;
    s.push(['Kör <b>R</b> körül is ugyanakkora. A <b>Q</b> körüli kört a <b>K</b> pontban metszi.',[circ('R',r,1,'K'),{t:'x',c:'Q',k:1,at:['K']},pt('K',al===90?20:160)]],
     [`Félegyenes <b>A</b>-ból <b>K</b>-n át. ${al===90?'Kész a 90°.':'Ez 90°, és az első körön megkapod az <b>M</b> pontot.'}`,al===90?[ray('A','K',6,RES),sq('A','P','K')]:[ray('A','K',5.9),pt('M',35)]]);
    pts.Z=K;box=[-2.6,-1,5.6,6.2];why='Q a 60°-nál, R a 120°-nál van. AK a kettő közötti szöget felezi: 60° + 30° = 90°.';
    if(al===45){pts.M=P(0,r);const N=cc(p,r,pts.M,r).sort((a,b)=>b.x-a.x)[0];pts.N=N;
      s.push(['Kör <b>P</b> és <b>M</b> körül, a nyílás még mindig ugyanaz. Az új metszéspont az <b>N</b>.',[circ('M',r,1,'N'),{t:'x',c:'P',k:1,at:['N']},pt('N',75)]],['Félegyenes <b>A</b>-ból <b>N</b>-en át: a 90° felezője. Kész a 45°.',[ray('A','N',5.9,RES),ang('A','P','N','45°',1.3)]]);
      pts.Z=N;why='Előbb 90°-ot szerkesztesz, aztán megfelezed: N egyforma távol van P-től és M-től, ezért AN szögfelező.'}}
  return{n:al+'°',pts,box,s,why,al}}

/* ---- merőleges a pontban ---- */
function pontban(veg){const p=P(0,0),pts={P:p,A:P(-3.6,0),B:P(veg?3:3.6,0)};[pts.Q,pts.R]=lc(pts.A,pts.B,p,1.8);pts.S=cc(pts.Q,2.9,pts.R,2.9)[0];
  const s=[veg?['A <b>P</b> a szakasz vége. Előbb hosszabbítsd meg a szakaszt P-n túl.',[seg('A','P'),pt('A',-90),pt('P',-90),line('P','B',0,0,EXT)]]:['Adott az <b>e</b> egyenes és rajta a <b>P</b> pont.',[line('A','B',0,0),name('B','e',-.15,.35),pt('P',-90)]],
   ['Kör <b>P</b> körül: az egyenest a <b>Q</b> és az <b>R</b> pontban metszi.',[circ('P',1.8,1,'Q','R'),pt('Q',-90),pt('R',-90)]],
   ['Nyisd nagyobbra a körzőt! Kör <b>Q</b> körül és <b>R</b> körül, egyforma nyílással. A metszéspont az <b>S</b>.',[circ('Q',2.9,2,'S'),circ('R',2.9,2,'S'),pt('S',20)]],
   ['Egyenes <b>P</b>-n és <b>S</b>-en át. Ez merőleges '+(veg?'a szakaszra.':'az <b>e</b> egyenesre.'),[line('P','S',.7,1,RES),sq('P','R','S')]]];
  return{n:veg?'A szakasz végpontja':'Az egyenes vagy szakasz belső pontja',pts,box:[-4,-1.2,4,3.7],s,why:'P a QR szakasz felezőpontja, S pedig egyforma távol van Q-tól és R-től. Ezért PS a QR felezőmerőlegese.'}}

function magassag(tompa){const pts=tompa?{A:P(0,0),B:P(3.4,0),C:P(4.9,3.2)}:{A:P(0,0),B:P(6.4,0),C:P(2.7,4)},r=tompa?3.9:4.5;const{A,B,C}=pts;
  [pts.Q,pts.R]=lc(A,B,C,r);const r2=tompa?3:2.9;pts.S=cc(pts.Q,r2,pts.R,r2)[1];pts.T=foot(C,A,B);
  const tri=[seg('A','B'),seg('B','C'),seg('C','A'),pt('A',tompa?-90:-120),pt('B',tompa?-65:-60),pt('C',90)];
  const s=[tompa?['Adott a háromszög. A <b>C</b> „túllóg” az AB oldalon, ezért <b>hosszabbítsd meg az AB oldalt</b>.',[...tri,line('A','B',.6,4.2,EXT)]]:['Adott az ABC háromszög. A <b>C</b> csúcsból induló magasságot keresed.',tri],
   ['Kör <b>C</b> körül, akkora, hogy az AB egyenesét kétszer messe: <b>Q</b> és <b>R</b>.',[circ('C',r,1,'Q','R'),pt('Q',tompa?-115:-90),pt('R',-90)]],
   ['Kör <b>Q</b> és <b>R</b> körül, egyforma nyílással. A metszéspont az <b>S</b>.',[circ('Q',r2,2,'S'),circ('R',r2,2,'S'),pt('S',-20)]],
   ['Egyenes <b>C</b>-n és <b>S</b>-en át: ez a magasságvonal. Az AB egyenesét a <b>T</b> talppontban metszi. A magasság a <b>CT</b> szakasz.'+(tompa?' Itt T a háromszögön kívül van, és ez így jó.':''),[line('C','S',.5,.6),pt('T',-45),sq('T',tompa?'R':'B','C'),seg('C','T',RES)]]];
  return{n:tompa?'Tompaszögű':'Hegyesszögű',pts,box:tompa?[-.9,-2.9,8,4.1]:[-.8,-2.6,7.2,4.9],s,why:'C is és S is egyforma távol van Q-tól és R-től, ezért CS a QR felezőmerőlegese, tehát merőleges az AB egyenesére.'}}

function hsz(k){const A=P(0,0);
  if(k==='ooo'){const B=P(6,0),C=cc(A,5,B,4)[0];return{n:'3 oldal',ad:'a = 4 cm, b = 5 cm, c = 6 cm',pts:{A,B,C,X:P(1,0)},box:[-.9,-1.1,7.3,4.6],
    s:[['Mérd fel a <b>c = AB = 6 cm</b> oldalt.',[seg('A','B'),pt('A',-110),pt('B',-70),len('A','B','c = 6 cm',-1)]],['Kör <b>A</b> körül <b>b = 5 cm</b> nyílással. A C valahol ezen van.',[circ('A',5,1,'C')]],
     ['Kör <b>B</b> körül <b>a = 4 cm</b> nyílással. A két kör metszéspontja a <b>C</b>.',[circ('B',4,2,'C'),pt('C',90)]],['Kösd össze <b>C</b>-t <b>A</b>-val és <b>B</b>-vel.',[seg('A','C',RES),seg('B','C',RES),seg('A','B',RES),len('A','C','b',1),len('B','C','a',-1)]]],
    why:'A C pont 5 cm-re van A-tól és 4 cm-re B-től. Ilyen pont csak a két kör metszéspontja lehet. Akkor van háromszög, ha a két rövidebb oldal összege nagyobb a leghosszabbnál: 4 + 5 > 6.'}}
  const r=1.7,p=P(r,0),B=P(6,0),q=cc(A,r,p,r)[0],hat=[circ('A',r,1,'P','Q'),circ('P',r,1,'Q')];
  if(k==='osz'){const C=pol(A,4,60);return{n:'2 oldal és a közbezárt szög',ad:'b = 4 cm, c = 6 cm, α = 60°',pts:{A,B,C,P:p,Q:q},box:[-.9,-1.1,6.9,4.6],
    s:[['Mérd fel a <b>c = AB = 6 cm</b> oldalt.',[seg('A','B'),pt('A',-110),pt('B',-70),len('A','B','c = 6 cm',-1)]],['Szerkessz <b>A</b>-nál 60°-os szöget.',[...hat,ray('A','Q',4.9),ang('A','P','Q','60°',.95)]],
     ['Kör <b>A</b> körül <b>b = 4 cm</b> nyílással: a szög másik szárán megkapod a <b>C</b> csúcsot.',[circ('A',4,2,'C'),pt('C',150)]],['Kösd össze <b>B</b>-t és <b>C</b>-t.',[seg('B','C',RES),seg('A','B',RES),seg('A','C',RES),len('A','C','b = 4 cm',2.3)]]],
    why:'Az α szög a b és a c oldal között van. Ha az egyik szárára c-t, a másikra b-t mérsz, mindhárom csúcs a helyén van.'}}
  const p2=P(6-r,0),q2=cc(p2,r,B,r)[0],k2=cc(p2,r,q2,r).sort((a,b)=>a.x-b.x)[0],C=ll(A,q,B,k2);
  return{n:'1 oldal és a rajta fekvő 2 szög',ad:'c = 6 cm, α = 60°, β = 30°',pts:{A,B,C,P:p,Q:q,P2:p2,Q2:q2,K:k2},box:[-.9,-1.1,6.9,3.9],
    s:[['Mérd fel a <b>c = AB = 6 cm</b> oldalt.',[seg('A','B'),pt('A',-110),pt('B',-70),len('A','B','c = 6 cm',-1)]],['Szerkessz <b>A</b>-nál 60°-os szöget.',[...hat,ray('A','Q',4.1),ang('A','P','Q','60°',.95)]],
     ['Szerkessz <b>B</b>-nél 30°-os szöget: előbb 60°, aztán megfelezed.',[circ('B',r,1,'P2','Q2'),circ('P2',r,1,'Q2','K'),circ('Q2',r,1,'K'),ray('B','K',6),ang('B','A','K','30°',1.25)]],['A két szár metszéspontja a <b>C</b> csúcs.',[pt('C',90),seg('A','B',RES),seg('B','C',RES),seg('A','C',RES)]]],
    why:'A két szög kijelöli, merre indul A-ból és B-ből a másik két oldal. Ahol találkoznak, ott a C. Próba: a harmadik szög 180° − 60° − 30° = 90°.'}}

const E={KUR:['Kurtakezű','kurtakorzos-torpe'],FEL:['FeleMás','kancsal-kuklopsz'],SZP:['A Szakasz Foglya','szakaszfogoly-pok'],NVL:['Alakváltó','vonalcserelo-kameleon']};
const MAPS=[
{id:'szakasz',cim:'Adott hosszúságú szakasz',video:[328,'Csak adatokból: szakasz'],kulcs:'<b>A körző megjegyzi a hosszt.</b> Beállítod rajta a távolságot, és átviszed oda, ahova kell.',
 v:[(()=>{const pts={A:P(0,0),X:P(1,0),B:P(5,0),U:P(0,2),V:P(5,2)};return{n:'Megadott hossz',ad:'AB = 5 cm',pts,box:[-.9,-1,7.2,3.1],s:[
   ['Húzz egy félegyenest, a kezdőpontja legyen <b>A</b>.',[ray('A','X',6.9),pt('A',-90)]],['Nyisd a körzőt a vonalzón <b>5 cm</b>-re. A hegye a 0-ra kerüljön, ne a vonalzó szélére!',[{t:'v',at:'U',n:6},{t:'o',a:'U',b:'V'}]],
   ['Kör <b>A</b> körül ezzel a nyílással. A félegyenesen megkapod a <b>B</b> pontot.',[circ('A',5,1,'B'),pt('B',-60)]],['Az <b>AB</b> szakasz pontosan 5 cm.',[seg('A','B',RES),len('A','B','5 cm',-1)]]],
   why:'A kör minden pontja 5 cm-re van A-tól. A félegyenes egyetlen ilyen pontja a B.'}})(),
  (()=>{const pts={C:P(.6,1.7),D:P(4.9,2.6),A:P(0,0),X:P(1,0)},r=dist(pts.C,pts.D);pts.B=P(r,0);return{n:'Szakasz másolása',ad:'adott a CD szakasz',pts,box:[-.9,-1,6.6,3.3],s:[
   ['Adott a <b>CD</b> szakasz. Húzz egy félegyenest, a kezdőpontja legyen <b>A</b>.',[seg('C','D'),pt('C',160),pt('D',20),ray('A','X',6.3),pt('A',-90)]],['A körző hegye <b>C</b>-be, a ceruza <b>D</b>-be. Így a nyílás éppen CD.',[{t:'o',a:'C',b:'D'}]],
   ['Ne állítsd el! Kör <b>A</b> körül. A félegyenesen megkapod a <b>B</b> pontot.',[circ('A',r,1,'B'),pt('B',-60)]],['<b>AB = CD</b>, mérés és számolás nélkül.',[seg('A','B',RES)]]],
   why:'A nyílás végig ugyanaz maradt, ezért B éppen olyan messze van A-tól, mint D a C-től.'}})()],
 h:[['FEL','Felmérés után elállítod a körzőt.','A nyílás a két lépés között nem változhat. Ha elmozdult, mérd fel újra.'],[null,'A vonalzó szélétől mérsz.','A mérés a 0-tól indul, és sok vonalzón az nem a vonalzó széle.']]},
{id:'szog',cim:'Nevezetes szögek',video:[368,'Háromszög és 60°'],kulcs:'<b>Mindegyik a 60°-ból indul.</b> Többször felméred, vagy megfelezed. A körzőt közben el sem kell állítanod.',
 v:[60,30,90,45,120,180].map(szog),
 h:[['FEL','Menet közben elállítod a körzőt.','A 60° csak akkor jön ki, ha az A és a P körüli kör egyforma.'],['NVL','A 45°-ot a 60°-ból felezed.','A 60° fele 30°. A 45° a 90° fele, tehát előbb a 90° kell.']]},
{id:'felezomeroleges',cim:'Szakasz felezőmerőlegese',video:[165.8,'Felezőmerőleges'],kulcs:'<b>Két egyforma kör a két végpontból.</b> A két metszéspontjukon átmenő egyenes felezi a szakaszt, és merőleges rá.',
 v:[(()=>{const A=P(-3,0),B=P(3,0),[p,q]=cc(A,3.9,B,3.9);return{n:'',sepArcs:1,pts:{A,B,P:p,Q:q,F:ll(A,B,p,q)},box:[-3.9,-3.5,3.9,3.5],s:[
  ['Kör <b>A</b> körül, a szakasz felénél <b>nagyobb</b> nyílással.',[seg('A','B'),pt('A',180),pt('B',0),circ('A',3.9,1,p,q)]],['Kör <b>B</b> körül, <b>ugyanakkora</b> nyílással. A két kör a <b>P</b> és a <b>Q</b> pontban metszi egymást.',[circ('B',3.9,1,p,q),pt('P',0),pt('Q',0)]],
  ['Egyenes <b>P</b>-n és <b>Q</b>-n át. Ez a felezőmerőleges, az <b>F</b> pedig a szakasz felezőpontja.',[line('P','Q',.45,.45,RES),pt('F',-45),sq('F','B','P')]]],
  why:'P egyforma távol van A-tól és B-től, Q is. A felezőmerőleges minden pontja ilyen, ezért P-n és Q-n át éppen az húzható.'}})()],
 h:[['KUR','A nyílás nem nagyobb a szakasz felénél.','A két kör nem metszi egymást. 6 cm-es szakasznál több mint 3 cm kell.'],['FEL','A két kör nem egyforma.','Az egyenes merőleges lesz, de nem a szakasz közepén megy át.']]},
{id:'meroleges-kulso',cim:'Merőleges külső pontból',video:[253.1,'Merőleges egyenes'],kulcs:'<b>A P körüli kör kijelöl az egyenesen két pontot.</b> Ezek felezőmerőlegese átmegy P-n, és merőleges az egyenesre.',
 v:[(()=>{const pts={P:P(0,2.4),A:P(-3.8,0),B:P(3.8,0)};[pts.Q,pts.R]=lc(pts.A,pts.B,pts.P,3.3);pts.S=cc(pts.Q,2.9,pts.R,2.9)[1];pts.T=P(0,0);return{n:'',pts,box:[-4,-2.7,4,3.3],s:[
  ['Adott az <b>e</b> egyenes, és rajta kívül a <b>P</b> pont.',[line('A','B',0,0),name('B','e',-.15,.35),pt('P',20)]],['Kör <b>P</b> körül, akkora, hogy az egyenest kétszer messe: <b>Q</b> és <b>R</b>.',[circ('P',3.3,1,'Q','R'),pt('Q',115),pt('R',65)]],
  ['Kör <b>Q</b> és <b>R</b> körül, egyforma nyílással. Az egyenes túloldalán a metszéspont az <b>S</b>.',[circ('Q',2.9,2,'S'),circ('R',2.9,2,'S'),pt('S',-15)]],['Egyenes <b>P</b>-n és <b>S</b>-en át. Merőleges az <b>e</b>-re, a talppontja <b>T</b>.',[line('P','S',.6,.6,RES),pt('T',45),sq('T','Q','P')]]],
  why:'P egyforma távol van Q-tól és R-től, S is. Ezért PS a QR szakasz felezőmerőlegese. A PT hossza a P pont távolsága az egyenestől.'}})()],
 h:[['KUR','A P körüli kör nem éri el az egyenest.','Nyisd nagyobbra, hogy két metszéspont legyen, ne egy és ne nulla.'],['FEL','A Q és az R körüli kör nem egyforma.','Az S félrecsúszik, és az egyenes ferde lesz.']]},
{id:'meroleges-pontban',cim:'Merőleges az egyenes egy pontjában',video:[253.1,'Merőleges egyenes'],kulcs:'<b>A P pontot tedd egy szakasz közepére.</b> Mérj fel P-től jobbra és balra ugyanannyit, aztán jöhet a felezőmerőleges.',
 v:[pontban(false),pontban(true)],
 h:[['SZP','A végpontnál megállsz, mert „ott vége a szakasznak”.','Hosszabbítsd meg! A P mindkét oldalára kell egy-egy pont.'],['KUR','A Q és R körüli kör nem nagyobb, mint PQ.','Ha éppen akkora, a két kör csak P-ben ér össze. Nyisd nagyobbra!']]},
{id:'magassag',cim:'A háromszög magassága',video:[289.5,'Szerkesztés háromszögben'],kulcs:'<b>Merőleges a csúcsból a szemközti oldal egyenesére.</b> Ugyanaz, mint a merőleges külső pontból: a külső pont most a csúcs.',
 v:[magassag(false),magassag(true)],
 h:[['SZP','Tompaszögű háromszögben az oldalon keresed a talppontot.','A magasság az oldal egyenesére merőleges. Hosszabbítsd meg az oldalt!'],['NVL','A csúcsot az oldal felezőpontjával kötöd össze.','Az a súlyvonal. A magasságnál a derékszög számít, nem a felezőpont.']]},
{id:'szogfelezo',cim:'A háromszög szögfelezője',video:[220.7,'Szögfelező'],kulcs:'<b>Kör a csúcs körül, majd két egyforma kör a két szárról.</b> A metszéspontjukat kötöd össze a csúccsal.',
 v:[(()=>{const pts={A:P(0,0),B:P(6.4,0),C:P(2.6,4.5)},{A,B,C}=pts;pts.P=pol(A,2.5,0);pts.Q=pol(A,2.5,dirOf(A,C));pts.R=cc(pts.P,2,pts.Q,2).sort((a,b)=>b.x-a.x)[0];pts.D=ll(A,pts.R,B,C);return{n:'',pts,box:[-.9,-1,7.2,5.3],s:[
  ['Adott az ABC háromszög. Az <b>A</b> csúcsnál lévő szöget felezed.',[seg('A','B'),seg('B','C'),seg('C','A'),pt('A',-120),pt('B',-60),pt('C',90)]],['Kör <b>A</b> körül: a két oldalon megkapod a <b>P</b> és a <b>Q</b> pontot.',[circ('A',2.5,1,'P','Q'),pt('P',-90),pt('Q',150)]],
  ['Kör <b>P</b> és <b>Q</b> körül, egyforma nyílással. A metszéspont az <b>R</b>.',[circ('P',2,2,'R'),circ('Q',2,2,'R'),pt('R',100)]],['Félegyenes <b>A</b>-ból <b>R</b>-en át. Ez a szögfelező, a szemközti oldalt a <b>D</b> pontban metszi.',[ray('A','D',6.2,RES),pt('D',-5),{t:'h',v:'A',p:'P',q:'R',q2:'Q',r:1}]]],
  why:'P és Q egyforma távol van A-tól, R pedig egyforma távol van P-től és Q-tól. Az ábra tükrös az AR egyenesre, ezért a két fél szög egyenlő.'}})()],
 h:[['FEL','A P és a Q körüli kör nem egyforma.','Az R az egyik szárhoz közelebb kerül, a két szög nem lesz egyenlő.'],['NVL','A szemközti oldal felezőpontjába húzod.','A szögfelező a szöget felezi, nem az oldalt. A D általában nem felezőpont.']]},
{id:'haromszog',cim:'Háromszög szerkesztése',video:[368,'Háromszög és 60°'],kulcs:'<b>Előbb vázlat, aztán körző.</b> Rajzolj szabadkézzel egy háromszöget, írd rá a betűket, és jelöld meg, mi adott.',
 v:['ooo','osz','szosz'].map(hsz),
 h:[['KUR','Két oldal együtt sem éri el a harmadikat.','2 cm, 3 cm, 6 cm: a két kör nem találkozik, mert 2 + 3 < 6. Ilyen háromszög nincs.'],['NVL','Felcseréled az a és a b oldalt.','Az a oldal az A csúccsal szemben van, tehát B körül kell felmérni.']]}];

/* ---- ábra: az első `n` lépés; az utolsó lépés elemei erősebbek ---- */
const nb=t=>t.replace(/(<\/b>|[A-Z]|°|cm)-(?=[a-záéíóöőúüű])/g,'$1-\u2060').replace(/ (=|cm)(?= |\b|<|,|$)/g,'\u00a0$1').replace(/= /g,'=\u00a0');
MAPS.forEach(m=>{m.kulcs=nb(m.kulcs);m.h.forEach(h=>{h[1]=nb(h[1]);h[2]=nb(h[2])});m.v.forEach(v=>{v.why=nb(v.why);v.s.forEach(x=>{x[0]=nb(x[0])})})});
const COL={1:'#0072B2',2:'#C65102'},INK='#2b2218',RC='#a3261b';
function figure(v,n,o={}){
  n=n==null?v.s.length:n;const [x0,y0,x1,y1]=v.box,S=50,W=(x1-x0)*S,H=(y1-y0)*S,u=W/340*(o.scale||1),X=p=>(p.x-x0)*S,Y=p=>(y1-p.y)*S,f=z=>z.toFixed(1),g=a=>typeof a==='string'?v.pts[a]:a;
  const L=(a,b,c,w,ex='')=>`<line x1="${f(X(a))}" y1="${f(Y(a))}" x2="${f(X(b))}" y2="${f(Y(b))}" stroke="${c}" stroke-width="${f(w*u)}" stroke-linecap="round"${ex}/>`;
  const arc=(c,r,a,b,col,w,ex='')=>{const p=pol(c,r,a),q=pol(c,r,b);return`<path d="M${f(X(p))} ${f(Y(p))}A${f(r*S)} ${f(r*S)} 0 ${b-a>180?1:0} 0 ${f(X(q))} ${f(Y(q))}" fill="none" stroke="${col}" stroke-width="${f(w*u)}" stroke-linecap="round"${ex}/>`};
  const T=(x,y,t,c,fs,ex='')=>`<text x="${f(x)}" y="${f(y+fs*u*.34)}" font-size="${f(fs*u)}" fill="${c}" stroke="#fffaf0" stroke-width="${f(4*u)}" paint-order="stroke" text-anchor="middle"${ex}>${t}</text>`;
  const IT=' font-style="italic"',lo=[],mi=[],hi=[],top=[];
  v.s.slice(0,n).forEach(([,els],i)=>{const now=i===n-1&&!o.flat;els.forEach(e=>{const w=now?2.6:1.7;
    if(e.t==='s'||e.t==='r'||e.t==='l'){const a=g(e.a),b=g(e.b),d=unit(sub(b,a)),p=e.t==='l'?sub(a,mul(d,e.e1)):a,q=e.t==='s'?b:e.t==='r'?add(a,mul(d,e.len)):add(b,mul(d,e.e2));
      (e.res?hi:mi).push(L(p,q,e.res?RC:INK,e.res?3.4:1.8,e.ext?` stroke-dasharray="${f(7*u)} ${f(5*u)}"`:''))}
    else if(e.t==='c'||e.t==='x'){const c=g(e.c),pr=e.at.map(g),r=e.r||dist(c,pr[0]),as=pr.map(p=>dirOf(c,p)).map(a=>a<-90.01&&pr.length>1&&e.c==='A'?a+360:a).sort((a,b)=>a-b),pad=Math.min(14,40/r);
      if(now&&e.t==='c'&&!o.noFull)lo.push(`<circle cx="${f(X(c))}" cy="${f(Y(c))}" r="${f(r*S)}" fill="none" stroke="${COL[e.k]}" stroke-width="${f(1.2*u)}" opacity=".28"/>`);
      const joined=as.length>1&&!e.sep&&as[as.length-1]-as[0]<185&&!(v.sepArcs);
      if(joined)mi.push(arc(c,r,as[0]-pad,as[as.length-1]+pad,COL[e.k],w));else as.forEach(a=>mi.push(arc(c,r,a-pad,a+pad,COL[e.k],w)))}
    else if(e.t==='p'){const p=g(e.n);top.push(`<circle cx="${f(X(p))}" cy="${f(Y(p))}" r="${f(3.4*u)}" fill="${INK}"/>`);const d=e.d*Math.PI/180;top.push(T(X(p)+15*u*Math.cos(d),Y(p)-15*u*Math.sin(d),e.n,INK,18,' font-weight="700"'+IT))}
    else if(e.t==='a'||e.t==='h'){const c=g(e.v),a=dirOf(c,g(e.p)),b=(dirOf(c,g(e.q))+360)%360,A=(a+360)%360>359.9?0:(a+360)%360,r=e.r||.8;
      if(e.t==='h'){const m=(dirOf(c,g(e.q2))+360)%360;[[A,b],[b,m]].forEach(([s,t])=>{mi.push(arc(c,r,s,t,RC,1.8));const k=(s+t)/2;mi.push(L(pol(c,r-.13,k),pol(c,r+.13,k),RC,1.8))})}
      else{const s=Math.min(A,b),t=Math.max(A,b);mi.push(arc(c,r,s,t,RC,1.8));const k=pol(c,r+(t-s<50?.62:.48)*Math.max(u/.9,.8),(s+t)/2);top.push(T(X(k),Y(k),e.txt,RC,17,' font-weight="700"'))}}
    else if(e.t==='q'){const c=g(e.v),d1=mul(unit(sub(g(e.p),c)),.36),d2=mul(unit(sub(g(e.q),c)),.36),p=add(c,d1),q=add(add(c,d1),d2),r=add(c,d2);mi.push(L(p,q,RC,1.8),L(q,r,RC,1.8))}
    else if(e.t==='t'){const a=g(e.a),b=g(e.b),m=mul(add(a,b),.5),d=unit(sub(b,a));top.push(T(X(m)-d.y*17*u*e.d,Y(m)-d.x*17*u*e.d,e.txt,INK,16,IT))}
    else if(e.t==='n'){const p=g(e.at);top.push(T(X(p)+e.dx*S,Y(p)-e.dy*S,e.txt,INK,18,' font-weight="700"'+IT))}
    else if(e.t==='v'){const p=g(e.at),x=X(p),y=Y(p);lo.push(`<rect x="${f(x-.3*S)}" y="${f(y)}" width="${f((e.n+.6)*S)}" height="${f(.95*S)}" rx="4" fill="#f0dfae" stroke="#9a7a35" stroke-width="${f(u)}"/>`);
      for(let j=0;j<=e.n*2;j++)lo.push(`<line x1="${f(x+j*S/2)}" x2="${f(x+j*S/2)}" y1="${f(y)}" y2="${f(y+(j%2?.15:.28)*S)}" stroke="${INK}" stroke-width="${f(1.2*u)}"/>`+(j%2?'':`<text x="${f(x+j*S/2)}" y="${f(y+.72*S)}" font-size="${f(15*u)}" text-anchor="middle" fill="${INK}">${j/2}</text>`))}
    else if(e.t==='o'){const a=g(e.a),b=g(e.b),m=mul(add(a,b),.5),d=unit(sub(b,a)),n2=P(-d.y,d.x),k=add(m,mul(n2,.75));hi.push(L(a,k,COL[1],2.4),L(k,b,COL[1],2.4));top.push(`<circle cx="${f(X(k))}" cy="${f(Y(k))}" r="${f(4*u)}" fill="${COL[1]}"/>`)}
  })});
  return `<svg viewBox="0 0 ${f(W)} ${f(H)}" role="img" aria-label="${(o.label||'Szerkesztési ábra').replace(/"/g,'')}" font-family="Georgia,'Gelasio','Liberation Serif',serif">${lo.join('')}${mi.join('')}${hi.join('')}${top.join('')}</svg>`}

/* ---- füzetes feladat: új adatok, a végén egy mérés ---- */
const cm=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',').replace(',0',''),half=(a,b,R)=>a+Math.floor(R()*((b-a)*2+1))/2,cosT=(a,b,g)=>Math.sqrt(a*a+b*b-2*a*b*Math.cos(g*Math.PI/180));
function tri3(R){for(;;){const a=half(5,9,R),b=half(5,9,R),c=half(6,9.5,R),g=(x,y,z)=>Math.acos((y*y+z*z-x*x)/(2*y*z))*180/Math.PI,w=[g(a,b,c),g(b,a,c),g(c,a,b)];if(w.every(z=>z>=38&&z<=86)&&a!==b&&b!==c&&a!==c)return{a,b,c,al:w[0],be:w[1],ga:w[2]}}}
function task(id,vi,R=Math.random){
  const q=(t,kerd,val,e='cm')=>({t:nb(t),kerd,val,e}),v=MAPS.find(m=>m.id===id).v[vi||0];
  if(id==='szakasz'){const x=half(3,5,R)+.2,y=half(2,4,R)+.3;if(vi)return q(`Rajzolj egy <b>CD = ${cm(x)} cm</b>-es szakaszt. Másold át <b>körzővel</b> egy félegyenesre háromszor egymás után.`,'Milyen hosszú együtt a három szakasz?',3*x);
    return q(`Egy félegyenesre mérd fel körzővel az <b>AB = ${cm(x)} cm</b>, majd B-től tovább a <b>BC = ${cm(y)} cm</b> szakaszt.`,'Milyen hosszú az AC szakasz?',x+y)}
  if(id==='szog'){const x=half(4,6,R),y=x+half(1,2,R),z=v.al;return q(`Szerkessz <b>${z}°-os</b> szöget, a csúcsa <b>A</b>. Az egyik szárára mérd fel az <b>AB = ${cm(x)} cm</b>, a másikra az <b>AC = ${cm(y)} cm</b> szakaszt.`,'Milyen messze van B és C egymástól?',cosT(x,y,z))}
  if(id==='felezomeroleges'){const c=half(6,9,R),h=half(3,5,R);return q(`Szerkeszd meg az <b>AB = ${cm(c)} cm</b> szakasz felezőmerőlegesét! A felezőponttól mérj fel rajta <b>${cm(h)} cm</b>-t: ez a <b>P</b> pont.`,'Milyen messze van P az A ponttól? (B-től is ennyire kell lennie.)',Math.hypot(c/2,h))}
  if(id==='meroleges-kulso'){const t=tri3(R),T=(t.b*t.b+t.c*t.c-t.a*t.a)/(2*t.c);return q(`Az <b>e</b> egyenesen <b>AB = ${cm(t.c)} cm</b>. A <b>P</b> pont A-tól <b>${cm(t.b)} cm</b>-re, B-től <b>${cm(t.a)} cm</b>-re van. Szerkessz P-ből merőlegest az e egyenesre, a talppontja <b>T</b>.`,'Milyen hosszú a PT szakasz?',Math.sqrt(t.b*t.b-T*T))}
  if(id==='meroleges-pontban'){const x=half(3,6,R),y=x+half(1,2.5,R);return q(vi?`Szerkessz merőlegest az <b>AP = ${cm(x)} cm</b> szakaszra a <b>P végpontjában</b>! Mérj fel rajta <b>PC = ${cm(y)} cm</b>-t.`:`Jelöld ki egy egyenesen az <b>A</b> és a <b>P</b> pontot, <b>AP = ${cm(x)} cm</b>. Szerkessz P-ben merőlegest, és mérj fel rajta <b>PC = ${cm(y)} cm</b>-t.`,'Milyen messze van C az A ponttól?',Math.hypot(x,y))}
  if(id==='magassag'){if(vi){for(;;){const c=half(4,6,R),a=half(4,6,R),b=half(7,10,R),co=(a*a+c*c-b*b)/(2*a*c);if(co<-.25&&co>-.7)return q(`Szerkessz háromszöget: <b>a = ${cm(a)} cm, b = ${cm(b)} cm, c = ${cm(c)} cm</b>. Szerkeszd meg a <b>C</b> csúcsból induló magasságot!`,'Milyen hosszú a CT magasság?',a*Math.sqrt(1-co*co))}}
    const t=tri3(R);return q(`Szerkessz háromszöget: <b>a = ${cm(t.a)} cm, b = ${cm(t.b)} cm, c = ${cm(t.c)} cm</b>. Szerkeszd meg a <b>C</b> csúcsból induló magasságot!`,'Milyen hosszú a CT magasság?',t.b*Math.sin(t.al*Math.PI/180))}
  if(id==='szogfelezo'){const t=tri3(R);return q(`Szerkessz háromszöget: <b>a = ${cm(t.a)} cm, b = ${cm(t.b)} cm, c = ${cm(t.c)} cm</b>. Szerkeszd meg az <b>A</b> csúcsnál lévő szögfelezőt, a BC oldalt a <b>D</b> pontban metszi.`,'Milyen hosszú a BD szakasz?',t.a*t.c/(t.b+t.c))}
  if(vi===1){const b=half(4,8,R),c=b+half(1,2,R),al=[30,45,60,90,120][Math.floor(R()*5)];return q(`Szerkessz háromszöget: <b>b = ${cm(b)} cm, c = ${cm(c)} cm, α = ${al}°</b>.`,'Milyen hosszú az a oldal?',cosT(b,c,al))}
  if(vi===2){const c=half(5,9,R),[al,be]=[[60,45],[45,60],[30,60],[45,90],[60,30],[30,45],[120,30]][Math.floor(R()*7)],s=z=>Math.sin(z*Math.PI/180);return q(`Szerkessz háromszöget: <b>c = ${cm(c)} cm, α = ${al}°, β = ${be}°</b>.`,'Milyen hosszú a b oldal?',c*s(be)/s(al+be))}
  const t=tri3(R);return q(`Szerkessz háromszöget: <b>a = ${cm(t.a)} cm, b = ${cm(t.b)} cm, c = ${cm(t.c)} cm</b>.`,'Mekkora a γ szög? Szögmérővel mérd meg!',t.ga,'°')}
/* ±2 mm, illetve ±3°; null: nem szám */
function check(t,s){const m=String(s).trim().replace(/\s*(cm|°|fok)$/i,'').replace(',','.');if(!/^\d+(\.\d+)?$/.test(m))return null;return Math.abs(+m-t.val)<=(t.e==='°'?3:.2)+1e-9}
const show=t=>t.e==='°'?Math.round(t.val)+'°':cm(t.val)+' cm';

/* ---- a lap a képernyőn: TLS.mount(elem, {id, img:{kód:url}, extra:html}) ---- */
function mount(el,o){
  const m=MAPS.find(x=>x.id===o.id),st={v:0,n:0,t:null,miss:0,fb:'',done:false,i:''};st.n=m.v[0].s.length;const nt=()=>{st.t=task(m.id,st.v);st.miss=0;st.fb='';st.done=false;st.i=''};nt();
  const draw=()=>{const v=m.v[st.v],N=v.s.length;el.innerHTML=`<div class="tlap"><h2 class="tl-h">${m.cim}</h2><p>${m.kulcs}</p>
   ${m.v.length>1?`<div class="tl-ch" role="group" aria-label="Melyik eset?">${m.v.map((x,i)=>`<button type="button" data-tl="v:${i}" aria-pressed="${i===st.v}">${x.n}</button>`).join('')}</div>`:''}
   ${v.ad?`<p class="tl-ad">Adott: <b>${v.ad}</b></p>`:''}
   <div class="tl-fig">${figure(v,st.n,{label:m.cim+(v.n?', '+v.n:'')+', '+st.n+'. lépés'})}</div>
   <p class="tl-c">Azonos szín: azonos körzőnyílás</p>
   <div class="tl-nav"><button type="button" data-tl="n:-1" ${st.n<2?'disabled':''}>← Vissza</button><span aria-live="polite">${st.n}. lépés / ${N}</span>${st.n<N?'<button type="button" data-tl="n:1">Tovább →</button>':'<button type="button" data-tl="n:0">Elölről ↺</button>'}</div>
   <h3>A szerkesztés menete</h3><ol class="tl-s">${v.s.map(([t],i)=>`<li class="${i+1===st.n?'on':i>=st.n?'off':''}"><button type="button" data-tl="s:${i+1}" ${i+1===st.n?'aria-current="step"':''}><b>${i+1}.</b><span>${t}</span></button></li>`).join('')}</ol>
   <h3>Miért működik?</h3><p>${v.why}</p>
   <h3>Itt szokott elcsúszni</h3>${m.h.map(([c,b,g])=>`<div class="tl-m">${c?`<img src="${o.img[c]}" alt="">`:'<span class="tl-x" aria-hidden="true">✗</span>'}<div>${c?`<small>${E[c][0]}</small>`:''}<p class="tl-b"><b>${b}</b></p><p>${g}</p></div></div>`).join('')}
   <section class="tl-t"><h3>Na, megy a füzetben?</h3><p>${st.t.t}</p><p><b>${st.t.kerd}</b></p>
   <div class="tl-in"><input id="tlA" inputmode="decimal" autocomplete="off" aria-label="A mért érték" value="${st.i}"><span>${st.t.e==='°'?'fok':'cm'}</span><button type="button" class="go" data-tl="ok">Ellenőrzöm</button></div>
   <div class="tl-f" aria-live="polite">${st.fb}</div><button type="button" data-tl="uj">Másik adatokkal</button></section>${o.extra||''}</div>`};
  const ok=()=>{if(st.done)return;const a=el.querySelector('#tlA');st.i=a.value.replace(/[^\d.,a-z° ]/gi,'');const r=check(st.t,st.i);
    if(r===null)st.fb='Egy számot írj be, például 6,4.';else if(r){st.done=true;st.fb=`<b class="tl-ok">Pontos szerkesztés!</b> A számolt érték ${show(st.t)}.`}
    else if(++st.miss<2)st.fb=`<b class="tl-b">Ez ${st.t.e==='°'?'3 foknál':'2 mm-nél'} jobban eltér.</b> Nézd át a lépéseket: nem mozdult el a körző? Mérj újra!`;
    else{st.done=true;st.fb=`<b class="tl-b">Most nem jött ki.</b> A pontos érték ${show(st.t)}. Keresd meg, melyik lépésnél csúszott el, aztán próbáld másik adatokkal!`}
    draw();el.querySelector('.tl-f').scrollIntoView({block:'nearest'})};
  el.onclick=e=>{const b=e.target.closest('[data-tl]');if(!b||!el.contains(b))return;const [a,x]=b.dataset.tl.split(':'),N=m.v[st.v].s.length,q=el.querySelector('#tlA');if(q)st.i=q.value.replace(/[^\d.,a-z° ]/gi,'');
    if(a==='v'){st.v=+x;st.n=m.v[st.v].s.length;nt()}else if(a==='n')st.n=+x?Math.max(1,Math.min(N,st.n+ +x)):1;else if(a==='s')st.n=+x;else if(a==='uj')nt();else if(a==='ok'){ok();return}
    draw();const f=el.querySelector(`[data-tl="${b.dataset.tl}"]:not([disabled])`)||el.querySelector('.tl-nav button:not([disabled])');if(f)f.focus({preventScroll:true});
    if(a==='s'){const g=el.querySelector('.tl-fig'),r=g.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)g.scrollIntoView({block:'start',behavior:'smooth'})}};
  el.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='tlA'){e.preventDefault();ok()}};
  draw()}
const api={mount,MAPS,MON:E,figure,task,check,show,cm,_:{angle,dist,foot,cc}};
if(typeof module!=='undefined')module.exports=api;else G.TLS=api;
})(typeof window!=='undefined'?window:globalThis);
