/* İçe aktarma onayı: “Portföyde değiştirilecekler” listesi; varsayılan yalnız taraf olduğumuz dosyalar aktarılır, açık dosya değişiklikleri ve yeni dosyalar işaretsiz (kurgusal).
   node import_onay.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,900):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  const VY='Dosyada vekil kaydınız bulunmamaktadır';
  await p.evaluate(async VY=>{hxSetMode(true);for(let t=0;t<40&&!HX.ready;t++)await new Promise(z=>setTimeout(z,150));
    const mk=(n,ad,durum)=>{const daire='İstanbul 1. İcra Dairesi',esasNo='2026/'+n;const caseId=hxCaseId(daire,esasNo);return {d:{id:'deb'+n,pid:HX_PID,n,caseId,dosyaId:String(1000+n),ad,tckn:'1000000000'+n,daire,esasNo,dosyaDurumu:durum,asama:'Takip'},c:{id:caseId,pid:HX_PID,daire,esasNo}}};
    const L=[mk(1,'AÇIK KURGU','Açık'),mk(2,'TARAF KURGU',VY)];HX.data.hx_debtors=L.map(x=>x.d);HX.data.hx_cases=L.map(x=>x.c);await hxSyncBirikim(true);await openPortfolio(HX_BPID)},VY);
  await p.waitForTimeout(800);
  const files=(asama1)=>p.evaluate(a=>{const row=(n,ad,du,as)=>({'İcra Dairesi':'İstanbul 1. İcra Dairesi','İcra No':'2026/'+n,'Dosya ID':String(1000+n),'Dosya Durumu':du,ad,as});
    const rows=[row(1,'AÇIK KURGU','Açık',a),row(2,'TARAF KURGU','Açık','Takip'),row(6,'YENİ KURGU','Açık','Takip')];
    HXI.files=[{name:'yeni.xlsx',type:'durum',rows,res:rows.map((r,i)=>{const id='deb'+String(r['İcra No']).slice(5);const ex=HX.data.hx_debtors.some(d=>d.id===id);
      return {i,dec:ex?'update':'new',id,m:{daire:r['İcra Dairesi'],esasNo:r['İcra No'],dosyaId:r['Dosya ID'],dosyaDurumu:r['Dosya Durumu'],ad:r.ad,asama:r.as}}})}]},asama1);
  await files('Haciz');await p.evaluate(()=>{window.__cp=hxCommit()});await p.waitForTimeout(500);
  let r=await p.evaluate(()=>{const m=document.querySelector('.modal');const g=k=>m.querySelector(`[data-io-g="${k}"]`);return {h:(m.querySelector('h3')||{}).textContent,t:g('taraf').checked,d:g('diger').checked,y:g('yeni').checked,txt:(m.querySelectorAll('details').forEach(d=>d.open=true),m.innerText.replace(/\s+/g,' '))}});
  ok(r.h==='Portföyde değiştirilecekler','İçe aktarmadan önce “Portföyde değiştirilecekler” listesi açıldı',r.h);
  ok(/Taraf olduğumuz dosyalar · 1/.test(r.txt)&&/değişecekler · 1/.test(r.txt)&&/Yeni dosyalar · 1/.test(r.txt),'Üç grup ve sayıları doğru (1 taraf, 1 açık değişiklik, 1 yeni)',r.txt.slice(0,400));
  ok(r.t&&!r.d&&!r.y,'Varsayılan: yalnız taraf olduğumuz dosyalar işaretli',r);
  ok(/Dosya aşaması: Takip → Haciz/.test(r.txt),'Açık dosyadaki değişiklik “alan: eski → yeni” olarak listelendi');
  await p.click('.modal [data-m="ok"]');await p.evaluate(()=>window.__cp);await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
  r=await p.evaluate(()=>{const D=new Map(HX.data.hx_debtors.map(d=>[d.id,d]));return {as1:D.get('deb1').asama,g2:hxGroupOfDebtor(D.get('deb2')),yeni:D.has('deb6')}});
  ok(r.as1==='Takip','Açık dosya değiştirilmedi (aşama aynı kaldı)',r);ok(r.g2==='acik','Taraf olduğumuz dosya Açık’a geçti',r);ok(!r.yeni,'Yeni dosya eklenmedi (işaretsizdi)',r);
  /* ikinci içe aktarma: açık değişiklikleri işaretlenirse yazılır */
  await files('Haciz');await p.evaluate(()=>{window.__cp=hxCommit()});await p.waitForTimeout(500);
  await p.evaluate(()=>{const c=document.querySelector('.modal [data-io-g="diger"]');c.checked=true});await p.click('.modal [data-m="ok"]');await p.evaluate(()=>window.__cp);await p.waitForTimeout(1500);
  r=await p.evaluate(()=>HX.data.hx_debtors.find(d=>d.id==='deb1').asama);ok(r==='Haciz','İşaretlenince açık dosya değişikliği de yazıldı',r);
  /* Vazgeç: hiçbir şey yazılmaz */
  const n0=await p.evaluate(()=>HX.data.hx_imports.length);await files('Başka');await p.evaluate(()=>{window.__cp=hxCommit()});await p.waitForTimeout(400);await p.click('.modal [data-m="no"]');await p.waitForTimeout(500);
  r=await p.evaluate(()=>({n:HX.data.hx_imports.length,as:HX.data.hx_debtors.find(d=>d.id==='deb1').asama}));ok(r.n===n0&&r.as==='Haciz','Vazgeçince içe aktarma yapılmadı',r);
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
