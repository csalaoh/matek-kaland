/* ================= A SZIGET KÖNYVE ÉS A PRÓBANYOMOZÁS =================
   A Könyv a Tervezők szigetének Könyvtárában van, mindenki ingyen olvassa. Az ügy a Csorba Kupában nyílik.
   SZ_TOL napjától látják a diákok; a Tanuló tesztfiók és az elozetes=1 vendég már előbb.
   Az ügy szövege kódolva van (SZ_D), hogy a forrásból ne lehessen véletlenül elolvasni a megoldást. Ez nem titkosítás.
   Mentés: S.ny={n: jó megoldások, lep: hányadik lépés, ki: kihúzottak, miss: téves tippek, h: kért segítségek, kesz: nap}. A tanári felület ezt olvassa. */
const SZ_TOL='2027-01-11',SZ_KELL=5,SZ_XP=40,SZ_ARANY=30;
const SZ_ON=()=>isoDay()>=SZ_TOL||TESTER()||(!ACC&&/[?&]elozetes=1/.test(location.search));
const SZ_CIM='A Tervezők szigetének története';
const SZ_KONYV=[
 {k:'alapitok',ic:'📐',n:'Az alapítók',t:'A szigetet tervezők alapították, körzővel és vonalzóval. Először a tornyot építették fel, aztán a Fogadót, és csak utána a saját házukat. A legfontosabb térképüket elrejtették. Azt írták róla: „Ott van, ahol mindenki odanéz, és senki sem lát mögé.” Azóta sokan keresték, és mindenki rossz helyen.'},
 {k:'konyvtaros',ic:'📚',kep:'Karakterek/konyvtaros.webp',n:'A Könyvtáros',t:'Rólam elég annyi, hogy én írtam ezt a könyvet. A Könyvtár ajtaját időzár zárja: este fél tíztől reggel fél hétig se ki, se be. Sokan sajnálnak érte. Én direkt kértem így, mert olyankor végre csend van, és olvashatok. A baglyom a helyesírási hibáknál huhog.'},
 {k:'fogados',ic:'🍺',n:'A Fogadós',t:'A Csorba Kupa gazdája, a sziget összes kulcsa nála van, és a fele semmit sem nyit. Este fél tízkor zár. A konyhában éjjel is nyitva hagy egy kis ablakot a füst miatt. Ember nem fér be rajta, egyszer megpróbálta, vajjal szedték ki. Évek óta új Hirdetőfalat szeretne.'},
 {k:'kapitany',ic:'⚓',kep:'Kepregeny/kapitany.webp',n:'A Kapitány',t:'A Kereskedők hajóját vezeti. Mindenből hoz egyet, és mindenről azt mondja, hogy az utolsó darab. Ládáiról sosem árulja el, mi van bennük, amíg ki nem fizették. Pontos ember: ha azt mondja, szombaton indul, akkor szombaton indul.'},
 {k:'toronyor',ic:'🗼',n:'A Toronyőr',t:'A világítótoronyban lakik, kint a sziklákon. A nevét senki sem tudja, és amikor megkérdeztem, azt felelte: „Toronyőr.” Ritkán jár a faluba, keveset beszél, és egyedül él. Legalábbis nekem nem említett mást. Húsz éve egyetlen éjszakára sem aludt ki a lámpája.'},
 {k:'ilka',ic:'🐾',n:'Sárkány Ilka, a Szörnyetető',t:'Naponta kétszer megeteti az Aréna szörnyeit, és még mind a tíz ujja megvan. Szerinte a szörnyekkel könnyebb, mint az emberekkel, mert ők előre szólnak, ha harapni fognak. Gyakran kap furcsa csomagokat. A jegyzetfüzetéből másoltam ki:',
  tab:[['Ki tette?','Milyen nyomot hagy?'],['Szörny','Harap, nem rág. Egyben viszi a deszkát.'],['Egér','Apró pöttyök, mintha tűvel szurkálták volna.'],['Mormota','Keskeny, sekély barázdák. Télen hónapokig alszik, percenként csak néhányszor vesz levegőt.'],['Hód','Két széles vésőnyom egymás mellett, alatta nagy forgács. Télen is ébren van.']]},
 {k:'tiktak',ic:'🕰️',n:'Tik-Tak bácsi, az Órásmester',t:'Kálmán bácsinak hívják, de erre a névre már ő sem fordul meg. A sziget minden óráját és zárját ő készítette. Bármit szétszed, és majdnem mindent össze is rak. Szőrös állatot nem tarthat: ha csak megsimogat egyet, három napig tüsszög.'},
 {k:'matild',ic:'🔥',n:'Homoki Matild, az Üvegfúvó',t:'A Rózsaablakok üvegeit ő készíti, a Fordított híd túloldalán, mert a kemencéjét a falu nem merte közelebb engedni. Azt mondja, a világ legszebb üvegét az alapítók öntötték, és bármit megadna, hogy egyszer a kezébe foghassa.'},
 {k:'lorenzo',ic:'🗺️',n:'Lorenzo Meridiani, a térképárus',t:'Messziről jött, és minden távoli földről van térképe. Arra, hogy járt-e ott, mosolyogni szokott. A régi térképekért bármennyit kifizet. Ősszel a Fogadós megengedte neki, hogy egy hétig a Hirdetőfalat tanulmányozza. Azt mondta, a faanyag érdekli.'},
 {k:'boltos',ic:'⚖️',n:'Mérő Vince, a Boltos',t:'Fejben összead, kivon, és megjegyzi, ki mit vett öt éve. Büszke rá, hogy titoktartó, aztán mindent elmond, csak a nevet nem. Múltkor ezt mesélte: „Van, aki azt mondja, egyedül él, és mégis két ember kenyerét viszi haza.” A bolt fölött alszik, pont a Könyvtár nagy ablakával szemben.'},
 {k:'hidmester',ic:'🌉',n:'A Hídmester',t:'Este fél tízkor felhúzza a Fordított hidat, reggel fél hétkor leengedi. Azt, aki lemarad, másnapig a túloldalon hagyja, és mindent beír a naplójába. Kivételt egyszer tett, a saját esküvőjén.'},
 {k:'kikotomester',ic:'🛟',n:'A Kikötőmester',t:'Feljegyez minden hajót, csónakot, ládát és sirályt. A naplóját bárki elolvashatja, de eddig még senki sem bírta végig.'},
 {k:'kertesz',ic:'🌿',n:'A Kertész',t:'A Formák kertjében a bokrok szabályos sokszögek. A parti fűzfákat is ő ültette a sziklák alatti patak mellé, és mindegyiknek nevet adott.'},
 {k:'zsoldosok',ic:'🛡️',n:'Kőszikla, Villám és Margaréta, a zsoldosok',t:'Kőszikla véd, Villám támad, Margaréta gyógyít. Margaréta a szörnyeket is ellátja, ha Ilka hívja. A zsoldosok becsületből sosem hazudnak, mert az külön díjas.'},
 {k:'mester',ic:'☕',n:'A Mester',t:'Ő adja a feladatokat. Kávé nélkül nem érdemes megszólítani.'}];
const SZ_D=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('eyJjaW0iOiAiS2kgaXR0YSBtZWcgYSBNZXN0ZXIga8OhdsOpasOhdD8iLCAiZXNldCI6ICJWYXPDoXJuYXAgZXN0ZSBhIE1lc3RlciB1dG9sc8OzIGNzw6lzemUga8OhdsOpamEgYSBDc29yYmEgS3VwYSBwdWx0asOhbiDDoWxsdC4gWsOhcsOhc2tvciBhIEZvZ2Fkw7NzIG1lZ2tvbmdhdHRhIGEgaGFyYW5nb3QsIMOpcyBtaXJlIHZpc3N6YWZvcmR1bHQsIGEgY3PDqXN6ZSDDvHJlcyB2b2x0LiBOw6lneWVuIGrDoXJ0YWsgYXJyYSBhem5hcCBlc3RlLiBEZXLDrXRzZCBraSwga2kgdm9sdCwgbWllbMWRdHQgYSBNZXN0ZXIga8OhdsOpIG7DqWxrw7xsIGtlemQgw7Nyw6F0IHRhcnRhbmkhIiwgImd5IjogW3siayI6ICJib2x0b3MiLCAiaWMiOiAi4pqW77iPIiwgIm4iOiAiQSBCb2x0b3MifSwgeyJrIjogImhpZCIsICJpYyI6ICLwn4yJIiwgIm4iOiAiQSBIw61kbWVzdGVyIn0sIHsiayI6ICJrZXJ0IiwgImljIjogIvCfjL8iLCAibiI6ICJBIEtlcnTDqXN6In0sIHsiayI6ICJraWsiLCAiaWMiOiAi8J+bnyIsICJuIjogIkEgS2lrw7Z0xZFtZXN0ZXIifV0sICJtaW50YSI6ICLDjWd5IGRvbGdvemlrIGVneSBueW9tb3rDszogbWVnbsOpemksIGtpIGhvbCB2b2x0LCBhbWlrb3IgYXogZXNldCB0w7ZydMOpbnQuIEFraSBtw6FzaG9sIHZvbHQsIGF6IG5lbSBsZWhldGV0dCBhIHRldHRlcywgdGVow6F0IGtpaMO6enphLiIsICJueSI6IFt7ImMiOiAiQSBraWvDtnTFkWkgbmFwbMOzIiwgInQiOiAi4oCeVmFzw6FybmFwIGVzdGUga2lsZW5jdMWRbCB0w616aWcgc2Fra296dGFtIGEgS2VydMOpc3N6ZWwgYSBraWvDtnTFkWJlbi4gSMOhcm9tc3pvciB2ZXJ0IG1lZy4gQSBLaWvDtnTFkW1lc3RlcuKAnSBBbGF0dGEgYSBLZXJ0w6lzeiBhbMOhw61yw6FzYSBpcyBvdHQgdmFuLiBBIEZvZ2Fkw7MgZXN0ZSBmw6lsIHTDrXprb3IgesOhci4iLCAiayI6ICJLaWtldCB6w6FyIGtpIGV6IGEgbnlvbT8gS2V0dGVuIHZhbm5hay4iLCAia2kiOiBbImtlcnQiLCAia2lrIl0sICJmZWwiOiAiw41neSB2YW4sIMWRIGEga2lrw7Z0xZFiZW4gdm9sdC4gVmFsYWtpIG3DoXMgaXMgb3R0IMO8bHQgdmVsZS4gS2k/IiwgIm9rIjogIkEgS2VydMOpc3ogw6lzIGEgS2lrw7Z0xZFtZXN0ZXIgZsOpbCB0w616a29yIGEga2lrw7Z0xZFiZW4gc2Fra296b3R0LCB0ZWjDoXQgZWd5aWvDvGsgc2VtIGloYXR0YSBtZWcgYSBrw6F2w6l0LiIsICJzZWciOiAiS2lrIHNha2tvenRhayBhIGtpa8O2dMWRYmVuLCBhbWlrb3IgYSBGb2dhZMOzIGJlesOhcnQ/IiwgIm5lbSI6IHsiXyI6ICJSw7NsYSBleiBhIG55b20gc2VtbWl0IHNlbSBtb25kLiBPbHZhc2QgZWwgbcOpZyBlZ3lzemVyOiBraWsgdm9sdGFrIGbDqWwgdMOtemtvciBhIGtpa8O2dMWRYmVuPyJ9fSwgeyJjIjogIkEgaGFyYW5nc3rDsyIsICJ0IjogIkEgRm9nYWTDs3MgbWVnZXNrw7xzemlrOiBhIGvDoXbDqSBwb250b3NhbiBlc3RlIGbDqWwgdMOtemtvciB0xbFudCBlbCwgYW3DrWcgYSBoYXJhbmcgc3rDs2x0LiBFbMWRdHRlIG3DqWcgZ8WResO2bGfDtnR0IGEgY3PDqXN6ZSwgdXTDoW5hIG3DoXIgw7xyZXMgdm9sdC4iLCAiayI6ICJLaSB2b2x0IGbDqWwgdMOtemtvciBiaXp0b3NhbiBtw6FzaG9sPyBBIEvDtm55dmLFkWwga2lkZXLDvGwuIiwgImtpIjogWyJoaWQiXSwgIm9rIjogIkEgS8O2bnl2IHN6ZXJpbnQgYSBIw61kbWVzdGVyIG1pbmRlbiBlc3RlIGbDqWwgdMOtemtvciBmZWxow7p6emEgYSBGb3Jkw610b3R0IGhpZGF0LiBOZW0gbGVoZXRldHQga8O2emJlbiBhIEZvZ2Fkw7NiYW4uIiwgInNlZyI6ICJOw6l6ZCBtZWcgYSBLw7ZueXZiZW4gYSBIw61kbWVzdGVydCEgTWl0IGNzaW7DoWwgbWluZGVuIGVzdGUgZsOpbCB0w616a29yPyIsICJuZW0iOiB7Il8iOiAiUsOzbGEgYSBLw7ZueXYgbmVtIMOtcmphLCBob2d5IGbDqWwgdMOtemtvciBtw6FzaG9sIGxlbm5lLiBOw6l6ZCBtZWcgYSBtw6FzaWthdCBpcyEifX0sIHsiYyI6ICJDZXRsaSBhIGNzw6lzemUgYWxhdHQiLCAidCI6ICJBIGNzw6lzemUgYWxhdHQgaMOhcm9tIGFyYW55IHZvbHQsIMOpcyBlZ3kgY2V0bGk6IOKAnkVneSBrw6F2w6ksIGjDoXJvbSBhcmFueS4gS2lmaXpldHZlLiBIb2d5IGtpIHZvbHRhbSwgYXp0IG5lbSDDoXJ1bG9tIGVsLuKAnSIsICJrIjogIk3DoXIgY3NhayBhIEJvbHRvcyBtYXJhZHQsIGRlIGV6IG3DqWcga2V2w6lzLiBNZWx5aWsgbW9uZGF0IGvDtnRpIMWRdCBhIGNldGxpaGV6IGEgS8O2bnl2YsWRbD8iLCAib3B0IjogWyLigJ5GZWpiZW4gw7Zzc3plYWQsIGtpdm9uLCDDqXMgbWVnamVneXppLCBraSBtaXQgdmV0dCDDtnQgw6l2ZS7igJ0iLCAi4oCeVGl0b2t0YXJ0w7MsIGF6dMOhbiBtaW5kZW50IGVsbW9uZCwgY3NhayBhIG5ldmV0IG5lbS7igJ0iLCAi4oCeQSBib2x0IGbDtmzDtnR0IGFsc3ppaywgcG9udCBhIEvDtm55dnTDoXIgbmFneSBhYmxha8OhdmFsIHN6ZW1iZW4u4oCdIl0sICJqbyI6IDEsICJvayI6ICJBIGNldGxpIMOtcsOzamEgbWluZGVudCBlbG1vbmQ6IG1pdCBpdm90dCwgbWVubnlpYmUga2Vyw7xsdCwga2lmaXpldHRlLWUuIENzYWsgYSBuZXbDqXQgbmVtLiBQb250IMOtZ3kgYmVzesOpbCBhIEJvbHRvcy4iLCAic2VnIjogIk1pdCDDoXJ1bCBlbCBtYWfDoXLDs2wgYSBjZXRsaSDDrXLDs2phLCDDqXMgbWkgYXogYXogZWd5IGRvbG9nLCBhbWl0IG5lbT8gS2VyZXNzIG9seWFuIG1vbmRhdG90LCBhbWVseSB1Z3lhbmVycsWRbCBzesOzbCEiLCAibmVtIjogeyIwIjogIkV6IGlnYXogcsOhLCDDqXMgYXogw6FyIGlzIHN0aW1tZWwsIGRlIGjDoXJvbSBhcmFueWF0IGLDoXJraSBvdHQgdHVkIGhhZ3luaS4gTWkgYSBmdXJjc2EgYSBjZXRsaSBzesO2dmVnw6liZW4/IiwgIjIiOiAiRXogbWVnbWFneWFyw6F6emEsIG1pw6lydCBuZW0gdHVkb3R0IGFsdWRuaSwgZGUgbmVtIGJpem9uecOtdGphLCBob2d5IMWRIMOtcnRhIGEgY2V0bGl0LiBNaSBhIGZ1cmNzYSBhIHN6w7Z2ZWfDqWJlbj8ifX1dLCAidmVnZSI6ICJNw6lyxZEgVmluY2UsIGEgQm9sdG9zIHZvbHQgYXouIE5lbSB0dWRvdHQgYWx1ZG5pLCBtZXJ0IGEgS8O2bnl2dMOhciBhYmxha8OhYsOzbCBlZ8Opc3ogw6lqamVsIGEgc3plbcOpYmUgdmlsw6Fnw610IGEgbMOhbXBhLiBJbmvDoWJiIGxlbHTDoXJvem5pIGtlemRldHQsIGFoaG96IHBlZGlnIGvDoXbDqSBrZWxsZXR0LiBLaWZpemV0dGUsIHRlaMOhdCBuZW0gaXMgbG9ww6FzIHZvbHQuIEEgTWVzdGVyIGF6w7N0YSBhIGZpw7NrasOhYmFuIHRhcnRqYSBhIHRhcnRhbMOpayBrw6F2w6l0LiIsICJvc3N6IjogWyJBIGtpa8O2dMWRaSBuYXBsw7Mga2l6w6FydGEgYSBLZXJ0w6lzenQgw6lzIGEgS2lrw7Z0xZFtZXN0ZXJ0LiIsICJBIGhhcmFuZ3N6w7MgaWRlamUgw6lzIGEgS8O2bnl2IGVnecO8dHQga2l6w6FydGEgYSBIw61kbWVzdGVydC4iLCAiQSBjZXRsaSDDqXMgYSBLw7ZueXYgZWd5w7x0dCBhIEJvbHRvc3JhIHZhbGxvdHQuIl0sICJ0YW51bCI6ICJFenQgamVneWV6ZCBtZWc6IGVneSBueW9tIG7DqWhhIG1hZ8OhYmFuIGlzIGVsw6lnLCBtw6Fza29yIGEgS8O2bnl2dmVsIGVnecO8dHQgw6FydWwgZWwgdmFsYW1pdC4gSGFtYXJvc2FuIG5laGV6ZWJiIMO8Z3kgasO2bi4ifQ=='),c=>c.charCodeAt(0))));
const szUres=()=>({n:0,lep:0,ki:[],miss:0,h:0,kesz:''});
const szS=()=>S.ny&&typeof S.ny==='object'&&Array.isArray(S.ny.ki)?S.ny:(S.ny=szUres());
/* hányadik nyom van meg: az első ingyen, a többi 5-5 jó megoldásért */
const szNyom=()=>Math.min(3,1+Math.floor(szS().n/SZ_KELL));
/* a logEvent hívja minden válasz után */
function szTick(r,hint){if(!SZ_ON()||!islOpen(3))return;const s=szS();if(!s.lep||s.kesz||r.status!=='correct'||hint||s.n>=2*SZ_KELL)return;
  s.n++;if(s.n%SZ_KELL===0)banner('🔎 Új nyomot találtál! A Csorba Kupában nézheted meg.');else if(s.n===1)banner(`🔎 Ez a megoldás a nyomozásban is számít. Még ${SZ_KELL-1} kell a következő nyomhoz.`)}
let SZV=null;   // {v:'konyv'|'ugy', lap, vissza, msg, seg}
const szNev=k=>SZ_D.gy.find(g=>g.k===k).n;
function szPolcHTML(){if(!SZ_ON()||CUR_ISLAND!==3||!islOpen(3))return '';
  return `<button type="button" class="szpolc" data-sz="konyv"><span class="szborito" aria-hidden="true">📐</span><span><b>${SZ_CIM}</b><span>Kik laknak itt, és mit tudunk róluk? A Könyvtáros írta.</span><em>Kinyitom ›</em></span></button>`}
function szUgyHTML(){if(!SZ_ON())return '';const s=szS(),uj=s.lep&&!s.kesz&&szNyom()>=s.lep;
  return `<button type="button" class="szugy" data-sz="ugy"><span aria-hidden="true">🔎</span><span><b>Próbanyomozás: ${SZ_D.cim}</b><em>${s.kesz?'Megoldva. Bármikor újraolvashatod.':!s.lep?'Új ügy! Segíts a Fogadósnak!':uj?'Van megfejtetlen nyomod!':`A következő nyomig még ${SZ_KELL-s.n%SZ_KELL} jó megoldás`}</em></span></button>`}
function szKonyvHTML(){const i=SZ_KONYV.findIndex(x=>x.k===SZV.lap),L=SZ_KONYV[i];
  if(!L)return `<p class="szal">A Könyvtáros feljegyzései a sziget lakóiról. Koppints egy névre!</p><div class="sztart">${SZ_KONYV.map(x=>`<button type="button" data-sz="lap:${x.k}"><span aria-hidden="true">${x.ic}</span>${x.n}</button>`).join('')}</div>`;
  const e=SZ_KONYV[i-1],u=SZ_KONYV[i+1];
  return `<article class="szlap">${L.kep?`<img src="${L.kep}" alt="">`:`<span class="szic" aria-hidden="true">${L.ic}</span>`}<h3 tabindex="-1">${L.n}</h3><p>${L.t}</p>${L.tab?`<table><thead><tr>${L.tab[0].map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${L.tab.slice(1).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`:''}</article>
   <div class="szlapoz"><button type="button" class="btn ghost sm" data-sz="lap:${e?e.k:''}" ${e?'':'disabled'}>‹ Előző</button><button type="button" class="btn ghost sm" data-sz="lap:">Tartalom</button><button type="button" class="btn ghost sm" data-sz="lap:${u?u.k:''}" ${u?'':'disabled'}>Következő ›</button></div>`}
/* most=true: az éppen megfejtendő (vagy a következő, még zárt) nyom; false: a korábbiak */
function szNyomHTML(most){const s=szS(),van=szNyom();
  if(!s.lep)return !most?'': `<p><button type="button" class="btn" data-sz="kezd">Elvállalom az ügyet</button></p>`;
  let h='';
  SZ_D.ny.forEach((c,i)=>{const no=i+1;if(most!==(no>=s.lep))return;
    if(no>van){if(no===van+1&&!s.kesz)h+=`<div class="sznyom zart"><b>🔒 ${no}. nyom</b><p>${s.lep<no?'Előbb fejtsd meg az előzőt! Közben is gyűjtheted hozzá a megoldásokat: ':'Jó megoldások segítség nélkül, a Gyakorlásban vagy az Arénában: '}<b>${s.n-SZ_KELL*(no-2)} / ${SZ_KELL}</b></p></div>`;return}
    if(no>s.lep)return;
    h+=`<div class="sznyom ${s.lep>no?'kesz':''}"><b>${no}. nyom: ${c.c}</b><p>${c.t}</p>${s.lep>no?`<p class="szok">✓ ${c.ok}</p>`:''}</div>`});
  return h}
function szKerdesHTML(){const s=szS(),no=s.lep;if(!no||s.kesz||no>szNyom())return '';const c=SZ_D.ny[no-1];
  return `<div class="szkerd"><b>${c.k}</b>${no===1?`<p class="tiny">${SZ_D.minta}</p>`:''}
    ${c.opt?`<div class="szopt">${c.opt.map((o,i)=>`<button type="button" data-sz="valasz:${i}">${o}</button>`).join('')}</div>`:'<p class="tiny">Koppints fent arra, akit ki tudsz húzni!</p>'}
    ${SZV.seg?`<p class="szseg">💡 ${c.seg}</p>`:''}<p class="szgomb"><button type="button" class="btn ghost sm" data-sz="konyv">📖 Kinyitom a Könyvet</button>${SZV.seg?'':'<button type="button" class="btn ghost sm" data-sz="segit">💡 Segítséget kérek</button>'}</p></div>`}
function szUgyLapHTML(){const s=szS(),huz=s.lep&&!s.kesz&&s.lep<=szNyom()&&!SZ_D.ny[s.lep-1].opt;
  return `<p class="szal">${SZ_D.eset}</p>${szNyomHTML(true)}
   <div class="szgy">${SZ_D.gy.map(g=>{const ki=s.ki.includes(g.k),T=s.kesz&&!ki;return `<button type="button" class="${ki?'ki':''} ${T?'tettes':''}" ${huz&&!ki?`data-sz="huz:${g.k}"`:'disabled'}><span aria-hidden="true">${g.ic}</span><b>${g.n}</b><em>${ki?'✗ kizárva':T?'✓ ő volt az':s.lep?'gyanús':''}</em></button>`}).join('')}</div>
   <div role="status" class="szmsg ${SZV.msg?'on '+SZV.msg.c:''}">${SZV.msg?SZV.msg.t:''}</div>
   ${szKerdesHTML()}${s.kesz?`<div class="szvege"><b>Az ügy lezárva!</b><p>${SZ_D.vege}</p><ol>${SZ_D.ossz.map(x=>`<li>${x}</li>`).join('')}</ol><p class="tiny">${SZ_D.tanul}</p></div>`:''}${s.lep>1?'<h4 class="szreg">Amit eddig megfejtettél</h4>':''}${szNyomHTML(false)}
   ${TESTER()||!ACC?`<p class="tiny">Próba: <button type="button" class="btn ghost sm" data-sz="teszt">+5 jó megoldás</button> <button type="button" class="btn ghost sm" data-sz="ujra">Elölről</button></p>`:''}`}
function szRender(fel){let o=document.getElementById('szOv');
  if(!o){o=document.createElement('div');o.id='szOv';o.className='szov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o);document.body.style.overflow='hidden'}
  const kv=SZV.v==='konyv',nagy=SZV.v==='nagy',cim=kv?SZ_CIM:nagy?'A Sziget Rejtélye':SZ_D.cim,y=o.scrollTop;o.setAttribute('aria-label',cim);
  o.innerHTML=`<div class="szbox"><div class="szhead"><b>${kv?'📖':nagy?'🕵️':'🔎'} ${cim}</b><button type="button" class="btn ghost sm" data-sz="${kv&&SZV.vissza?'vissza':'zar'}">${kv&&SZV.vissza?'‹ Vissza az ügyhöz':'✕ Bezárom'}</button></div>${kv?szKonyvHTML():nagy?nyLapHTML():szUgyLapHTML()}</div>`;if(nagy)nyBoard();
  o.scrollTop=fel?0:y;if(fel){const f=o.querySelector('h3')||o.querySelector('[data-sz]');f.focus({preventScroll:true})}}
function szZar(){const o=document.getElementById('szOv');if(o)o.remove();document.body.style.overflow='';const v=SZV;SZV=null;
  if(S.mode==='inn')innRender();const b=document.querySelector(v&&v.v==='nagy'?'[data-ny=nyit]':v&&v.v==='ugy'?'[data-sz=ugy]':'.szpolc');if(b)b.focus({preventScroll:true})}
function szTovabb(t){const s=szS();SZV.msg={c:'jo',t};SZV.seg=false;s.lep++;
  if(s.lep>3){s.kesz=isoDay();S.gold+=SZ_ARANY;addXP(SZ_XP);SZV.msg.t+=` Jutalmad: +${SZ_XP} XP, +${SZ_ARANY} ${T().cur}.`;if(typeof sfx==='function')sfx('level');renderChar()}
  else if(typeof sfx==='function')sfx('ok')}
document.addEventListener('click',e=>{
  if(e.target.id==='szOv'){szZar();return}
  const b=e.target.closest&&e.target.closest('[data-sz]');if(!b)return;const [a,x]=b.dataset.sz.split(':');let fel=false;
  if(a==='zar'){szZar();return}
  if(a==='konyv'){SZV={...(SZV||{}),v:'konyv',lap:'',vissza:!!SZV,honnan:SZV&&SZV.v};fel=true}
  else if(a==='ugy'){SZV={...(SZV||{}),v:'ugy',vissza:false};fel=true}
  else if(!SZV)return;
  else if(a==='vissza'){SZV.v=SZV.honnan||'ugy';SZV.vissza=false;fel=true}
  else if(a==='lap'){SZV.lap=x;fel=true}
  else if(a==='kezd'){szS().lep=1;save();fel=true}
  else if(a==='segit'){szS().h++;SZV.seg=true;save()}
  else if(a==='teszt'){const s=szS();if(s.lep)s.n=Math.min(2*SZ_KELL,s.n+SZ_KELL);save()}
  else if(a==='ujra'){S.ny=szUres();SZV.msg=null;SZV.seg=false;save();fel=true}
  else if(a==='huz'){const s=szS(),c=SZ_D.ny[s.lep-1];if(s.kesz||s.lep>szNyom()||c.opt)return;
    if(c.ki.includes(x)){s.ki.push(x);if(c.ki.every(k=>s.ki.includes(k)))szTovabb(c.ok);else SZV.msg={c:'jo',t:c.fel}}
    else{s.miss++;SZV.msg={c:'rossz',t:c.nem[x]||c.nem._}}save()}
  else if(a==='valasz'){const s=szS(),c=SZ_D.ny[s.lep-1];if(s.kesz||s.lep>szNyom()||!c.opt)return;
    if(+x===c.jo)szTovabb(c.ok);else{s.miss++;SZV.msg={c:'rossz',t:c.nem[x]}}save()}
  szRender(fel)});
document.addEventListener('keydown',e=>{const o=document.getElementById('szOv');if(!o)return;
  if(e.key==='Escape'){e.preventDefault();szZar()}
  else if(e.key==='Tab'){const f=[...o.querySelectorAll('button,select,input,summary')].filter(x=>!x.disabled),i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
