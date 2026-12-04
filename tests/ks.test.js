/* Matrix kayan yazı (kenar süsü) tamamen kaldırıldı: geniş ekranda da çizilmez, menüde aç/kapat tuşu yok, eski "açık" tercihi de geri getirmez. node ks.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,600):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));const U='http://127.0.0.1:'+srv.address().port+'/';
  const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1885,height:900}});p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','K');localStorage.setItem('ia-kenar','1');sessionStorage.setItem('ia-ku','1');window.claude={use:async()=>null}});await p.goto(U);await p.waitForTimeout(1500);
  await p.evaluate(async()=>{await Store.savePortfolio('pA',{name:'A',importedAt:'2026-11-01T10:00:00Z',count:1},[{i:0,ad:'K',kimlik:'1',sirket:false,m:'',kef:[],x:{}}])});await p.reload();await p.waitForTimeout(2500);
  await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
  let r=await p.evaluate(()=>{const c=document.getElementById('ksCanvas');return {cv:!!c&&!c.hidden,on:KS.on,cls:document.body.classList.contains('ks-on'),scr:S.screen}});
  ok(!r.cv&&!r.on&&!r.cls,'Geniş ekranda (1885 px) açılışta Matrix kayan yazı yok (eski “açık” tercihi olsa bile)',r);
  await p.waitForTimeout(800);r=await p.evaluate(()=>{try{ksStart()}catch(e){}const c=document.getElementById('ksCanvas');return !!c&&!c.hidden});ok(!r,'Sekmeye geri dönünce de çizilmiyor');
  r=await p.evaluate(()=>{try{return mnItemsHTML()}catch(e){return ''}});ok(!/Matrix|data-ks/.test(r),'Menüde “Kenar süsü (Matrix yağmuru)” tuşu yok');
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
