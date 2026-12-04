/* @@DENETIMSADE — Denetim kaydı (ag/audit_*) depolamayı dolduruyordu: ajanların otomatik
   "görev açıldı / görev kapandı / görev yeniden açıldı" satırları kayıtların ~%90'ıydı.
   Bundan sonra bu üç otomatik satır depolamaya yazılmaz. Kullanıcının elle açtığı görevler
   (gorev-kaydi), onaylar, durum değişiklikleri, bulgu aktarımı, bildirimler ve diğer tüm
   satırlar eskisi gibi yazılır. Görevlerin kendisi etkilenmez. Mevcut kayıtlar silinmez. */
const AG_AUDIT_SKIP=new Set(['görev açıldı','görev kapandı','görev yeniden açıldı']);
let AG_AUDIT_SKIPPED=0;
if(typeof agAudit==='function'){const _a=agAudit;agAudit=function(o){
  try{if(o&&AG_AUDIT_SKIP.has(o.act)&&o.ag!=='gorev-kaydi'){AG_AUDIT_SKIPPED++;return AG.auditQ.length}}catch(e){}
  return _a.apply(this,arguments)}}
/* @@DENETIMSADE bitir */
