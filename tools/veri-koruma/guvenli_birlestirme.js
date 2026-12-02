/* ===== 🛡 VERİ KORUMA 3: alan bazlı güvenli birleştirme (upsert) + sorgu geçmişi + toplu silme engeli =====
   Kök neden: her föy research/<pid--sıra> belgesine TAMAMIYLA (set) yazılıyordu; yazan kopya bayatsa (başka cihaz/ajan bu arada yazdıysa)
   ya da veritabanından türetilmemiş geçici kartsa, aradaki bütün yeni kayıtlar siliniyor veya güncel sonuç atılıyordu.
   Kural: yazmadan hemen önce veritabanındaki güncel hâl okunur ve 3 yönlü birleştirilir:
     taban (bu kopyanın türediği sürüm) · yerel (yazılmak istenen) · güncel (veritabanındaki).
   - Yerelde değişmeyen alan → veritabanındaki değer kalır (başkasının yazdığı yeni veri korunur).
   - Yerelde değişen dolu alan → yeni değer yazılır (güncel sorgu sonucu mevcut kaydın üstüne işlenir).
   - Boş/eksik gelen alan dolu alanı silmez (taban bilinmiyorsa hiçbir koşulda; biliniyorsa yalnız kullanıcı aynı alanı bilerek boşalttıysa).
   - Kaynağı bilinmeyen yazımda “bulunamadı/yok” sonucu “var” kaydını düşürmez.
   - Kişi/şirket yalnız: kimlik (id) → TCKN/VKN/MERSİS → ad+rol ile eşleşir; eşleşmeyen yeni kayıt eklenir, kimse kendiliğinden silinmez.
   - Silme yalnız tabanda olup yerelde çıkarılan kayıt için yapılır (kullanıcı silmesi); tek yazımda 2+ silme engellenir ve uyarı verilir.
   - Değişen her sorgu sonucunun eski hâli kişinin/şirketin sorgu geçmişine (sorguGecmis) yazılır. */
const VKG={base:new WeakMap(),stats:null};
const VK_IGN=new Set(['_sig','t','_fresh','_dbChecked','_rkBlocked','_gmIzin']);
const vkCanon=v=>JSON.stringify(v,(k,x)=>VK_IGN.has(k)?undefined:(x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,kk)=>(o[kk]=x[kk],o),{}):x));
const vkEq=(a,b)=>vkCanon(a)===vkCanon(b);
const vkCl=v=>v==null?v:JSON.parse(JSON.stringify(v));
const vkEmpty=v=>v==null||v===''||(typeof v==='string'&&!v.trim())||(Array.isArray(v)&&!v.length)||(typeof v==='object'&&!Array.isArray(v)&&!Object.keys(v).filter(k=>!VK_IGN.has(k)).some(k=>!vkEmpty(v[k])));
const vkSrcEmpty=v=>!v||(!v.s&&!String(v.n||'').trim());
const vkIsRes=v=>v&&typeof v==='object'&&v.pid!=null&&v.idx!=null&&(Array.isArray(v.persons)||Array.isArray(v.companies));
function vkUnion(a,b){const out=[],seen=new Set();const key=x=>x&&typeof x==='object'&&x.id!=null?'id:'+x.id:'j:'+vkCanon(x);
  for(const x of [...(a||[]),...(b||[])]){const k=key(x);if(seen.has(k))continue;seen.add(k);out.push(vkCl(x))}return out}
function vkKeep(){if(VKG.stats)VKG.stats.kept++}
/* tek alan: b=taban (hasB false ise bilinmiyor), l=yerel, o=veritabanı */
function vkField(b,l,o,hasB){if(l===undefined)return vkCl(o);if(vkEq(l,o))return vkCl(l);
  const lE=vkEmpty(l),oE=vkEmpty(o);const lCh=hasB?!vkEq(l,b):!lE;if(!lCh){if(!oE)vkKeep();return vkCl(o)}
  if(lE){if(oE)return vkCl(l);const oCh=hasB?!vkEq(o,b):true;if(oCh){vkKeep();return vkCl(o)}return vkCl(l)}
  if(Array.isArray(l)&&Array.isArray(o)&&!oE&&(!hasB||!vkEq(o,b)))return vkUnion(l,o);
  return vkCl(l)}
/* tek sorgu sonucu (src[k] = {s,n,…}) */
function vkSrcOne(b,l,o,hasB,hist,k,who){if(l===undefined)return vkCl(o);if(vkEq(l,o))return vkCl(o||l);
  const lE=vkSrcEmpty(l),oE=vkSrcEmpty(o);const lCh=hasB?!vkEq(l,b):!lE;if(!lCh){if(!oE)vkKeep();return vkCl(o)}
  if(lE){if(oE)return vkCl(l);const oCh=hasB?!vkEq(o,b):true;if(oCh){vkKeep();return vkCl(o)}hist&&hist(k,o,l,who);return vkCl(l)}
  if(!hasB&&o&&o.s==='var'&&l.s!=='var'){vkKeep();return vkCl(o)}
  if(hasB&&!oE&&!vkEq(o,b)&&(+o.t||0)>(+l.t||0)){vkKeep();return vkCl(o)}
  if(!oE)hist&&hist(k,o,l,who);return vkCl(l)}
function vkEnt(be,le,oe,hasB,who){const M=vkCl(oe);M.id=oe.id;const keys=new Set([...Object.keys(le||{}),...Object.keys(oe||{})]);keys.delete('id');keys.delete('sorguGecmis');
  const H=vkUnion(oe.sorguGecmis,le.sorguGecmis);const hist=(k,ov,nv,w)=>H.push({id:'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),k,t:Date.now(),by:w||'',eski:{s:ov&&ov.s||'',n:ov&&ov.n||''},yeni:{s:nv&&nv.s||'',n:nv&&nv.n||''}});
  for(const k of keys){if(k==='src'){const bs=(be&&be.src)||{},ls=le.src,os=oe.src||{};if(ls===undefined){M.src=vkCl(os);continue}const out={};
      for(const sk of new Set([...Object.keys(ls||{}),...Object.keys(os)]))out[sk]=vkSrcOne(bs[sk],(ls||{})[sk],os[sk],hasB,hist,sk,who);M.src=out;continue}
    if(k==='gibData'&&le.gibData&&oe.gibData&&!vkEq(le.gibData,oe.gibData)&&(hasB?!vkEq(le.gibData,be&&be.gibData):true)&&!vkEmpty(le.gibData)&&!vkEmpty(oe.gibData)&&(oe.gibData.durum||'')!==(le.gibData.durum||''))
      H.push({id:'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),k:'gib-durum',t:Date.now(),by:who||'',eski:{s:oe.gibData.durum||'',n:oe.gibData.vd||''},yeni:{s:le.gibData.durum||'',n:le.gibData.vd||''}});
    M[k]=vkField(be?be[k]:undefined,le[k],oe[k],hasB)}
  if(H.length)M.sorguGecmis=H.slice(-200);return M}
const vkTc=s=>{const t=String(s||'').replace(/\D/g,'');return t.length>=10?t:''};
function vkMatch(L,e,kind){if(!e)return null;const byId=L.find(x=>x.id&&x.id===e.id);if(byId)return byId;
  if(kind==='p'){const t=vkTc(e.kimlik);if(t)return L.find(x=>vkTc(x.kimlik)===t)||null;
    /* isim benzerliği tek başına yetmez: TCKN'siz kayıtta ad + rol + (yakınlık/doğum) aynı olmalı ve karşı tarafta da TCKN olmamalı */
    const f=s=>String(s||'').toLocaleUpperCase('tr').replace(/\s+/g,' ').trim();if(!f(e.ad))return null;
    return L.find(x=>!vkTc(x.kimlik)&&f(x.ad)===f(e.ad)&&(x.rol||'')===(e.rol||'')&&(x.yakinlik||'')===(e.yakinlik||'')&&(!x.dogum||!e.dogum||x.dogum===e.dogum))||null}
  const v=String(e.vkn||'').replace(/\D/g,''),m=String(e.mersis||'').replace(/\D/g,'');
  return (v.length===10&&L.find(x=>String(x.vkn||'').replace(/\D/g,'')===v))||(m&&L.find(x=>String(x.mersis||'').replace(/\D/g,'')===m))||
    (e.unvan&&L.find(x=>!String(x.vkn||'').replace(/\D/g,'')&&typeof owNormUn==='function'&&owNormUn(x.unvan)===owNormUn(e.unvan)))||null}
function vkEnts(BL,LL,OL,kind,who,del){const out=[],used=new Set();const hasB=!!BL;
  for(const le of LL||[]){const oe=vkMatch((OL||[]).filter(x=>!used.has(x)),le,kind);const be=hasB?(BL.find(x=>x.id===le.id)||null):null;/* taban yalnız aynı kimlikli (ondan türemiş) kayıt için geçerli */
    if(oe){used.add(oe);out.push(vkEnt(be,le,oe,!!be,who));continue}
    if(be&&vkEq(le,be))continue;/* başkası silmiş, yerelde dokunulmamış */
    out.push(vkCl(le))}
  for(const oe of OL||[]){if(used.has(oe))continue;const be=hasB?BL.find(x=>x.id===oe.id):null;
    if(be&&vkEq(oe,be)){del.push([kind,oe]);continue}/* yerelde bilerek çıkarılmış */
    if(VKG.stats)VKG.stats.ents++;out.push(vkCl(oe))}
  return out}
function vkMerge(B,L,O,who){const M=vkCl(O);const hasB=!!B;const del=[];
  const skip=new Set(['persons','companies','log','updatedAt','pid','idx']);
  for(const k of new Set([...Object.keys(L||{}),...Object.keys(O||{})])){if(skip.has(k)||VK_IGN.has(k))continue;
    if(!hasB){if(L[k]!==undefined&&vkEmpty(O[k])&&!vkEmpty(L[k]))M[k]=vkCl(L[k]);continue}
    M[k]=vkField(B[k],L[k],O[k],true)}
  M.log=vkUnion(O.log,L.log).sort((a,b)=>(+a.t||0)-(+b.t||0)).slice(-60);
  M.persons=vkEnts(hasB?(B.persons||[]):null,L.persons||[],O.persons||[],'p',who,del);
  M.companies=vkEnts(hasB?(B.companies||[]):null,L.companies||[],O.companies||[],'c',who,del);
  return {M,del}}
/* taban kaydı: veritabanından okunan her föy kopyası, türediği sürümü taşır */
(function(){if(typeof dcl!=='function')return;const _d=dcl;dcl=function(d){const v=_d.apply(this,arguments);try{if(vkIsRes(v))VKG.base.set(v,JSON.stringify(v))}catch(e){}return v}})();
(function(){const _w=Store.watchResearch.bind(Store);Store.watchResearch=function(pid,count,cb){return _w(pid,count,function(changes){const r=cb.apply(this,arguments);
  try{for(const ch of changes||[]){const d=ch&&ch.data;if(!d||ch.type==='removed')continue;if(S.pid!==pid)continue;const o=S.research.get(d.idx);if(o&&!VKG.base.has(o)&&!o._fresh&&vkEq(o,d))VKG.base.set(o,JSON.stringify(d))}}catch(e){}return r})}})();
function vkBaseOf(R){const own=VKG.base.get(R);if(own)return own;try{if(S.pid===R.pid){const L=S.research.get(R.idx);if(L&&L!==R){const b=VKG.base.get(L);if(b)return b}}}catch(e){}return null}
/* eş zamanlı yazım: aynı sekmede aynı föye yazımlar sıraya girer; cihazlar arası kısa kilit (acquire) — kilit alınamazsa yine yazılır (birleştirme korur) */
const VK_Q=new Map(),VK_TAB='tab-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
async function vkLock(key){try{const ref=db.doc('research_lock/'+key);if(typeof ref.acquire!=='function')return false;
    for(let i=0;i<12;i++){const r=await ref.acquire({holder:VK_TAB,ttlMs:4000});if(r&&r.acquired)return true;await new Promise(z=>setTimeout(z,250+Math.random()*350))}}catch(e){}return false}
(function(){const _s=Store.saveResearch.bind(Store);
  Store.saveResearch=function(R){if(!db||!vkIsRes(R))return _s(R);
    const key=R.pid+'--'+R.idx;const bj=vkBaseOf(R);/* taban, sıraya girmeden ÖNCE (kopyanın alındığı anda) belirlenir */
    const run=()=>vkSave(R,key,bj);const prev=VK_Q.get(key)||Promise.resolve();const p=prev.then(run,run);const tail=p.catch(()=>{});VK_Q.set(key,tail);tail.then(()=>{if(VK_Q.get(key)===tail)VK_Q.delete(key)});return p};
  async function vkSave(R,key,bj){let B=bj?JSON.parse(bj):null;if(B&&(B.pid!==R.pid||B.idx!==R.idx))B=null;
    await vkLock(key);
    const s0=await db.doc('research/'+key).get();const O=s0.exists?dcl(s0):null;
    if(!O){const res=await _s(R);try{VKG.base.set(R,JSON.stringify(R))}catch(e){}return res}
    /* geçici (veritabanından türetilmemiş) kartın tabanı yok sayılır: hiçbir kayıt silinmez */
    const oid=new Set([...(O.persons||[]),...(O.companies||[])].map(e=>e.id));if(B&&![...(B.persons||[]),...(B.companies||[])].some(e=>oid.has(e.id)))B=null;
    /* yazılan kart bu tabandan türemiş olmalı (aynı kişi/şirket kimliklerini taşımalı); değilse taban yok sayılır, hiçbir kayıt silinmez */
    if(B){const bid=new Set([...(B.persons||[]),...(B.companies||[])].map(e=>e.id));if(![...(R.persons||[]),...(R.companies||[])].some(e=>bid.has(e.id)))B=null}
    const rj=JSON.stringify(R);const who=(typeof getArastiran==='function'&&getArastiran())||'';VKG.stats={kept:0,ents:0};let r;try{r=vkMerge(B,R,O,who)}finally{}const st=VKG.stats;VKG.stats=null;const M=r.M;
    /* toplu silme engeli: tek yazımda 2+ kişi/şirket çıkarılıyorsa çıkarma yapılmaz, kayıtlar geri konur ve uyarı verilir */
    if(r.del.length>=2&&!R._gmIzin){r.del.forEach(([k,e])=>(k==='p'?M.persons:M.companies).push(vkCl(e)));
      const nm=r.del.map(([,e])=>e.ad||e.unvan||'').filter(Boolean);
      try{agAudit({ag:'denetci',act:'toplu silme engellendi',pid:R.pid,i:R.idx,note:r.del.length+' kayıt tek seferde silinmek istendi ('+nm.slice(0,6).join(', ')+'); silinmedi.'})}catch(e){}
      try{if(AG&&AG.st)agAlert('kritik',(((S.pid===R.pid&&(S.debtors[R.idx]||{}).ad))||('dosya '+(R.idx+1)))+': tek kayıtta '+r.del.length+' kişi/şirket silinmek istendi; Veri koruması silmeyi durdurdu, kayıtlar yerinde.','gm-del:'+key+':'+Date.now())}catch(e){}}
    M.pid=R.pid;M.idx=R.idx;M.updatedAt=R.updatedAt||new Date().toISOString();
    if(st.kept||st.ents){try{agAudit({ag:'denetci',act:'güvenli birleştirme',pid:R.pid,i:R.idx,note:(st.ents?st.ents+' kişi/şirket ve ':'')+st.kept+' dolu alan, eksik/bayat kopyayla silinmek üzereydi; korundu.'})}catch(e){}}
    const res=await _s(M);const js=JSON.stringify(M);VKG.base.set(R,js);
    /* kayıt sürerken bellekteki föy değiştiyse (ör. bu arada yapıştırma) bellek kopyası değiştirilmez; sıradaki kayıt onu yazar */
    try{const live=S.research.get(R.idx);if(S.pid===R.pid&&!timers.has(R.idx)&&!(live&&JSON.stringify(live)!==rj)){const cur=live;if(!cur||!vkEq(cur,M)){/* içerik aynıysa bellek nesnesi değiştirilmez (açık pencereler aynı föyü tutmaya devam eder) */const N=JSON.parse(js);VKG.base.set(N,js);S.research.set(R.idx,N);
        if(S.sel===R.idx){const pane=document.getElementById('cardPane');if(!(pane&&pane.contains(document.activeElement)))setTimeout(()=>{try{renderCard(true)}catch(e){}},0)}}}}catch(e){}
    return res}})();
/* toplu sonuç dosyaları: “bulunamadı” satırı dolu (var) kaydı silmez, geçmişe not düşer */
(function(){const wrap=(fn,srcK,dataK,lbl)=>function(r,t,ow){try{const notFound=r&&(r.nf||r.found===false);if(notFound){const R=getR(t.i);const K=s=>String(s||'').replace(/\D/g,'');
      const p=R&&(t.pid?R.persons.find(x=>x.id===t.pid):R.persons.find(x=>K(x.kimlik)===r.tc));const v=p&&p.src&&p.src[srcK];
      if(v&&v.s==='var'){logAct(R,lbl+' (toplu dosya): yeni sorguda bulunamadı; mevcut “var” kaydı korundu · '+(p.ad||''));touch(R,true);return 'skip'}}}catch(e){}
    return fn.apply(this,arguments)};
  if(typeof gbApplyOne==='function')gbApplyOne=wrap(gbApplyOne,'gib','gibData','GİB');
  if(typeof sgkApplyOne==='function')sgkApplyOne=wrap(sgkApplyOne,'sgk','sgkIs','SGK işyeri');
  if(typeof sytApplyOne==='function')sytApplyOne=wrap(sytApplyOne,'sgkyet','sgkYet','SGK yetkili')})();
/* yedekten geri eklemede kimlik kontrolü: föy kimliği sıra numarasıdır (pid--sıra). Portföy temizliği sıraları değiştirdiyse eski yedekteki
   kart bugün BAŞKA bir borçlunun sırasına denk gelir. Yedekteki kart, bugün o sıradaki dosyanın borçlusu/kefili ile (TCKN/VKN ya da ad) eşleşmiyorsa
   geri eklenmez; atlanan föyler bildirilir. */
function vkSameDebtor(bak,row){if(!bak||!row)return false;const K=s=>String(s||'').replace(/\D/g,'');const F=s=>String(s||'').toLocaleUpperCase('tr').replace(/\s+/g,' ').trim();
  const rid=new Set([K(row.kimlik),...(row.kef||[]).map(k=>K(k.kimlik))].filter(x=>x.length>=10));
  const bid=[...(bak.persons||[]).filter(p=>p.rol==='Borçlu'||p.rol==='Kefil').map(p=>K(p.kimlik)),...(bak.companies||[]).map(c=>K(c.vkn))].filter(x=>x.length>=10);
  if(rid.size&&bid.length)return bid.some(x=>rid.has(x));
  const rn=F(row.ad);return !!rn&&[...(bak.persons||[]).filter(p=>p.rol==='Borçlu').map(p=>F(p.ad)),...(bak.companies||[]).map(c=>F(c.unvan))].includes(rn)}
if(typeof ykPlan==='function')ykPlan=(function(_p){return async function(B,say){const L=await _p.apply(this,arguments);const rows=new Map();const out=[],skip=[];
  const R=(B&&B.collections&&B.collections.research)||[];
  for(const x of L){const bak=(R.find(y=>y.id===x.id)||{}).d;if(!bak){out.push(x);continue}
    if(!rows.has(x.pid)){let rr=null;try{rr=S.pid===x.pid?S.debtors:await Store.loadDebtors(x.pid)}catch(e){}rows.set(x.pid,rr)}
    const rr=rows.get(x.pid);if(vkSameDebtor(bak,rr&&rr[x.i]))out.push(x);else skip.push(x)}
  VKG.ykSkip=skip;if(skip.length){const by={};skip.forEach(x=>{by[x.pid]=(by[x.pid]||0)+1});
    try{toast(skip.length+' föy geri eklenmedi: yedekteki kart bugün o sıradaki dosyanın borçlusuyla eşleşmiyor (portföy temizliği sıraları değiştirmiş olabilir).',8000)}catch(e){}
    try{agAudit({ag:'denetci',act:'yedekten geri ekleme kimlik kontrolü',note:skip.length+' föy atlandı ('+Object.entries(by).map(([p,n])=>(typeof agPfName==='function'?agPfName(p):p)+': '+n).join(', ')+'); başka borçlunun föyüne karışmaması için.'})}catch(e){}}
  return out}})(ykPlan);
/* yedekten geri ekleme listesine “Tümünü işaretle” (yalnız boş alan doldurulacak föyler varsayılan olarak işaretsiz geliyor) */
if(typeof ykPlan==='function')ykPlan=(function(_p){return async function(){const out=await _p.apply(this,arguments);
  setTimeout(()=>{try{const el=document.getElementById('ykList');if(el&&out.length&&!el.querySelector('[data-ykall]'))el.insertAdjacentHTML('afterbegin','<label class="yk-all" style="display:flex;gap:6px;align-items:center;margin:6px 0;font-weight:700"><input type="checkbox" data-ykall> Tümünü işaretle ('+out.length+' föy)</label>')}catch(e){}},60);return out}})(ykPlan);
document.addEventListener('change',e=>{const a=e.target&&e.target.closest&&e.target.closest('[data-ykall]');if(!a)return;const L=document.getElementById('ykList');if(L)L.querySelectorAll('[data-yk]').forEach(c=>{c.checked=a.checked})},true);
