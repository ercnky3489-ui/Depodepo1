/* @@APNCANLI başla */
/* Pano › Eksik haritası canlı: föy verileri veritabanından sonradan (parça parça) geldikçe ve föyde değişiklik oldukça
   harita kendiliğinden yeniden hesaplanır; veriler gelmeden “yükleniyor” yazar, son hesaplama saati görünür. Yalnız okur. */
function apnVisible(){const el=document.getElementById('hxScreen');return !!(el&&!el.hidden&&el.offsetParent!==null&&typeof HX!=='undefined'&&HX.view==='genel')}
function apnSoon(){clearTimeout(APN.t);APN.t=setTimeout(()=>{if(apnVisible())apnRender()},700)}
{const _sl=scheduleList;scheduleList=function(){const r=_sl.apply(this,arguments);try{if(apnVisible())apnSoon()}catch(e){}return r}}
{const _h=apnHTML;apnHTML=function(){if(!S.debtors.length)return '';if(!S._resSeen)return `<section class="aw wide apn"><h3>🗺 Eksik haritası</h3><div class="hint">⏳ Föy verileri yükleniyor… Veriler geldikçe harita kendiliğinden güncellenir.</div></section>`;
  const h=_h.apply(this,arguments);const t=new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  return h.replace('<span class="an-m">· gerekli sorgular','<span class="an-m apn-at" title="Föy verileri değiştikçe kendiliğinden yenilenir">· güncel '+t+'</span> <span class="an-m">· gerekli sorgular')}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&apnVisible())apnSoon()});
/* Aşamalar: föy verileri sonradan geldikçe (yeni föy eklendikçe) ekran bir kez yenilenir; yazı yazarken ya da pencere açıkken beklenir */
S._asN=-1;
function asLiveSoon(){clearTimeout(S._asLT);S._asLT=setTimeout(()=>{try{const el=document.getElementById('asamaScreen');if(!el||el.hidden||el.offsetParent===null)return;if(S.asK==='ts')return;
  const a=document.activeElement;if(document.querySelector('.modal-bg')||(a&&el.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))){asLiveSoon();return}
  if(S.research.size===S._asN)return;S._asN=S.research.size;const y=el.scrollTop;renderAsama();el.scrollTop=y}catch(e){console.warn('aşamalar canlı',e)}},900)}
{const _ra=renderAsama;renderAsama=function(){S._asN=S.research.size;return _ra.apply(this,arguments)}}
{const _sl=scheduleList;scheduleList=function(){const r=_sl.apply(this,arguments);try{if(S.research.size!==S._asN)asLiveSoon()}catch(e){}return r}}
/* @@APNCANLI bitir */
