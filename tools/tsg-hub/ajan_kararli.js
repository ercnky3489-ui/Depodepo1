/* @@AGKARARLI — Sahte "Dosya durumu / Ajan değerlendirmesi" değişikliklerini durdurur.
   Sebep: ajan çalışırken açık portföyün araştırma verisi henüz yüklenmemişse (portföy yeni açıldı, veri akıyor)
   föyler "Başlanmadı / Araştırma yok" görünüyor, sonraki turda gerçek değere dönüyordu; her gidiş-geliş
   değişiklik geçmişine ve denetim kaydına yazılıyor, aciz görevleri kapanıp yeniden açılıyordu.
   1) Açık portföyün verisi henüz tam gelmediyse ajan veriyi doğrudan depodan okur.
   2) Araştırma kaydı okunamayan föy için değişiklik yazılmaz (bilinmiyor ≠ Başlanmadı).
   Yalnız ajanın okuma/kayıt mantığı; hiçbir föy verisi değişmez veya silinmez. */
if(typeof agLoadAll==='function'){const _l=agLoadAll;agLoadAll=async function(){const out=await _l.apply(this,arguments);
  try{if(!S._resSeen&&S.pid&&typeof pccLoadResearch==='function'){const pf=out.find(x=>x.pid===S.pid);
    if(pf){const rows=S.debtors||[];const L=await pccLoadResearch(S.pid,rows.reduce((m,d)=>Math.max(m,d&&d.i||0),rows.length));
      L.forEach(r=>{if(!pf.R.has(r.idx))pf.R.set(r.idx,r)})}}}catch(e){console.warn('agkararli',e)}
  return out}}
if(typeof agEvalFile==='function'){const _e=agEvalFile;agEvalFile=function(pf,d){const ev=_e.apply(this,arguments);try{if(ev&&!pf.R.get(d.i))ev.noR=true}catch(e){}return ev}}
const AG_NOR='["noR","noR",[]]';
if(typeof agSig==='function'){const _s=agSig;agSig=function(ev){return ev&&ev.noR?{du:'noR',v:'noR',e:{}}:_s.apply(this,arguments)}}
if(typeof agDiff==='function'){const _d=agDiff;agDiff=function(ev,oldS){if(ev&&ev.noR&&oldS)return [];if(oldS===AG_NOR)return [];return _d.apply(this,arguments)}}
/* @@AGKARARLI bitir */
