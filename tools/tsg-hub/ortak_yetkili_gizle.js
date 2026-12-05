/* @@ORTAKGIZLE — Kişi kartında rolü "Ortak" ya da "Yetkili" olan kişiler için GİB, MERSİS, E-Vergi levhası ve
   Ticaret Sicil Gazetesi sorgusu yapılmaz; bu dört kaynak listelerde gösterilmez ve eksik sayılmaz.
   - Sonuç listesi: satır kalır, 4 hücre boş; dosya bu yüzden "eksik" sayılmaz.
   - Kişi kartı: 4 kaynak kutusu çıkmaz; ilerleme yüzdesi kalan kaynaklarla hesaplanır.
   - Eksik/yapılacak: otomatik yapılacaklar, kuyruklar, kapsama ve GİB bildirimi bu 4 kaynağı saymaz.
   Yalnız görünüm; föy verisi okunur, değiştirilmez, silinmez. */
const OY_KEYS=['gib','mersis','tsg','levha'];
const OY=e=>!!e&&(e.rol==='Ortak'||e.rol==='Yetkili');

if(typeof slEnt==='function'){const _f=slEnt;slEnt=function(d,R,e,kind){const x=_f.apply(this,arguments);
  try{if(kind==='p'&&OY(e)){x.oy=true;x.asked=true;['gib','lev','me','ts'].forEach(k=>{if(x.pos)x.pos[k]=false});x.any=!!(x.pos&&(x.pos.yet||x.pos.isy))}}catch(er){}return x}}
if(typeof slCells==='function'){const _f=slCells;slCells=function(x,di){const c=_f.apply(this,arguments);try{if(x&&x.oy)for(let k=0;k<4;k++)c[k]=''}catch(er){}return c}}
if(typeof srcGrid==='function'){const _f=srcGrid;srcGrid=function(e,L){
  if((L===undefined||L===SRC)&&OY(e)){const L2=SRC.filter(([k])=>!OY_KEYS.includes(k));
    return `<div class="srcblk"><div class="srcs always">${L2.map(([k,l])=>srcTile(e,k,l)).join('')}</div></div>`}
  return L===undefined?_f.call(this,e):_f.call(this,e,L)}}
if(typeof panoHasS==='function'){const _f=panoHasS;panoHasS=function(e,k){if(OY(e)&&OY_KEYS.includes(k))return true;return _f.apply(this,arguments)}}
if(typeof panoDone==='function'){const _f=panoDone;panoDone=function(e,kind){if(kind!=='c'&&OY(e)){const ks=panoSrcKeys(kind).filter(k=>!OY_KEYS.includes(k));return {done:ks.filter(k=>panoHasS(e,k)).length,tot:ks.length}}return _f.apply(this,arguments)}}
if(typeof coverage==='function'){coverage=function(R){let done=0,total=0;
  R.persons.forEach(p=>SRC.forEach(([k])=>{if(OY(p)&&OY_KEYS.includes(k))return;total++;if(p.src&&p.src[k]&&p.src[k].s)done++}));
  R.companies.forEach(c=>SRC_C.forEach(([k])=>{total++;if(c.src&&c.src[k]&&c.src[k].s)done++}));
  return {done,total:total||1}}}
if(typeof autoTodos==='function'){const _f=autoTodos;autoTodos=function(R){
  try{if(R&&(R.persons||[]).some(OY)){const R2=Object.assign({},R,{persons:R.persons.map(p=>{if(!OY(p))return p;
      const src=Object.assign({},p.src||{});OY_KEYS.forEach(k=>{if(!(src[k]&&src[k].s))src[k]={s:'na',n:''}});return Object.assign({},p,{src})})});
    return _f.call(this,R2)}}catch(er){}return _f.apply(this,arguments)}}
if(typeof computeNotifs==='function'){const _f=computeNotifs;computeNotifs=function(){const out=_f.apply(this,arguments);
  try{const ix=out.findIndex(n=>n&&String(n.id||'').startsWith('q:gib:'));if(ix>=0){let q=0;
      S.debtors.forEach(d=>{const R=S.research.get(d.i);if(!R||R._fresh)return;R.persons.forEach(p=>{if(!OY(p)&&!entSrcState(p,'gib'))q++})});
      if(!q)out.splice(ix,1);else out[ix]=Object.assign({},out[ix],{id:'q:gib:'+q,x:q+' kişi GİB sonucu bekliyor (açılmış dosyalarda)'})}}catch(er){}
  return out}}
/* @@ORTAKGIZLE bitir */
