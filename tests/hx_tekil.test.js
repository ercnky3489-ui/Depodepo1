/* İcra esasına göre tekil föy: eski (borçlu başına) föylerden göç testi — node hx_tekil.test.js <app.html>
   Eski sürüm dosyası artık yok; eski veri düzeni (pistanbul föyleri + bmap v1) testte kurulur, göçü bugünkü uygulama yapar. */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);const FX=path.join(__dirname,'fxhx','Dosya Durum Rapor.xlsx');
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x):''))}};
const wrap=f=>'<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(f,'utf8')+'</body></html>';
(async()=>{const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(wrap(APP))}).listen(0);await new Promise(r=>srv.once('listening',r));
  const U='http://127.0.0.1:'+srv.address().port+'/';
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test Kullanıcı');sessionStorage.setItem('ia-ku','1')});
  const boot=async()=>{await p.addInitScript(()=>{window.__ioAuto={diger:true,yeni:true}});/* içe aktarma onay penceresi testte atlanır (eski davranış) */await p.goto(U);await p.waitForTimeout(1200);await p.addScriptTag({path:path.join(__dirname,'node_modules/xlsx/dist/xlsx.full.min.js')});
    await p.evaluate(()=>{document.querySelectorAll('.modal-bg').forEach(x=>x.remove());hxSetMode(true)});await p.waitForFunction(()=>HX.ready===true,null,{timeout:20000})};
  const closeModals=()=>p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(m=>m.remove()));
  await boot();
  await p.evaluate(()=>hxShow('yukle'));await p.waitForTimeout(150);await p.setInputFiles('#hxFile',[FX]);await p.waitForFunction(()=>HXI.files.length>0&&!HXI.prog);
  await p.click('[data-hx-act="commit"]');/* eski sayım onayı kaldırıldı; liste onayı testte __ioAuto ile atlanır */await p.waitForFunction(()=>!HXI.busy&&!HXI.files.length,null,{timeout:30000});await p.waitForTimeout(1200);
  console.log('\n0) Eski düzen: borçlu başına föy (pistanbul) + bmap v1');
  await p.evaluate(()=>{try{flushAll()}catch(e){}});await p.waitForTimeout(800);
  const o0=await p.evaluate(async()=>{window.touch=()=>{};window.flushAll=()=>{};const ds=HX.data.hx_debtors.slice().sort((a,b)=>(+a.dosyaId||0)-(+b.dosyaId||0));const map={};const o=lsGet();
    Object.keys(o.r).forEach(k=>{if(o.r[k].pid===HX_BPID)delete o.r[k]});delete o.p[HX_BPID];Object.keys(o.m||{}).forEach(k=>{if(k.startsWith(HX_BPID+'--'))delete o.m[k]});o.p[HX_BPID_OLD]={name:'İstanbul Varlık (eski)',n:ds.length};
    const veli=ds.find(d=>String(d.tckn||d.kimlik||d.tcVkn||'').includes('20000000214')||/VELİ KAYA/.test(d.ad||''));
    ds.forEach((d,i)=>{map[d.dosyaId]=i;const R={pid:HX_BPID_OLD,idx:i,durum:'',sonuc:'',degerlendirme:'',arastiran:'Test',persons:[newPerson({ad:d.ad,kimlik:String(d.tckn||d.kimlik||''),rol:'Borçlu'})],companies:[],log:[],updatedAt:new Date().toISOString()};
      if(/ALİ YILMAZ/.test(d.ad||'')){R.degerlendirme='Ali için not';const k=newPerson({ad:'VELİ KAYA',kimlik:'20000000214',rol:'Kefil'});k.telefonlar=[{tel:'05321112233'}];R.persons.push(k)}
      o.r[HX_BPID_OLD+'--'+i]=R});lsSet(o);await HXStore.setMeta('bmap',{v:1,map});return {n:ds.length,veli:!!veli}});
  ok(o0.n===5,'eski düzen: 5 borçlu föyü kuruldu',o0);
  console.log('\n1) Yeni sürüm: icra esasına göre tekil föy');
  await p.reload();await p.waitForTimeout(300);await boot();
  await p.click('#bottomNav .bn.hxn[data-hxb="dosyalar"]');await p.waitForFunction(()=>S.pid===HX_BPID&&S.debtors.length>0,null,{timeout:20000});await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{const rows=S.debtors.filter(d=>d.m);const e=rows.find(d=>d.m2==='2024/1111');const R=e&&S.research.get(e.i);
    return {pid:S.pid,n:rows.length,esas:rows.filter(d=>d.m2==='2024/1111').length,ad:e&&e.ad,kef:e&&e.kef.map(k=>k.ad),ids:e&&e.x['HANSOFT Dosya ID'],
      persons:R?(R.persons||[]).map(x=>x.ad+':'+(x.telefonlar||[]).map(t=>t.tel).join('/')):null,deg:R&&R.degerlendirme,log:R&&(R.log||[]).map(l=>l.m).filter(m=>/tekilleştirildi/.test(m)),
      oldKept:(()=>{try{const o=JSON.parse(localStorage.getItem('icra-arastirma-v1'));return !!o.p.pistanbul&&Object.values(o.r).some(x=>x.pid==='pistanbul')}catch(e){return 'db'}})(),
      selHidden:!(S.portfolios||[]).some(x=>/^pistanbul/.test(x.id))}});
  console.log('   ',JSON.stringify(r));
  ok(r.n===4,'5 borçlu → 4 icra esası satırı',r.n);ok(r.esas===1,'2024/1111 tek satır');
  ok(r.ad==='ALİ YILMAZ','En dolu föy (ALİ: not + kefil telefonu) esas alındı',r.ad);ok((r.kef||[]).includes('VELİ KAYA'),'Aynı dosyanın diğer borçlusu föyde',r.kef);
  ok(/1001/.test(r.ids)&&/1002/.test(r.ids),'Her iki Dosya ID föyde',r.ids);
  ok(r.persons&&r.persons.some(x=>/VELİ KAYA:05321112233/.test(x))&&r.persons.some(x=>/^ALİ YILMAZ/.test(x)),'Kişiler: VELİ (telefonla) + ALİ',r.persons);
  ok(r.deg==='Ali için not','ALİ föyündeki not kaybolmadan taşındı',r.deg);ok(r.log&&r.log.length===1,'Birleştirme işlem geçmişine yazıldı',r.log);
  ok(r.oldKept===true||r.oldKept==='db','Eski föy kayıtları yedek olarak duruyor',r.oldKept);ok(r.selHidden,'Eski/yeni İstanbul föyü Birikim portföy listesinde görünmüyor');
  console.log('\n2) Yeniden yükleme ve HANSOFT tekrar senkronu');
  await p.reload();await p.waitForTimeout(1200);await p.addScriptTag({path:path.join(__dirname,'node_modules/xlsx/dist/xlsx.full.min.js')});
  await p.evaluate(()=>{document.querySelectorAll('.modal-bg').forEach(x=>x.remove());hxSetMode(true)});await p.waitForFunction(()=>HX.ready===true,null,{timeout:20000});
  await p.evaluate(()=>hxSyncBirikim(true));await p.click('#bottomNav .bn.hxn[data-hxb="dosyalar"]');await p.waitForTimeout(1500);
  const r2=await p.evaluate(()=>{const rows=S.debtors.filter(d=>d.m);const e=rows.find(d=>d.m2==='2024/1111');const R=e&&S.research.get(e.i);return {n:rows.length,ad:e&&e.ad,tel:R?(R.persons||[]).flatMap(x=>(x.telefonlar||[]).map(t=>t.tel)):null}});
  ok(r2.n===4&&r2.ad==='ALİ YILMAZ'&&r2.tel&&r2.tel.includes('05321112233'),'Tekrar senkron sonrası tekil yapı ve telefon korunuyor',r2);
  console.log('\n3) Portföy Dosya Takibi’nden ada tıklayınca doğru föy');
  await p.evaluate(async()=>{const d=HX.data.hx_debtors.find(x=>String(x.dosyaId)==='1001');await hxOpenFoyKisi(d)});await p.waitForTimeout(1200);
  const r3=await p.evaluate(()=>{const d=S.debtors[S.sel];return d&&d.m2});ok(r3==='2024/1111','ALİ (1001) → 2024/1111 föyü açılıyor',r3);
  await p.screenshot({path:path.join(__dirname,'hx_tekil.png')});
  console.log('\nSayfa hataları:',errs.length?errs:'yok');if(errs.length)fail++;
  console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
