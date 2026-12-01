#!/usr/bin/env python3
"""Matek-kaland v1.7.3 mentésvédelem – kliensoldali javítás.
Használat: python3 patch_mentesvedelem.py <index.html> <sw.js>
Szöveges horgonyokra illeszt, így a v1.7.1-re és a v1.7.2-re is alkalmazható. Ha egy horgony nem található, hibával leáll."""
import re, sys

idx_path, sw_path = sys.argv[1], sys.argv[2]
s = open(idx_path, encoding='utf-8').read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit(f'HORGONY HIBA ({n}x): {old[:90]!r}')
    s = s.replace(old, new)

# 1) segédfüggvények: össz-XP, alap-kulcs; save() nem ír, ha a munkamenet lejárt (NET.hold)
rep("const saveKey=()=>ACC?'matek7-kaland-u-'+ACC.id:'matek7-kaland-v1';",
    "const saveKey=()=>ACC?'matek7-kaland-u-'+ACC.id:'matek7-kaland-v1';\n"
    "/* v1.7.3 mentésvédelem: az össz-XP sosem csökken – ezzel döntjük el, melyik mentés a jó */\n"
    "const xpTotal=d=>{if(!d)return 0;let t=+d.xp||0;for(let l=1;l<(+d.clvl||1);l++)t+=xpNeedAt(l);return t};\n"
    "const baseKey=()=>'mk-base-'+(ACC?ACC.id:'');")
rep("function save(){try{localStorage.setItem(saveKey(),JSON.stringify(snapshot()))}catch(e){}if(ACC)NET.dirty=true}",
    "function save(){if(NET.hold)return;try{localStorage.setItem(saveKey(),JSON.stringify(snapshot()))}catch(e){}if(ACC)NET.dirty=true}")

# 2) NET: betöltés megtörtént-e, utoljára látott szerver-mentés, saját elküldött mentések
rep("const NET={dirty:false,busy:false,status:'',out:[],trials:[],timer:null};",
    "const NET={dirty:false,busy:false,status:'',out:[],trials:[],timer:null,pulled:false,baseAt:null,startAt:0,sent:[],hold:false,noBase:false};\n"
    "/* a szerver mentése legyen-e az érvényes (true) vagy a helyi (false): több össz-XP nyer; egyenlőségnél az, hogy közben más eszköz mentett-e */\n"
    "function preferServer(sv,localAt){if(!sv)return false;const st=xpTotal(sv),lt=xpTotal(S);if(st!==lt)return st>lt;\n"
    "  const at=+sv._at||0;if(NET.sent.includes(at))return false;if(NET.baseAt!=null)return at!==NET.baseAt;return at>(localAt||0)}\n"
    "function setBase(sv){NET.baseAt=sv&&sv._at!=null?+sv._at:null;try{if(ACC)localStorage.setItem(baseKey(),NET.baseAt==null?'':String(NET.baseAt))}catch(e){}}")

# 3) sync: amíg nem sikerült a szerverről betölteni, csak letöltünk; feltöltéskor p_base; elutasításkor a szerver mentését vesszük át
old_sync = re.search(r"async function sync\(opt=\{\}\)\{.*?\n\}\n(?=async function startTrialOnline)", s, re.S)
if not old_sync: sys.exit('HORGONY HIBA: sync()')
new_sync = r"""async function sync(opt={}){
  if(!ACC||NET.busy||NET.hold||!navigator.onLine&&!opt.force)return;
  if(!NET.pulled&&!opt.pull)opt={...opt,pull:true,localAt:NET.startAt};   // v1.7.3: amíg a szerverről nem sikerült betölteni, NEM töltünk fel állapotot
  NET.busy=true;let adopted=false;
  try{
    for(const tr of NET.trials.filter(x=>x.done)){await rpc('trial_end',{p_token:ACC.token,p_trial:tr.id,p_won:tr.won,p_log:tr.log});NET.trials=NET.trials.filter(x=>x!==tr);netSave()}
    const evs=NET.out.slice(0,500),cps=S.coupons.filter(c=>!c.sent).map(c=>({cid:c.id,pid:c.pid,name:c.name,code:c.code,test:!!c.test}));
    const snap=opt.pull?null:snapshot(),args={p_token:ACC.token,p_state:snap,p_events:evs,p_coupons:cps};
    if(snap&&!NET.noBase)args.p_base=NET.baseAt;
    let d;
    try{d=await rpc('student_sync',args,{keepalive:!!opt.keepalive})}
    catch(e){   // a szerveren még nincs lefuttatva a v1.7.3 SQL: régi módon küldjük
      if('p_base' in args&&/p_base|PGRST202|Could not find the function/i.test(e.message||'')){NET.noBase=true;delete args.p_base;d=await rpc('student_sync',args,{keepalive:!!opt.keepalive})}else throw e}
    if(snap){NET.sent.push(+snap._at);if(NET.sent.length>20)NET.sent.shift()}
    NET.out=NET.out.slice(evs.length);netSave();NET.dirty=NET.out.length>0;
    const sv=d.state||null;
    if(opt.pull){
      if(sv&&preferServer(sv,opt.localAt)){applyState(sv);S.ptask=gen(S.level);adopted=true}
      NET.pulled=true;NET.dirty=true;
    }else if(d.state_rejected&&sv){
      if(NET.sent.includes(+sv._at))NET.dirty=true;   // a szerveren a saját korábbi mentésünk van (pl. egy elveszett válasz miatt) – csak újraküldjük
      else{applyState(sv);S.ptask=gen(S.level);adopted=true;banner('Egy másik eszközön (vagy lapon) frissebb mentésed van – azt töltöttem be, hogy semmi ne vesszen el.')}
    }
    setBase(sv);
    applyServer(d);NET.status='ok';NET.last=new Date();setTimeout(fbNews,600);setTimeout(msgNews,900);setTimeout(petRenameCheck,1200);
  }catch(e){
    NET.status=e.server?'err':'offline';
    if(/bad_session|inactive/.test(e.message)){   // v1.7.3: előbb a saját helyére mentünk, utána már semmit nem írunk, amíg újra be nem lép
      save();NET.hold=true;clearInterval(NET.timer);NET.status='';
      try{localStorage.removeItem('mk-session')}catch(x){}
      showLogin('A belépésed lejárt vagy a tanár letiltotta. Lépj be újra – a haladásod megvan!')}
  }finally{NET.busy=false}
  if(NET.hold)return;
  if(adopted&&!opt.keepalive&&!opt.silent){regenHP();render();return}
  if(!opt.keepalive){const k=document.activeElement&&document.activeElement.id;renderNotice();renderChar();if(S.mode==='trial'||S.mode==='shop'||S.mode==='guild'||S.mode==='map'||S.mode==='practice'||(S.mode==='lib'&&LIBV.view==='shelf')){if(!(cur()&&!cur().done&&(k==='ans'||k==='ans2')))renderMode()}}
}
"""
s = s[:old_sync.start()] + new_sync + s[old_sync.end():]

# 4) belépés: ha ezen az eszközön több XP-s mentés van ugyanehhez a fiókhoz (pl. internet nélkül játszott), azt nem írjuk felül
rep("if(d.state)localStorage.setItem(saveKey(),JSON.stringify(d.state));",
    "let loc=null;try{loc=JSON.parse(localStorage.getItem(saveKey())||'null')}catch(x){}\n"
    "      if(d.state&&(!loc||xpTotal(d.state)>xpTotal(loc)||xpTotal(d.state)===xpTotal(loc)&&(+d.state._at||0)>=(+loc._at||0)))localStorage.setItem(saveKey(),JSON.stringify(d.state));\n"
    "      localStorage.setItem(baseKey(),d.state&&d.state._at!=null?String(d.state._at):'');")

# 5) vendég gomb lejárt munkamenet után: tiszta újratöltés (különben a fiók állapota a vendég-mentésbe kerülne)
rep("$('lguest').onclick=()=>{try{sessionStorage.setItem('mk-guest','1')}catch(e){}o.remove();if(!started)start()};",
    "$('lguest').onclick=()=>{try{sessionStorage.setItem('mk-guest','1')}catch(e){}if(started){location.reload();return}o.remove();start()};")

# 6) kilépés: ha a mentés nem ment fel, figyelmeztetünk
rep("if(!ACC)return;try{await sync({force:true})}catch(e){}",
    "if(!ACC)return;try{await sync({force:true});if(NET.dirty&&NET.pulled)await sync({force:true})}catch(e){}\n"
    "  if((NET.dirty||NET.out.length)&&NET.status!=='ok'&&!confirm('Most nem sikerült feltölteni a legutóbbi haladásodat (nincs internet?). Ezen az eszközön megmarad, és a következő belépéskor feltöltődik. Kilépsz így is?'))return;")

# 7) indulás: a helyi mentés ideje + az utoljára látott szerver-mentés; a 20 mp-es időzítő a betöltést is újrapróbálja; visszatéréskor frissítés
rep("if(ACC){try{applyConfig(JSON.parse(localStorage.getItem('mk-config-'+ACC.id)||'null'))}catch(e){}netLoad()}",
    "if(ACC){try{applyConfig(JSON.parse(localStorage.getItem('mk-config-'+ACC.id)||'null'))}catch(e){}netLoad();\n"
    "    NET.startAt=localAt;try{const b=localStorage.getItem(baseKey());NET.baseAt=b?+b:null}catch(e){}}")
rep("NET.timer=setInterval(()=>{if(NET.dirty)sync()},20000);",
    "NET.timer=setInterval(()=>{if(NET.dirty||!NET.pulled)sync()},20000);")
rep("document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&NET.dirty)sync({keepalive:true})});",
    "document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&NET.dirty&&NET.pulled)sync({keepalive:true});\n"
    "      else if(document.visibilityState==='visible'&&!S.battle)sync({pull:true,localAt:NET.startAt})});   // v1.7.3: régi lapra visszatérve előbb megnézzük, nincs-e frissebb mentés")

# 8) verzió + Mi frissült?
m = re.search(r"const APP_VERSION='([\d.]+)';", s)
if not m: sys.exit('HORGONY HIBA: APP_VERSION')
s = s.replace(m.group(0), "const APP_VERSION='1.7.3';")
rep("const CHANGELOG=[\n",
    "const CHANGELOG=[\n"
    "  {v:'1.7.3',date:'2026. december 1.',title:'Mentésvédelem',items:[\n"
    "    {t:'🛡️ Javítva: egy ritka hiba miatt elveszhetett a hősöd haladása. Mostantól a szint és az XP biztonságban van, és a szerver biztonsági másolatot is készít. A hibát Lius_#PUFFAN jelezte – köszönjük!'},\n"
    "    {t:'🔄 Ha egy másik eszközön frissebb a mentésed, a játék automatikusan azt tölti be, és szól is róla.'},\n"
    "    {t:'🚪 Kilépésnél szól a játék, ha a legutóbbi haladásod még nem töltődött fel.'}]},\n")
open(idx_path, 'w', encoding='utf-8').write(s)

w = open(sw_path, encoding='utf-8').read()
w2 = re.sub(r"const VERSION = 'mk-v[\d.]+';", "const VERSION = 'mk-v1.7.3';", w)
if w2 == w: sys.exit('HORGONY HIBA: sw.js VERSION')
open(sw_path, 'w', encoding='utf-8').write(w2)
print('OK')
