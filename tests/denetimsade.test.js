// Denetim kaydı sadeleştirme: otomatik görev aç/kapa satırları yazılmaz, diğerleri yazılır, eski kayıt silinmez
const {chromium}=require('playwright');const path=require('path');
const APP=process.argv[2]||path.join(__dirname,'..','app.html');
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m,x!==undefined?JSON.stringify(x).slice(0,400):'')}};
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+APP);await p.waitForTimeout(1500);
  const r=await p.evaluate(async()=>{
    await agAuditFlush();const h0=(await agAuditLoad()).rows.length;
    agAudit({ag:'aciz',task:'x1',pid:'p',i:1,act:'görev açıldı',to:'açık'});
    agAudit({ag:'aciz',task:'x1',pid:'p',i:1,act:'görev kapandı',to:'kapandı'});
    agAudit({ag:'sirket',task:'x2',pid:'p',i:2,act:'görev yeniden açıldı',to:'açık'});
    agAudit({ag:'gorev-kaydi',task:'x3',pid:'p',i:3,act:'görev açıldı',to:'açık'});
    agAudit({ag:'degisiklik',pid:'p',i:1,act:'Dosya durumu',from:'aciz',to:'devam'});
    agAudit({ag:'aciz',pid:'p',i:1,act:'bildirim',note:'n'});
    await agAuditFlush();const L=await agAuditLoad();const v=await agAuditVerify();
    return {n:L.rows.length-h0,acts:L.rows.slice(h0).map(e=>e.ag+':'+e.act),v,sk:AG_AUDIT_SKIPPED}});
  ok(r.n===3,'Yalnız 3 satır yazıldı (otomatik aç/kapa/yeniden aç yazılmadı)',r);
  ok(r.acts.includes('gorev-kaydi:görev açıldı')&&r.acts.includes('degisiklik:Dosya durumu')&&r.acts.includes('aciz:bildirim'),'Elle açılan görev, durum değişikliği ve bildirim yazıldı',r.acts);
  ok(!r.acts.some(a=>/^(aciz|sirket):görev (açıldı|kapandı|yeniden)/.test(a)),'Otomatik görev aç/kapa satırı yok',r.acts);
  ok(r.v.ok,'Hash zinciri doğrulanıyor',r.v);
  ok(r.sk===3,'Atlanan sayısı 3',r.sk);
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`  ${pass} geçti, ${fail} kaldı`);await b.close();process.exit(fail?1:0)})();
