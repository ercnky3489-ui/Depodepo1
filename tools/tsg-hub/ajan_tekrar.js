/* @@AGTEKRAR — Ajan değişiklik geçmişi ve denetim kaydındaki tekrarları durdurur.
   1) Aynı şirket/kişi (aynı VKN/TCKN) bir föyde birden çok kez kayıtlıysa ajan bunları tek kayıt gibi değerlendirir.
      Önceden her taramada "Yeni şirket" ve "MERSİS Var → Sorgulanmadı" gibi sahte satırlar yazılıyordu.
      Birleştirmede her kaynak için en bilgili sonuç alınır (Var > Faal > ... > Sorgulanmadı); sıra değişse de sonuç aynıdır.
   2) Denetim kaydı her yazımda son durumu veritabanından okur. Önceden her cihaz kendi eski kopyasından devam ediyor,
      iki cihaz açıkken aynı sıra numaraları veriliyor ve birbirinin satırlarını eziyordu.
   3) Föy bir anlık boş görünürse (henüz yüklenmemiş kopya) tek dosya değerlendirmesi değişiklik yazmaz.
   4) Tek dosyada yazılan değişiklik, sonraki tam taramada ikinci kez yazılmaz.
   5) Tur sonu kayıtlarının kaynak alanına sürüm ve cihaz etiketi eklenir (iki cihaz sorununu izlemek için).
   Yalnız ajanın kendi kayıt mantığı; föy verisi okunur, değiştirilmez, silinmez. */
const AG_BUILD='v425';
const AG_DEV=(()=>{try{let d=localStorage.getItem('ag-dev');if(!d){d=Math.random().toString(36).slice(2,8);localStorage.setItem('ag-dev',d)}return d}catch(e){return 'x'}})();
const AG_ST_RANK=['var','faal','pot','terk','neg','yok','err','?'];
const agStRank=v=>{const k=AG_ST_RANK.indexOf(v);return k<0?AG_ST_RANK.length:k};
function agDedupEv(ev){if(!ev||!Array.isArray(ev.ents)||ev.noR)return ev;
  const G=new Map();ev.ents.forEach(e=>{const k=e.key||('id:'+e.id);if(!G.has(k))G.set(k,[]);G.get(k).push(e)});
  const ents=[...G.entries()].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(([k,L])=>{if(L.length===1)return L[0];
    const S2=L.slice().sort((a,b)=>String(a.ad||'').localeCompare(String(b.ad||''))||String(a.rol||'').localeCompare(String(b.rol||'')));
    const st={};L.forEach(e=>Object.entries(e.st||{}).forEach(([s,v])=>{if(!(s in st)||agStRank(v)<agStRank(st[s]))st[s]=v}));
    return Object.assign({},S2[0],{st,ghost:L.every(e=>e.ghost)})});
  return Object.assign({},ev,{ents})}
if(typeof agSig==='function'){const _s=agSig;agSig=function(ev){return _s.call(this,agDedupEv(ev))}}
if(typeof agDiff==='function'){const _d=agDiff;agDiff=function(ev,oldS){return _d.call(this,agDedupEv(ev),oldS)}}

/* 2) denetim kaydı: baş her seferinde veritabanından */
if(typeof agAuditFlush==='function'){agAuditFlush=function(){AG_AUDIT_LOCK=AG_AUDIT_LOCK.then(async()=>{if(!AG.auditQ.length)return;
    let head=await AGS.get('audit_head')||AG.auditHead||{seq:0,h:'0',chunks:[]};const q=AG.auditQ.splice(0);
    let cid=head.chunks[head.chunks.length-1];let ch=cid?await AGS.get(cid):null;
    for(const o of q){const e={};AG_AUDIT_FIELDS.forEach(k=>{if(o[k]!=null&&o[k]!=='')e[k]=o[k]});e.seq=head.seq+1;e.prev=head.h;
      e.h=await agSha(JSON.stringify([e.seq,e.prev,e.t,e.ag||'',e.task||'',e.pid||'',e.i==null?'':e.i,e.act||'',e.src||'',e.from==null?'':e.from,e.to==null?'':e.to,e.err||'',e.retry||0,e.user||'',e.note||'']));
      const day=agDay(e.t);if(!ch||ch.day!==day||ch.e.length>=400||JSON.stringify(ch).length>180000){if(ch)await AGS.set(cid,ch);cid='audit_'+day+'_'+head.chunks.length;ch={day,e:[]};head.chunks.push(cid)}
      ch.e.push(e);head.seq=e.seq;head.h=e.h}
    await AGS.set(cid,ch);await AGS.set('audit_head',head);AG.auditHead=head});return AG_AUDIT_LOCK}}

/* 5) tur sonu kayıtlarına sürüm · cihaz */
if(typeof agAudit==='function'){const _a=agAudit;agAudit=function(o){try{if(o&&o.act==='tamamlandı')o.src=(o.src?o.src+' | ':'')+AG_BUILD+'·'+AG_DEV}catch(e){}return _a.apply(this,arguments)}}

/* 3) + 4) tek dosya değerlendirmesi */
AG._snapP=AG._snapP||{};
if(typeof agReevalFile==='function'){const _r=agReevalFile;agReevalFile=async function(pid,i){
  try{const D=AG.data;const pf=D&&D.find(p=>p.pid===pid);const R=S.pid===pid?S.research.get(i):null;const prev=pf&&pf.R.get(i);
    /* boş kopya: durum yok ve hiçbir kaynakta sonuç yok (ilk açılıştaki şablon föy) */
    const bos=x=>!x.durum&&[...(x.persons||[]),...(x.companies||[])].every(e=>!e.src||Object.values(e.src).every(v=>!v||!v.s));
    if(R&&!R._fresh&&bos(R)&&prev&&!bos(prev))return}catch(e){}
  const out=await _r.apply(this,arguments);
  try{const ev=AG.ev.get(pid+'#'+i);if(ev){(AG._snapP[pid]=AG._snapP[pid]||{})[i]=agSigStr(ev)}}catch(e){}
  return out}}
if(typeof agSnapLoad==='function'){const _l=agSnapLoad;agSnapLoad=async function(pid){const out=await _l.apply(this,arguments);
  try{const P=AG._snapP[pid];if(out&&P)Object.assign(out,P)}catch(e){}return out}}
if(typeof agSnapSave==='function'){const _v=agSnapSave;agSnapSave=async function(pid){const r=await _v.apply(this,arguments);try{delete AG._snapP[pid]}catch(e){}return r}}
/* @@AGTEKRAR bitir */
