/* @@ARSIVOKU — Ajan denetim kaydı (audit_*) ve değişiklik geçmişi (hist_*) parçaları, depolama dolmasın diye
   yapıtın dosya deposunda günlük arşiv dosyalarında da saklanır (dizin: ag/arsiv_idx). Bir parça veritabanında
   bulunamazsa arşivden okunur; uygulama ekranları (denetim kaydı, zincir doğrulama, Excel’e aktar, geçmiş) aynen çalışır.
   Yalnız okuma: hiçbir kayıt yazılmaz ya da silinmez. */
const AG_ARS={idx:undefined,files:new Map(),miss:0};
async function agArsIdx(get){if(AG_ARS.idx!==undefined)return AG_ARS.idx;
  try{AG_ARS.idx=(await get('arsiv_idx'))||null}catch(e){console.warn('arsiv idx',e);return null}return AG_ARS.idx}
function agArsFile(url){if(!AG_ARS.files.has(url))AG_ARS.files.set(url,fetch(url).then(r=>{if(!r.ok)throw new Error('arşiv '+r.status);return r.json()}).catch(e=>{AG_ARS.files.delete(url);throw e}));return AG_ARS.files.get(url)}
async function agArsGet(id,get){const m=/^(?:audit|hist)_(\d{4}-\d\d-\d\d)/.exec(id);if(!m)return null;
  const ix=await agArsIdx(get);const d=ix&&ix.days&&ix.days[m[1]];if(!d||!(d.ids||[]).includes(id))return null;
  try{const f=await agArsFile(d.url);const v=f&&f.docs&&f.docs[id];return v==null?null:JSON.parse(JSON.stringify(v))}catch(e){AG_ARS.miss++;console.warn('arşiv okunamadı',id,e);return null}}
if(typeof AGS==='object'&&AGS&&typeof AGS.get==='function'){const _g=AGS.get.bind(AGS);
  AG_ARS.raw=_g;
  AGS.get=async function(id){const r=await _g(id);if(r!=null||!/^(audit|hist)_/.test(String(id)))return r;return agArsGet(String(id),_g)}}
/* Denetim kaydı ekranında “Arşivi kontrol et”: her arşiv dosyasını indirip dizindeki bütün parçaların okunabildiğini sayar. Yalnız okuma. */
async function agArsKontrol(){const ix=await agArsIdx(AG_ARS.raw||AGS.get.bind(AGS));if(!ix||!ix.days)return {ok:false,msg:'Arşiv yok'};
  let gun=0,par=0,eks=0,den=0,gec=0;for(const [day,d] of Object.entries(ix.days)){gun++;let f=null;try{f=await agArsFile(d.url)}catch(e){eks+=(d.ids||[]).length;continue}
    (d.ids||[]).forEach(id=>{const v=f&&f.docs&&f.docs[id];if(!v){eks++;return}par++;if(v.e)den+=v.e.length;if(v.items)gec+=v.items.length})}
  return {ok:eks===0&&par>0,gun,par,eks,den,gec}}
if(typeof agDenetimHTML==='function'){const _h=agDenetimHTML;agDenetimHTML=function(){let s=_h.apply(this,arguments);
  const k=AG.view&&AG.view.arsk;const lab=k==='busy'?'⏳ Arşiv kontrol ediliyor…':k?(k.ok?`✓ Arşiv okunuyor: ${k.gun} gün · ${k.par} parça · ${k.den.toLocaleString('tr-TR')} denetim · ${k.gec.toLocaleString('tr-TR')} geçmiş satırı`:`✗ Arşiv: ${esc(k.msg||(k.eks+' parça okunamadı'))}`):'';
  return s.replace('data-ag="auditx">Excel’e aktar</button>','data-ag="auditx">Excel’e aktar</button><button type="button" class="mts-btn ag-b" data-ag="arsk">Arşivi kontrol et</button>'+(lab?`<span class="ag-lv ${k&&k.ok?'c':''}" data-arsk>${lab}</span>`:''))}}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-ag="arsk"]');if(!t)return;e.preventDefault();e.stopPropagation();
  AG.view.arsk='busy';try{agRender(true)}catch(x){}try{AG.view.arsk=await agArsKontrol()}catch(x){AG.view.arsk={ok:false,msg:String(x.message||x)}}try{agRender(true)}catch(x){}},true);
/* @@ARSIVOKU bitir */
