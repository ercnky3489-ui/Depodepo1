/* @@ASOLUMLU — Aşamalar › E-Vergi levhası: yalnız OLUMLU (levhası olan / kayıt var) sonuçlar sayılır ve listelenir.
   Levhada "terk" (re'sen terk) ve "kayıt yok" sonuçları Aşamalar ekranında görünmez; föy istihbaratı ve diğer ekranlarda olduğu gibi görünür.
   Diğer kaynaklar (GİB, SGK yetkili, MERSİS, Ticaret Sicil Gazetesi, Telefon) değişmedi. Yalnız görünüm: hiçbir kayıt değişmez. */
const AS_LV_NEG=/terk|terkin|kay[ıi]t\s*yok|^\s*yok\s*$|bulunamad/i;
function asLvNeg(r){try{if(r.k!=='lv')return false;const e=r.e||{};const s=((e.src||{}).levha||{}).s||'';
  if((e.levhalar||[]).length)return false; /* gerçek levha kaydı varsa olumlu */
  return s!=='var'||AS_LV_NEG.test(String(r.f[1]||''))}catch(x){return false}}
let AS_ONLYPOS=false;
if(typeof asRows==='function'){const _r=asRows;asRows=function(){const L=_r.apply(this,arguments);return AS_ONLYPOS?L.filter(r=>!asLvNeg(r)):L}}
if(typeof asHTML==='function'){const _h=asHTML;asHTML=function(){AS_ONLYPOS=true;try{return _h.apply(this,arguments)}finally{AS_ONLYPOS=false}}}
/* @@ASOLUMLU bitir */
