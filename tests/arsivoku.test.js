/* Ajan kayıt arşivi: veritabanında olmayan eski denetim/geçmiş parçaları dosya deposundaki arşivden okunur.
   Denetim kaydı, zincir doğrulama ve geçmiş aynen çalışır; bugünün parçasına yazım etkilenmez. Kurgusal veri. node arsivoku.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const blobs={};let fetches=0;
  const srv=http.createServer((q,r)=>{if(q.method==='PUT'&&q.url.startsWith('/_blob/')){let b='';q.on('data',c=>b+=c);q.on('end',()=>{blobs[q.url]=b;r.end('ok')});return}
    if(q.url.startsWith('/_blob/')){fetches++;if(!blobs[q.url]){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'application/json'});return r.end(blobs[q.url])}
    r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test Kullanıcı');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  const r=await p.evaluate(async()=>{
    /* eski güne ait iki parça + geçmiş, sonra bugünün parçası */
    const old=Date.UTC(2026,10,20,10);const now0=AG.now;AG.now=()=>old;
    for(let k=0;k<5;k++)agAudit({ag:'degisiklik',pid:'p',i:k,act:'Dosya durumu',from:'aciz',to:'devam',t:old+k});
    await agAuditFlush();await agHistAdd([{t:old,pid:'p',i:0,ad:'KURGU',w:'Dosya durumu',from:'Aciz',to:'Devam ediyor'}]);
    AG.now=now0;agAudit({ag:'degisiklik',pid:'p',i:9,act:'Dosya durumu',from:'aciz',to:'tamam'});await agAuditFlush();
    const base=await agAuditLoad();const v0=await agAuditVerify();const day=agDay(old);
    const ls=JSON.parse(localStorage.getItem('ag-v1'));const ids=Object.keys(ls).filter(k=>k.startsWith('audit_'+day)||k.startsWith('hist_'+day));
    const file={v:1,day,docs:Object.fromEntries(ids.map(k=>[k,ls[k]]))};
    await fetch('/_blob/aaaa',{method:'PUT',body:JSON.stringify(file)});
    await AGS.set('arsiv_idx',{v:1,days:{[day]:{url:'/_blob/aaaa',ids}}});
    /* veritabanındaki eski kopyalar yokmuş gibi (yalnız test tarayıcısında) */
    const ls2=JSON.parse(localStorage.getItem('ag-v1'));ids.forEach(k=>delete ls2[k]);localStorage.setItem('ag-v1',JSON.stringify(ls2));
    AG_ARS.idx=undefined;AG_ARS.files.clear();
    const L=await agAuditLoad();const v=await agAuditVerify();const H=await agHistLoad(1,null);
    const hOld=await AGS.get('hist_'+day);
    agAudit({ag:'degisiklik',pid:'p',i:8,act:'Dosya durumu',from:'devam',to:'aciz'});await agAuditFlush();const L2=await agAuditLoad();
    const K=await agArsKontrol();AG.view=AG.view||{};const keepA=AG.view.audit;AG.view.audit={rows:[]};AG.view.arsk=K;const html=agDenetimHTML();AG.view.audit=keepA;
    const nope=await AGS.get('audit_2001-01-01_0');const other=await AGS.get('tasks_0');
    return {ids:ids.length,n0:base.rows.length,n:L.rows.length,same:JSON.stringify(base.rows)===JSON.stringify(L.rows),v0:v0.ok,v:v.ok,hOld:hOld&&hOld.items.length,n2:L2.rows.length,nope,other,miss:AG_ARS.miss,K,btn:/data-ag="arsk"/.test(html),lab:/Arşiv okunuyor/.test(html)}});
  ok(r.ids>=2,'Eski güne ait denetim + geçmiş parçaları arşive alındı (test)',r);
  ok(r.n===r.n0&&r.same,'Veritabanında olmayan eski parçalar arşivden okundu, denetim kaydı birebir aynı',r);
  ok(r.v0&&r.v,'Hash zinciri arşivle birlikte doğrulanıyor',r);
  ok(r.hOld===1,'Eski günün değişiklik geçmişi arşivden okundu',r);
  ok(r.n2===r.n0+1,'Bugünün parçasına yazım etkilenmedi',r);
  ok(r.nope===null&&r.miss===0,'Arşivde olmayan parça yine “yok”; hata yok',r);
  ok(r.K.ok&&r.K.par===r.ids&&r.K.den===5&&r.K.gec===1,'“Arşivi kontrol et”: bütün parçalar okunuyor, satır sayıları doğru',r.K);
  ok(r.btn&&r.lab,'Denetim kaydı ekranında düğme ve sonuç görünüyor',r);
  ok(fetches===1,'Arşiv dosyası bir kez indirildi (önbellek)',fetches);
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`  ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})();
