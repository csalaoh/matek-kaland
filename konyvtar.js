/* =====================================================================
   Matek-kaland – BÖLCSESSÉGEK KÖNYVTÁRA (v1.6)
   Itt vannak a fogalomlapok, a tanulókártyák és A Könyvtáros kérdésbankja.
   A diák-app (index.html) és a tanári felület (tanar.html) is ezt tölti be.
   A kérdések a diák-app ellenőrző motorját is használják (genFel, checkKi …),
   ezeket csak kérdéshúzáskor hívjuk, ezért a tanári felületen nem kellenek.
   ===================================================================== */

/* A vizsga 45 fogalma. A címeket a tanár a tanári felületen bemásolhatja
   (osztálybeállítás: concept_titles); amíg nincs, ezek látszanak. */
const LIB_EXAM_N = 45;
/* a 2027-es szakaszvizsga 45 fogalma (a tanári felületen felülírható) */
const LIB_DEFAULT_TITLES = {
  1: 'Számhalmazok megnevezése, meghatározása. A racionális számok fogalma',
  2: 'A hosszúság mértékegységei, váltószámok',
  3: 'Űrmérték mértékegységei, váltószámok',
  4: 'Idő mértékegységei, váltószámok',
  5: 'Tömeg mértékegységei, váltószámok',
  6: 'Terület mértékegységei, váltószámok',
  7: 'Térfogat mértékegységei, váltószámok',
  8: 'Algebrai kifejezés fogalma, elnevezések, egynemű kifejezések',
  9: 'A hatványozás fogalma, elnevezései, számok nulladik hatványa',
  10: 'Hatványok alkalmazásai',
  11: 'Prímszám, összetett szám, relatív prím fogalma',
  12: 'Egy szám prímtényezőkre bontása',
  13: 'Oszthatósági szabályok (2-vel, 5-tel, 10-zel)',
  14: 'Oszthatósági szabályok (4-gyel, 25-tel, 100-zal)',
  15: 'Oszthatósági szabályok (3-mal, 9-cel)',
  16: 'Legnagyobb közös osztó jelentése, meghatározása',
  17: 'Legkisebb közös többszörös jelentése, meghatározása',
  18: 'A műveleti sorrend',
  19: 'Egyenes, félegyenes, szakasz, síkidom, szög, sokszög, konvex, konkáv',
  20: 'Szögek fajtái, mértékegységei',
  21: 'Háromszög-egyenlőtlenség',
  22: 'A háromszög belső, illetve külső szögei közti összefüggések',
  23: 'Háromszögek csoportosítása oldalaik szerint',
  24: 'Háromszögek csoportosítása szögeik szerint',
  25: 'Négyzet definíciója, tulajdonságai',
  26: 'Téglalap definíciója, tulajdonságai',
  27: 'Rombusz definíciója, tulajdonságai',
  28: 'Trapéz, húrtrapéz definíciója, tulajdonságai',
  29: 'Deltoid definíciója, tulajdonságai',
  30: 'Paralelogramma definíciója, tulajdonságai',
  31: 'A háromszög területe, kerülete',
  32: 'A paralelogramma területe, kerülete',
  33: 'A téglalap területe, kerülete',
  34: 'A négyzet területe, kerülete',
  35: 'A rombusz területe, kerülete',
  36: 'A trapéz területe, kerülete',
  37: 'A deltoid területe, kerülete',
  38: 'Egyenes hasáb felszíne',
  39: 'Egyenes hasáb térfogata',
  40: 'Sugár, átmérő, húr, körív, körcikk, körszelet, körgyűrű, szelő, érintő',
  41: 'A százalékérték kiszámítása',
  42: 'A százalékalap kiszámítása',
  43: 'A százalékláb kiszámítása',
  44: 'Egyenlet megoldási módszerek: lebontogatás, mérlegelv',
  45: 'JOKER'
};

/* sziget-fogalmak (K…, T…) és a kidolgozott vizsgafogalmak; island: 2 = Alkimisták szigete, 3 = Tervezők szigete (lent, LIB_T3) */
const LIB_CONCEPTS = [
 {id:'8', n:8, island:2, title:LIB_DEFAULT_TITLES[8],
  defs:[{own:true, t:'Az algebrai (betűs) kifejezés számokból és betűkből (változókból) épül fel, műveleti jelekkel és zárójelekkel összekapcsolva.'},
        {t:'Az egytagú kifejezések közül azokat, amelyek csak együtthatóikban (számszorzóikban) különböznek, egynemű kifejezéseknek nevezzük.'}],
  expl:'Elnevezések: <b>változó</b> (a betű), <b>tag</b> (a + és − jelekkel elválasztott részek, előjelükkel együtt), <b>együttható</b> (a tag számszorzója), <b>egytagú / többtagú</b> kifejezés. Egyneműek azok a tagok, amelyekben ugyanazok a betűk ugyanazon a kitevőn szerepelnek – a betűk sorrendje nem számít.',
  ex:['3a²b és −7ba² egyneműek (a sorrend nem számít).'],
  counter:['3a²b és 3ab² nem egyneműek, mert a kitevők más betűkön vannak.'],
  keys:['mi az algebrai kifejezés','a négy elnevezés','az egynemű kifejezés meghatározása','egy példa és egy ellenpélda'],
  cards:[['Mi az algebrai kifejezés?','Számokból és betűkből műveleti jelekkel (és zárójelekkel) felépített kifejezés.'],
         ['Mikor egynemű két egytagú kifejezés?','Ha csak az együtthatóikban (számszorzóikban) különböznek.'],
         ['Egynemű-e 2x és 2x²?','Nem, mert különbözik az x kitevője.'],
         ['Egynemű-e 5xy és −yx?','Igen, a betűk sorrendje nem számít.']]},
 {id:'18', n:18, island:2, title:LIB_DEFAULT_TITLES[18],
  defs:[{own:true, t:'A műveletek sorrendje: 1. zárójelek (belülről kifelé), 2. hatványozás, 3. szorzás és osztás balról jobbra, 4. összeadás és kivonás balról jobbra.'}],
  expl:'A szorzás és az osztás egyenrangú, ezeket balról jobbra végezzük. Ugyanígy az összeadás és a kivonás is egyenrangú.',
  ex:['12 − 3 · 2² = 12 − 3 · 4 = 12 − 12 = 0'],
  counter:['2 + 3 · 4 nem 20, hanem 14.','12 : 3 · 2 = 8, nem 2, mert balról jobbra haladunk.'],
  keys:['a négy lépés sorrendje','az egyenrangú műveletek balról jobbra','egy kidolgozott példa'],
  cards:[['Mit végzünk el előbb: a hatványozást vagy a szorzást?','A hatványozást.'],
         ['Mi a sorrend a szorzás és az osztás között?','Egyenrangúak, balról jobbra haladunk.'],
         ['Mennyi 2 + 3 · 4?','14'],
         ['Mennyi 20 − 8 + 2?','14 (balról jobbra, nem 10)']]},
 {id:'K1', island:2, title:'Egytagú, többtagú és egynemű kifejezés',
  defs:[{t:'A betűs kifejezések közül azokat, amelyekben csak szorzás vagy számmal történő osztás szerepel, egytagú kifejezéseknek nevezzük.'},
        {t:'Ha a különböző egytagú kifejezéseket összeadjuk vagy kivonjuk, akkor többtagú kifejezésekről beszélünk.'},
        {t:'Az egytagú kifejezések közül azokat, amelyek csak együtthatóikban (számszorzókban) különböznek, egynemű kifejezéseknek nevezzük.'}],
  expl:'A tag mindig az előtte álló előjellel együtt értendő. A tagok száma szerint egy kifejezés lehet kéttagú, háromtagú stb. Egy szám (pl. 7) is egytagú kifejezés.',
  ex:['Egytagú: 4 · a, 6 · a · a, x : 2. Kéttagú: 2 · a + 2 · b. Háromtagú: a − b − c.'],
  counter:['A −4x²y nem háromtagú, hanem egytagú: a részeit csak szorzás köti össze.'],
  keys:['egytagú kifejezés','többtagú kifejezés és a tagok száma','egynemű kifejezések','példa mindháromra'],
  cards:[['Hány tagú: 3a − 2b + 5?','Háromtagú.'],
         ['Egytagú-e a 7?','Igen, egy szám is egytagú kifejezés.'],
         ['Mik a tagjai a 4x − y kifejezésnek?','4x és −y (a tag előjelével együtt).'],
         ['Egytagú-e az x : 2?','Igen, mert számmal osztunk.']]},
 {id:'K2', island:2, title:'Együttható',
  defs:[{t:'A betűs kifejezésekben található számszorzókat együtthatónak nevezzük.'}],
  expl:'A tag előtti előjel is az együtthatóhoz tartozik: a −5ab² együtthatója −5, a −x-é −1. Ha nincs kiírva szám, az együttható 1 (vagy −1).',
  ex:['−5ab² együtthatója −5. Az a együtthatója 1, a −x együtthatója −1.'],
  counter:['A 2x² együtthatója nem 4, és nem is 2², hanem 2.'],
  keys:['a meghatározás','az előjel is hozzátartozik','a „láthatatlan” 1 és −1'],
  cards:[['Mi az együtthatója a −x-nek?','−1'],['Mi az együtthatója az ab-nek?','1'],['Mi az együtthatója a −3x²y-nak?','−3']]},
 {id:'K3', island:2, title:'Egynemű kifejezések összevonása',
  defs:[{t:'Az egynemű kifejezések egymással összevonhatók úgy, hogy az együtthatókkal elvégezzük az összeadást vagy a kivonást, és az összevonás után a betűs kifejezésnek ez lesz az együtthatója.'}],
  expl:'Csak egynemű tagokat lehet összevonni. A betűs rész változatlan marad. A tag mindig az előtte álló előjellel együtt mozog.',
  ex:['5x + 3x = 8x','4a − 7a = −3a','8x − 5 + 7 + 3y − 8x = 3y + 2'],
  counter:['3x + 2y nem vonható össze.','2x + 3x² sem vonható össze (és semmiképp nem 5x³).'],
  keys:['csak egynemű tagok vonhatók össze','az együtthatókkal számolunk, a betűs rész marad','a tag az előjelével együtt mozog','példa és ellenpélda'],
  cards:[['Összevonható-e 3x és 2y?','Nem, mert nem egyneműek.'],['Mennyi 4a − 7a?','−3a'],['Mennyi x + x?','2x (nem x²)']]},
 {id:'K4', island:2, title:'Helyettesítési érték',
  defs:[{t:'Ha a betűk helyére konkrét számokat helyettesítünk, akkor a kifejezés helyettesítési értékét kapjuk meg.'}],
  expl:'Előbb vond össze a kifejezést, csak utána helyettesíts. A negatív számot mindig zárójelbe tedd.',
  ex:['3a + 2b, ha a = 2 és b = −1: 3 · 2 + 2 · (−1) = 6 − 2 = 4'],
  counter:['Ha x = −3, akkor x² = (−3)² = 9, nem −9.'],
  keys:['a meghatározás','előbb összevonás, aztán helyettesítés','negatív szám zárójelben','kidolgozott példa'],
  cards:[['Mit jelent a helyettesítési érték?','A kifejezés értékét, ha a betűk helyére konkrét számokat írunk.'],['Mennyi x², ha x = −3?','9'],['Mennyi 2a − b, ha a = 3 és b = −2?','8']]},
 {id:'K5', island:2, title:'Zárójelbontás',
  defs:[{t:'Zárójelben szereplő összeg vagy különbség szorzása esetén a zárójel felbontásakor a zárójelben lévő összes tagot meg kell szoroznunk a szorzótényezővel, majd ezeket kell összeadnunk vagy kivonnunk.'}],
  expl:'A szorzó a zárójel minden tagjához „elér”, nem csak az elsőhöz. Ha a szorzó negatív, a zárójelben minden tag előjele megfordul. A zárójel előtti egyetlen mínusz úgy viselkedik, mint a −1-gyel való szorzás.',
  ex:['3(2x − 5) = 6x − 15','−2(a − 4) = −2a + 8','2(x + 3) − 3(x − 1) = 2x + 6 − 3x + 3 = −x + 9'],
  counter:['Rövidkarú Troll: 3(x + 4) = 3x + 4. A 4-et nem szorozta meg, helyesen 3x + 12.','Előjelhiba: −2(a − 4) = −2a − 8. Pedig −2 · (−4) = +8.'],
  keys:['a meghatározás','minden tagot megszorzunk','negatív szorzónál minden előjel megfordul','kidolgozott példa'],
  cards:[['Mit kell tenni a zárójel felbontásakor?','A zárójelben lévő összes tagot megszorozzuk a szorzótényezővel, majd ezeket összeadjuk vagy kivonjuk.'],
         ['Mennyi 4(a + 2)?','4a + 8'],['Mennyi −(x − 5)?','−x + 5'],['Mi a hiba: 3(x + 4) = 3x + 4?','A 4-et nem szorozta meg 3-mal.']]},
 {id:'K6', island:2, title:'Kiemelés',
  defs:[{t:'Ha egy összeg vagy különbség minden tagja osztható egy számmal, akkor ezt az összeget vagy különbséget úgy írhatjuk fel szorzat alakban, hogy a közös osztó lesz az egyik tényező, a visszamaradó hányadosok összege vagy különbsége zárójelbe téve a másik tényező. Ezt az átalakítást kiemelésnek nevezzük.'}],
  expl:'A kiemelés a zárójelbontás fordítottja. A közös osztóval minden tagot elosztunk, a hányadosok kerülnek a zárójelbe. Ellenőrizni visszaszorzással lehet. A legszebb, ha a legnagyobb közös osztót emeljük ki. Betűt is kiemelhetünk, ha az minden tagban szorzótényező: ilyenkor a betűt minden tagból elhagyjuk, és a zárójel elé írjuk. Ha egy tagban csak a kiemelt betű áll, a helyén 1 marad.',
  ex:['6x + 9 = 3(2x + 3)','12a − 8b = 4(3a − 2b)','ab + ac = a(b + c)','6xy − 9x = 3x(2y − 3)','ab + a = a(b + 1)'],
  counter:['Rövidkarú Troll: 6x + 9 = 3(2x + 9). A 9-et nem osztotta el 3-mal.','Félút: 12a + 8 = 2(6a + 4) nem hibás, de nem teljes. A teljes kiemelés 4(3a + 2).'],
  keys:['a meghatározás','minden tagot elosztunk a közös osztóval','ellenőrzés visszaszorzással','a legnagyobb közös osztót emeljük ki','betű is kiemelhető, ha minden tagban szorzótényező'],
  cards:[['Mikor lehet egy összegből kiemelni?','Ha minden tagja osztható egy számmal (vagy egy betű minden tagban szorzótényező).'],
         ['Emeld ki: 5a + 10','5(a + 2)'],['Emeld ki: ab + ac','a(b + c)'],['Emeld ki: x² + 3x','x(x + 3)'],
         ['Hogyan ellenőrzöd a kiemelést?','Visszaszorzással: felbontom a zárójelet.'],['Mi a legnagyobb közös osztó, amit a 8x − 12-ből ki lehet emelni?','4']]}
];
/* ---------- ábrák a Tervezők szigetének lapjaihoz és kérdéseihez (v1.11) ---------- */
const GHL = '#c0392b';
const gSvg = (w, h, inner, mw) => `<svg class="gfig" viewBox="0 0 ${w} ${h}" style="width:${mw || w}px;max-width:100%;height:auto" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" font-family="Nunito,sans-serif" font-size="13">${inner}</svg>`;
const gPoly = (pts, ex) => `<polygon points="${pts.map(p => p.join(',')).join(' ')}" ${ex || ''}/>`;
const gTxt = (x, y, t, ex) => `<text x="${x}" y="${y}" fill="currentColor" stroke="none" text-anchor="middle" ${ex || ''}>${t}</text>`;
const gLn = (a, b, ex) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${ex || ''}/>`;
const gDot = (p, ex) => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="currentColor" stroke="none" ${ex || ''}/>`;
const gAt = (c, r, deg) => [+(c[0] + r * Math.cos(deg * Math.PI / 180)).toFixed(1), +(c[1] - r * Math.sin(deg * Math.PI / 180)).toFixed(1)];
/* kör-ábra: kind = sugár | átmérő | húr | szelő | érintő | körív | körszelet | körcikk | körgyűrű (pirossal kiemelve) */
function gKor(kind, w) {
  const C = [70, 62], r = 44, red = `stroke="${GHL}" stroke-width="4"`, fill = `fill="${GHL}" fill-opacity=".35" stroke="${GHL}" stroke-width="2.5"`;
  let s = `<circle cx="${C[0]}" cy="${C[1]}" r="${r}"/>` + gDot(C);
  const a = gAt(C, r, 150), b = gAt(C, r, 30), d = gAt(C, r, 250);
  if (kind === 'sugár') s += gLn(C, gAt(C, r, 35), red);
  if (kind === 'átmérő') s += gLn(gAt(C, r, 200), gAt(C, r, 20), red);
  if (kind === 'húr') s += gLn(gAt(C, r, 160), gAt(C, r, 60), red);
  if (kind === 'szelő') { const p = gAt(C, r, 170), q = gAt(C, r, 50), dx = q[0] - p[0], dy = q[1] - p[1];
    s += gLn([p[0] - dx * .35, p[1] - dy * .35], [q[0] + dx * .35, q[1] + dy * .35], red) }
  if (kind === 'érintő') { const t = gAt(C, r, 60), dx = Math.sin(60 * Math.PI / 180), dy = Math.cos(60 * Math.PI / 180);
    s += gLn([t[0] - dx * 52, t[1] - dy * 52], [t[0] + dx * 52, t[1] + dy * 52], red) + gDot(t) }
  if (kind === 'körív') s += `<path d="M${a} A${r},${r} 0 0 1 ${b}" ${red}/>`;
  if (kind === 'körszelet') s += `<path d="M${a} A${r},${r} 0 0 1 ${b} Z" ${fill}/>`;
  if (kind === 'körcikk') s += `<path d="M${C} L${d} A${r},${r} 0 0 0 ${gAt(C, r, 10)} Z" ${fill}/>`;
  if (kind === 'körgyűrű') s = `<path fill-rule="evenodd" d="M${C[0] - r},${C[1]} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z M${C[0] - 24},${C[1]} a24,24 0 1 0 48,0 a24,24 0 1 0 -48,0 Z" ${fill}/>` +
    `<circle cx="${C[0]}" cy="${C[1]}" r="${r}"/><circle cx="${C[0]}" cy="${C[1]}" r="24"/>` + gDot(C);
  return gSvg(140, 124, s, w || 140);
}
const G_KOR_KINDS = ['sugár', 'átmérő', 'húr', 'szelő', 'érintő', 'körív', 'körszelet', 'körcikk', 'körgyűrű'];
/* kis síkidomok a konvex/konkáv kérdésekhez */
const G_SHAPES = {
  konvex: [[[10, 50], [30, 12], [62, 14], [74, 46], [42, 62]], [[12, 58], [40, 8], [70, 58]], [[10, 20], [70, 12], [62, 58], [18, 56]], [[24, 10], [56, 10], [72, 36], [56, 62], [24, 62], [8, 36]]],
  konkáv: [[[10, 58], [40, 8], [70, 58], [40, 38]], [[10, 10], [70, 10], [70, 60], [40, 30], [10, 60]], [[10, 34], [30, 28], [40, 6], [50, 28], [72, 34], [50, 42], [40, 64], [30, 42]], [[10, 12], [40, 12], [40, 36], [70, 36], [70, 60], [10, 60]]]
};
const gShape = pts => gSvg(80, 70, gPoly(pts, 'fill="currentColor" fill-opacity=".12"'), 80);
const FIG_KONVEX = gSvg(360, 96,
  gPoly([[20, 70], [40, 22], [84, 18], [104, 58], [66, 82]], 'fill="currentColor" fill-opacity=".1"') + gLn([34, 62], [92, 30], `stroke="${GHL}" stroke-dasharray="5 4"`) + gTxt(62, 94, 'konvex') +
  gPoly([[210, 80], [240, 16], [270, 80], [240, 54]], 'fill="currentColor" fill-opacity=".1"') + gLn([222, 64], [258, 64], `stroke="${GHL}" stroke-dasharray="5 4"`) + gTxt(240, 94, 'konkáv') +
  gTxt(320, 40, 'a szakasz', 'font-size="12"') + gTxt(320, 56, 'kilép!', `font-size="12" fill="${GHL}"`), 360);
const FIG_KOR = `<div style="display:flex;flex-wrap:wrap;gap:6px">${G_KOR_KINDS.map(k => `<figure style="margin:0;text-align:center">${gKor(k, 100)}<figcaption class="tiny">${k}</figcaption></figure>`).join('')}</div>`;
const FIG_DELTOID = gSvg(260, 126, gTxt(60, 122, 'konvex deltoid', 'font-size="12"') + gTxt(190, 122, 'konkáv deltoid', 'font-size="12"') +
  gPoly([[60, 10], [100, 50], [60, 100], [20, 50]]) + gLn([60, 10], [60, 100], 'stroke-dasharray="4 4"') + gLn([20, 50], [100, 50], 'stroke-dasharray="4 4"') +
  gPoly([[190, 14], [236, 96], [190, 66], [144, 96]]) + gLn([190, 14], [190, 96], 'stroke-dasharray="4 4"') + gLn([144, 96], [236, 96], 'stroke-dasharray="4 4"'), 260);
const FIG_NEGYSZOG = (() => {
  const N = { 'trapéz': [250, 20], 'deltoid': [50, 20], 'paralelogramma': [175, 72], 'húrtrapéz': [320, 72], 'rombusz': [100, 124], 'téglalap': [265, 124], 'négyzet': [182, 172] };
  const E = [['trapéz', 'paralelogramma'], ['trapéz', 'húrtrapéz'], ['paralelogramma', 'rombusz'], ['paralelogramma', 'téglalap'], ['húrtrapéz', 'téglalap'], ['deltoid', 'rombusz'], ['rombusz', 'négyzet'], ['téglalap', 'négyzet']];
  let s = E.map(([u, v]) => gLn([N[u][0], N[u][1] + 11], [N[v][0], N[v][1] - 11], 'stroke-width="1.6"')).join('');
  s += Object.entries(N).map(([k, [x, y]]) => { const w = k.length * 7.6 + 16;
    return `<rect x="${x - w / 2}" y="${y - 11}" width="${w}" height="22" rx="11" fill="#fbf3df" ${k === 'négyzet' ? `stroke="${GHL}"` : ''}/>` + gTxt(x, y + 4.5, k, k === 'négyzet' ? `font-weight="800" fill="${GHL}"` : '') }).join('');
  return gSvg(380, 190, s, 380) + '<div class="tiny">Lefelé haladva egyre különlegesebb négyszögek: a lenti mindig a fölötte levő különleges esete. A négyzet mindegyik.</div>';
})();

/* ---------- a Tervezők szigetének fogalmai (island: 3); grp = alcím a polcon ---------- */
const LIB_T3 = [
 {id:'19', n:19, island:3, grp:'1. Geometriai fogalmak', title:LIB_DEFAULT_TITLES[19],
  defs:[{t:'Alapfogalmak: pont, egyenes, sík, tér. Ezeket nem definiáljuk. További fogalmak: félegyenes, szakasz, félsík, féltér, síkidom, szög, sokszög.'},
        {own:true, t:'Az egyenest egy pontja két félegyenesre bontja; ez a pont a félegyenesek kezdőpontja. Az egyenes két pontja közötti rész a szakasz. A szög egy pontból kiinduló két félegyenes és az általuk határolt síkrész.'},
        {t:'A síkban egymáshoz csatlakozó, záródó töröttvonalat sokszögvonalnak, az általuk határolt síkidomot pedig sokszögnek nevezzük.'},
        {t:'Ha egy síkidom bármely két pontját összekötő szakasz nem lép ki a síkidomból, akkor a síkidom konvex. Ha van olyan összekötő szakasz, amelyik kilép belőle, akkor konkáv.'}],
  fig: FIG_KONVEX,
  expl:'A szögnél a közös kezdőpont a <b>csúcs</b>, a két félegyenes a <b>szár</b>, a határolt rész a <b>szögtartomány</b>. A sokszög határvonala csak szakaszokból áll: ezek az <b>oldalak</b>, a szakaszok végpontjai a <b>csúcsok</b>. A sokszöghöz tartozik még az oldalegyenes, az átló és a belső szög. Nemcsak véges síkidom lehet konvex: konvex például a teljes sík, egy félsík és minden 180°-nál nem nagyobb szögtartomány. Minden homorúszög tartománya konkáv.',
  ex:['A háromszög, a négyzet, a kör konvex.','A nyílhegy alakú négyszög konkáv.','Minden sokszög síkidom, de nem minden síkidom sokszög (a kör nem az).'],
  counter:['A kör nem sokszög, mert a határvonala nem szakaszokból áll.','Konkáv háromszög nincs: minden háromszög konvex.'],
  keys:['az alapfogalmak (nem definiáljuk őket)','félegyenes, szakasz, szög','a sokszög meghatározása','a konvex és a konkáv síkidom','példa és ellenpélda'],
  cards:[['Melyek a geometria alapfogalmai?','Pont, egyenes, sík, tér.'],['Mi a sokszög?','Egymáshoz csatlakozó, záródó töröttvonal (sokszögvonal) által határolt síkidom.'],
         ['Mikor konvex egy síkidom?','Ha bármely két pontját összekötő szakasz nem lép ki belőle.'],['Sokszög-e a kör?','Nem, a határa nem szakaszokból áll.'],
         ['Van-e konkáv háromszög?','Nincs, minden háromszög konvex.'],['Mi a szög?','Egy pontból kiinduló két félegyenes és az általuk határolt síkrész.']]},
 {id:'20', n:20, island:3, grp:'1. Geometriai fogalmak', title:LIB_DEFAULT_TITLES[20],
  defs:[{t:'Az α nullszög, ha α = 0°; hegyesszög, ha 0° < α < 90°; derékszög, ha α = 90°; tompaszög, ha 90° < α < 180°; egyenesszög, ha α = 180°; homorúszög, ha 180° < α < 360°; teljesszög, ha α = 360°.'},
        {own:true, t:'A szög mértékegysége a fok (°). 1° = 60′ (szögperc), 1′ = 60″ (szögmásodperc). A teljesszög 360°, vagyis 21 600′.'}],
  expl:'A szöget szögmérővel mérjük. A derékszög 5400′, az egyenesszög 10 800′. Beszélhetünk 360°-nál nagyobb <b>forgásszögről</b> is, például 450° vagy 720°. A 180°-nál nem nagyobb szögek konvexek, a homorúszögek konkávok.',
  ex:['22,5° hegyesszög, 135° tompaszög, 270° homorúszög.','5400′ = 90°, tehát derékszög.'],
  counter:['A 180° nem tompaszög, hanem egyenesszög.','1° nem 100′, hanem 60′.'],
  keys:['a hét szögfajta a határokkal','a fok, a perc és a másodperc','átváltás: 1° = 60′','példa mindegyikre'],
  cards:[['Mikor tompaszög az α?','Ha 90° < α < 180°.'],['Hány perc 1°?','60′'],['Milyen szög a 270°?','Homorúszög.'],['Hány fok 5400′?','90°, derékszög.'],
         ['Milyen szög a 180°?','Egyenesszög.'],['Mikor homorúszög az α?','Ha 180° < α < 360°.']]},
 {id:'T1', island:3, grp:'2. A háromszög nevezetes vonalai', title:'Oldalfelező merőleges',
  defs:[{own:true, t:'A szakasz felezőmerőlegese az az egyenes, amely átmegy a szakasz felezőpontján, és merőleges a szakaszra. Pontjai egyenlő távolságra vannak a szakasz két végpontjától.'},
        {t:'A háromszög három oldalának felezőmerőlegese egy pontban metszi egymást.'}],
  expl:'Körzővel szerkesztjük: a szakasz két végpontja körül <b>ugyanakkora</b> sugárral, a szakasz felénél nagyobb nyílással kört rajzolunk; a két metszéspontot összekötő egyenes a felezőmerőleges. A háromszögben a metszéspont egyenlő távol van a három csúcstól, ezért ez a <b>háromszög köré írt kör középpontja</b>. Hegyesszögű háromszögben a háromszög belsejében, derékszögűben a leghosszabb oldal felezőpontjában, tompaszögűben a háromszögön kívül van.',
  ex:['A kör bármely húrjának felezőmerőlegese átmegy a kör középpontján.','Három, nem egy egyenesre eső ponton át pontosan egy kör megy: a középpontja két felezőmerőleges metszéspontja.'],
  counter:['Alakváltó: a magasságvonal nem felezőmerőleges – az a csúcson megy át, nem az oldal felezőpontján.','Kurtakezű: ha a körzőnyílás nem nagyobb a szakasz felénél, a két kör nem metszi egymást.'],
  keys:['a felezőmerőleges meghatározása','a pontjai egyenlő távol vannak a végpontoktól','a szerkesztés körzővel','a három felezőmerőleges egy pontban metszi egymást','a köré írt kör középpontja'],
  cards:[['Mi a szakasz felezőmerőlegese?','A szakasz felezőpontján átmenő, a szakaszra merőleges egyenes.'],['Mi igaz a felezőmerőleges pontjaira?','Egyenlő távol vannak a szakasz két végpontjától.'],
         ['Minek a középpontja a három oldalfelező merőleges metszéspontja?','A háromszög köré írt körének.'],['Hol van a köré írt kör középpontja derékszögű háromszögben?','A leghosszabb oldal felezőpontjában.'],
         ['Mekkora körzőnyílás kell a szerkesztéshez?','A szakasz felénél nagyobb, és mindkét körnél ugyanakkora.']]},
 {id:'T2', island:3, grp:'2. A háromszög nevezetes vonalai', title:'Szögfelező',
  defs:[{own:true, t:'A szögfelező a szög csúcsából induló félegyenes, amely a szöget két egyenlő részre osztja. Pontjai egyenlő távolságra vannak a szög két szárától.'},
        {t:'A háromszög három szögfelezője egy pontban metszi egymást.'}],
  expl:'Körzővel szerkesztjük: a csúcs körül rajzolt körív kimetsz a két szárból egy-egy pontot, ezek körül <b>ugyanakkora</b> sugárral rajzolt ívek metszéspontját kötjük össze a csúcssal. A háromszög három szögfelezőjének metszéspontja egyenlő távol van a három oldaltól, ezért ez a <b>háromszögbe írt kör középpontja</b>. Ez a pont mindig a háromszög belsejében van.',
  ex:['Egy 70°-os szög szögfelezője két 35°-os szögre bontja.','Szabályos háromszögben a szögfelező felezőmerőleges és magasság is.'],
  counter:['Alakváltó: a súlyvonal nem szögfelező – a súlyvonal az oldal felezőpontjába megy, a szögfelező a szöget felezi.','Eltérő körzőnyílással a két ív metszéspontja nem a szögfelezőn lesz.'],
  keys:['a szögfelező meghatározása','a pontjai egyenlő távol vannak a száraktól','a szerkesztés körzővel','a három szögfelező egy pontban metszi egymást','a beírt kör középpontja, mindig belül'],
  cards:[['Mi a szögfelező?','A szög csúcsából induló félegyenes, amely a szöget két egyenlő részre osztja.'],['Minek a középpontja a három szögfelező metszéspontja?','A háromszögbe írt körének.'],
         ['Lehet-e a szögfelezők metszéspontja a háromszögön kívül?','Nem, mindig a háromszög belsejében van.'],['Mi igaz a szögfelező pontjaira?','Egyenlő távol vannak a szög két szárától.']]},
 {id:'T3', island:3, grp:'2. A háromszög nevezetes vonalai', title:'Magasságvonal, magasság',
  defs:[{t:'A háromszög magasságát úgy kapjuk, hogy az egyik csúcsából merőlegest állítunk a szemközti oldalegyenesre. Az így kapott egyenes a magasságvonal, amelynek a csúcs és az oldalegyenes között lévő darabja a magasságszakasz (röviden magasság).'},
        {t:'A háromszög három magasságvonala egy pontban metszi egymást.'}],
  expl:'A merőlegest körzővel szerkesztjük: a csúcs körül rajzolt kör kimetsz az oldalegyenesből két pontot, és ezek felezőmerőlegesét szerkesztjük meg. A három magasságvonal metszéspontja a <b>magasságpont</b>. Hegyesszögű háromszögben belül van, derékszögűben a derékszögű csúcsban, tompaszögűben a háromszögön kívül. Tompaszögű háromszögben két magasság talppontja az oldalszakaszon kívülre, az oldal meghosszabbítására esik.',
  ex:['Derékszögű háromszögben a két befogó egyben két magasság is.','Tompaszögű háromszögben a magasságpontot a magasságvonalak meghosszabbításával kapjuk.'],
  counter:['A Szakasz Foglya: a magasság talppontja nem mindig esik az oldalszakaszra – tompaszögű háromszögben a meghosszabbításra kerül.','A magasság nem a csúcsot a szemközti oldal felezőpontjával összekötő szakasz (az a súlyvonal).'],
  keys:['a magasságvonal és a magasság különbsége','merőleges a szemközti oldalegyenesre','a szerkesztés körzővel','a három magasságvonal egy pontban metszi egymást','a magasságpont helye a háromféle háromszögben'],
  cards:[['Mi a háromszög magasságvonala?','A csúcsból a szemközti oldalegyenesre állított merőleges egyenes.'],['Mi a magasság (magasságszakasz)?','A magasságvonal csúcs és oldalegyenes közötti darabja.'],
         ['Hol van a magasságpont derékszögű háromszögben?','A derékszögű csúcsban.'],['Hol van a magasságpont tompaszögű háromszögben?','A háromszögön kívül.'],['Hány magassága van egy háromszögnek?','Három.']]},
 {id:'T4', island:3, grp:'2. A háromszög nevezetes vonalai', title:'Súlyvonal, súlypont',
  defs:[{own:true, t:'A háromszög súlyvonala az a szakasz, amely egy csúcsot a szemközti oldal felezőpontjával köt össze. A három súlyvonal egy pontban metszi egymást; ez a háromszög súlypontja.'}],
  expl:'A súlyvonalhoz először az oldal felezőpontját kell megszerkeszteni (felezőmerőlegessel), aztán azt összekötjük a szemközti csúccsal. A súlypont mindig a háromszög belsejében van. Ha a háromszöget kartonból kivágod, a súlypontjában alátámasztva egyensúlyban marad – innen kapta a nevét. Érdekesség: a súlypont mindegyik súlyvonalat 2 : 1 arányban osztja, a hosszabb rész a csúcs felé esik.',
  ex:['Egyenlő szárú háromszögben az alaphoz tartozó súlyvonal egyben magasság és szögfelező is.'],
  counter:['Alakváltó: a súlyvonal nem merőleges az oldalra (csak egyenlő szárú háromszög alapjánál).','A súlyvonal nem az oldal felezőmerőlegese: a súlyvonal a csúcson is átmegy.'],
  keys:['a súlyvonal meghatározása','az oldalfelező pont szerkesztése','a három súlyvonal egy pontban metszi egymást: súlypont','a súlypont mindig belül van'],
  cards:[['Mi a háromszög súlyvonala?','A csúcsot a szemközti oldal felezőpontjával összekötő szakasz.'],['Mi a súlypont?','A három súlyvonal metszéspontja.'],
         ['Lehet-e a súlypont a háromszögön kívül?','Nem, mindig belül van.'],['Mit kell először megszerkeszteni a súlyvonalhoz?','Az oldal felezőpontját.']]},
 {id:'21', n:21, island:3, grp:'3. Háromszögek és négyszögek', title:LIB_DEFAULT_TITLES[21],
  defs:[{own:true, t:'Bármely háromszögben bármely két oldal hosszának összege nagyobb a harmadik oldal hosszánál.'}],
  expl:'Három szakaszból akkor és csak akkor szerkeszthető háromszög, ha bármelyik kettő összege nagyobb a harmadiknál. Elég a két rövidebbet összeadni, és megnézni, hogy nagyobb-e a leghosszabbnál. Ha a két rövidebb összege éppen egyenlő a leghosszabbal, a „háromszög” egy szakasszá lapul. Szemléletesen: két pont között a legrövidebb út az egyenes szakasz, a kerülő mindig hosszabb.',
  ex:['3 cm, 4 cm, 5 cm: 3 + 4 = 7 > 5, van ilyen háromszög.','Ha két oldal 2 cm és 7 cm, a harmadik 5 cm-nél nagyobb és 9 cm-nél kisebb.'],
  counter:['2 cm, 3 cm, 6 cm: 2 + 3 = 5 < 6, nincs ilyen háromszög.','3 cm, 4 cm, 7 cm: 3 + 4 = 7, nem nagyobb – ez sem háromszög.'],
  keys:['az állítás pontos kimondása','elég a két rövidebb oldal összegét vizsgálni','egyenlőség esetén nincs háromszög','egy példa és egy ellenpélda'],
  cards:[['Mondd ki a háromszög-egyenlőtlenséget!','Bármely két oldal összege nagyobb a harmadik oldalnál.'],['Van-e háromszög 2, 3 és 6 cm-es oldalakkal?','Nincs, mert 2 + 3 < 6.'],
         ['Van-e háromszög 3, 4 és 7 cm-es oldalakkal?','Nincs, mert 3 + 4 = 7, nem nagyobb.'],['Melyik két oldalt elég összeadni?','A két rövidebbet, és összevetni a leghosszabbal.']]},
 {id:'22', n:22, island:3, grp:'3. Háromszögek és négyszögek', title:LIB_DEFAULT_TITLES[22],
  defs:[{own:true, t:'A háromszög belső szögeinek összege 180°.'},
        {own:true, t:'A háromszög külső szöge a belső szög mellékszöge: egy oldal és a szomszédos oldal meghosszabbítása zárja be. A külső szög és a mellette fekvő belső szög összege 180°.'},
        {own:true, t:'A háromszög bármely külső szöge egyenlő a nem mellette fekvő két belső szög összegével. A háromszög külső szögeinek összege 360°.'}],
  expl:'Ha a belső szögek α, β, γ, a külső szögek α′, β′, γ′, akkor α + β + γ = 180°, α′ = 180° − α, és α′ = β + γ. Minden csúcsnál egy külső szöget számolunk (a két lehetséges külső szög csúcsszög, egyenlők). Ebből következik, hogy egy háromszögnek legfeljebb egy derék- vagy tompaszöge lehet.',
  ex:['Ha α = 50° és β = 70°, akkor γ = 60°, és a γ-nál lévő külső szög 120° = 50° + 70°.'],
  counter:['A külső szögek összege nem 180°, hanem 360°.','A külső szög nem egyenlő a mellette fekvő belső szöggel, hanem 180°-ra egészíti ki.'],
  keys:['a belső szögek összege 180°','mi a külső szög','külső + mellette fekvő belső = 180°','a külső szög = a két nem mellette fekvő belső szög összege','a külső szögek összege 360°'],
  cards:[['Mennyi a háromszög belső szögeinek összege?','180°'],['Mennyi a külső szögek összege?','360°'],['Mivel egyenlő a háromszög külső szöge?','A két nem mellette fekvő belső szög összegével.'],
         ['Mennyi a külső szög, ha a mellette fekvő belső szög 65°?','115°'],['Lehet-e egy háromszögnek két tompaszöge?','Nem, mert akkor a szögösszeg 180° fölé menne.']]},
 {id:'23', n:23, island:3, grp:'3. Háromszögek és négyszögek', title:LIB_DEFAULT_TITLES[23],
  defs:[{t:'A háromszög oldalai szerint lehet általános, egyenlő szárú vagy szabályos (egyenlő oldalú).'},
        {t:'Az általános háromszög szögei különböző nagyságúak. Az egyenlő szárú háromszög alapon fekvő szögei egyenlők. A szabályos (egyenlő oldalú) háromszög minden szöge 60°-os.'}],
  expl:'Az általános háromszög mindhárom oldala különböző hosszú. Az egyenlő szárú háromszögnek két oldala egyenlő: ezek a <b>szárak</b>, a harmadik az <b>alap</b>, a két szár által bezárt szög a <b>szárszög</b>. A szabályos háromszög mindhárom oldala egyenlő, ezért a szabályos háromszög is egyenlő szárú (mindegyik oldala lehet alap). Az egyenlő szárú háromszög tengelyesen szimmetrikus, a szabályosnak három szimmetriatengelye van.',
  ex:['Egyenlő szárú háromszög szárszöge 42°: az alapon fekvő szögek (180° − 42°) : 2 = 69°.','Ha 42° az alapon fekvő szög, a másik alapon fekvő szög is 42°, a szárszög 96°.'],
  counter:['Nem igaz, hogy a szabályos háromszög nem egyenlő szárú: minden szabályos háromszög egyenlő szárú is.'],
  keys:['a három csoport oldalak szerint','az egyenlő szárú háromszög részei: szár, alap, szárszög','az alapon fekvő szögek egyenlők','a szabályos háromszög minden szöge 60°'],
  cards:[['Milyen háromszögek vannak oldalaik szerint?','Általános, egyenlő szárú, szabályos (egyenlő oldalú).'],['Mi igaz az egyenlő szárú háromszög szögeire?','Az alapon fekvő szögei egyenlők.'],
         ['Mekkorák a szabályos háromszög szögei?','Mind 60°.'],['Egyenlő szárú-e a szabályos háromszög?','Igen.']]},
 {id:'24', n:24, island:3, grp:'3. Háromszögek és négyszögek', title:LIB_DEFAULT_TITLES[24],
  defs:[{t:'A háromszögeket szögeik alapján három csoportba soroljuk: hegyesszögű, derékszögű és tompaszögű háromszögek.'},
        {own:true, t:'Hegyesszögű a háromszög, ha mindhárom szöge hegyesszög. Derékszögű, ha van derékszöge. Tompaszögű, ha van tompaszöge.'}],
  expl:'Elég a <b>legnagyobb</b> szöget megnézni: ha az hegyesszög, a háromszög hegyesszögű; ha derékszög, derékszögű; ha tompaszög, tompaszögű. Egy háromszögnek legfeljebb egy derékszöge vagy tompaszöge lehet, a másik kettő mindig hegyesszög. A derékszögű háromszögben a derékszöggel szemközti oldal az <b>átfogó</b>, a másik kettő a <b>befogó</b>.',
  ex:['50°, 60°, 70°: hegyesszögű.','30°, 60°, 90°: derékszögű.','20°, 40°, 120°: tompaszögű.'],
  counter:['A két hegyesszög még nem jelenti, hogy hegyesszögű: minden háromszögnek van legalább két hegyesszöge.'],
  keys:['a három csoport szögek szerint','a legnagyobb szög dönt','legfeljebb egy derék- vagy tompaszög lehet','átfogó és befogó'],
  cards:[['Mikor tompaszögű egy háromszög?','Ha van tompaszöge.'],['Milyen háromszög a 30°, 60°, 90°?','Derékszögű.'],['Melyik szöget elég megnézni?','A legnagyobbat.'],
         ['Hány hegyesszöge van legalább minden háromszögnek?','Kettő.']]},
 {id:'25', n:25, island:3, grp:'3. Háromszögek és négyszögek', title:LIB_DEFAULT_TITLES[25],
  defs:[{t:'A négyzet olyan téglalap, amelynek a szomszédos oldalai egyenlő hosszúak.'},
        {t:'A négyzet olyan rombusz, amelynek a szomszédos oldalai merőlegesek egymásra.'}],
  fig: FIG_NEGYSZOG,
  expl:'A négyzet egyszerre téglalap, rombusz, paralelogramma, trapéz, húrtrapéz és deltoid is, ezért mindegyik tulajdonságuk igaz rá. Minden oldala egyenlő, minden szöge 90°. Az átlói egyenlő hosszúak, merőlegesek egymásra, felezik egymást és a szögeket is. Négy szimmetriatengelye van (két átló és a két oldalfelező merőleges), és középpontosan is szimmetrikus.',
  ex:['A négyzet köré és bele is írható kör.'],
  counter:['Nem minden négyoldalú, egyenlő oldalú négyszög négyzet: a rombusz is ilyen, de a szögei nem feltétlenül derékszögek.'],
  keys:['a két meghatározás (téglalapból és rombuszból)','oldalai és szögei','az átlók tulajdonságai','a szimmetriái','melyik négyszögcsaládba tartozik'],
  cards:[['Hogyan határozod meg a négyzetet a téglalapból?','Olyan téglalap, amelynek a szomszédos oldalai egyenlő hosszúak.'],['Hogyan határozod meg a négyzetet a rombuszból?','Olyan rombusz, amelynek a szomszédos oldalai merőlegesek egymásra.'],
         ['Hány szimmetriatengelye van a négyzetnek?','Négy.'],['Mi igaz a négyzet átlóira?','Egyenlők, merőlegesek, felezik egymást és a szögeket.'],['Deltoid-e a négyzet?','Igen.']]},
 {id:'26', n:26, island:3, grp:'3. Háromszögek és négyszögek', title:LIB_DEFAULT_TITLES[26],
  defs:[{t:'A téglalap olyan paralelogramma, amelynek a szomszédos oldalai merőlegesek egymásra.'}],
  fig: FIG_NEGYSZOG,
  expl:'Ha egy paralelogrammának van egy 90°-os szöge, akkor az téglalap: mind a négy szöge derékszög. A szemközti oldalai párhuzamosak és egyenlő hosszúak. Az átlói <b>egyenlő hosszúak</b> és felezik egymást (de általában nem merőlegesek). Két szimmetriatengelye van: a két oldalfelező merőleges. Középpontosan is szimmetrikus. A téglalap húrtrapéz is, ezért köré kör írható.',
  ex:['A tankönyv tréfája: ha egy téglalapot „pofon csapunk”, paralelogrammát kapunk.'],
  counter:['A téglalap átlói nem szimmetriatengelyek (csak ha négyzet).','A téglalap átlói általában nem merőlegesek egymásra.'],
  keys:['a meghatározás','szögei és oldalai','az átlók: egyenlők, felezik egymást','két szimmetriatengely, középpontos szimmetria','paralelogramma és húrtrapéz is'],
  cards:[['Mi a téglalap?','Olyan paralelogramma, amelynek a szomszédos oldalai merőlegesek egymásra.'],['Mi igaz a téglalap átlóira?','Egyenlő hosszúak és felezik egymást.'],
         ['Hány szimmetriatengelye van a (nem négyzet) téglalapnak?','Kettő.'],['Szimmetriatengely-e a téglalap átlója?','Nem, csak a négyzetnél.']]},
 {id:'27', n:27, island:3, grp:'3. Háromszögek és négyszögek', title:LIB_DEFAULT_TITLES[27],
  defs:[{t:'A rombusz olyan négyszög, melynek oldalai egyenlő hosszúak.'},
        {t:'A rombusz olyan paralelogramma, amelynek minden oldala egyenlő hosszú. A rombusz olyan deltoid, amelynek minden oldala egyenlő.'}],
  fig: FIG_NEGYSZOG,
  expl:'A rombusz paralelogramma is és deltoid is, ezért mindkettő tulajdonságai igazak rá. Szemközti oldalai párhuzamosak, szemközti szögei egyenlők, szomszédos szögeinek összege 180°. Az átlói <b>merőlegesen felezik</b> egymást, és felezik a rombusz szögeit. Két szimmetriatengelye van: a két átlója. Középpontosan is szimmetrikus. A rombuszba kör írható.',
  ex:['Ha a rombusz egyik szöge 60°, a szögei 60°, 120°, 60°, 120°.'],
  counter:['A rombusz átlói általában nem egyenlő hosszúak (csak ha négyzet).','Nem minden rombusz négyzet: a szögei nem kell, hogy derékszögek legyenek.'],
  keys:['a meghatározások','paralelogramma és deltoid is','az átlók merőlegesen felezik egymást és a szögeket','szimmetriái'],
  cards:[['Mi a rombusz?','Olyan négyszög, melynek oldalai egyenlő hosszúak.'],['Mi igaz a rombusz átlóira?','Merőlegesen felezik egymást és a szögeket.'],
         ['Mik a rombusz szimmetriatengelyei?','A két átlója.'],['Deltoid-e a rombusz?','Igen.']]},
 {id:'28', n:28, island:3, grp:'3. Háromszögek és négyszögek', title:LIB_DEFAULT_TITLES[28],
  defs:[{t:'A trapéz olyan négyszög, amelynek van párhuzamos oldalpárja.'},
        {t:'A szimmetrikus trapéz olyan trapéz, melynek van oldalfelezéspontokon átmenő szimmetriatengelye. A tengelyesen szimmetrikus trapéz köré lehet kört rajzolni, ezért húrtrapéznak is nevezzük.'}],
  fig: FIG_NEGYSZOG,
  expl:'A trapéz párhuzamos oldalai az <b>alapok</b>, a másik kettő a <b>szárak</b>. A szárakon fekvő két-két szög összege 180°. A tankönyv meghatározása szerint minden paralelogramma (így a téglalap, a rombusz és a négyzet is) trapéz. A <b>húrtrapéz</b> tulajdonságai: van két párhuzamos oldala (alapok); a két szára egyenlő hosszú; az alapokon fekvő két-két szöge egyenlő; a szárakon fekvő és a szemközti szögek összege is 180°; az átlói egyenlő hosszúak, és a szimmetriatengelyen metszik egymást. Ha minden szöge egyenlő, téglalap; ha minden szöge és oldala egyenlő, négyzet.',
  ex:['Húrtrapéz alakú kert: alapok 24 m és 16 m, szárak 10 m – a kerítés 24 + 10 + 16 + 10 = 60 m.'],
  counter:['Nem igaz, hogy minden trapéz paralelogramma: a trapéz szárai nem feltétlenül párhuzamosak.','A paralelogramma általában nem húrtrapéz, mert köré nem írható kör (csak a téglalap köré).'],
  keys:['a trapéz meghatározása, alapok és szárak','a szárakon fekvő szögek összege 180°','a húrtrapéz (szimmetrikus trapéz) meghatározása','a húrtrapéz tulajdonságai','minden paralelogramma trapéz'],
  cards:[['Mi a trapéz?','Olyan négyszög, amelynek van párhuzamos oldalpárja.'],['Mi a húrtrapéz?','Tengelyesen szimmetrikus trapéz, amely köré kör rajzolható.'],
         ['Mennyi a trapéz egy szárán fekvő két szög összege?','180°'],['Mi igaz a húrtrapéz átlóira?','Egyenlő hosszúak.'],['Trapéz-e a paralelogramma?','Igen (a tankönyv meghatározása szerint).']]},
 {id:'29', n:29, island:3, grp:'3. Háromszögek és négyszögek', title:LIB_DEFAULT_TITLES[29],
  defs:[{t:'A deltoid olyan négyszög, amelyben van két-két egyenlő hosszú szomszédos oldal, átlói (átlóegyenesei) merőlegesek egymásra, és az egyik felezi a másikat.'}],
  fig: FIG_DELTOID,
  expl:'A deltoid tengelyesen szimmetrikus: a szimmetriatengelye az az átló, amelyik a másikat felezi. Ez az átló felezi a csúcsainál lévő szögeket is, és a tengelyre eső két szögön kívül a másik két szög egyenlő. Lehet <b>konvex</b> és <b>konkáv</b> is (konkáv deltoidnál az átlók nem metszik egymást, csak az átlóegyenesek). Ha egy négyszög tengelyesen szimmetrikus valamelyik átlójára, akkor deltoid. A rombusz olyan deltoid, amelynek minden oldala egyenlő. Más országokban sárkánynak is nevezik.',
  ex:['Egy háromszöget az egyik oldalegyenesére tükrözve az eredeti és a kép együtt általában deltoidot ad.'],
  counter:['A deltoid szemközti oldalai általában nem egyenlők, hanem a szomszédosak.','A deltoidnak általában nincs párhuzamos oldalpárja, ezért nem trapéz.'],
  keys:['a meghatározás','két-két egyenlő szomszédos oldal','az átlók merőlegesek, az egyik felezi a másikat','tengelyes szimmetria','konvex és konkáv deltoid'],
  cards:[['Mi a deltoid?','Olyan négyszög, amelyben van két-két egyenlő hosszú szomszédos oldal, átlói merőlegesek, és az egyik felezi a másikat.'],['Mi a deltoid szimmetriatengelye?','Az az átló, amelyik a másikat felezi.'],
         ['Lehet-e a deltoid konkáv?','Igen.'],['Deltoid-e a rombusz?','Igen, minden oldala egyenlő deltoid.']]},
 {id:'30', n:30, island:3, grp:'3. Háromszögek és négyszögek', title:LIB_DEFAULT_TITLES[30],
  defs:[{t:'A paralelogramma olyan trapéz, amelynek a szárai is párhuzamosak egymással, vagyis olyan négyszög, amelynek szemben fekvő oldalai párhuzamosak.'}],
  fig: FIG_NEGYSZOG,
  expl:'Ha egy négyszög paralelogramma, akkor két-két szemközti oldala egyenlő hosszú és párhuzamos; az átlói <b>felezik egymást</b>; két-két szemközti szöge egyenlő; bármely két szomszédos szögének összege 180°. Középpontosan szimmetrikus: a középpontja az átlók metszéspontja. Ezek megfordítása is igaz, például ha egy négyszög középpontosan szimmetrikus, akkor paralelogramma. A „paralel” görög eredetű szó, jelentése párhuzamos.',
  ex:['Ha egy paralelogramma egyik szöge 70°, a szögei 70°, 110°, 70°, 110°.'],
  counter:['A paralelogramma átlói általában nem merőlegesek (csak a rombusznál).','A paralelogramma átlói általában nem egyenlők (csak a téglalapnál).'],
  keys:['a meghatározás','oldalak: két-két párhuzamos és egyenlő','szögek: szemköztiek egyenlők, szomszédosak összege 180°','az átlók felezik egymást','középpontos szimmetria'],
  cards:[['Mi a paralelogramma?','Olyan négyszög, amelynek szemben fekvő oldalai párhuzamosak.'],['Mi igaz a paralelogramma átlóira?','Felezik egymást.'],
         ['Mennyi két szomszédos szögének összege?','180°'],['Milyen szimmetriája van mindig?','Középpontos.'],['Merőlegesek-e a paralelogramma átlói?','Általában nem, csak a rombusznál.']]},
 {id:'T5', island:3, grp:'4. Középpontos tükrözés', title:'Geometriai transzformáció, egybevágóság',
  defs:[{t:'Azokat a szabályokat, amelyek a sík minden pontjához hozzárendelnek egy-egy pontot, transzformációknak nevezzük. A P pont képe a P′.'},
        {t:'Megfordítható transzformációról beszélünk, ha minden képponthoz egyetlen eredeti pont tartozik (minden képpontnak egy őse van). A megfordítható transzformációk elterjedt elnevezése a geometriai transzformáció.'},
        {t:'Ha egy geometriai transzformáció minden alakzatot vele egybevágó képbe visz, egybevágósági transzformációnak vagy röviden egybevágóságnak hívjuk.'}],
  expl:'A transzformáció átalakítást jelent: a pontok helyét egy utasítással megváltoztatjuk. Geometriai transzformáció például a tengelyes tükrözés és a középpontos tükrözés – mindkettő egybevágóság is: távolság- és szögtartó. Nem megfordítható például, ha minden pontból merőlegest állítunk egy egyenesre, és a talppont a kép: ekkor egy képpontnak végtelen sok ősepontja van. Koordinátákkal is adhatunk transzformációt, például: mindkét koordinátát felezzük.',
  ex:['Tengelyes tükrözés: megfordítható, egybevágóság.','„Mindkét koordinátát felezzük”: megfordítható, de nem egybevágóság (a távolságok feleződnek).'],
  counter:['A merőleges vetítés egy egyenesre nem megfordítható, ezért nem geometriai transzformáció.'],
  keys:['a transzformáció meghatározása, kép és ős','a megfordítható (geometriai) transzformáció','az egybevágóság','példa: tengelyes és középpontos tükrözés'],
  cards:[['Mi a transzformáció?','Olyan szabály, amely a sík minden pontjához egy pontot rendel.'],['Mikor megfordítható egy transzformáció?','Ha minden képponthoz egyetlen eredeti pont tartozik.'],
         ['Mi az egybevágóság?','Olyan geometriai transzformáció, amely minden alakzatot vele egybevágó képbe visz.'],['Mondj két egybevágóságot!','Tengelyes tükrözés, középpontos tükrözés.']]},
 {id:'T6', island:3, grp:'4. Középpontos tükrözés', title:'Középpontos tükrözés és tulajdonságai',
  defs:[{t:'Rögzítünk a síkon egy K pontot. Egy tetszőleges A pont A′ képét úgy kapjuk, hogy az A pontot összekötjük a K ponttal, és ennek az egyenesnek az A pontot nem tartalmazó részére felmérjük a K ponttól a KA távolságot. A K pont képe önmaga. Ez a középpontos tükrözés.'}],
  expl:'Tulajdonságai: <b>távolságtartó, szögtartó, egyenestartó</b>, tehát egybevágóság. A középpontra illeszkedő egyenes képe önmaga. A középpontra nem illeszkedő egyenes és a képe párhuzamos. A félegyenes és a képe fordított állású. A szakasz képe vele párhuzamos (vagy egy egyenesre esik), de a végpontok sorrendje felcserélődik. <b>Nem változtatja meg a körüljárási irányt</b> – ugyanazt kapjuk, mint a K körüli 180°-os elforgatással. Megfordítható: ha A képe A′, akkor A′ képe A. Ha egy szakaszt egy rá nem illeszkedő pontra tükrözünk, a négy végpont paralelogrammát határoz meg.',
  ex:['Koordinátákkal: az origóra tükrözve A(2; 5) képe A′(−2; −5).','A K pont az AA′ szakasz felezőpontja.'],
  counter:['A tengelyes tükrözés megfordítja a körüljárási irányt, a középpontos nem.','A középpontos tükrözés nem tükrözés egy egyenesre: nincs tengelye.'],
  keys:['a szerkesztési utasítás','K az AA′ szakasz felezőpontja','távolság-, szög- és egyenestartó: egybevágóság','egyenes és képe párhuzamos','a körüljárási irány nem változik','megfordítható'],
  cards:[['Hol van a K középpont az A és A′ pontokhoz képest?','Az AA′ szakasz felezőpontjában.'],['Megváltoztatja-e a körüljárási irányt?','Nem.'],
         ['Mi a K-ra nem illeszkedő egyenes képe?','Vele párhuzamos egyenes.'],['Mi a középpontra illeszkedő egyenes képe?','Önmaga.'],['Mi az A(3; −1) képe az origóra tükrözve?','A′(−3; 1)']]},
 {id:'T7', island:3, grp:'5. Középpontos és tengelyes szimmetria', title:'Tengelyes és középpontos szimmetria',
  defs:[{t:'Azt a síkbeli alakzatot nevezzük tengelyesen szimmetrikusnak, amelyhez van olyan tengelyes tükrözés, amely az alakzatot önmagába viszi.'},
        {t:'Azt a síkbeli alakzatot nevezzük középpontosan szimmetrikusnak, amelyhez van olyan középpontos tükrözés, amely az alakzatot önmagába viszi.'}],
  expl:'Ha egy négyszög középpontosan szimmetrikus, akkor paralelogramma. Ha egy négyszög tengelyesen szimmetrikus valamelyik átlójára, akkor deltoid. Ha egy deltoid középpontosan szimmetrikus, akkor rombusz. Ha egy paralelogramma tengelyesen szimmetrikus az átlójára, akkor rombusz. Háromszög és páratlan oldalszámú sokszög nem lehet középpontosan szimmetrikus. Ha egy sokszög tengelyesen és középpontosan is szimmetrikus, akkor legalább két szimmetriatengelye van: a tengelyre a középpontban állított merőleges is tengely.',
  ex:['Középpontosan szimmetrikus nagybetűk: N, S, Z, H, I, O, X.','A kör tengelyesen és középpontosan is szimmetrikus.'],
  counter:['Nincs középpontosan szimmetrikus háromszög: akkor minden oldalának lenne párhuzamos párja.','A deltoid általában nem középpontosan szimmetrikus (csak ha rombusz).'],
  keys:['a tengelyes szimmetria meghatározása','a középpontos szimmetria meghatározása','melyik négyszög milyen szimmetrikus','háromszög nem lehet középpontosan szimmetrikus'],
  cards:[['Mikor tengelyesen szimmetrikus egy alakzat?','Ha van olyan tengelyes tükrözés, amely önmagába viszi.'],['Mikor középpontosan szimmetrikus?','Ha van olyan középpontos tükrözés, amely önmagába viszi.'],
         ['Melyik négyszög középpontosan szimmetrikus?','A paralelogramma (és minden fajtája).'],['Lehet-e háromszög középpontosan szimmetrikus?','Nem.'],['Középpontosan szimmetrikus-e az S betű?','Igen.']]},
 {id:'T8', island:3, grp:'5. Középpontos és tengelyes szimmetria', title:'Párhuzamos szárú szögpárok (kiegészítő anyag)',
  defs:[{t:'A középpontos tükrözéssel kapott szög szárai páronként ellentétes irányúak az eredeti szög száraihoz képest. Ezek a fordított állású szögek vagy váltószögek. Csúcsszögeknek nevezzük az olyan fordított állású szögeket, amelyeknek közös a csúcspontja.'},
        {t:'Ha egy szöget eltolunk, a megfelelő szárak egyező irányúak: ezek az egyállású szögek. Kiegészítő szögeknek nevezzük azokat a szögpárokat, amelyek egymást 180°-ra egészítik ki.'}],
  expl:'A konvex egyállású és a konvex fordított állású szögpárok egyenlők egymással (fontos, hogy mindkét szög konvex vagy mindkettő konkáv legyen). A párhuzamos szárú szögek harmadik csoportja nem egyenlő, hanem 180°-ra vagy 360°-ra egészítik ki egymást. A csúcsszögek mindig egyenlők.',
  ex:['Két metsző egyenes négy szöge közül a szemközti két-két szög csúcsszög, egyenlők.','A 72° 44′ kiegészítő szöge 107° 16′.'],
  counter:['Nem minden párhuzamos szárú szögpár egyenlő: a kiegészítő szögpár összege 180°.'],
  keys:['fordított állású szögek (váltószögek), csúcsszögek','egyállású szögek','kiegészítő szögek','melyik pár egyenlő'],
  cards:[['Mik a csúcsszögek?','Közös csúcsú, fordított állású szögek.'],['Egyenlők-e a csúcsszögek?','Igen.'],['Mik a kiegészítő szögek?','Amelyek egymást 180°-ra egészítik ki.'],
         ['Milyen szögpárt kapunk eltolással?','Egyállású szögeket.']]},
 {id:'T9', island:3, grp:'6. Sokszögek és a kör', title:'Szabályos sokszög',
  defs:[{t:'Ha a sokszög minden oldala és minden belső szöge egyenlő, akkor szabályos sokszögről beszélünk. Minden szabályos sokszög tengelyesen szimmetrikus.'},
        {t:'Az n oldalú szabályos sokszögnek n darab szimmetriatengelye van. A páros oldalszámú szabályos sokszögeknek van, a páratlan oldalszámúaknak nincs szimmetria-középpontja.'}],
  expl:'Páratlan oldalszámú szabályos sokszögben minden oldalfelező merőleges tengely, és átmegy a szemközti csúcson. Páros oldalszámúban az oldalfelező merőlegesek (két-két oldalé) és a szemközti csúcsokat összekötő egyenesek a tengelyek. Csak az egyszerű sokszögekkel foglalkozunk: a csúcsok és oldalak száma egyenlő, minden csúcsba két oldal fut be, és az oldalaknak a csúcsokon kívül nincs közös pontjuk. Nagyon sok oldalú szabályos sokszöget szemmel már nem lehet megkülönböztetni a körtől.',
  ex:['A szabályos hatszögnek 6 tengelye és szimmetria-középpontja van.','A szabályos ötszögnek 5 tengelye van, középpontja nincs.'],
  counter:['A rombusz minden oldala egyenlő, de nem szabályos, mert a szögei nem egyenlők.','A téglalap minden szöge egyenlő, de nem szabályos, mert az oldalai nem egyenlők.'],
  keys:['a meghatározás: egyenlő oldalak ÉS egyenlő szögek','n oldalú: n tengely','szimmetria-középpont csak páros oldalszámnál','a tengelyek helyzete páros és páratlan esetben'],
  cards:[['Mikor szabályos egy sokszög?','Ha minden oldala és minden belső szöge egyenlő.'],['Hány szimmetriatengelye van a szabályos 8-szögnek?','8'],
         ['Van-e szimmetria-középpontja a szabályos ötszögnek?','Nincs.'],['Szabályos-e a rombusz?','Nem (csak ha négyzet).']]},
 {id:'40', n:40, island:3, grp:'6. Sokszögek és a kör', title:LIB_DEFAULT_TITLES[40],
  defs:[{own:true, t:'A kör azoknak a pontoknak a halmaza a síkban, amelyek egy adott ponttól (a középponttól) adott távolságra (sugárnyira) vannak.'},
        {own:true, t:'Sugár: a középpontot a kör egy pontjával összekötő szakasz. Húr: a kör két pontját összekötő szakasz. Átmérő: a középponton átmenő húr, hossza a sugár kétszerese. Körív: a kör két pontja közötti része.'},
        {own:true, t:'Körcikk: két sugár és a köztük lévő körív határolja. Körszelet: egy húr és a hozzá tartozó körív határolja. Körgyűrű: két közös középpontú kör közötti síkrész.'},
        {own:true, t:'Szelő: olyan egyenes, amelynek két közös pontja van a körrel. Érintő: olyan egyenes, amelynek egy közös pontja van a körrel (az érintési pont).'}],
  fig: FIG_KOR,
  expl:'A kör minden középponton átmenő egyenesre tengelyesen szimmetrikus (végtelen sok tengelye van), és a középpontjára középpontosan is szimmetrikus. A szelő és a húr különbsége: a szelő egyenes (végtelen), a húr szakasz – a szelő körön belüli darabja húr. A kör érintője merőleges az érintési pontba húzott sugárra. Egy körön kívüli pontból két érintő húzható, és az érintőszakaszok egyenlő hosszúak. Bármely húr felezőmerőlegese átmegy a kör középpontján.',
  ex:['Ha a sugár 4 cm, az átmérő 8 cm.','A pizzaszelet körcikk, a kenyér vége körszelet (ha a kenyér kerek), az alátét-gyűrű körgyűrű.'],
  counter:['Nem minden húr átmérő: csak a középponton átmenő.','A körcikket két sugár határolja, a körszeletet egy húr – ne keverd össze!'],
  keys:['a kör meghatározása','sugár, átmérő, húr','körív, körcikk, körszelet, körgyűrű','szelő és érintő (közös pontok száma)','az érintő merőleges a sugárra'],
  cards:[['Mi a húr?','A kör két pontját összekötő szakasz.'],['Mi az átmérő?','A középponton átmenő húr; a sugár kétszerese.'],['Mi határolja a körcikket?','Két sugár és a köztük lévő körív.'],
         ['Mi határolja a körszeletet?','Egy húr és a hozzá tartozó körív.'],['Miben különbözik a szelő és a húr?','A szelő egyenes, a húr szakasz.'],['Hány közös pontja van az érintőnek a körrel?','Egy.'],
         ['Milyen szöget zár be az érintő az érintési pontba húzott sugárral?','Derékszöget.']]},
 {id:'T10', island:3, grp:'7. Szerkesztések', title:'Euklideszi szerkesztés',
  defs:[{t:'Szerkesztésről csak akkor beszélünk, ha a vonalzónknak egy élét használjuk, és betartjuk a következőket: a vonalzót két adott ponthoz illesztve meghúzhatjuk a két pontra illeszkedő egyenest; két pont távolságát körzőnyílásba vehetjük; adott pont körül adott sugárral kört rajzolhatunk; két egyenes, egyenes és kör, illetve két kör metszéspontjait megszerkesztettnek tekintjük. Ezt euklideszi szerkesztésnek nevezzük.'}],
  expl:'Nevét Alexandriai Eukleidészről kapta (Kr. e. 300 körül), aki az <b>Elemek</b> című könyvében foglalta össze a geometria alapjait. Szerkesztéskor nem használjuk a vonalzó beosztását és a szögmérőt. Egy pont akkor megszerkesztett, ha két vonal (két egyenes, egyenes és kör, vagy két kör) metszéspontja. Egy szerkesztési feladat lépései: <b>adatok</b> felvétele, <b>vázlat</b> (az adott elemek jelölésével), a <b>szerkesztés menete</b> (melyik pont melyik két vonalon van), <b>kivitelezés</b>, és a szerkeszthetőség vizsgálata (például a, β, γ adatokból nincs háromszög, ha β + γ ≥ 180°).',
  ex:['Háromszög az a oldalból és a rajta fekvő β, γ szögből: az A csúcs a B-be és a C-be másolt szög szárainak metszéspontja.'],
  counter:['A szögmérővel felmért szög nem szerkesztés, csak rajzolás.','A vonalzó centiméter-beosztásával mért szakasz sem szerkesztett.'],
  keys:['az euklideszi szerkesztés szabályai','a megszerkesztett pont: két vonal metszéspontja','tilos a szögmérő és a vonalzó beosztása','a feladat lépései: adatok, vázlat, menet, kivitelezés'],
  cards:[['Milyen eszközökkel szerkesztünk?','Körzővel és a vonalzó egy élével.'],['Mikor megszerkesztett egy pont?','Ha két vonal (egyenes vagy kör) metszéspontja.'],['Használható-e a szögmérő szerkesztéskor?','Nem.'],
         ['Ki volt Eukleidész?','Ókori görög matematikus (Kr. e. 300 körül), az Elemek szerzője.']]}
];
LIB_CONCEPTS.push(...LIB_T3);
const LIB_BY_ID = Object.fromEntries(LIB_CONCEPTS.map(c => [c.id, c]));
/* a tanári felület ezt használja: a nyitható (kész) fogalmak */
const LIB_READY = LIB_CONCEPTS.map(c => c.id);
const LIB_SEAL_XP = 50, LIB_SEAL_GOLD = 20, LIB_Q_N = 6, LIB_PASS = 5;

/* ---------- segédek ---------- */
const lbR = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const lbPick = a => a[Math.floor(Math.random() * a.length)];
const lbShuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const lbN = n => (n < 0 ? '−' : '') + Math.abs(n);                       // −3
const lbS = (n, first) => first ? lbN(n) : (n < 0 ? ' − ' : ' + ') + Math.abs(n);  // tagelőjel
const lbT = (c, lt, first) => { const a = Math.abs(c); const co = (a === 1 && lt) ? '' : String(a); return (first ? (c < 0 ? '−' : '') : (c < 0 ? ' − ' : ' + ')) + co + lt };
const lbV = () => lbPick([['a','b'],['x','y'],['m','n'],['p','q']]);
const LB_SUP = {'²':'^2','³':'^3','⁴':'^4'};

/* saját, hatványt is értő kifejezés-elemző a Könyvtár „alkoss példát” kérdéseihez:
   "-3x²y + 2xy^2 - 5" -> [{c:-3, m:{x:2,y:1}, k:'x2y1'}, …] */
function lbParse(raw) {
  let s = String(raw || '').replace(/[−–]/g, '-').replace(/[²³⁴]/g, ch => LB_SUP[ch]).replace(/[·*×\s]/g, '').replace(/,/g, '.').toLowerCase();
  if (!s) return { err: 'Üres a válasz.' };
  if (/[()]/.test(s)) return { err: 'Zárójel nélkül írd be.' };
  const parts = s.match(/[+-]?[^+-]+/g);
  if (!parts || parts.join('') !== s) return { err: 'Ezt nem tudom értelmezni.' };
  const terms = [];
  for (const p of parts) {
    const m = p.match(/^([+-]?)(\d*\.?\d*)((?:[a-z](?:\^\d+)?)*)$/);
    if (!m || (!m[2] && !m[3])) return { err: `Ezt a tagot nem értem: „${p}”.` };
    let c = m[2] ? parseFloat(m[2]) : 1; if (isNaN(c)) return { err: `Ezt a számot nem értem: „${m[2]}”.` };
    if (m[1] === '-') c = -c;
    const mm = {}; (m[3].match(/[a-z](?:\^\d+)?/g) || []).forEach(x => { mm[x[0]] = (mm[x[0]] || 0) + (x.length > 1 ? parseInt(x.slice(2), 10) : 1) });
    const k = Object.keys(mm).sort().map(l => l + mm[l]).join('');
    terms.push({ c, m: mm, k });
  }
  return { terms };
}
const lbEval = (terms, vals) => terms.reduce((s, t) => s + t.c * Object.entries(t.m).reduce((p, [l, e]) => p * Math.pow(vals[l], e), 1), 0);
const lbNum = raw => { const s = String(raw || '').replace(/[−–]/g, '-').replace(/\s/g, '').replace(/,/g, '.'); if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return null; return parseFloat(s) };

/* ---------- kérdéskészítők ---------- */
// mc: egy helyes; multi: több helyes; inp: beírós (check(raw1, raw2) -> {ok, msg})
function lbMC(q, right, wrongs, why, extra) {
  const opts = lbShuf([right, ...wrongs]);
  return Object.assign({ type: 'mc', q, opts, ok: opts.indexOf(right), sol: right, why }, extra || {});
}
function lbMulti(q, items, why, extra) {
  const it = lbShuf(items);
  return Object.assign({ type: 'multi', q, opts: it.map(x => x[0]), ok: it.map((x, i) => x[1] ? i : -1).filter(i => i >= 0),
    sol: it.filter(x => x[1]).map(x => x[0]).join(', '), why }, extra || {});
}
function lbInp(q, check, sol, why, extra) { return Object.assign({ type: 'inp', q, check, sol, why, fields: 1 }, extra || {}) }
function lbNumQ(q, ans, why, extra) {
  return lbInp(q, raw => { const v = lbNum(raw); if (v === null) return { invalid: true, msg: 'Itt egy számot várok.' }; return { ok: Math.abs(v - ans) < 1e-9 } },
    lbN(ans), why, Object.assign({ num: true }, extra || {}));
}
/* a diák-app motorjával ellenőrzött feladat (bontás, kiemelés, összevonás) */
function lbEng(q, task, fn, sol, why, extra) {
  return lbInp(q, (a, b) => { const r = fn(task, a, b); if (r.status === 'invalid') return { invalid: true, msg: r.msg };
      if (r.status === 'correct') return { ok: true, msg: r.note ? r.note.replace(/<[^>]+>/g, '') : '' };
      return { ok: false, msg: ((r.msg || r.explain || '') + '').replace(/<[^>]+>/g, '') } },
    sol, why, extra);
}
const lbTermsHTML = terms => terms.map((t, i) => lbT(t.c, t.lt, i === 0)).join('');
const lbHasEngine = () => typeof genFel === 'function' && typeof checkKi === 'function';

/* a 8. és a K1 „hány tagú?” kérdése */
function lbCountQ() {
  const [u, v] = lbV(); const pool = lbShuf([u, v, u + v, u + '²', '']); const n = lbR(2, 4);
  const ts = pool.slice(0, n).map((lt, i) => ({ c: (i && Math.random() < .5 ? -1 : 1) * lbR(1, 9), lt }));
  return lbNumQ(`Hány tagú ez a kifejezés: <b>${lbTermsHTML(ts)}</b>?`, n, 'A tagokat a + és − jelek választják el, a szorzás nem.');
}

/* ---------- A KÖNYVTÁROS KÉRDÉSBANKJA ----------
   minden bejegyzés egy függvény, ami egy (sablonnál minden hívásra új) kérdést ad vissza.
   def: meghatározás-kérdés (kikérdezésenként legalább 1), hunt: hibavadászat (legalább 1) */
const LIB_BANK = {
 '8': [
  () => lbMC('Egészítsd ki a meghatározást: „Az egytagú kifejezések közül azokat, amelyek csak ___ különböznek, egynemű kifejezéseknek nevezzük.”',
      'együtthatóikban (számszorzóikban)', ['betűikben', 'kitevőikben', 'előjelükben'], 'Egyneműek: ugyanazok a betűk, ugyanazon a kitevőn – csak a szám lehet más.', { def: true, lbl: 'egynemű – meghatározás' }),
  () => lbMC('Mi az algebrai (betűs) kifejezés?', 'Számokból és betűkből műveleti jelekkel (és zárójelekkel) felépített kifejezés.',
      ['Egy egyenlőség, amelyben betű is szerepel.', 'Csak betűkből álló szorzat.', 'Egy ismeretlen szám, amit ki kell számolni.'], 'Az egyenlőség (pl. 3x + 2 = 8) már egyenlet, nem kifejezés.', { def: true, lbl: 'algebrai kifejezés – meghatározás' }),
  () => { const [u, v] = lbV(), c = lbPick([-1, 1]) * lbR(2, 9), d = lbPick([-1, 1]) * lbR(2, 9);
      return lbMulti(`Melyek egyneműek a <b>${lbN(c)}${u}²${v}</b> taggal? Jelöld mindet!`,
        [[`−${u}²${v}`, true], [`${lbN(d)}${v}${u}²`, true], [`${Math.abs(c)}${u}${v}²`, false], [`${Math.abs(c)}${u}²`, false], [`${u}²${v}²`, false]],
        'Csak az egynemű, ahol ugyanazok a betűk ugyanazon a kitevőn vannak. A sorrend nem számít.', { lbl: 'egynemű tagok kiválogatása' }) },
  () => lbMC('Melyik NEM algebrai kifejezés?', '3x + 2 = 8', ['3x + 2', 'a · b', '5'], 'A 3x + 2 = 8 egyenlet, mert egyenlőségjel van benne.', { lbl: 'mi nem kifejezés' }),
  () => { const [u, v] = lbV(), c = lbR(2, 9);
      return lbInp(`Írj olyan tagot, amely egynemű a <b>${c}${u}²${v}</b> taggal, és <b>negatív</b> az együtthatója!`, raw => {
        const p = lbParse(raw); if (p.err) return { invalid: true, msg: p.err };
        if (p.terms.length !== 1) return { ok: false, msg: 'Egyetlen tagot írj!' };
        const t = p.terms[0], key = [u, v].sort().map(l => l + (l === u ? 2 : 1)).join('');
        if (t.k !== key) return { ok: false, msg: `Ez nem egynemű vele: ${u}²${v} betűrész kell.` };
        if (!(t.c < 0)) return { ok: false, msg: 'Az együttható legyen negatív!' };
        return { ok: true } }, `pl. −5${u}²${v}`, 'Ugyanaz a betűrész kell, és mínusz előjel.', { lbl: 'egynemű tag alkotása', ph: `pl. −2${u}^2${v}` }) },
  () => lbMC('Igaz vagy hamis? „2x és 2x² egynemű, mert egyezik az együtthatójuk.”', 'Hamis, mert az x kitevője különbözik.',
      ['Igaz, mert egyezik az együtthatójuk.', 'Hamis, mert különböző a betűjük.', 'Igaz, mert mindkettőben x van.'], 'Az egyneműségnél a betűs rész dönt, nem az együttható.', { lbl: '2x és 2x² egynemű-e' }),
  () => lbMC('Igaz vagy hamis? „5xy és −yx egynemű.”', 'Igaz: ugyanazok a betűk ugyanazon a kitevőn, a sorrend nem számít.',
      ['Hamis, mert más a betűk sorrendje.', 'Hamis, mert az egyik negatív.', 'Hamis, mert más az együtthatójuk.'], 'Az xy és az yx ugyanaz a szorzat.', { lbl: '5xy és −yx egynemű-e' }),
  () => lbMulti('Melyek a <b>4a − 3b + 7</b> kifejezés tagjai? Jelöld mindet!', [['4a', true], ['−3b', true], ['7', true], ['3b', false], ['4', false]],
      'A tag az előtte álló előjellel együtt tag: −3b.', { lbl: 'tagok felismerése' }),
  () => lbCountQ(),
  () => lbMC('Kétbalkezes Kelemen szerint a 3a²b és a 3ab² egynemű, „mert ugyanazok a betűk vannak bennük”. Mi a hiba?', 'A kitevők nem ugyanazokon a betűkön vannak.',
      ['Semmi, tényleg egyneműek.', 'Az együtthatójuk különbözik.', 'Egynemű csak egybetűs tag lehet.'], 'a²b: az a van négyzeten; ab²: a b van négyzeten.', { hunt: true, lbl: 'hibavadászat: a²b és ab²' })
 ],
 '18': [
  () => lbMC('Mi a műveletek helyes sorrendje?', 'zárójel → hatványozás → szorzás, osztás → összeadás, kivonás',
      ['hatványozás → zárójel → szorzás, osztás → összeadás, kivonás', 'zárójel → szorzás, osztás → hatványozás → összeadás, kivonás', 'balról jobbra, ahogy le van írva'], 'Zárójel, hatvány, szorzás-osztás, összeadás-kivonás.', { def: true, lbl: 'a sorrend' }),
  () => lbMC('Egészítsd ki: „A szorzás és az osztás ___, ezeket balról jobbra végezzük.”', 'egyenrangú műveletek',
      ['közül a szorzás az erősebb', 'közül az osztás az erősebb', 'az összeadás után jön'], 'Ugyanazon a szinten vannak, ezért balról jobbra haladunk.', { def: true, lbl: 'egyenrangú műveletek' }),
  () => { const a = lbR(2, 9), b = lbR(2, 9), c = lbR(2, 9); return lbNumQ(`Számold ki: <b>${a} + ${b} · ${c}</b>`, a + b * c, 'A szorzás előbb jön, mint az összeadás.', { lbl: 'a + b · c' }) },
  () => { const b = lbR(4, 12), a = b + lbR(3, 15), c = lbR(2, 9); return lbNumQ(`Számold ki: <b>${a} − ${b} + ${c}</b>`, a - b + c, 'Az összeadás és a kivonás egyenrangú: balról jobbra haladunk.', { lbl: 'a − b + c' }) },
  () => { const b = lbR(2, 6), q = lbR(2, 6), a = b * q, c = lbR(2, 5); return lbNumQ(`Számold ki: <b>${a} : ${b} · ${c}</b>`, q * c, 'Az osztás és a szorzás egyenrangú: balról jobbra haladunk.', { lbl: 'a : b · c' }) },
  () => { const c = lbR(2, 3), b = lbR(1, 4), a = b * c * c + lbR(0, 10); return lbNumQ(`Számold ki: <b>${a} − ${b} · ${c}²</b>`, a - b * c * c, 'Először hatványozunk, aztán szorzunk, végül kivonunk.', { lbl: 'a − b · c²' }) },
  () => lbInp('Írj egy műveletsort számokkal, amelyben a <b>szorzást</b> kell előbb elvégezni, mint az <b>összeadást</b>! (Zárójel nélkül.)', raw => {
      const s = String(raw || '').replace(/[−–]/g, '-').replace(/[·×x]/g, '*').replace(/\s/g, '');
      if (!s) return { invalid: true, msg: 'Üres a válasz.' };
      if (/[()]/.test(s)) return { invalid: true, msg: 'Zárójel nélkül írd!' };
      if (!/^\d+([+\-*:/]\d+)+$/.test(s)) return { invalid: true, msg: 'Csak számokat és műveleti jeleket írj, pl. 2 + 3 · 4' };
      if (!s.includes('+') || !s.includes('*')) return { ok: false, msg: 'Legyen benne összeadás és szorzás is!' };
      return { ok: true } }, 'pl. 2 + 3 · 4', 'Zárójel nélkül a szorzás mindig megelőzi az összeadást.', { lbl: 'műveletsor alkotása', ph: 'pl. 5 + 2 · 3' }),
  () => lbMC('Igaz vagy hamis? „Az összeadást mindig a kivonás előtt végezzük.”', 'Hamis: egyenrangúak, balról jobbra haladunk.',
      ['Igaz, mert az összeadás az első alapművelet.', 'Igaz, mert a kivonás csak a végén jön.', 'Hamis: a kivonást kell előbb.'], 'Pl. 20 − 8 + 2 = 14, nem 10.', { lbl: 'összeadás-kivonás sorrendje' }),
  () => lbMC('Mit jelent a zárójel a műveleti sorrendben?', 'A benne lévő műveletet végezzük el először.',
      ['A benne lévő műveletet a végén végezzük el.', 'Csak díszítés, nem változtat semmin.', 'A benne lévő számot negatívnak vesszük.'], 'A zárójel mindent megelőz.', { lbl: 'a zárójel szerepe' }),
  () => { const a = lbR(2, 6), b = lbR(2, 6), c = lbR(3, 6);
      return lbMC(`Zsugori Zénó szerint <b>${a} + ${b} · ${c} = ${(a + b) * c}</b>. Hol hibázott?`, `Előbb összeadott, pedig a szorzás az első (helyesen ${a + b * c}).`,
        [`Rosszul szorzott: ${b} · ${c} = ${b * c + 1}.`, `Sehol, ${(a + b) * c} a jó.`, `A ${c}-t is hozzá kellett volna adni.`], 'Zárójel nélkül a szorzás jön előbb.', { hunt: true, lbl: 'hibavadászat: sorrend' }) }
 ],
 'K1': [
  () => lbMC('Egészítsd ki: „A betűs kifejezések közül azokat, amelyekben csak ___ szerepel, egytagú kifejezéseknek nevezzük.”', 'szorzás vagy számmal történő osztás',
      ['összeadás vagy kivonás', 'egyetlen betű', 'szorzás vagy összeadás'], 'Az egytagúban nincs + és − (kivéve az előjelet).', { def: true, lbl: 'egytagú – meghatározás' }),
  () => lbMC('Egészítsd ki: „Ha a különböző egytagú kifejezéseket ___, akkor többtagú kifejezésekről beszélünk.”', 'összeadjuk vagy kivonjuk',
      ['összeszorozzuk', 'elosztjuk egy számmal', 'zárójelbe tesszük'], 'A + és − választja el a tagokat.', { def: true, lbl: 'többtagú – meghatározás' }),
  () => lbCountQ(),
  () => lbMulti('Melyek egytagú kifejezések? Jelöld mindet!', [['−4x²y', true], ['x : 2', true], ['7', true], ['2a + 2b', false], ['a − b', false]],
      'Egytagúban csak szorzás vagy számmal való osztás van. Egy szám is egytagú.', { lbl: 'egytagúak kiválogatása' }),
  () => lbMC('Igaz vagy hamis? „A 7 nem egytagú kifejezés, mert nincs benne betű.”', 'Hamis: egy szám is egytagú kifejezés.',
      ['Igaz: egytagúban betűnek kell lennie.', 'Igaz: a 7 nulla tagú.', 'Hamis: a 7 kéttagú.'], 'A szám tag is tag.', { lbl: 'a 7 egytagú-e' }),
  () => lbMC('Igaz vagy hamis? „Az x : 2 egytagú kifejezés.”', 'Igaz, mert csak számmal osztunk.',
      ['Hamis, mert osztás van benne.', 'Hamis, mert kéttagú: x és 2.', 'Igaz, mert egy betű van benne.'], 'A számmal való osztás belefér az egytagúba.', { lbl: 'x : 2 egytagú-e' }),
  () => lbMulti('Melyek a <b>4x − y</b> kifejezés tagjai? Jelöld mindet!', [['4x', true], ['−y', true], ['y', false], ['4', false], ['x', false]],
      'A tag az előjelével együtt: −y.', { lbl: 'tagok előjellel' }),
  () => lbInp('Írj egy <b>háromtagú</b> kifejezést, amelyben van <b>negatív</b> tag!', raw => {
      const p = lbParse(raw); if (p.err) return { invalid: true, msg: p.err };
      if (p.terms.length !== 3) return { ok: false, msg: `Ez ${p.terms.length} tagú, háromtagút kérek.` };
      if (!p.terms.some(t => t.c < 0)) return { ok: false, msg: 'Legyen benne negatív tag is!' };
      // v1.9.1 (Anna hibajelzése): a feladat nem kéri, hogy a tagok különneműek legyenek – az egyneműek is jók, csak egy tippet kapnak.
      if (new Set(p.terms.map(t => t.k)).size < 3) return { ok: true, msg: 'Érdekesség: van benne egynemű tag, ezért összevonva már kevesebb tagja lenne.' };
      return { ok: true } }, 'pl. 2a − 3b + 5', 'Három tag (a + és a − választja el őket), legalább az egyik mínusz előjellel.', { lbl: 'háromtagú alkotása', ph: 'pl. 4x − y + 1' }),
  () => { const c = lbR(2, 9), d = lbR(2, 9);
      return lbMulti(`Melyek egyneműek a <b>${c}xy</b> taggal? Jelöld mindet!`, [['−xy', true], [`${d}yx`, true], [`${c}x²y`, false], [`${c}x`, false]],
        'Ugyanaz a betűrész kell: x és y, mindkettő első hatványon.', { lbl: 'egynemű xy-nal' }) },
  () => lbMC('Kétbalkezes Kelemen: „A −4x²y háromtagú, mert három része van: −4, x² és y.” Mi a hiba?', 'Egytagú, mert a részeit csak szorzás köti össze.',
      ['Igaza van, háromtagú.', 'Kéttagú: −4 és x²y.', 'Nulla tagú, mert negatív.'], 'Tagokat csak a + és − választ el.', { hunt: true, lbl: 'hibavadászat: −4x²y' })
 ],
 'K2': [
  () => lbMC('Egészítsd ki: „A betűs kifejezésekben található ___ együtthatónak nevezzük.”', 'számszorzókat', ['betűket', 'kitevőket', 'tagokat'],
      'Az együttható a tag számszorzója.', { def: true, lbl: 'együttható – meghatározás' }),
  () => { const c = lbPick([-1, 1]) * lbR(2, 12), [u, v] = lbV(); return lbNumQ(`Mi az együtthatója a <b>${lbN(c)}${u}²${v}</b> tagnak?`, c, 'Az előjel is az együtthatóhoz tartozik.', { lbl: 'együttható leolvasása' }) },
  () => { const u = lbPick(['x', 'a', 'y', 'm']); return lbNumQ(`Mi az együtthatója a <b>−${u}</b> tagnak?`, -1, `A −${u} azt jelenti: −1 · ${u}.`, { lbl: 'láthatatlan −1' }) },
  () => { const [u, v] = lbV(); return lbNumQ(`Mi az együtthatója az <b>${u}${v}</b> tagnak?`, 1, `Az ${u}${v} azt jelenti: 1 · ${u}${v}.`, { lbl: 'láthatatlan 1' }) },
  () => lbMC('Melyik tagnak −3 az együtthatója?', '−3x²', ['3x', '−x³', 'x − 3'], 'A −3x² számszorzója −3. A −x³ együtthatója −1.', { lbl: 'melyiknek −3' }),
  () => lbMC('Igaz vagy hamis? „A 2x² együtthatója 4.”', 'Hamis: az együttható 2, a négyzet csak az x-re vonatkozik.',
      ['Igaz, mert 2² = 4.', 'Hamis: az együttható 2².', 'Hamis: az együttható x².'], 'A kitevő az x-é, nem a számé.', { lbl: '2x² együtthatója' }),
  () => lbMC('Igaz vagy hamis? „A −5ab² együtthatója −5.”', 'Igaz: az előjel is az együtthatóhoz tartozik.',
      ['Hamis: az együttható 5, előjel nélkül.', 'Hamis: az együttható −5b.', 'Hamis: az együttható 2.'], 'Az együttható a számszorzó az előjelével.', { lbl: '−5ab² együtthatója' }),
  () => { const c = lbPick([-1, 1]) * lbR(2, 9);
      return lbInp(`Írj egytagú kifejezést, amelynek az együtthatója <b>${lbN(c)}</b>, és két különböző betű van benne!`, raw => {
        const p = lbParse(raw); if (p.err) return { invalid: true, msg: p.err };
        if (p.terms.length !== 1) return { ok: false, msg: 'Egyetlen tagot írj!' };
        const t = p.terms[0]; if (Math.abs(t.c - c) > 1e-9) return { ok: false, msg: `Az együttható legyen ${lbN(c)}!` };
        if (Object.keys(t.m).length !== 2) return { ok: false, msg: 'Pontosan két különböző betű legyen benne!' };
        return { ok: true } }, `pl. ${lbN(c)}xy`, 'Szám elöl (előjellel), utána két különböző betű.', { lbl: 'tag alkotása adott együtthatóval', ph: 'pl. ' + lbN(c) + 'ab' }) },
  () => { const a = lbR(2, 9), b = lbR(2, 9); return lbNumQ(`A <b>${a}a − ${b}b</b> kifejezésben mi a b-s tag együtthatója?`, -b, 'A tag előtti mínusz is az együtthatóhoz tartozik.', { lbl: 'együttható többtagúban' }) },
  () => lbMC('Kétbalkezes Kelemen: „A 3a − 7b kifejezésben a b együtthatója 7.” Mi a hiba?', 'Lemaradt az előjel: az együttható −7.',
      ['Igaza van.', 'Az együttható 3.', 'Az együttható −7b.'], 'Az előjel is az együtthatóhoz tartozik.', { hunt: true, lbl: 'hibavadászat: lemaradt előjel' })
 ],
 'K3': [
  () => lbMC('Egészítsd ki: „Az egynemű kifejezések egymással összevonhatók úgy, hogy az ___ elvégezzük az összeadást vagy a kivonást…”', 'együtthatókkal',
      ['betűkkel', 'kitevőkkel', 'előjelekkel'], 'Az együtthatókkal számolunk, a betűs rész marad.', { def: true, lbl: 'összevonás – meghatározás' }),
  () => { const u = lbPick(['x', 'a', 'y', 'b']), a = lbR(2, 9), b = lbR(2, 9);
      return lbInp(`Vond össze: <b>${a}${u} + ${b}${u}</b>`, raw => { const p = lbParse(raw); if (p.err) return { invalid: true, msg: p.err };
        return { ok: p.terms.length === 1 && p.terms[0].k === u + '1' && p.terms[0].c === a + b } }, `${a + b}${u}`, 'Az együtthatókat adjuk össze, a betű marad.', { lbl: 'összevonás: összeadás', ph: 'pl. 5' + u }) },
  () => { const u = lbPick(['x', 'a', 'y', 'b']), a = lbR(2, 6), b = a + lbR(1, 6);
      return lbInp(`Vond össze: <b>${a}${u} − ${b}${u}</b>`, raw => { const p = lbParse(raw); if (p.err) return { invalid: true, msg: p.err };
        return { ok: p.terms.length === 1 && p.terms[0].k === u + '1' && p.terms[0].c === a - b } }, `${lbN(a - b)}${u}`, 'Az eredmény negatív is lehet.', { lbl: 'összevonás: negatív eredmény', ph: 'pl. −2' + u }) },
  () => { const t = genL1(); return lbEng(`Vond össze: <b>${exprHTML(t.terms)}</b>`, t, (task, a) => checkSimplify(task, a), exprHTML(mapToTerms(t.target)), 'Az egynemű tagokat vonjuk össze, előjelükkel együtt.', { lbl: 'összevonás: több tag', ph: 'pl. 3a − 2b' }) },
  () => lbMC('Melyik vonható össze egyetlen taggá?', '5ab − 2ba', ['3x + 2y', '2x + 3x²', '4 + 4a'], 'Az ab és a ba egynemű, így 5ab − 2ab = 3ab.', { lbl: 'mi vonható össze' }),
  () => lbMC('Igaz vagy hamis? „x + x = x²”', 'Hamis: x + x = 2x.', ['Igaz.', 'Hamis: x + x = 2.', 'Hamis: nem lehet összevonni.'], 'Összeadáskor az együtthatók adódnak össze: 1x + 1x = 2x.', { lbl: 'x + x' }),
  () => lbMC('Igaz vagy hamis? „3x² + 2x² = 5x⁴”', 'Hamis: a betűs rész változatlan marad, 5x².', ['Igaz.', 'Hamis: 6x².', 'Hamis: nem vonhatók össze.'], 'Összevonáskor a kitevő nem változik.', { lbl: '3x² + 2x²' }),
  () => { const s = lbR(5, 12);
      return lbInp(`Írj két egynemű tagot, amelyek összege <b>${s}ab</b>! (pl. két tag + vagy − jellel)`, raw => {
        const p = lbParse(raw); if (p.err) return { invalid: true, msg: p.err };
        if (p.terms.length !== 2) return { ok: false, msg: 'Pontosan két tagot írj!' };
        if (!p.terms.every(t => t.k === 'a1b1')) return { ok: false, msg: 'Mindkét tag ab-s legyen!' };
        if (p.terms.some(t => t.c === 0)) return { ok: false, msg: 'Nullás tagot ne írj!' };
        if (Math.abs(p.terms[0].c + p.terms[1].c - s) > 1e-9) return { ok: false, msg: `Összevonva nem ${s}ab jön ki.` };
        return { ok: true } }, `pl. 2ab + ${s - 2}ab`, 'Két ab-s tag, amelyek együtthatóinak összege ' + s + '.', { lbl: 'egynemű tagok alkotása', ph: 'pl. 3ab + 4ab' }) },
  () => lbMC('Mi marad változatlan az összevonáskor?', 'A betűs rész (a betűk és a kitevőik).', ['Az együttható.', 'Az előjel.', 'A tagok száma.'], 'Csak az együttható változik.', { lbl: 'mi marad változatlan' }),
  () => lbMC('Kétbalkezes Kelemen: <b>3x + 2y = 5xy</b>. Melyik szabályt sértette meg?', 'Csak egynemű tagokat lehet összevonni, a 3x és a 2y nem egynemű.',
      ['Rosszul adta össze: 3 + 2 = 6.', 'Semmit, ez jó.', 'A betűket is össze kellett volna adni: 5x + y.'], 'A 3x + 2y így marad.', { hunt: true, lbl: 'hibavadászat: különneműek' })
 ],
 'K4': [
  () => lbMC('Egészítsd ki: „Ha a betűk helyére ___ helyettesítünk, akkor a kifejezés helyettesítési értékét kapjuk meg.”', 'konkrét számokat',
      ['más betűket', 'zárójeleket', 'egynemű tagokat'], 'A helyettesítési érték egy szám.', { def: true, lbl: 'helyettesítési érték – meghatározás' }),
  () => { const p = lbR(2, 5), q = lbR(2, 5), u = lbR(1, 5), v = -lbR(1, 5);
      return lbNumQ(`Mennyi <b>${p}a + ${q}b</b>, ha a = ${u} és b = ${lbN(v)}?`, p * u + q * v, `${p} · ${u} + ${q} · (${lbN(v)}) = ${lbN(p * u + q * v)}`, { lbl: 'pa + qb értéke' }) },
  () => { const n = lbR(2, 6); return lbNumQ(`Mennyi <b>x²</b>, ha x = −${n}?`, n * n, `(−${n})² = ${n * n}, mert mínuszszor mínusz plusz.`, { lbl: 'x² negatív x-re' }) },
  () => { const p = lbR(2, 5), u = lbR(1, 6), w = lbR(1, 6);
      return lbNumQ(`Mennyi <b>${p}a − b</b>, ha a = ${u} és b = −${w}?`, p * u + w, `${p} · ${u} − (−${w}) = ${p * u + w}`, { lbl: 'pa − b értéke' }) },
  () => { const p = lbR(2, 6), q = lbR(1, 9), r = lbR(1, 6), s = lbR(1, 9), u = lbPick([-3, -2, -1, 2, 3, 4]);
      const terms = [mk(p, 'x'), mk(-q, ''), mk(r, 'x'), mk(s, '')], target = combine(terms), vals = { x: new Q(u) };
      const t = { level: 3, vars: ['x'], terms, target, vals, value: evalMap(target, vals) };
      return lbInp(`Vond össze, majd számold ki az értékét, ha x = ${lbN(u)}: <b>${exprHTML(terms)}</b>`, (a, b) => {
          const r2 = checkL3(t, a, b); if (r2.status === 'invalid' || r2.status === 'unsimplified') return { invalid: true, msg: (r2.msg || '').replace(/<[^>]+>/g, '') };
          return { ok: r2.status === 'correct', msg: r2.status === 'partial' ? (r2.eOk ? 'Jó az összevonás, de az érték nem stimmel.' : 'Az értéket jól számoltad a saját alakodból, de az összevonás hibás.') : '' } },
        `${exprHTML(mapToTerms(target))}, az értéke ${lbN(t.value.n / t.value.d)}`, 'Előbb összevonás, aztán behelyettesítés – a negatív számot zárójelbe!', { fields: 2, labels: ['Összevont alak', 'Az értéke'], lbl: 'összevonás + helyettesítés' }) },
  () => lbMC('Melyik a helyes behelyettesítés, ha x = −2, és a kifejezés 3x²?', '3 · (−2)²', ['3 · −2²', '(3 · (−2))²', '3 · (−2) · 2'], 'A negatív számot zárójelbe tesszük, és csak az x van négyzeten.', { lbl: 'helyes behelyettesítés' }),
  () => lbMC('Igaz vagy hamis? „Ha x = −3, akkor −x értéke −3.”', 'Hamis: −(−3) = 3.', ['Igaz.', 'Hamis: −x értéke 0.', 'Hamis: −x értéke −6.'], 'A −x az x ellentettje.', { lbl: '−x értéke' }),
  () => lbMC('Igaz vagy hamis? „A negatív számot behelyettesítéskor zárójelbe tesszük.”', 'Igaz, különben elveszhet az előjele.',
      ['Hamis, a zárójel fölösleges.', 'Hamis, csak a pozitívat tesszük zárójelbe.', 'Igaz, de csak ha x² van.'], 'Pl. 3 · (−2), nem 3 · −2.', { lbl: 'negatív szám zárójelben' }),
  () => { const u = lbPick([-2, -1, 2, 3]), v = lbR(4, 15);
      return lbInp(`Írj olyan kifejezést az <b>x</b> betűvel, amelynek az értéke x = ${lbN(u)} esetén <b>${v}</b>!`, raw => {
        const p = lbParse(raw); if (p.err) return { invalid: true, msg: p.err };
        if (p.terms.some(t => Object.keys(t.m).some(l => l !== 'x'))) return { invalid: true, msg: 'Csak az x betűt használd!' };
        if (!p.terms.some(t => t.m.x)) return { ok: false, msg: 'Legyen benne x is!' };
        const val = lbEval(p.terms, { x: u }); return { ok: Math.abs(val - v) < 1e-9, msg: Math.abs(val - v) < 1e-9 ? '' : `Ennek az értéke ${lbN(Math.round(val * 100) / 100)}.` } },
        `pl. x ${v - u < 0 ? '−' : '+'} ${Math.abs(v - u)}`, 'Próbáld ki: helyettesítsd be az x helyére a számot.', { lbl: 'kifejezés alkotása adott értékre', ph: 'pl. 2x + 3' }) },
  () => lbMC('Zsugori Zénó: „Ha x = −3, akkor x² = −9.” Hol hibázott?', 'A −3-at zárójelbe kell tenni: (−3)² = 9.', ['Sehol, ez jó.', 'x² = −6.', 'x² = 6.'], 'Mínuszszor mínusz plusz.', { hunt: true, lbl: 'hibavadászat: (−3)²' })
 ],
 'K5': [
  () => lbMC('Egészítsd ki: „…a zárójel felbontásakor a zárójelben lévő ___ tagot meg kell szoroznunk a szorzótényezővel…”', 'összes', ['első', 'utolsó', 'pozitív'],
      'A szorzó minden taghoz elér.', { def: true, lbl: 'zárójelbontás – meghatározás' }),
  () => { const t = genFel(1); return lbEng(`Bontsd fel a zárójelet: <b>${partsHTML(t.parts)}</b>`, t, (k, a) => checkFel(k, a), exprHTML(mapToTerms(t.target)), 'Minden tagot megszorzunk.', { lbl: 'bontás: pozitív szorzó', ph: 'pl. 3x + 6' }) },
  () => { let t; do { t = genFel(2) } while (t.combine); return lbEng(`Bontsd fel a zárójelet: <b>${partsHTML(t.parts)}</b>`, t, (k, a) => checkFel(k, a), exprHTML(mapToTerms(t.target)), 'Negatív szorzónál minden előjel megfordul.', { lbl: 'bontás: negatív szorzó', ph: 'pl. −2a + 8' }) },
  () => { const x = lbPick(['x', 'a', 'y']), n = lbR(2, 9); const parts = [{ f: mk(-1, ''), inner: [mk(1, x), mk(-n, '')] }];
      const products = expandParts(parts), t = { topic: 'zk', kind: 'fel', level: 2, vars: [x], parts, products, target: combine(products) };
      return lbEng(`Bontsd fel a zárójelet: <b>${partsHTML(parts)}</b>`, t, (k, a) => checkFel(k, a), `−${x} + ${n}`, 'A zárójel előtti mínusz minden előjelet megfordít.', { lbl: 'bontás: mínusz a zárójel előtt', ph: 'pl. −x + 5' }) },
  () => { let t; do { t = genFel(3) } while (!t.two);
      return lbEng(`Bontsd fel, majd vond össze: <b>${partsHTML(t.parts)}</b>`, t, (k, a, b) => checkFel2(k, a, b), exprHTML(mapToTerms(t.target)), 'Előbb minden zárójelet felbontunk, aztán összevonjuk az egyneműeket.', { fields: 2, labels: ['Felbontva (még összevonás nélkül)', 'Összevonva'], lbl: 'két zárójel bontása' }) },
  () => { let k, a; do { k = lbR(2, 6); a = lbR(2, 5) } while (k * a === k + a); const b = lbR(1, 7);
      return lbMC(`Melyik egyenlő a <b>${k}(${a}x − ${b})</b> kifejezéssel?`, `${k * a}x − ${k * b}`, [`${k * a}x − ${b}`, `${k + a}x − ${k * b}`, `${k * a}x + ${k * b}`], 'Minden tagot megszorzunk, az előjel marad.', { lbl: 'melyik a felbontás' }) },
  () => lbMC('Igaz vagy hamis? „−(a + b) = −a + b”', 'Hamis: mindkét tag előjele megfordul, −a − b.', ['Igaz.', 'Hamis: a + b.', 'Hamis: −a + b + 1.'], 'A mínusz a zárójel minden tagjához elér.', { lbl: '−(a + b)' }),
  () => { const k = lbR(2, 6), m = lbR(1, 6); const T = combine([mk(k, 'a'), mk(-k * m, '')]);
      return lbInp(`Írj olyan zárójeles szorzatot, amely felbontva <b>${k}a − ${k * m}</b>!`, raw => {
        const p = parseFactored(raw, ['a']); if (p.nofactor) return { invalid: true, msg: 'Zárójeles szorzatot írj, pl. 2(a − 3).' };
        if (p.err) return { invalid: true, msg: p.err }; if (p.F.c.zero) return { invalid: true, msg: 'Nullát ne írj a zárójel elé!' };
        const prod = combine(p.inner.map(t => mulT(p.F, t)));
        const ok = prod.size === T.size && [...T].every(([kk, c]) => prod.has(kk) && prod.get(kk).eq(c));
        if (ok && p.trivial) return { ok: false, msg: 'A zárójel elé is írj egy számot!' };
        return { ok, msg: ok ? '' : 'Bontsd fel a saját válaszod: nem ez jön ki.' } }, `pl. ${k}(a − ${m})`, 'Ez a kiemelés: a zárójelbontás fordítottja.', { lbl: 'szorzat alkotása', ph: 'pl. 3(a − 2)' }) },
  () => { const k = lbR(2, 9), n = lbR(1, 9); return lbNumQ(`A <b>${k}(x − ${n})</b> kifejezésben mi a szorzótényező?`, k, 'A zárójel előtt álló szám a szorzótényező.', { lbl: 'a szorzótényező' }) },
  () => { const k = lbR(2, 6), n = lbR(2, 9);
      return lbMC(`Rövidkarú Troll: <b>${k}(x + ${n}) = ${k}x + ${n}</b>. Mi a hiba?`, `Csak az első tagot szorozta meg, helyesen ${k}x + ${k * n}.`,
        ['Semmi hiba.', 'Az x-et nem kellett volna megszorozni.', `Össze kellett volna adni: ${k + n}x.`], 'A szorzó minden taghoz elér.', { hunt: true, lbl: 'hibavadászat: Rövidkarú Troll' }) }
 ],
 'K6': [
  () => lbMC('Egészítsd ki: „…a közös osztó lesz az egyik tényező, a visszamaradó ___ összege vagy különbsége zárójelbe téve a másik tényező.”', 'hányadosok',
      ['szorzatok', 'tagok', 'maradékok'], 'Minden tagot elosztunk, a hányadosok mennek a zárójelbe.', { def: true, lbl: 'kiemelés – meghatározás' }),
  () => { const t = genKi(1); return lbEng(`Emeld ki a közös tényezőt: <b>${exprHTML(t.terms)}</b>`, t, (k, a) => checkKi(k, a), factoredHTML(t.F, t.inner), 'A legnagyobb közös osztót emeld ki. Ellenőrizd visszaszorzással!', { lbl: 'kiemelés: szám', ph: 'pl. 3(2x + 5)' }) },
  () => { const t = genKi(2); return lbEng(`Emeld ki a közös tényezőt: <b>${exprHTML(t.terms)}</b>`, t, (k, a) => checkKi(k, a), factoredHTML(t.F, t.inner), 'A legnagyobb közös osztót emeld ki. Ellenőrizd visszaszorzással!', { lbl: 'kiemelés: közepes', ph: 'pl. −4(x − 2)' }) },
  () => { const [u, v] = lbV(), w = lbPick(['c', 'z', 'r']); const F = mk(1, u), inner = [mk(1, v), mk(1, w)], terms = inner.map(t => mulT(F, t));
      const t = { topic: 'zk', kind: 'ki', level: 2, vars: [u, v, w], F, inner, terms, target: combine(terms) };
      return lbEng(`Emeld ki a közös betűt: <b>${exprHTML(terms)}</b>`, t, (k, a) => checkKi(k, a), factoredHTML(F, inner), 'A minden tagban szereplő betűt emeljük ki.', { lbl: 'kiemelés: betű', ph: 'pl. a(b + c)' }) },
  () => { const u = lbPick(['x', 'a', 'y']), n = lbR(2, 9); const F = mk(1, u), inner = [mk(1, u), mk(n, '')], terms = inner.map(t => mulT(F, t));
      const t = { topic: 'zk', kind: 'ki', level: 3, vars: [u], F, inner, terms, target: combine(terms) };
      return lbEng(`Emeld ki a közös betűt: <b>${u}² + ${n}${u}</b>`, t, (k, a) => checkKi(k, a), `${u}(${u} + ${n})`, `Az ${u}² = ${u} · ${u}, ebből egy ${u} kiemelhető.`, { lbl: 'kiemelés: x² + nx', ph: 'pl. x(x + 3)' }) },
  () => { const t = genKi(3); return lbEng(`Emeld ki a közös tényezőt: <b>${exprHTML(t.terms)}</b>`, t, (k, a) => checkKi(k, a), factoredHTML(t.F, t.inner), 'Számot és betűt is kiemelhetsz egyszerre.', { lbl: 'kiemelés: szám és betű', ph: 'pl. 3x(2y − 3)' }) },
  () => { const g = lbR(2, 5); let a, b; do { a = lbR(2, 5); b = lbR(1, 7) } while (gcd(a, b) !== 1 || a === b);
      return lbMC(`Melyik a <b>${g * a}x + ${g * b}</b> helyes kiemelése?`, `${g}(${a}x + ${b})`, [`${g}(${a}x + ${g * b})`, `${g}(${g * a}x + ${g * b})`, `${g * a}(x + ${g * b})`],
        'Minden tagot elosztunk a kiemelt számmal.', { lbl: 'melyik a kiemelés' }) },
  () => lbMC('Melyik a <b>4ab + 6a</b> teljes kiemelése?', '2a(2b + 3)', ['2(2ab + 3a)', 'a(4b + 6)', '2a(2b + 6a)'], 'A 2(2ab + 3a) és az a(4b + 6) helyes, de félút: a zárójelben még van közös tényező.', { lbl: 'teljes kiemelés: 4ab + 6a' }),
  () => lbMC('Igaz vagy hamis? „A 12a + 8 = 2(6a + 4) átalakítás hibás.”', 'Hamis: helyes, csak nem teljes – a 4(3a + 2) a legszebb.',
      ['Igaz: a 8-at nem osztotta el.', 'Igaz: 2-t nem lehet kiemelni.', 'Hamis: ez a teljes kiemelés.'], 'A 6a + 4-ből még 2 kiemelhető.', { lbl: 'félút felismerése' }),
  () => { const g = lbR(2, 6); let p, q; do { p = lbR(1, 5); q = lbR(1, 7) } while (gcd(p, q) !== 1);
      return lbNumQ(`Mi a legnagyobb szám, amit a <b>${g * p}x − ${g * q}</b> kifejezésből ki lehet emelni?`, g, 'A két együttható legnagyobb közös osztója.', { lbl: 'legnagyobb közös osztó' }) },
  () => { const g = lbR(2, 6); return lbInp(`Írj egy <b>kéttagú</b> kifejezést, amelyből <b>${g}</b>-t ki lehet emelni!`, raw => {
      const p = lbParse(raw); if (p.err) return { invalid: true, msg: p.err };
      if (p.terms.length !== 2) return { ok: false, msg: 'Pontosan két tagot írj!' };
      if (p.terms[0].k === p.terms[1].k) return { ok: false, msg: 'A két tag ne legyen egynemű, mert akkor összevonható!' };
      if (!p.terms.every(t => Number.isInteger(t.c) && t.c !== 0 && t.c % g === 0)) return { ok: false, msg: `Mindkét tag együtthatója legyen osztható ${g}-vel!` };
      return { ok: true } }, `pl. ${2 * g}x + ${3 * g}`, `Mindkét együttható legyen ${g} többszöröse.`, { lbl: 'kifejezés alkotása kiemeléshez', ph: `pl. ${g}a + ${2 * g}` }) },
  () => lbMC('Igaz vagy hamis? „A kiemelést visszaszorzással ellenőrizhetjük.”', 'Igaz: a zárójelet felbontva az eredeti kifejezést kapjuk.',
      ['Hamis: csak osztással lehet ellenőrizni.', 'Hamis: a kiemelést nem lehet ellenőrizni.', 'Igaz, de csak ha szám a kiemelt tényező.'], 'A kiemelés és a zárójelbontás egymás fordítottja.', { lbl: 'ellenőrzés visszaszorzással' }),
  () => { const g = lbR(2, 5); let a, b; do { a = lbR(2, 5); b = lbR(2, 7) } while (gcd(a, b) !== 1);
      return lbMC(`Rövidkarú Troll: <b>${g * a}x + ${g * b} = ${g}(${a}x + ${g * b})</b>. Mi a hiba?`, `A ${g * b}-t nem osztotta el ${g}-vel, helyesen ${g}(${a}x + ${b}).`,
        ['Semmi hiba.', `Az ${a}x-et nem kellett volna osztani.`, `${g}-t nem lehet kiemelni.`], 'Minden tagot el kell osztani a kiemelt számmal.', { hunt: true, lbl: 'hibavadászat: Rövidkarú Troll' }) },
  () => lbMC('Kétbalkezes Kelemen: <b>ab + a = a(b + 0)</b>. Mi a hiba?', 'Ahol a tagban csak az a állt, 1 marad a helyén: a(b + 1).',
      ['Semmi hiba.', 'Az a-t nem lehet kiemelni.', 'Helyesen a(b + a).'], 'a : a = 1, nem 0. Visszaszorozva: a(b + 0) = ab, ami nem az eredeti.', { hunt: true, lbl: 'hibavadászat: a(b + 0)' })
 ]
};

/* ---------- a Tervezők szigetének kérdésbankja (v1.11) ---------- */
const Q4ALL = ['négyzet', 'téglalap', 'rombusz', 'paralelogramma', 'trapéz', 'húrtrapéz', 'deltoid'];
const Q4SUP = { 'négyzet': ['téglalap', 'rombusz', 'paralelogramma', 'trapéz', 'húrtrapéz', 'deltoid'], 'téglalap': ['paralelogramma', 'trapéz', 'húrtrapéz'],
  'rombusz': ['paralelogramma', 'trapéz', 'deltoid'], 'paralelogramma': ['trapéz'], 'húrtrapéz': ['trapéz'], 'deltoid': [], 'trapéz': [] };
const Q4PROP = {
  'az átlói felezik egymást': ['négyzet', 'téglalap', 'rombusz', 'paralelogramma'],
  'az átlói egyenlő hosszúak': ['négyzet', 'téglalap', 'húrtrapéz'],
  'az átlói merőlegesek egymásra': ['négyzet', 'rombusz', 'deltoid'],
  'minden oldala egyenlő': ['négyzet', 'rombusz'],
  'minden szöge egyenlő': ['négyzet', 'téglalap'],
  'középpontosan szimmetrikus': ['négyzet', 'téglalap', 'rombusz', 'paralelogramma'],
  'tengelyesen szimmetrikus': ['négyzet', 'téglalap', 'rombusz', 'húrtrapéz', 'deltoid'],
  'van párhuzamos oldalpárja': ['négyzet', 'téglalap', 'rombusz', 'paralelogramma', 'trapéz', 'húrtrapéz'],
  'köré kör írható': ['négyzet', 'téglalap', 'húrtrapéz']
};
const q4Name = x => x === 'húrtrapéz' ? 'húrtrapéz (szimmetrikus trapéz)' : x;
/* „Minden X Y.” – igaz vagy hamis; X vagy Y a vizsgált négyszög */
function q4Rel(f) {
  let x, y; do { if (Math.random() < .5) { x = f; y = lbPick(Q4ALL) } else { x = lbPick(Q4ALL); y = f } } while (x === y);
  const t = Q4SUP[x].includes(y);
  return lbMC(`Igaz vagy hamis? „Minden ${x} ${y}.”`, t ? 'Igaz' : 'Hamis', [t ? 'Hamis' : 'Igaz'],
    t ? `A ${x} rendelkezik a ${y} minden meghatározó tulajdonságával.` : `Van olyan ${x}, amelyik nem ${y}.`, { lbl: `minden ${x} ${y}?` });
}
/* több helyes: mely tulajdonságok igazak MINDEN X-re */
function q4Props(f) {
  const ks = lbShuf(Object.keys(Q4PROP)), tr = ks.filter(k => Q4PROP[k].includes(f)), fa = ks.filter(k => !Q4PROP[k].includes(f));
  const nt = Math.min(3, tr.length);
  return lbMulti('', lbShuf([...tr.slice(0, nt), ...fa.slice(0, 5 - nt)]).map(k => [k, Q4PROP[k].includes(f)]),
    'Csak azt jelöld, ami az összes ilyen négyszögre igaz, nem csak némelyikre.', { lbl: `${f}: tulajdonságok` });
}
const q4Ra = w => ({ 'négyzet': 'négyzetre', 'téglalap': 'téglalapra', 'rombusz': 'rombuszra', 'paralelogramma': 'paralelogrammára', 'trapéz': 'trapézra', 'húrtrapéz': 'húrtrapézra', 'deltoid': 'deltoidra' })[w];
function q4PropsQ(f) {
  const q = q4Props(f); q.q = `Mely tulajdonságok igazak <b>minden ${q4Ra(f)}</b>? Jelöld mindet!`; return q;
}
const angKind = a => a === 0 ? 'nullszög' : a < 90 ? 'hegyesszög' : a === 90 ? 'derékszög' : a < 180 ? 'tompaszög' : a === 180 ? 'egyenesszög' : a < 360 ? 'homorúszög' : 'teljesszög';
const ANG_KINDS = ['nullszög', 'hegyesszög', 'derékszög', 'tompaszög', 'egyenesszög', 'homorúszög', 'teljesszög'];
function triAngles(kind) {           // egész fokos szögek, kind: hegyes | derék | tompa
  let a, b, c;
  do { if (kind === 'derék') { a = 90; b = lbR(15, 75); c = 90 - b }
       else if (kind === 'tompa') { a = lbR(95, 160); b = lbR(5, 180 - a - 5); c = 180 - a - b }
       else { a = lbR(46, 89); b = lbR(91 - a, 89); c = 180 - a - b } }
  while (!(b > 0 && c > 0) || (kind === 'hegyes' && (a >= 90 || b >= 90 || c >= 90)));
  return lbShuf([a, b, c]);
}
const KAM = 'Alakváltó', TOR = 'Kurtakezű', KUK = 'FeleMás', POK = 'Szakasz Foglya';   // v1.13: új nevek (Laci); a névelő a mondatban van: Az Alakváltó, A Kurtakezű, A FeleMás, A Szakasz Foglya

const LIB_BANK_T3 = {
 '19': [
  () => lbMC('Mikor nevezünk egy síkidomot konvexnek?', 'Ha bármely két pontját összekötő szakasz nem lép ki a síkidomból.',
      ['Ha minden oldala egyenlő.', 'Ha van olyan két pontja, amelyet összekötő szakasz kilép belőle.', 'Ha a határvonala csak szakaszokból áll.'], 'A konvexség a pontokat összekötő szakaszokról szól.', { def: true, lbl: 'konvex – meghatározás' }),
  () => lbMC('Mi a sokszög?', 'Egymáshoz csatlakozó, záródó töröttvonal által határolt síkidom.',
      ['Olyan síkidom, amelynek legalább négy oldala van.', 'Bármilyen síkidom, amelynek van csúcsa.', 'Egymást metsző egyenesek összessége.'], 'A záródó töröttvonal a sokszögvonal, amit határol, az a sokszög.', { def: true, lbl: 'sokszög – meghatározás' }),
  () => lbMulti('Melyek a geometria alapfogalmai, amelyeket nem definiálunk? Jelöld mindet!', [['pont', true], ['egyenes', true], ['sík', true], ['tér', true], ['szakasz', false], ['szög', false]],
      'A félegyenes, a szakasz és a szög már definiált fogalom.', { lbl: 'alapfogalmak' }),
  () => { const k = Math.random() < .5 ? 'konkáv' : 'konvex', o = k === 'konvex' ? 'konkáv' : 'konvex';
      const right = gShape(lbPick(G_SHAPES[k])), wr = lbShuf(G_SHAPES[o]).slice(0, 3).map(gShape);
      return lbMC(`Melyik síkidom <b>${k}</b>?`, right, wr, k === 'konkáv' ? 'A konkáv síkidomnak van „behorpadása”: két pontját összekötő szakasz kilép belőle.' : 'A konvex síkidomnak nincs behorpadása.', { lbl: `${k} síkidom felismerése` }) },
  () => lbMC('Igaz vagy hamis? „Minden síkidom sokszög.”', 'Hamis, például a kör nem sokszög.', ['Igaz.', 'Hamis, mert van sokszög, amelyik nem síkidom.', 'Igaz, ha konvex.'],
      'Minden sokszög síkidom, de fordítva nem igaz.', { lbl: 'síkidom – sokszög' }),
  () => lbMC('Melyik sokszögnek nincs konkáv változata?', 'a háromszögnek', ['a négyszögnek', 'az ötszögnek', 'a hatszögnek'], 'Minden háromszög konvex; négyszögtől kezdve van konkáv változat.', { lbl: 'konkáv háromszög nincs' }),
  () => lbMC('Konvex-e egy félsík?', 'Igen: bármely két pontját összekötő szakasz a félsíkban marad.', ['Nem, mert végtelen.', 'Nem, mert nincs csúcsa.', 'Csak ha kör alakú.'],
      'Végtelenbe nyúló alakzat is lehet konvex.', { lbl: 'félsík konvex' }),
  () => lbMC(`Az ${KAM} azt mondja: „A kör sokszög, csak nagyon sok oldala van.” Mi a hiba?`, 'A kör határa nem szakaszokból áll, ezért nem sokszög.',
      ['Semmi, a kör tényleg sokszög.', 'A kör konkáv, ezért nem sokszög.', 'A körnek nincs határa.'], 'Nagyon sok oldalú szabályos sokszög hasonlít a körre, de matematikailag más alakzat.', { hunt: true, lbl: 'hibavadászat: kör sokszög-e' }),
  () => lbMC('Mi a szög?', 'Egy pontból kiinduló két félegyenes és az általuk határolt síkrész.', ['Két metsző egyenes.', 'Két szakasz, amelynek közös a végpontja.', 'Egy egyenes két darabja.'],
      'A közös kezdőpont a csúcs, a félegyenesek a szárak.', { def: true, lbl: 'szög – meghatározás' })
 ],
 '20': [
  () => lbMC('Mikor tompaszög az α?', 'ha 90° < α < 180°', ['ha α > 90°', 'ha 90° < α < 360°', 'ha α = 180°'], 'A 180° már egyenesszög, fölötte homorúszög jön.', { def: true, lbl: 'tompaszög – határok' }),
  () => lbMC('Mikor homorúszög az α?', 'ha 180° < α < 360°', ['ha 90° < α < 180°', 'ha α > 90°', 'ha α = 360°'], 'A homorúszög 180° és 360° között van.', { def: true, lbl: 'homorúszög – határok' }),
  () => { const a = lbPick([lbR(1, 89), 90, lbR(91, 179), 180, lbR(181, 359), 360, lbR(1, 89) + .5]); const k = angKind(a);
      return lbMC(`Milyen szög a <b>${String(a).replace('.', ',')}°</b>?`, k, lbShuf(ANG_KINDS.filter(x => x !== k)).slice(0, 3), 'Nézd meg, melyik két határ közé esik.', { lbl: 'szögfajta felismerése' }) },
  () => { const d = lbPick([30, 45, 60, 90, 120, 180, 270, 360]); return lbNumQ(`Hány perc (′) a <b>${d}°</b>?`, d * 60, '1° = 60′, ezért 60-nal szorzunk.', { lbl: 'fok → perc' }) },
  () => { const d = lbPick([90, 180, 360, 45, 135]), m = d * 60; const k = angKind(d);
      return lbMC(`Milyen szög a <b>${m}′</b>?`, k, lbShuf(ANG_KINDS.filter(x => x !== k)).slice(0, 3), `${m}′ : 60 = ${d}°.`, { lbl: 'perc → szögfajta' }) },
  () => lbMC('Hány perc 1°?', '60′', ['100′', '360′', '10′'], 'Ugyanúgy, mint az órán: 1 fok = 60 perc.', { lbl: '1° = 60′' }),
  () => lbMC(`Az ${KAM} szerint a 180° „a legnagyobb tompaszög”. Mi a hiba?`, 'A 180° egyenesszög; a tompaszög kisebb 180°-nál.',
      ['Semmi hiba.', 'A 180° derékszög.', 'A 180° homorúszög.'], 'Tompaszög: 90° < α < 180° – a 180° már nem tartozik bele.', { hunt: true, lbl: 'hibavadászat: 180° tompaszög-e' }),
  () => lbMC('Mekkora a teljesszög?', '360°', ['180°', '90°', '400°'], 'A teljesszög egy teljes körülfordulás.', { lbl: 'teljesszög' })
 ],
 'T1': [
  () => lbMC('Mi a szakasz felezőmerőlegese?', 'A szakasz felezőpontján átmenő, a szakaszra merőleges egyenes.',
      ['A szakasz egyik végpontjában állított merőleges.', 'A szakasz felezőpontján átmenő bármely egyenes.', 'A szakaszt két egyenlő részre osztó pont.'], 'Két feltétel kell: a felezőponton megy át ÉS merőleges.', { def: true, lbl: 'felezőmerőleges – meghatározás' }),
  () => lbMC('Mi igaz a felezőmerőleges minden pontjára?', 'Egyenlő távol van a szakasz két végpontjától.', ['A szakasz felezőpontjában van.', 'Egyenlő távol van a szakasz egyenesétől és a felezőponttól.', 'Rajta van a szakaszon.'],
      'Ezért kapjuk két egyenlő sugarú kör metszéspontjaival.', { def: true, lbl: 'felezőmerőleges pontjai' }),
  () => lbMC('Minek a középpontja a háromszög három oldalfelező merőlegesének metszéspontja?', 'a háromszög köré írt körének', ['a háromszögbe írt körének', 'a súlypontnak', 'a magasságpontnak'],
      'A metszéspont egyenlő távol van a három csúcstól.', { lbl: 'köré írt kör' }),
  () => { const k = lbPick(['hegyesszögű', 'derékszögű', 'tompaszögű']), r = { 'hegyesszögű': 'a háromszög belsejében', 'derékszögű': 'a leghosszabb oldal felezőpontjában', 'tompaszögű': 'a háromszögön kívül' };
      return lbMC(`Hol van a köré írt kör középpontja <b>${k}</b> háromszögben?`, r[k], Object.values(r).filter(x => x !== r[k]).concat(['mindig a súlypontban']), 'A felezőmerőlegesek metszéspontja a háromszög alakjától függően vándorol.', { lbl: `köré írt kör: ${k}` }) },
  () => lbMC(`A ${TOR} a 6 cm-es szakasz két végpontja körül 2 cm-es körzőnyílással rajzol kört. Mi a gond?`, 'A két kör nem metszi egymást: a nyílásnak 3 cm-nél nagyobbnak kell lennie.',
      ['Semmi, így is jó.', 'A köröket a felezőpont körül kell rajzolni.', 'Csak az egyik végpont körül kell kört rajzolni.'], 'A körzőnyílás legyen nagyobb a szakasz felénél.', { hunt: true, lbl: 'hibavadászat: kicsi körzőnyílás' }),
  () => lbMC(`A ${KUK} a felezőmerőlegeshez az egyik végpont körül 4 cm-rel, a másik körül 5 cm-rel rajzol kört. Mi a gond?`, 'A két kör sugara különböző, így a metszéspontok nem a felezőmerőlegesen vannak.',
      ['Semmi, a sugár mindegy.', 'Túl nagy a körzőnyílás.', 'Három kört kell rajzolni.'], 'Mindkét kört ugyanakkora sugárral kell megrajzolni.', { hunt: true, lbl: 'hibavadászat: eltérő körzőnyílás' }),
  () => lbMC('Három, nem egy egyenesre eső ponton át hány kör rajzolható?', 'pontosan egy', ['egy sem', 'kettő', 'végtelen sok'], 'A középpont két felezőmerőleges metszéspontja, ez egyértelmű.', { lbl: 'kör három ponton át' }),
  () => lbMC('Átmegy-e a kör bármely húrjának felezőmerőlegese a kör középpontján?', 'Igen, mindig.', ['Csak az átmérőé.', 'Soha.', 'Csak ha a húr rövid.'], 'A középpont egyenlő távol van a húr két végpontjától.', { lbl: 'húr felezőmerőlegese' })
 ],
 'T2': [
  () => lbMC('Mi a szögfelező?', 'A szög csúcsából induló félegyenes, amely a szöget két egyenlő részre osztja.', ['A szög szárait összekötő szakasz felezőmerőlegese.', 'A szög csúcsán átmenő, az egyik szárra merőleges egyenes.', 'A szögtartomány bármely félegyenese.'],
      'A szögfelező a csúcsból indul, és felezi a szöget.', { def: true, lbl: 'szögfelező – meghatározás' }),
  () => lbMC('Mi igaz a szögfelező pontjaira?', 'Egyenlő távol vannak a szög két szárától.', ['Egyenlő távol vannak a szög csúcsától.', 'Merőlegesek a szárakra.', 'Mindegyik a csúcsban van.'], 'Ezért lesz a szögfelezők metszéspontja a beírt kör középpontja.', { def: true, lbl: 'szögfelező pontjai' }),
  () => lbMC('Minek a középpontja a háromszög három szögfelezőjének metszéspontja?', 'a háromszögbe írt körének', ['a háromszög köré írt körének', 'a magasságpontnak', 'az egyik oldal felezőpontjának'],
      'A metszéspont egyenlő távol van a három oldaltól.', { lbl: 'beírt kör' }),
  () => lbMC('Lehet-e a háromszög szögfelezőinek metszéspontja a háromszögön kívül?', 'Nem, mindig a háromszög belsejében van.', ['Igen, tompaszögű háromszögben.', 'Igen, derékszögű háromszögben.', 'Igen, ha a háromszög egyenlő szárú.'],
      'Ellentétben a magasságponttal és a köré írt kör középpontjával.', { lbl: 'szögfelezők metszéspontja belül' }),
  () => { const a = 2 * lbR(15, 80); return lbNumQ(`Egy <b>${a}°</b>-os szöget megfelezünk. Mekkora szögek keletkeznek (fokban)?`, a / 2, 'A szögfelező két egyenlő részre osztja a szöget.', { lbl: 'szög felezése' }) },
  () => lbMC(`Az ${KAM} a csúcsot a szemközti oldal felezőpontjával köti össze, és azt mondja: ez a szögfelező. Mi a hiba?`, 'Az a súlyvonal; a szögfelező általában nem az oldal felezőpontjába megy.',
      ['Semmi hiba.', 'Az a magasságvonal.', 'Az az oldalfelező merőleges.'], 'Csak egyenlő szárú háromszögben esik egybe az alaphoz tartozó súlyvonal és szögfelező.', { hunt: true, lbl: 'hibavadászat: súlyvonal ≠ szögfelező' }),
  () => lbMC('A szögfelező szerkesztésénél a csúcs körüli ív kimetsz a szárakból két pontot. Mit rajzolunk ezek körül?', 'Ugyanakkora sugarú íveket, és a metszéspontjukat összekötjük a csúccsal.',
      ['Különböző sugarú íveket.', 'Egy kört a két pont távolságával.', 'Semmit, a két pontot összekötjük.'], 'Az egyenlő sugár garantálja, hogy a metszéspont a szögfelezőn van.', { lbl: 'szögfelező szerkesztése' })
 ],
 'T3': [
  () => lbMC('Mi a háromszög magasságvonala?', 'Az egyik csúcsból a szemközti oldalegyenesre állított merőleges egyenes.', ['A csúcsot a szemközti oldal felezőpontjával összekötő egyenes.', 'Az oldal felezőpontjában az oldalra állított merőleges.', 'A szöget felező egyenes.'],
      'A magasság a csúcsból indul, és merőleges a szemközti oldalegyenesre.', { def: true, lbl: 'magasságvonal – meghatározás' }),
  () => lbMC('Mi a különbség a magasságvonal és a magasság (magasságszakasz) között?', 'A magasság a magasságvonal csúcs és oldalegyenes közötti darabja.', ['Nincs különbség.', 'A magasság mindig az oldal felezőpontjába megy.', 'A magasságvonal szakasz, a magasság egyenes.'],
      'Az egyik egyenes, a másik szakasz.', { def: true, lbl: 'magasság és magasságvonal' }),
  () => { const k = lbPick(['hegyesszögű', 'derékszögű', 'tompaszögű']), r = { 'hegyesszögű': 'a háromszög belsejében', 'derékszögű': 'a derékszögű csúcsban', 'tompaszögű': 'a háromszögön kívül' };
      return lbMC(`Hol van a magasságpont <b>${k}</b> háromszögben?`, r[k], Object.values(r).filter(x => x !== r[k]).concat(['mindig a leghosszabb oldalon']), 'A magasságvonalak metszéspontja a háromszög alakjától függően vándorol.', { lbl: `magasságpont: ${k}` }) },
  () => lbMC(`A ${POK} szerint a magasság talppontja mindig a szemközti oldalszakaszon van. Mi a hiba?`, 'Tompaszögű háromszögben két magasság talppontja az oldal meghosszabbítására esik.',
      ['Semmi hiba.', 'A talppont mindig a csúcsban van.', 'A talppont mindig az oldal felezőpontja.'], 'Ezért kell oldalEGYENESRE állítani a merőlegest.', { hunt: true, lbl: 'hibavadászat: talppont a szakaszon kívül' }),
  () => lbMC('Derékszögű háromszögben mi a két befogó a magasságok szempontjából?', 'Két magasság is egyben.', ['Két szögfelező.', 'Két súlyvonal.', 'Semmi különös.'],
      'A befogók merőlegesek egymásra, így egyik a másikhoz tartozó magasság.', { lbl: 'befogók mint magasságok' }),
  () => lbMC('Melyik igaz?', 'Minden háromszögnek van olyan magasságvonala, amelyik metszi a szemközti oldalszakaszt.', ['A magasságpont mindig a háromszög belsejében van.', 'A derékszögű háromszögnek csak egy magassága van.', 'A magasságpont egyenlő távol van az oldalaktól.'],
      'A leghosszabb oldalhoz tartozó magasság talppontja mindig az oldalon van.', { lbl: 'magasság – igaz állítás' }),
  () => lbMC('Hogyan szerkesztünk merőlegest a csúcsból a szemközti oldalegyenesre körzővel?', 'A csúcs körüli kör két pontot metsz ki az egyenesből; ezek felezőmerőlegesét szerkesztjük meg.',
      ['Szögmérővel felmérjük a 90°-ot.', 'Összekötjük a csúcsot az oldal felezőpontjával.', 'A csúcs körül egyetlen kört rajzolunk.'], 'Szerkesztéskor szögmérő nem használható.', { lbl: 'merőleges szerkesztése' })
 ],
 'T4': [
  () => lbMC('Mi a különbség a súlyvonal és az oldalfelező merőleges között?', 'A súlyvonal átmegy a szemközti csúcson; a felezőmerőleges merőleges az oldalra.', ['Nincs különbség.', 'A súlyvonal merőleges az oldalra.', 'Az oldalfelező merőleges mindig a csúcson megy át.'], 'Mindkettő az oldal felezőpontján megy át, de más irányban.', { lbl: 'súlyvonal ≠ felezőmerőleges' }),
  () => lbNumQ('Hány súlyvonala van egy háromszögnek?', 3, 'Minden csúcsból egy.', { lbl: 'súlyvonalak száma' }),
  () => lbMC('Mi a háromszög súlyvonala?', 'Egy csúcsot a szemközti oldal felezőpontjával összekötő szakasz.', ['A csúcsból a szemközti oldalra állított merőleges.', 'Az oldal felezőmerőlegese.', 'A szög felezője.'],
      'Csúcs + szemközti oldal felezőpontja.', { def: true, lbl: 'súlyvonal – meghatározás' }),
  () => lbMC('Mi a súlypont?', 'A három súlyvonal metszéspontja.', ['A három magasságvonal metszéspontja.', 'A köré írt kör középpontja.', 'A leghosszabb oldal felezőpontja.'], 'Ezen a ponton alátámasztva a kartonháromszög egyensúlyban marad.', { def: true, lbl: 'súlypont' }),
  () => lbMC('Lehet-e a súlypont a háromszögön kívül?', 'Nem, mindig belül van.', ['Igen, tompaszögű háromszögben.', 'Igen, derékszögű háromszögben.', 'Csak szabályos háromszögben van belül.'],
      'A súlyvonalak mind a háromszögön belül futnak.', { lbl: 'súlypont belül' }),
  () => lbMC('Mit kell először megszerkesztenünk egy súlyvonalhoz?', 'Az oldal felezőpontját (a felezőmerőlegessel).', ['A szöget felező egyenest.', 'A magasságot.', 'A köré írt kört.'], 'A felezőpont a felezőmerőleges és az oldal metszéspontja.', { lbl: 'súlyvonal szerkesztése' }),
  () => lbMC(`Az ${KAM} szerint a súlyvonal mindig merőleges a szemközti oldalra. Mi a hiba?`, 'Ez csak egyenlő szárú háromszög alapjánál igaz; általában nem merőleges.',
      ['Semmi hiba.', 'A súlyvonal sosem metszi az oldalt.', 'A súlyvonal párhuzamos az oldallal.'], 'A merőleges a magasság; a súlyvonal az oldal felezőpontjába megy.', { hunt: true, lbl: 'hibavadászat: súlyvonal ≠ magasság' }),
  () => lbMC('Egyenlő szárú háromszögben mi igaz az alaphoz tartozó súlyvonalra?', 'Egyben magasság és szögfelező is.', ['Párhuzamos az alappal.', 'Egyben a szár felezőmerőlegese.', 'Nincs ilyen súlyvonal.'],
      'Ez a háromszög szimmetriatengelyén fekszik.', { lbl: 'egyenlő szárú: súlyvonal' })
 ],
 '21': [
  () => { const a = lbR(3, 8), b = lbR(3, 8); return lbNumQ(`Egy háromszög két oldala <b>${a} cm</b> és <b>${b} cm</b>, a harmadik oldal egész centiméter. Legfeljebb hány cm lehet?`, a + b - 1, 'Kisebb kell legyen a másik kettő összegénél.', { lbl: 'harmadik oldal legfeljebb' }) },
  () => { const a = lbR(2, 6), b = a + lbR(2, 5); return lbNumQ(`Egy háromszög két oldala <b>${a} cm</b> és <b>${b} cm</b>, a harmadik oldal egész centiméter. Legalább hány cm lehet?`, b - a + 1, 'Nagyobb kell legyen a másik kettő különbségénél.', { lbl: 'harmadik oldal legalább' }) },
  () => lbMC('Egy egyenlő szárú háromszög két oldala 3 cm és 8 cm. Mekkora a harmadik oldal?', '8 cm', ['3 cm', '3 cm vagy 8 cm', '11 cm'], 'Ha a szár 3 cm lenne, 3 + 3 < 8, ilyen háromszög nincs.', { lbl: 'egyenlő szárú: melyik a szár' }),
  () => lbMC('Mit mond ki a háromszög-egyenlőtlenség?', 'Bármely két oldal hosszának összege nagyobb a harmadik oldal hosszánál.', ['Bármely két oldal különbsége nagyobb a harmadiknál.', 'A leghosszabb oldal nagyobb a másik kettő összegénél.', 'Bármely két szög összege nagyobb a harmadiknál.'],
      'Két pont között a legrövidebb út az egyenes szakasz.', { def: true, lbl: 'háromszög-egyenlőtlenség – kimondás' }),
  () => { let a, b, c; const ok = Math.random() < .5; do { a = lbR(2, 9); b = lbR(2, 9); c = ok ? lbR(Math.abs(a - b) + 1, a + b - 1) : lbR(a + b, a + b + 4) } while (c < 1);
      const s = lbShuf([a, b, c]); return lbMC(`Létezik-e háromszög <b>${s[0]} cm, ${s[1]} cm és ${s[2]} cm</b> hosszú oldalakkal?`, ok ? 'Igen' : 'Nem', [ok ? 'Nem' : 'Igen'],
        'A két rövidebb oldal összegének nagyobbnak kell lennie a leghosszabbnál.', { lbl: 'létezik-e a háromszög' }) },
  () => { const a = lbR(2, 6), b = a + lbR(2, 6); return lbMC(`Egy háromszög két oldala <b>${a} cm és ${b} cm</b>. Mekkora lehet a harmadik oldal?`, `${b - a} cm-nél nagyobb és ${a + b} cm-nél kisebb`,
      [`${a + b} cm-nél nagyobb`, `${b - a} cm-nél kisebb`, `pontosan ${a + b} cm`], 'A harmadik oldal a másik kettő különbsége és összege közé esik.', { lbl: 'harmadik oldal határai' }) },
  () => { const a = lbR(2, 6), b = lbR(2, 6); return lbMC(`${KAM}: „<b>${a} cm, ${b} cm és ${a + b} cm</b> oldalú háromszög létezik, mert ${a} + ${b} = ${a + b}.” Mi a hiba?`, 'Az összegnek nagyobbnak kell lennie, nem egyenlőnek; ez csak egy szakasz.',
      ['Semmi hiba.', 'Az összeg kisebb kell legyen.', 'A számokat szorozni kell.'], 'Egyenlőség esetén a három pont egy egyenesre esik.', { hunt: true, lbl: 'hibavadászat: egyenlőség' }) },
  () => lbMC('Elég-e csak a két rövidebb oldal összegét a leghosszabbal összevetni?', 'Igen, a többi feltétel ekkor magától teljesül.', ['Nem, mindhárom párt külön kell vizsgálni, és az egyik mindig hamis.', 'Nem, a szögeket is meg kell mérni.', 'Csak derékszögű háromszögnél.'],
      'Ha a két legrövidebb összege nagyobb a leghosszabbnál, minden más pár is jó.', { lbl: 'elég a két rövidebb' })
 ],
 '22': [
  () => lbMC('Mennyi a háromszög belső szögeinek összege?', '180°', ['360°', '90°', '270°'], 'Bármely háromszögben 180°.', { def: true, lbl: 'belső szögek összege' }),
  () => lbMC('Mivel egyenlő a háromszög egy külső szöge?', 'A két nem mellette fekvő belső szög összegével.', ['A mellette fekvő belső szöggel.', 'A három belső szög összegével.', 'A két mellette fekvő belső szög különbségével.'],
      'Külső = 180° − mellette lévő belső = a másik kettő összege.', { def: true, lbl: 'külső szög tétele' }),
  () => { const [a, b] = [lbR(20, 80), lbR(20, 80)]; return lbNumQ(`Egy háromszög két szöge <b>${a}°</b> és <b>${b}°</b>. Hány fokos a harmadik szög?`, 180 - a - b, '180°-ból kivonjuk a két szöget.', { lbl: 'harmadik szög' }) },
  () => { const a = lbR(25, 150); return lbNumQ(`Egy háromszög egyik belső szöge <b>${a}°</b>. Hány fokos a mellette fekvő külső szög?`, 180 - a, 'Belső és mellette fekvő külső szög összege 180°.', { lbl: 'külső szög a belsőből' }) },
  () => { const [a, b] = [lbR(20, 75), lbR(20, 75)]; return lbNumQ(`Egy háromszög két belső szöge <b>${a}°</b> és <b>${b}°</b>. Hány fokos a harmadik csúcsnál lévő külső szög?`, a + b, 'A külső szög a két nem mellette fekvő belső szög összege.', { lbl: 'külső szög a másik kettőből' }) },
  () => lbMC('Mennyi a háromszög külső szögeinek összege (csúcsonként egyet számolva)?', '360°', ['180°', '540°', '270°'], '3 · 180° − 180° = 360°.', { lbl: 'külső szögek összege' }),
  () => lbMC(`Az ${KAM}: „A külső szögek összege is 180°, ahogy a belsőké.” Mi a hiba?`, 'A külső szögek összege 360°.', ['Semmi hiba.', 'A külső szögek összege 90°.', 'Külső szöge nincs a háromszögnek.'],
      'Mindegyik külső szög a mellette fekvő belső szög 180°-ra kiegészítője.', { hunt: true, lbl: 'hibavadászat: külső szögek összege' })
 ],
 '23': [
  () => lbMC('Hogyan csoportosítjuk a háromszögeket oldalaik szerint?', 'általános, egyenlő szárú, szabályos (egyenlő oldalú)', ['hegyesszögű, derékszögű, tompaszögű', 'konvex és konkáv', 'kicsi, közepes, nagy'],
      'A hegyes-, derék-, tompaszögű a szögek szerinti csoportosítás.', { def: true, lbl: 'csoportok oldalak szerint' }),
  () => lbMC('Mi igaz az egyenlő szárú háromszög szögeire?', 'Az alapon fekvő szögei egyenlők.', ['Minden szöge 60°.', 'A szárszöge mindig derékszög.', 'Minden szöge különböző.'], 'A két szár egyenlő, ezért a velük szemközti szögek is.', { def: true, lbl: 'alapon fekvő szögek' }),
  () => { const g = 2 * lbR(10, 70); return lbNumQ(`Egy egyenlő szárú háromszög szárszöge <b>${g}°</b>. Hány fokos egy alapon fekvő szöge?`, (180 - g) / 2, '(180° − szárszög) : 2.', { lbl: 'alapon fekvő szög' }) },
  () => { const a = lbR(20, 80); return lbNumQ(`Egy egyenlő szárú háromszög egyik alapon fekvő szöge <b>${a}°</b>. Hány fokos a szárszög?`, 180 - 2 * a, '180° − 2 · alapon fekvő szög.', { lbl: 'szárszög' }) },
  () => { const t = lbPick([[5, 5, 5, 'szabályos'], [5, 5, 7, 'egyenlő szárú'], [4, 6, 7, 'általános'], [6, 8, 6, 'egyenlő szárú'], [3, 4, 5, 'általános']]);
      return lbMC(`Milyen a háromszög oldalai szerint, ha oldalai <b>${t[0]} cm, ${t[1]} cm, ${t[2]} cm</b>?`, t[3], ['általános', 'egyenlő szárú', 'szabályos'].filter(x => x !== t[3]), 'Számold meg, hány egyenlő oldal van.', { lbl: 'besorolás oldalak szerint' }) },
  () => lbMC(`Az ${KAM}: „A szabályos háromszög nem egyenlő szárú, hiszen mindhárom oldala egyenlő.” Mi a hiba?`, 'A szabályos háromszögnek is van két egyenlő oldala, tehát egyenlő szárú is.',
      ['Semmi hiba.', 'A szabályos háromszögnek nincs egyenlő oldala.', 'A szabályos háromszög általános háromszög.'], 'A szabályos háromszög az egyenlő szárúak különleges esete.', { hunt: true, lbl: 'hibavadászat: szabályos is egyenlő szárú' }),
  () => lbMC('Mekkorák a szabályos háromszög szögei?', 'mind 60°', ['mind 90°', '45°, 45°, 90°', '30°, 60°, 90°'], '180° : 3 = 60°.', { lbl: 'szabályos háromszög szögei' })
 ],
 '24': [
  () => { const k = lbPick(['hegyes', 'derék', 'tompa']), s = triAngles(k); return lbNumQ(`Egy ${k}szögű háromszög két szöge <b>${s[0]}°</b> és <b>${s[1]}°</b>. Hány fokos a harmadik?`, s[2], '180°-ból kivonjuk a két ismert szöget.', { lbl: 'harmadik szög' }) },
  () => lbMC('Melyik állítás igaz?', 'Ha egy háromszögben két szög összege 90°, akkor a háromszög derékszögű.', ['Ha egy háromszögnek két hegyesszöge van, biztosan hegyesszögű.', 'Van olyan háromszög, amelyben két szög összege 180°.', 'A tompaszögű háromszögnek két tompaszöge van.'],
      'A harmadik szög 180° − 90° = 90°.', { lbl: 'igaz állítás szögekről' }),
  () => lbMC('Mikor tompaszögű egy háromszög?', 'Ha van tompaszöge.', ['Ha minden szöge tompaszög.', 'Ha két tompaszöge van.', 'Ha nincs derékszöge.'], 'Egy háromszögnek legfeljebb egy tompaszöge lehet.', { def: true, lbl: 'tompaszögű – meghatározás' }),
  () => lbMC('Mikor hegyesszögű egy háromszög?', 'Ha mindhárom szöge hegyesszög.', ['Ha van hegyesszöge.', 'Ha két hegyesszöge van.', 'Ha a legkisebb szöge hegyesszög.'], 'Két hegyesszöge minden háromszögnek van, ez nem elég.', { def: true, lbl: 'hegyesszögű – meghatározás' }),
  () => { const k = lbPick(['hegyes', 'derék', 'tompa']), s = triAngles(k), nm = k + 'szögű';
      return lbMC(`Milyen a háromszög szögei szerint, ha szögei <b>${s[0]}°, ${s[1]}°, ${s[2]}°</b>?`, nm, ['hegyesszögű', 'derékszögű', 'tompaszögű'].filter(x => x !== nm), 'A legnagyobb szög dönt.', { lbl: 'besorolás szögek szerint' }) },
  () => lbMC('Lehet-e egy háromszögnek két derékszöge?', 'Nem, mert a harmadik szögre 0° maradna.', ['Igen, ha egyenlő szárú.', 'Igen, ha nagyon hosszú.', 'Csak tompaszögű háromszögnek.'], '90° + 90° = 180°, a harmadik szög nem lehetne pozitív.', { lbl: 'két derékszög nem lehet' }),
  () => lbMC(`Az ${KAM}: „A 30°, 60°, 90°-os háromszög hegyesszögű, mert két hegyesszöge van.” Mi a hiba?`, 'Van derékszöge, ezért derékszögű.', ['Semmi hiba.', 'Tompaszögű, mert van 60°-os szöge.', 'Nincs ilyen háromszög.'],
      'Minden háromszögnek van két hegyesszöge; a legnagyobb szög dönt.', { hunt: true, lbl: 'hibavadászat: két hegyesszög' }),
  () => lbMC('Mi a derékszögű háromszög átfogója?', 'A derékszöggel szemközti oldal.', ['A derékszög melletti oldal.', 'A legrövidebb oldal.', 'A derékszögből induló magasság.'], 'A másik két oldal a befogó.', { lbl: 'átfogó' })
 ],
 '25': [
  () => lbMC('Melyik négyszögcsaládba NEM tartozik bele a négyzet?', 'Mindegyikbe beletartozik: téglalap, rombusz, paralelogramma, trapéz, húrtrapéz és deltoid is.', ['A deltoidba nem.', 'A trapézba nem.', 'A rombuszba nem.'], 'A négyzet a „legtöbb tulajdonságú” nevezetes négyszög.', { lbl: 'négyzet minden családban' }),
  () => q4Rel('négyzet'),
  () => lbMC('Egészítsd ki: „A négyzet olyan téglalap, amelynek ___.”', 'a szomszédos oldalai egyenlő hosszúak', ['a szomszédos oldalai merőlegesek', 'az átlói felezik egymást', 'van párhuzamos oldalpárja'], 'A téglalapnak már derékszögei vannak, az egyenlő oldal hiányzik.', { def: true, lbl: 'négyzet a téglalapból' }),
  () => lbMC('Egészítsd ki: „A négyzet olyan rombusz, amelynek ___.”', 'a szomszédos oldalai merőlegesek egymásra', ['a szomszédos oldalai egyenlők', 'az átlói merőlegesek', 'van szimmetriatengelye'], 'A rombusz oldalai már egyenlők, a derékszög hiányzik.', { def: true, lbl: 'négyzet a rombuszból' }),
  () => q4Rel('négyzet'), () => q4PropsQ('négyzet'),
  () => lbNumQ('Hány szimmetriatengelye van a négyzetnek?', 4, 'A két átló és a két oldalfelező merőleges.', { lbl: 'négyzet tengelyei' }),
  () => lbMC(`Az ${KAM}: „Minden négyszög, amelynek mind a négy oldala egyenlő, négyzet.” Mi a hiba?`, 'A rombusz is ilyen, de a szögei nem feltétlenül derékszögek.', ['Semmi hiba.', 'Ilyen négyszög nem létezik.', 'A téglalap is ilyen.'],
      'Az egyenlő oldalak még csak rombuszt adnak.', { hunt: true, lbl: 'hibavadászat: egyenlő oldalú = négyzet?' })
 ],
 '26': [
  () => q4Rel('téglalap'),
  () => lbMC('Írható-e kör a téglalap köré?', 'Igen, mert a téglalap húrtrapéz is; a középpont az átlók metszéspontja.', ['Nem, csak a négyzet köré.', 'Csak ha az oldalai egész számok.', 'Nem, mert nincs szimmetriatengelye.'], 'Az átlók egyenlők és felezik egymást, így a metszéspont minden csúcstól egyenlő távol van.', { lbl: 'téglalap köré kör' }),
  () => lbMC('Mi a téglalap meghatározása?', 'Olyan paralelogramma, amelynek a szomszédos oldalai merőlegesek egymásra.', ['Olyan paralelogramma, amelynek minden oldala egyenlő.', 'Olyan négyszög, amelynek átlói merőlegesek.', 'Olyan trapéz, amelynek két szára egyenlő.'],
      'Paralelogramma + derékszög.', { def: true, lbl: 'téglalap – meghatározás' }),
  () => q4Rel('téglalap'), () => q4PropsQ('téglalap'),
  () => lbNumQ('Hány szimmetriatengelye van egy olyan téglalapnak, amelyik nem négyzet?', 2, 'A két oldalfelező merőleges; az átlók nem tengelyek.', { lbl: 'téglalap tengelyei' }),
  () => lbMC(`Az ${KAM} a téglalapot az átlójára tükrözi, és azt mondja, a kép fedi az eredetit. Mi a hiba?`, 'A téglalap átlója nem szimmetriatengely (csak négyzetnél).', ['Semmi hiba.', 'A téglalapnak nincs szimmetriatengelye.', 'Az átlóra tükrözés nem létezik.'],
      'A tengelyek az oldalfelező merőlegesek.', { hunt: true, lbl: 'hibavadászat: átló tengely-e' }),
  () => lbMC('Ha egy paralelogrammának van egy 90°-os szöge, akkor…', '…téglalap, és mind a négy szöge derékszög.', ['…rombusz.', '…deltoid.', '…csak az az egy szöge derékszög.'], 'A szomszédos szögek összege 180°, a szemköztiek egyenlők.', { lbl: 'egy derékszög elég' })
 ],
 '27': [
  () => q4Rel('rombusz'),
  () => lbMC('Egy rombusz átlói egyenlő hosszúak. Milyen négyszög ez?', 'négyzet', ['deltoid, de nem négyzet', 'téglalap, de nem négyzet', 'ilyen rombusz nincs'], 'Egyenlő átlójú paralelogramma téglalap; az egyenlő oldalú téglalap négyzet.', { lbl: 'egyenlő átlójú rombusz' }),
  () => lbMC('Mi a rombusz meghatározása?', 'Olyan négyszög, melynek oldalai egyenlő hosszúak.', ['Olyan négyszög, amelynek szögei egyenlők.', 'Olyan négyszög, amelynek átlói egyenlők.', 'Olyan trapéz, amelynek szárai egyenlők.'], 'Egyenlő oldalak – a szögek bármilyenek lehetnek.', { def: true, lbl: 'rombusz – meghatározás' }),
  () => q4Rel('rombusz'), () => q4PropsQ('rombusz'),
  () => { const a = lbR(30, 80); return lbNumQ(`Egy rombusz egyik szöge <b>${a}°</b>. Hány fokos a vele szomszédos szöge?`, 180 - a, 'A szomszédos szögek összege 180°, mert a rombusz paralelogramma.', { lbl: 'rombusz szomszédos szöge' }) },
  () => lbMC(`Az ${KAM}: „A rombusz átlói egyenlő hosszúak, ezért a rombusz téglalap is.” Mi a hiba?`, 'A rombusz átlói általában nem egyenlők; merőlegesek és felezik egymást.', ['Semmi hiba.', 'A rombusz átlói nem merőlegesek.', 'A rombusznak nincs átlója.'],
      'Az egyenlő átló a téglalap tulajdonsága.', { hunt: true, lbl: 'hibavadászat: rombusz átlói' }),
  () => lbMC('Mik a rombusz szimmetriatengelyei?', 'a két átlója', ['a két oldalfelező merőlegese', 'csak az egyik átlója', 'nincs szimmetriatengelye'], 'Az átlókra tükrözve a rombusz önmagába megy.', { lbl: 'rombusz tengelyei' })
 ],
 '28': [
  () => lbMC('Mi a trapéz meghatározása (a tankönyv szerint)?', 'Olyan négyszög, amelynek van párhuzamos oldalpárja.', ['Olyan négyszög, amelynek két szára egyenlő.', 'Olyan négyszög, amelynek nincs párhuzamos oldala.', 'Olyan négyszög, amelynek átlói merőlegesek.'], 'A párhuzamos oldalak az alapok.', { def: true, lbl: 'trapéz – meghatározás' }),
  () => lbMC('Mi a szimmetrikus trapéz (húrtrapéz)?', 'Olyan trapéz, melynek van oldalfelezéspontokon átmenő szimmetriatengelye.', ['Olyan trapéz, amelynek átlói merőlegesek.', 'Olyan trapéz, amelynek minden oldala egyenlő.', 'Olyan trapéz, amelynek egyik szöge derékszög.'],
      'Köré kör rajzolható, ezért húrtrapéz.', { def: true, lbl: 'húrtrapéz – meghatározás' }),
  () => q4Rel(lbPick(['trapéz', 'húrtrapéz'])), () => q4PropsQ('húrtrapéz'),
  () => { const a = lbR(40, 85); return lbNumQ(`Egy trapéz egyik szárán fekvő egyik szöge <b>${a}°</b>. Hány fokos ugyanezen a száron a másik szög?`, 180 - a, 'A szárakon fekvő két-két szög összege 180°.', { lbl: 'szárakon fekvő szögek' }) },
  () => { const a = lbR(12, 30), c = lbR(6, a - 4), b = lbR(5, 15); return lbNumQ(`Egy húrtrapéz alapjai <b>${a} m</b> és <b>${c} m</b>, szárai <b>${b} m</b>. Hány méter a kerülete?`, a + c + 2 * b, 'A két szár egyenlő: a + c + 2 · szár.', { lbl: 'húrtrapéz kerülete' }) },
  () => lbMC(`Az ${KAM}: „Minden trapéz paralelogramma.” Mi a hiba?`, 'Fordítva igaz: minden paralelogramma trapéz, de a trapéz szárai nem feltétlenül párhuzamosak.', ['Semmi hiba.', 'Egyik sem igaz.', 'A trapéz deltoid.'],
      'A paralelogrammának mindkét oldalpárja párhuzamos, a trapéznak elég egy.', { hunt: true, lbl: 'hibavadászat: trapéz – paralelogramma' })
 ],
 '29': [
  () => q4Rel('deltoid'),
  () => lbMC('Egy háromszöget tükrözünk az egyik oldalegyenesére. Mit ad általában az eredeti és a kép együtt?', 'deltoidot', ['paralelogrammát', 'téglalapot', 'trapézt'], 'A tükrözés tengelye lesz a deltoid szimmetriatengelye (átlója).', { lbl: 'háromszög tükrözése: deltoid' }),
  () => lbMC('Mi a deltoid meghatározása?', 'Olyan négyszög, amelyben van két-két egyenlő hosszú szomszédos oldal, átlói merőlegesek, és az egyik felezi a másikat.', ['Olyan négyszög, amelynek szemközti oldalai egyenlők.', 'Olyan négyszög, amelynek átlói egyenlők.', 'Olyan trapéz, amelynek szárai egyenlők.'],
      'A szomszédos oldalak egyenlők, nem a szemköztiek.', { def: true, lbl: 'deltoid – meghatározás' }),
  () => q4Rel('deltoid'), () => q4PropsQ('deltoid'),
  () => lbMC('Mi a deltoid szimmetriatengelye?', 'Az az átló, amelyik a másikat felezi.', ['Mindkét átlója.', 'Az egyik oldalfelező merőlegese.', 'Nincs szimmetriatengelye.'], 'Erre az átlóra tükrözve a deltoid önmagába megy.', { lbl: 'deltoid tengelye' }),
  () => lbMC('Lehet-e a deltoid konkáv?', 'Igen, ilyenkor az átlói nem metszik egymást, csak az átlóegyenesei.', ['Nem, a deltoid mindig konvex.', 'Csak ha rombusz.', 'Csak ha négyzet.'], 'A tankönyv ábráján konvex és konkáv deltoid is szerepel.', { lbl: 'konkáv deltoid' }),
  () => lbMC(`Az ${KAM}: „A deltoid szemközti oldalai egyenlők.” Mi a hiba?`, 'A deltoidban a szomszédos oldalak egyenlők két-két párban.', ['Semmi hiba.', 'A deltoid minden oldala különböző.', 'A deltoidnak nincs két egyenlő oldala.'],
      'Szemközti oldalak egyenlősége a paralelogramma tulajdonsága.', { hunt: true, lbl: 'hibavadászat: deltoid oldalai' })
 ],
 '30': [
  () => q4Rel('paralelogramma'),
  () => lbMC('Egy háromszöget az egyik oldalának felezőpontjára tükrözünk. Mit ad az eredeti és a kép együtt?', 'paralelogrammát', ['deltoidot', 'rombuszt', 'húrtrapézt'], 'A középpontos tükrözés miatt két-két szemközti oldal párhuzamos és egyenlő.', { lbl: 'háromszög középpontos tükrözése' }),
  () => lbMC('Mi a paralelogramma meghatározása?', 'Olyan négyszög, amelynek szemben fekvő oldalai párhuzamosak.', ['Olyan négyszög, amelynek átlói merőlegesek.', 'Olyan négyszög, amelynek minden szöge egyenlő.', 'Olyan négyszög, amelynek két szomszédos oldala egyenlő.'], 'A trapéz, amelynek a szárai is párhuzamosak.', { def: true, lbl: 'paralelogramma – meghatározás' }),
  () => q4Rel('paralelogramma'), () => q4PropsQ('paralelogramma'),
  () => { let a; do { a = lbR(35, 75) } while (a === 60); return lbMulti(`Egy paralelogramma egyik szöge <b>${a}°</b>. Melyek fordulnak elő a szögei között? Jelöld mindet!`, [[`${a}°`, true], [`${180 - a}°`, true], ['90°', false], [`${a + 10}°`, false]],
      'A szemközti szögek egyenlők, a szomszédosak összege 180°.', { lbl: 'paralelogramma szögei' }) },
  () => lbMC('Melyik befejezés HIBÁS? „Ha egy négyszög paralelogramma, akkor…”', '…az átlói merőlegesen felezik egymást.', ['…két-két szemközti oldala egyenlő hosszúságú.', '…két-két szemközti oldala párhuzamos.', '…két-két szemközti szöge egyenlő.'],
      'Felezik egymást, de merőlegesek csak a rombuszban.', { hunt: true, lbl: 'hibavadászat: paralelogramma átlói' }),
  () => lbMC('Milyen szimmetriája van minden paralelogrammának?', 'középpontos szimmetria (az átlók metszéspontjára)', ['tengelyes szimmetria az átlójára', 'tengelyes szimmetria az oldalfelező merőlegesére', 'nincs szimmetriája'], 'Ha egy négyszög középpontosan szimmetrikus, az paralelogramma – és fordítva.', { lbl: 'paralelogramma szimmetriája' })
 ],
 'T5': [
  () => lbMC('A P pont képe P′. Mit jelent, hogy P a P′ „őse”?', 'P az az eredeti pont, amelynek a képe P′.', ['P′ az eredeti pont.', 'P és P′ egybeesik.', 'P′ a P tükörképe egy egyenesre.'], 'Megfordítható transzformációban minden képpontnak egy őse van.', { lbl: 'kép és ős' }),
  () => { const x = lbR(-6, 6), y = lbR(-6, 6); return lbInp(`A transzformáció szabálya: <b>a két koordinátát felcseréljük</b>. Mi az A(${lbN(x)}; ${lbN(y)}) pont képe?`, (a, b) => {
        const u = lbNum(a), v = lbNum(b); if (u === null || v === null) return { invalid: true, msg: 'Mindkét mezőbe egy számot írj!' }; return { ok: u === y && v === x } },
      `A′(${lbN(y)}; ${lbN(x)})`, 'Az első koordináta lesz a második, és fordítva.', { fields: 2, labels: ['x =', 'y ='], num: true, lbl: 'koordináták cseréje' }) },
  () => lbMC('Mi a transzformáció?', 'Olyan szabály, amely a sík minden pontjához hozzárendel egy-egy pontot.', ['Egy alakzat elforgatása.', 'Egy pont és a képe közötti távolság.', 'Olyan szabály, amely csak néhány pontot mozgat.'], 'A P pont képét P′-vel jelöljük.', { def: true, lbl: 'transzformáció – meghatározás' }),
  () => lbMC('Mikor megfordítható egy transzformáció?', 'Ha minden képponthoz egyetlen eredeti pont tartozik.', ['Ha minden pont helyben marad.', 'Ha a kép mindig nagyobb.', 'Ha legalább egy pont képe önmaga.'], 'Ilyenkor minden képpontnak egy őse van: geometriai transzformáció.', { def: true, lbl: 'megfordítható transzformáció' }),
  () => lbMC('Mi az egybevágósági transzformáció?', 'Olyan geometriai transzformáció, amely minden alakzatot vele egybevágó képbe visz.', ['Olyan transzformáció, amely felezi a távolságokat.', 'Bármely megfordítható transzformáció.', 'Olyan transzformáció, amely minden pontot helyben hagy.'],
      'Távolságtartó és szögtartó.', { def: true, lbl: 'egybevágóság' }),
  () => lbMulti('Melyek egybevágóságok? Jelöld mindet!', [['tengelyes tükrözés', true], ['középpontos tükrözés', true], ['mindkét koordináta felezése', false], ['merőleges vetítés egy egyenesre', false]],
      'A felezés megváltoztatja a méretet, a vetítés pedig nem is megfordítható.', { lbl: 'egybevágóságok' }),
  () => lbMC('Megfordítható-e az a transzformáció, amely minden pont képének a pontból egy egyenesre állított merőleges talppontját veszi?', 'Nem, mert egy képpontnak végtelen sok ősepontja van.', ['Igen.', 'Igen, ha az egyenes vízszintes.', 'Nem, mert nincs képpont.'],
      'A merőleges minden pontjának ugyanaz a talppont a képe.', { hunt: true, lbl: 'hibavadászat: vetítés megfordítható-e' }),
  () => { const x = lbR(-6, 6) * 2, y = lbR(-6, 6) * 2; return lbInp(`A transzformáció szabálya: <b>mindkét koordinátát felezzük</b>. Mi az A(${x}; ${y}) pont képe?`, (a, b) => {
        const u = lbNum(a), v = lbNum(b); if (u === null || v === null) return { invalid: true, msg: 'Mindkét mezőbe egy számot írj!' }; return { ok: u === x / 2 && v === y / 2 } },
      `A′(${lbN(x / 2)}; ${lbN(y / 2)})`, 'Mindkét koordinátát kettővel osztjuk.', { fields: 2, labels: ['x =', 'y ='], num: true, lbl: 'koordináták felezése' }) }
 ],
 'T6': [
  () => lbMC('Hogyan kapjuk meg középpontos tükrözéskor az A pont képét?', 'Összekötjük A-t a K ponttal, és a K-n túl felmérjük a KA távolságot.', ['A-ból merőlegest állítunk K-ra.', 'A-t eltoljuk K irányába KA hosszal.', 'A-t a K-n átmenő egyenesre tükrözzük.'],
      'K az AA′ szakasz felezőpontja.', { def: true, lbl: 'középpontos tükrözés – szerkesztés' }),
  () => lbMulti('Mely tulajdonságok igazak a középpontos tükrözésre? Jelöld mindet!', [['távolságtartó', true], ['szögtartó', true], ['a körüljárási irányt nem változtatja meg', true], ['a körüljárási irányt megfordítja', false], ['minden egyenes képe önmaga', false]],
      'A középpontra illeszkedő egyenes képe önmaga, a többié vele párhuzamos.', { lbl: 'tulajdonságok' }),
  () => { const x = lbPick([-1, 1]) * lbR(1, 8), y = lbPick([-1, 1]) * lbR(1, 8); return lbInp(`Tükrözzük az <b>A(${lbN(x)}; ${lbN(y)})</b> pontot az <b>origóra</b>. Mi a képe?`, (a, b) => {
        const u = lbNum(a), v = lbNum(b); if (u === null || v === null) return { invalid: true, msg: 'Mindkét mezőbe egy számot írj!' }; return { ok: u === -x && v === -y } },
      `A′(${lbN(-x)}; ${lbN(-y)})`, 'Az origóra tükrözve mindkét koordináta az ellentettjére változik.', { fields: 2, labels: ['x =', 'y ='], num: true, lbl: 'tükrözés az origóra' }) },
  () => { const kx = lbR(-3, 3), ky = lbR(-3, 3), x = kx + lbPick([-1, 1]) * lbR(1, 4), y = ky + lbPick([-1, 1]) * lbR(1, 4);
      return lbInp(`Tükrözzük az <b>A(${lbN(x)}; ${lbN(y)})</b> pontot a <b>K(${lbN(kx)}; ${lbN(ky)})</b> pontra. Mi a képe?`, (a, b) => {
        const u = lbNum(a), v = lbNum(b); if (u === null || v === null) return { invalid: true, msg: 'Mindkét mezőbe egy számot írj!' }; return { ok: u === 2 * kx - x && v === 2 * ky - y } },
      `A′(${lbN(2 * kx - x)}; ${lbN(2 * ky - y)})`, 'K a felezőpont: ugyanannyit lépünk tovább K-n túl, amennyit A-tól K-ig.', { fields: 2, labels: ['x =', 'y ='], num: true, lbl: 'tükrözés K pontra' }) },
  () => lbMC('Mi a K középpontra NEM illeszkedő egyenes képe?', 'Vele párhuzamos egyenes.', ['Önmaga.', 'Rá merőleges egyenes.', 'Egy kör.'], 'A középpontra illeszkedő egyenes képe önmaga, a többié párhuzamos vele.', { lbl: 'egyenes képe' }),
  () => lbMC(`Az ${KAM} szerint a középpontos tükrözés megfordítja a körüljárási irányt, mint a tengelyes. Mi a hiba?`, 'A középpontos tükrözés nem változtatja meg a körüljárási irányt (180°-os forgatás).',
      ['Semmi hiba.', 'Egyik tükrözés sem változtat rajta.', 'A tengelyes tükrözés sem fordítja meg.'], 'A tengelyes tükrözés megfordítja, a középpontos nem.', { hunt: true, lbl: 'hibavadászat: körüljárási irány' }),
  () => lbMC('Egy AB szakaszt egy, az AB egyenesre nem illeszkedő K pontra tükrözünk. Milyen négyszöget határoz meg A, B, A′, B′?', 'paralelogrammát', ['deltoidot', 'húrtrapézt', 'mindig négyzetet'], 'Két-két szemközti oldal egyenlő és párhuzamos, az átlók felezik egymást.', { lbl: 'szakasz tükrözése: paralelogramma' })
 ],
 'T7': [
  () => lbMC('Egy sokszög tengelyesen és középpontosan is szimmetrikus. Legalább hány szimmetriatengelye van?', 'kettő', ['egy', 'három', 'négy'], 'A tengelyre a középpontban állított merőleges is tengely.', { lbl: 'tengely + középpont' }),
  () => lbMulti('Melyik négyszög középpontosan szimmetrikus MINDIG? Jelöld mindet!', [['paralelogramma', true], ['rombusz', true], ['téglalap', true], ['deltoid', false], ['húrtrapéz', false]], 'A paralelogramma és minden fajtája középpontosan szimmetrikus.', { lbl: 'középpontosan szimmetrikus négyszögek' }),
  () => lbMC('Mikor tengelyesen szimmetrikus egy síkbeli alakzat?', 'Ha van olyan tengelyes tükrözés, amely az alakzatot önmagába viszi.', ['Ha van két egyenlő oldala.', 'Ha van középpontja.', 'Ha minden szöge egyenlő.'], 'Ez a tengelyes szimmetria meghatározása.', { def: true, lbl: 'tengelyes szimmetria – meghatározás' }),
  () => lbMC('Mikor középpontosan szimmetrikus egy síkbeli alakzat?', 'Ha van olyan középpontos tükrözés, amely az alakzatot önmagába viszi.', ['Ha van szimmetriatengelye.', 'Ha páros sok csúcsa van.', 'Ha konvex.'], 'Ez a középpontos szimmetria meghatározása.', { def: true, lbl: 'középpontos szimmetria – meghatározás' }),
  () => { const yes = ['N', 'S', 'Z', 'H', 'I', 'O', 'X'], no = ['A', 'B', 'C', 'D', 'E', 'K', 'T', 'V', 'Y', 'M'];
      const it = [...lbShuf(yes).slice(0, 2).map(x => [x, true]), ...lbShuf(no).slice(0, 3).map(x => [x, false])];
      return lbMulti('Mely nyomtatott nagybetűk középpontosan szimmetrikusak? Jelöld mindet!', it, 'Fordítsd fejjel lefelé (180°-kal): ugyanazt kell látnod.', { lbl: 'betűk szimmetriája' }) },
  () => lbMC('Lehet-e egy háromszög középpontosan szimmetrikus?', 'Nem, mert akkor minden oldalának lenne párhuzamos párja.', ['Igen, ha szabályos.', 'Igen, ha egyenlő szárú.', 'Igen, ha derékszögű.'], 'Páratlan oldalszámú sokszög nem lehet középpontosan szimmetrikus.', { lbl: 'háromszög nem középpontosan szimmetrikus' }),
  () => { const r = lbPick([['Ha egy négyszög középpontosan szimmetrikus, akkor…', '…paralelogramma.'], ['Ha egy négyszög tengelyesen szimmetrikus valamelyik átlójára, akkor…', '…deltoid.'], ['Ha egy deltoid középpontosan szimmetrikus, akkor…', '…rombusz.'], ['Ha egy paralelogramma tengelyesen szimmetrikus az átlójára, akkor…', '…rombusz.']]);
      return lbMC(r[0], r[1], ['…paralelogramma.', '…deltoid.', '…rombusz.', '…húrtrapéz.'].filter(x => x !== r[1]).slice(0, 3), 'A tankönyv négy fontos észrevétele.', { lbl: 'szimmetria és négyszög' }) },
  () => lbMC(`Az ${KAM}: „A szabályos ötszög középpontosan szimmetrikus, hiszen szabályos.” Mi a hiba?`, 'Páratlan oldalszámú sokszögnek nincs szimmetria-középpontja.', ['Semmi hiba.', 'A szabályos ötszögnek tengelye sincs.', 'A szabályos ötszög konkáv.'],
      'Csak a páros oldalszámú szabályos sokszögek középpontosan szimmetrikusak.', { hunt: true, lbl: 'hibavadászat: ötszög középpontja' })
 ],
 'T8': [
  () => { const a = lbR(20, 160); return lbNumQ(`Két metsző egyenes egyik szöge <b>${a}°</b>. Hány fokos a vele szemközti csúcsszög?`, a, 'A csúcsszögek egyenlők.', { lbl: 'csúcsszög' }) },
  () => { const a = lbR(20, 160); return lbNumQ(`Két metsző egyenes egyik szöge <b>${a}°</b>. Hány fokos a mellette lévő szög?`, 180 - a, 'A szomszédos szögek együtt egyenesszöget adnak.', { lbl: 'mellékszög' }) },
  () => lbMC('Mik a csúcsszögek?', 'Közös csúcsú, fordított állású szögek.', ['Közös csúcsú, egyező állású szögek.', 'Szögek, amelyek összege 180°.', 'Szögek, amelyeknek egy közös száruk van.'], 'Két metsző egyenes szemközti szögei.', { def: true, lbl: 'csúcsszögek – meghatározás' }),
  () => lbMC('Mik a kiegészítő szögek?', 'Olyan szögpárok, amelyek egymást 180°-ra egészítik ki.', ['Olyan szögpárok, amelyek egymást 90°-ra egészítik ki.', 'Egyenlő szögek.', 'Közös csúcsú szögek.'], 'Összegük egyenesszög.', { def: true, lbl: 'kiegészítő szögek – meghatározás' }),
  () => { const a = lbR(10, 170); return lbNumQ(`Hány fokos a <b>${a}°</b>-os szög kiegészítő szöge?`, 180 - a, '180°-ra egészítjük ki.', { lbl: 'kiegészítő szög' }) },
  () => lbMC('Milyen szögpárt kapunk, ha egy szöget eltolunk?', 'egyállású szögeket', ['fordított állású szögeket', 'csúcsszögeket', 'kiegészítő szögeket'], 'Eltolásnál a szárak egyező irányúak maradnak.', { lbl: 'eltolás: egyállású' }),
  () => lbMC('Milyen szögpárt hoz létre a középpontos tükrözés?', 'fordított állású (váltó)szögeket', ['egyállású szögeket', 'kiegészítő szögeket', 'egymásra merőleges szögeket'], 'A szárak páronként ellentétes irányúak lesznek.', { lbl: 'tükrözés: fordított állású' }),
  () => lbMC(`Az ${KAM}: „Ha két szög szárai páronként párhuzamosak, akkor a két szög mindig egyenlő.” Mi a hiba?`, 'Lehetnek kiegészítő szögek is, ekkor összegük 180°.', ['Semmi hiba.', 'Ilyen szögek mindig 90°-osak.', 'Párhuzamos szárú szögek nem léteznek.'],
      'A párhuzamos szárú szögek harmadik csoportja 180°-ra (vagy 360°-ra) egészíti ki egymást.', { hunt: true, lbl: 'hibavadászat: párhuzamos szárú szögek' })
 ],
 'T9': [
  () => lbMC('Melyik négyszög szabályos?', 'a négyzet', ['a rombusz', 'a téglalap', 'a deltoid'], 'Csak a négyzetnek egyenlő minden oldala és minden szöge.', { lbl: 'szabályos négyszög' }),
  () => lbMC('Melyik szabályos sokszögnek van szimmetria-középpontja?', 'a szabályos hatszögnek', ['a szabályos háromszögnek', 'a szabályos ötszögnek', 'a szabályos hétszögnek'], 'A páros oldalszámúaknak van.', { lbl: 'melyiknek van középpontja' }),
  () => lbMC('Mikor szabályos egy sokszög?', 'Ha minden oldala és minden belső szöge egyenlő.', ['Ha minden oldala egyenlő.', 'Ha minden szöge egyenlő.', 'Ha konvex.'], 'Mindkét feltétel kell.', { def: true, lbl: 'szabályos sokszög – meghatározás' }),
  () => { const n = lbR(3, 12); return lbNumQ(`Hány szimmetriatengelye van a szabályos <b>${n}</b>-szögnek?`, n, 'Az n oldalú szabályos sokszögnek n tengelye van.', { lbl: 'tengelyek száma' }) },
  () => { const n = lbR(3, 12); return lbMC(`Van-e szimmetria-középpontja a szabályos <b>${n}</b>-szögnek?`, n % 2 ? 'Nincs' : 'Van', [n % 2 ? 'Van' : 'Nincs'], 'Csak a páros oldalszámú szabályos sokszögeknek van.', { lbl: 'szimmetria-középpont' }) },
  () => lbMC(`Az ${KAM}: „A rombusz szabályos sokszög, mert minden oldala egyenlő.” Mi a hiba?`, 'A szögei nem feltétlenül egyenlők, ezért általában nem szabályos.', ['Semmi hiba.', 'A rombusz oldalai sem egyenlők.', 'Négyszög nem lehet szabályos.'],
      'Szabályos négyszög csak a négyzet.', { hunt: true, lbl: 'hibavadászat: rombusz szabályos-e' }),
  () => lbMC('Egy szabályos sokszög összes szimmetriatengelye 10 csúcson halad át. Hány oldalú lehet?', '10 oldalú', ['5 oldalú', '20 oldalú', '9 oldalú'], 'A szabályos sokszög minden csúcsán átmegy egy szimmetriatengely, tehát 10 csúcsa, vagyis 10 oldala van.', { lbl: '10 csúcs a tengelyeken' }),
  () => lbMC('Páratlan oldalszámú szabályos sokszögben min halad át egy oldalfelező merőleges?', 'a szemközti csúcson', ['egy másik oldal felezőpontján', 'semmin', 'két csúcson'], 'Ez a tengely egy csúcsot és egy oldalfelező pontot köt össze.', { lbl: 'páratlan: tengely helye' })
 ],
 '40': [
  () => lbMC('Mi a húr?', 'A kör két pontját összekötő szakasz.', ['A középpontot a kör egy pontjával összekötő szakasz.', 'A kört két pontban metsző egyenes.', 'A kör két pontja közötti körvonal-darab.'], 'A sugár a középpontból indul, a szelő egyenes, a körív görbe.', { def: true, lbl: 'húr – meghatározás' }),
  () => lbMC('Mi a kör?', 'Azoknak a pontoknak a halmaza a síkban, amelyek egy adott ponttól adott távolságra vannak.', ['A legtöbb oldalú szabályos sokszög.', 'Egy pont körüli síkrész.', 'Két félegyenes által határolt rész.'], 'Az adott pont a középpont, az adott távolság a sugár.', { def: true, lbl: 'kör – meghatározás' }),
  () => { const k = lbPick(G_KOR_KINDS); return lbMC(`Mit jelöltünk pirossal?<br>${gKor(k, 150)}`, k, lbShuf(G_KOR_KINDS.filter(x => x !== k)).slice(0, 3), 'Nézd meg az ábrákat a fogalom lapján!', { lbl: `kör ábra: ${k}` }) },
  () => { const k = lbPick(G_KOR_KINDS); return lbMC(`Mit jelöltünk pirossal?<br>${gKor(k, 150)}`, k, lbShuf(G_KOR_KINDS.filter(x => x !== k)).slice(0, 3), 'Nézd meg az ábrákat a fogalom lapján!', { lbl: `kör ábra: ${k}` }) },
  () => { const r = lbR(2, 15); return lbNumQ(`Egy kör sugara <b>${r} cm</b>. Hány cm az átmérője?`, 2 * r, 'Az átmérő a sugár kétszerese.', { lbl: 'átmérő a sugárból' }) },
  () => lbMC('Miben különbözik a szelő és a húr?', 'A szelő egyenes, a húr szakasz (a szelő körön belüli darabja).', ['Nincs különbség.', 'A húr mindig átmegy a középponton.', 'A szelőnek egy közös pontja van a körrel.'], 'Mindkettő két pontban találkozik a körrel.', { lbl: 'szelő és húr' }),
  () => lbMC(`Az ${KAM} a két sugár és a köztük lévő körív határolta részt körszeletnek nevezi. Mi a hiba?`, 'Az körcikk; a körszeletet egy húr és a körív határolja.', ['Semmi hiba.', 'Az körgyűrű.', 'Az körív.'],
      'Cikk: két sugár; szelet: egy húr.', { hunt: true, lbl: 'hibavadászat: körcikk – körszelet' }),
  () => lbMC('Milyen szöget zár be a kör érintője az érintési pontba húzott sugárral?', 'derékszöget', ['hegyesszöget', 'tompaszöget', 'attól függ, mekkora a kör'], 'Az érintő merőleges az érintési pontba húzott sugárra.', { lbl: 'érintő ⟂ sugár' })
 ],
 'T10': [
  () => lbMC('Hogyan szerkesztünk 60°-os szöget?', 'Szabályos háromszöget szerkesztünk: a szakasz két végpontja körül a szakasz hosszával rajzolt körök metszéspontja adja a harmadik csúcsot.', ['Szögmérővel.', 'Derékszöget szerkesztünk, és megfelezzük.', 'A vonalzó beosztásával.'], 'A szabályos háromszög minden szöge 60°.', { lbl: '60° szerkesztése' }),
  () => lbMC('Hogyan kapunk szerkesztéssel 45°-os szöget?', 'Derékszöget szerkesztünk (merőlegest), és azt megfelezzük.', ['60°-ot felezünk.', 'Szögmérővel mérjük.', '30°-hoz 15°-ot adunk.'], '90° : 2 = 45°.', { lbl: '45° szerkesztése' }),
  () => lbMulti('Mely lépések megengedettek euklideszi szerkesztésben? Jelöld mindet!', [['két ponton át egyenes húzása', true], ['két pont távolságának körzőnyílásba vétele', true], ['adott pont körül adott sugarú kör rajzolása', true], ['szög felmérése szögmérővel', false], ['szakasz mérése a vonalzó beosztásával', false]],
      'Csak a körzőt és a vonalzó egyik élét használjuk.', { def: true, lbl: 'megengedett lépések' }),
  () => lbMC('Mikor tekintünk egy pontot megszerkesztettnek?', 'Ha két vonal (két egyenes, egyenes és kör, vagy két kör) metszéspontja.', ['Ha szemmel megjelöltük.', 'Ha a vonalzóval kimértük.', 'Ha a kör középpontja közelében van.'], 'Minden új pont metszéspontként születik.', { def: true, lbl: 'megszerkesztett pont' }),
  () => lbMC('Kiről kapta a nevét az euklideszi szerkesztés?', 'Alexandriai Eukleidészről, az Elemek szerzőjéről', ['Pitagoraszról', 'Arkhimédészről', 'Thalészről'], 'Kr. e. 300 körül élt, a geometria atyjának is nevezik.', { lbl: 'Eukleidész' }),
  () => lbMC('Mi a szerkesztési feladat lépéseinek helyes sorrendje?', 'adatok → vázlat → szerkesztés menete → kivitelezés', ['kivitelezés → vázlat → adatok', 'vázlat → kivitelezés → adatok', 'szerkesztés menete → adatok → vázlat'], 'A vázlaton tervezünk, a végén szerkesztünk.', { lbl: 'lépések sorrendje' }),
  () => { const b = lbR(60, 120), c = lbR(40, 120); const ok = b + c < 180;
      return lbMC(`Szerkeszthető-e háromszög, ha adott az <b>a</b> oldal és a rajta fekvő <b>β = ${b}°</b>, <b>γ = ${c}°</b>?`, ok ? 'Igen' : 'Nem', [ok ? 'Nem' : 'Igen'], 'Ha β + γ ≥ 180°, a két szögszár nem metszi egymást.', { lbl: 'szerkeszthetőség: β + γ' }) },
  () => lbMC(`Az ${KAM} a 60°-os szöget szögmérővel méri fel, és azt mondja, megszerkesztette. Mi a hiba?`, 'A szögmérő nem megengedett: a 60°-ot szabályos háromszöggel kell szerkeszteni.', ['Semmi hiba.', 'Vonalzóval kellett volna mérni.', '60°-os szöget nem lehet szerkeszteni.'],
      'Szerkesztéskor csak körző és a vonalzó éle használható.', { hunt: true, lbl: 'hibavadászat: szögmérő' })
 ]
};
Object.assign(LIB_BANK, LIB_BANK_T3);

/* egy kikérdezés: 6 kérdés – legalább 1 meghatározás és 1 hibavadászat, a többi vegyes */
function libQuiz(id) {
  const bank = LIB_BANK[id] || []; if (!bank.length) return [];
  const probe = bank.map(f => { try { return f() } catch (e) { return null } });
  const idx = bank.map((_, i) => i).filter(i => probe[i]);
  const defs = lbShuf(idx.filter(i => probe[i].def)), hunts = lbShuf(idx.filter(i => probe[i].hunt));
  const chosen = [];
  if (defs.length) chosen.push(defs[0]);
  if (hunts.length) chosen.push(hunts[0]);
  lbShuf(idx.filter(i => !chosen.includes(i))).forEach(i => { if (chosen.length < LIB_Q_N) chosen.push(i) });
  return lbShuf(chosen).map(i => { const q = bank[i](); q.bi = i; return q });   // friss példány (sablonnál új számokkal)
}
/* ellenőrzés: {ok, invalid, msg} */
function libCheck(q, a, b) {
  if (q.type === 'mc') return { ok: a === q.ok };
  if (q.type === 'multi') { const s = [...a].sort((x, y) => x - y); return { ok: s.length === q.ok.length && s.every((x, i) => x === q.ok[i]) } }
  try { return q.check(a, b) || { ok: false } } catch (e) { return { invalid: true, msg: 'Ezt nem tudom értelmezni.' } }
}
