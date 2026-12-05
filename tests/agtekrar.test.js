/* Ajan: tekrar eden kayıtlar.
   1) Aynı şirket/kişi bir föyde iki kez geçince her taramada sahte "Yeni şirket / MERSİS Var → Sorgulanmadı" yazılmaz.
   2) Gerçek değişiklik yine bir kez yazılır.
   3) Denetim kaydı başka cihazın yazdığı son sıra numarasından devam eder (aynı sıra numarası iki kez verilmez).
   4) Föy bir anlık boş görünürse "Kayıt föyden çıkarıldı" yazılmaz; tek dosyada yazılan değişiklik tam taramada tekrar yazılmaz.
   Kurgusal veri. node agtekrar.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,500):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test Kullanıcı');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  await p.evaluate(async()=>{const row=(i,ad,k)=>({i,ad,kimlik:k,sirket:false,m:'',m2:'',gib:'',anapara:null,toplam:1000,not:'',kef:[],x:{}});
    const rows=[row(0,'KURGU BİR','10000000146'),row(1,'KURGU İKİ','20000000002')];
    await Store.savePortfolio('pT',{name:'Kurgu',importedAt:'2026-11-01T10:00:00Z',count:2},rows);
    for(const d of rows){const R=initResearch(d);R.pid='pT';R.idx=d.i;ensureSrc(R);delete R._fresh;R.durum='devam';R.updatedAt='2026-11-20T10:00:00Z';
      if(d.i===0){const mk=(id,s,ili)=>{const c={id,unvan:'KURGU DIŞ TİCARET LİMİTED ŞİRKETİ',vkn:'1234567890',mersis:'',iliski:ili,src:{}};c.src.mersis={s};return c};
        R.companies=[mk('c1','var','Borçlunun ortak/yetkili olduğu şirket'),mk('c2','neg','Geçmiş ortaklık (UYAP)'),mk('c3','?','Geçmiş ortaklık (UYAP)')];R.companies.forEach(c=>ensureSrc(R))}
      await Store.saveResearch(JSON.parse(JSON.stringify(R)))}
  });await p.reload();await p.waitForTimeout(1500);
  const r=await p.evaluate(async()=>{await openPortfolio('pT');await new Promise(r=>setTimeout(r,800));
    const before=JSON.stringify(await Store.loadResearch?await Store.loadResearch('pT'):null);
    let D=await agLoadAll();let pf=D.find(x=>x.pid==='pT');const U={by:new Map(),known:new Set(),loaded:false};
    const ev=agEvalFile(pf,pf.rows[0],U,new Set());const s=agSigStr(ev);
    const nCo=ev.ents.filter(e=>e.kind==='c').length;
    const dSame=agDiff(ev,s);
    /* aynı föy, şirketlerin sırası farklı (başka cihaz / yeniden yükleme) */
    const R0=pf.R.get(0);const R1=JSON.parse(JSON.stringify(R0));R1.companies.reverse();const pf2=Object.assign({},pf,{R:new Map([[0,R1]])});
    const ev2=agEvalFile(pf2,pf.rows[0],U,new Set());const s2=agSigStr(ev2);
    const dOrder=agDiff(ev2,s);
    /* gerçek değişiklik: tek şirket kaydının MERSİS'i değişti (hepsi olumsuz oldu) */
    const R3=JSON.parse(JSON.stringify(R0));R3.companies.forEach(c=>c.src.mersis.s='neg');const ev3=agEvalFile(Object.assign({},pf,{R:new Map([[0,R3]])}),pf.rows[0],U,new Set());
    const dReal=agDiff(ev3,s).map(x=>x.w+':'+x.from+'>'+x.to);
    return {nCo,dSame:dSame.map(x=>x.w),sameSig:s===s2,dOrder:dOrder.map(x=>x.w),dReal}});
  ok(r.nCo===3,'Föyde aynı şirket 3 kez değerlendirildi (veri olduğu gibi)',r);
  ok(r.dSame.length===0,'Değişmeyen föy için sahte değişiklik yazılmadı',r.dSame);
  ok(r.sameSig&&r.dOrder.length===0,'Şirketlerin sırası değişince de sahte değişiklik yok',r);
  ok(r.dReal.filter(x=>/^MERSİS/.test(x)).length===1&&!r.dReal.some(x=>/^Yeni şirket/.test(x)),'Gerçek MERSİS değişikliği bir kez yazıldı, sahte “Yeni şirket” yok',r.dReal);

  /* 3) denetim kaydı: başka cihaz araya girdi */
  const a=await p.evaluate(async()=>{agAudit({ag:'test',act:'deneme 1'});await agAuditFlush();const h1=await AGS.get('audit_head');
    /* başka cihaz: 5 kayıt yazdı (yeni parça + baş) */
    const cid='audit_'+agDay()+'_'+h1.chunks.length;const e=[];let seq=h1.seq,h=h1.h;for(let k=0;k<5;k++){seq++;e.push({seq,t:Date.now(),act:'öteki cihaz',prev:h,h:'x'+seq});h='x'+seq}
    await AGS.set(cid,{day:agDay(),e});await AGS.set('audit_head',{seq,h,chunks:h1.chunks.concat([cid])});
    agAudit({ag:'test',act:'deneme 2'});await agAuditFlush();const h2=await AGS.get('audit_head');
    const all=[];for(const c of h2.chunks){const d=await AGS.get(c);if(d)all.push(...d.e)}
    const seqs=all.map(x=>x.seq);return {s1:h1.seq,s2:h2.seq,dup:seqs.length-new Set(seqs).size,other:all.filter(x=>x.act==='öteki cihaz').length,mine:all.filter(x=>/^deneme/.test(x.act)).length}});
  ok(a.s2===a.s1+6,'Denetim sırası başka cihazın yazdığı yerden devam etti',a);
  ok(a.dup===0,'Aynı sıra numarası iki kez verilmedi',a);
  ok(a.other===5&&a.mine===2,'Başka cihazın satırları ezilmedi',a);

  /* 4) tek dosya yeniden değerlendirme */
  const f=await p.evaluate(async()=>{await agCycle('test');for(let k=0;k<100&&AG.busy;k++)await new Promise(r=>setTimeout(r,100));
    const n0=(await agHistLoad(1)).length;
    /* föy bir anlık boş göründü (henüz yüklenmemiş kopya) */
    const real=S.research.get(0);const blank=initResearch(S.debtors[0]);blank.pid='pT';blank.idx=0;delete blank._fresh;S.research.set(0,blank);
    await agReevalFile('pT',0);const n1=(await agHistLoad(1)).length;
    S.research.set(0,real);await agReevalFile('pT',0);const n2=(await agHistLoad(1)).length;
    /* gerçek durum değişikliği: bir kez yazılır, tam taramada tekrar yazılmaz */
    real.durum='aciz';await agReevalFile('pT',0);const n3=(await agHistLoad(1)).length;
    await agCycle('test2');for(let k=0;k<100&&AG.busy;k++)await new Promise(r=>setTimeout(r,100));const n4=(await agHistLoad(1)).length;
    const last=(await agHistLoad(1)).filter(x=>x.w==='Dosya durumu'&&x.pid==='pT');
    const tam=(await agAuditLoad()).rows.filter(x=>x.act==='tamamlandı'&&/v\d+·/.test(x.src||'')).slice(-1)[0];
    return {n0,n1,n2,n3,n4,dur:last.length,src:tam&&tam.src}});
  ok(f.n1===f.n0&&f.n2===f.n0,'Föy bir anlık boş görününce “Kayıt föyden çıkarıldı / Yeni kişi” yazılmadı',f);
  ok(f.n3===f.n0+1,'Gerçek durum değişikliği yazıldı',f);
  ok(f.n4===f.n3&&f.dur===1,'Tam taramada aynı değişiklik ikinci kez yazılmadı',f);
  ok(f.src&&/·/.test(f.src),'Tur kaydında sürüm ve cihaz etiketi var',f);
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`  ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})();
