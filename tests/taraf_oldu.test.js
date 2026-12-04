/* Taraf olduk: yeni HANSOFT Excel’inde “vekil kaydı yok”tan çıkan dosyalar bulunur, Açık dosyalara geçer, Başlanmadı föyler Devam ediyor olur,
   diğer föy durumlarına dokunulmaz, rapor ve Özet bağlantısı (kurgusal). node taraf_oldu.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,900):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
  await p.addInitScript(()=>{window.__ioAuto={diger:false,yeni:false}});/* içe aktarma onay penceresi testte atlanır (eski davranış) */await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  const VY='Dosyada vekil kaydınız bulunmamaktadır';
  const setup=await p.evaluate(async VY=>{hxSetMode(true);for(let t=0;t<40&&!HX.ready;t++)await new Promise(z=>setTimeout(z,150));
    const mk=(n,ad,durum)=>{const daire='İstanbul 1. İcra Dairesi',esasNo='2026/'+n;const caseId=hxCaseId(daire,esasNo);return {d:{id:'deb'+n,pid:HX_PID,n,caseId,dosyaId:String(1000+n),ad,tckn:'1000000000'+n,daire,esasNo,dosyaDurumu:durum},c:{id:caseId,pid:HX_PID,daire,esasNo}}};
    const L=[mk(1,'AÇIK KURGU','Açık'),mk(2,'TARAF BİR KURGU',VY),mk(3,'TARAF İKİ KURGU',VY),mk(4,'TARAF ÜÇ KURGU',VY),mk(5,'TARAF ACİZ KURGU',VY)];
    HX.data.hx_debtors=L.map(x=>x.d);HX.data.hx_cases=L.map(x=>x.c);
    await hxSyncBirikim(true);await openPortfolio(HX_BPID);await new Promise(z=>setTimeout(z,800));
    const bm=(await HXStore.getMeta()).bmap;const idx=n=>bm.cmap[hxCaseId('İstanbul 1. İcra Dairesi','2026/'+n)];
    /* TARAF ACİZ: föyü önceden Aciz */
    const R5=getR(idx(5));R5.durum='aciz';touch(R5,true);await new Promise(z=>setTimeout(z,1200));flushAll();await new Promise(z=>setTimeout(z,800));
    return {idx:[1,2,3,4,5].map(idx),grp:HX.data.hx_debtors.map(hxGroupOfDebtor)}},VY);
  ok(setup.grp.join(',')==='acik,taraf,taraf,taraf,taraf','Kurulum: 1 açık, 4 taraf değiliz',setup);
  /* yeni Excel: 2, 3 ve 5 artık “Açık”; 4 hâlâ vekil kaydı yok */
  await p.evaluate(async VY=>{const row=(n,du)=>({'İcra Dairesi':'İstanbul 1. İcra Dairesi','İcra No':'2026/'+n,'Dosya ID':String(1000+n),'Dosya Durumu':du});const rows=[row(2,'Açık'),row(3,'Açık'),row(4,VY),row(5,'Açık')];
    HXI.files=[{name:'yeni.xlsx',type:'durum',rows,res:rows.map((r,i)=>({i,dec:'update',id:'deb'+String(r['İcra No']).slice(5),m:{daire:r['İcra Dairesi'],esasNo:r['İcra No'],dosyaId:r['Dosya ID'],dosyaDurumu:r['Dosya Durumu']}}))}];
    await hxCommit()},VY);
  await p.waitForTimeout(1500);
  let r=await p.evaluate(()=>({h:(document.querySelector('.modal h3')||{}).textContent||'',t:(document.querySelector('.modal .an-mlist')||{}).innerText||'',grp:HX.data.hx_debtors.map(hxGroupOfDebtor)}));
  ok(r.grp.join(',')==='acik,acik,acik,taraf,acik','İçe aktarmadan sonra 2, 3 ve 5 Açık’a geçti; 4 taraf değiliz kaldı',r.grp);
  ok(/3 dosyada artık tarafız/.test(r.h)&&/TARAF BİR/.test(r.t)&&/TARAF İKİ/.test(r.t)&&/TARAF ACİZ/.test(r.t)&&!/TARAF ÜÇ/.test(r.t),'Rapor penceresi: 3 dosya listelendi, hâlâ taraf olmayan yok',r);
  r=await p.evaluate(async idx=>{flushAll();await new Promise(z=>setTimeout(z,1500));const g=async i=>{const s=await db.doc('research/'+HX_BPID+'--'+i).get();return s.exists?dcl(s):null};
    const o={};for(const [k,i] of [['b2',idx[1]],['b3',idx[2]],['b4',idx[3]],['b5',idx[4]]]){const R=await g(i);o[k]=R?{du:R.durum||'',log:(R.log||[]).some(l=>/vekil olarak eklendik/.test(l.m))}:null}return o},setup.idx);
  ok(r.b2&&r.b2.du==='devam'&&r.b2.log&&r.b3&&r.b3.du==='devam','Başlanmadı föyler “Devam ediyor” oldu, föy günlüğüne not düştü',r);
  ok(r.b5&&r.b5.du==='aciz'&&r.b5.log,'Aciz föyün durumu değişmedi (yalnız not düştü)',r.b5);
  ok(!r.b4||!r.b4.du,'Hâlâ taraf olmayan dosyanın föyüne dokunulmadı',r.b4);
  r=await p.evaluate(async()=>{const m=(await HXStore.getMeta()).tarafOldu;return m&&m.list&&m.list[0]&&{n:m.list[0].n,started:m.list[0].started}});ok(r&&r.n===3&&r.started===2,'Liste saklandı (3 dosya, 2 föy başlatıldı)',r);
  await p.evaluate(()=>{document.querySelectorAll('.modal-bg').forEach(x=>x.remove());hxShow('genel')});await p.waitForTimeout(800);
  r=await p.evaluate(()=>{const b=document.querySelector('#hxScreen .hx-grp[data-g="taraf"] .to-link');return b&&b.textContent});ok(r&&/3 dosyada taraf olduk/.test(r),'Özet’te “Taraf olmadığımız dosyalar” kartında bağlantı',r);
  await p.click('#hxScreen .to-link');await p.waitForTimeout(300);ok(await p.evaluate(()=>/3 dosyada artık tarafız/.test((document.querySelector('.modal h3')||{}).textContent||'')),'Bağlantı listeyi yeniden açtı');
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
