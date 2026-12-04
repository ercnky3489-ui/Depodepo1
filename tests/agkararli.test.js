/* Ajan değişiklik takibi: araştırma verisi henüz yüklenmemiş föy için sahte "Başlanmadı" değişikliği yazılmaz;
   açık portföyün verisi gelmeden ajan çalışırsa veri depodan okunur. Kurgusal veri. node agkararli.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,400):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test Kullanıcı');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  await p.evaluate(async()=>{const row=(i,ad,k)=>({i,ad,kimlik:k,sirket:false,m:'',m2:'',gib:'',anapara:null,toplam:1000,not:'',kef:[],x:{}});
    const rows=[row(0,'KURGU BİR','10000000146'),row(1,'KURGU İKİ','20000000002')];
    await Store.savePortfolio('pK',{name:'Kurgu',importedAt:'2026-11-01T10:00:00Z',count:2},rows);
    for(const d of rows){const R=initResearch(d);R.pid='pK';R.idx=d.i;ensureSrc(R);delete R._fresh;R.durum='aciz';R.updatedAt='2026-11-20T10:00:00Z';await Store.saveResearch(JSON.parse(JSON.stringify(R)))}
  });await p.reload();await p.waitForTimeout(1500);
  const r=await p.evaluate(async()=>{await openPortfolio('pK');await new Promise(r=>setTimeout(r,800));
    const before=JSON.stringify(await Store.loadDebtors('pK'));
    /* gerçek değerlendirme */
    let D=await agLoadAll();let pf=D.find(x=>x.pid==='pK');const U={by:new Map(),known:new Set(),loaded:false};
    const ev0=agEvalFile(pf,pf.rows[0],U,new Set());const s0=agSigStr(ev0);
    /* portföy yeni açıldı gibi: canlı veri boş, henüz gelmedi */
    const keep=S.research;S.research=new Map();S._resSeen=false;
    D=await agLoadAll();pf=D.find(x=>x.pid==='pK');const loaded=pf.R.size;
    /* depo da okunamazsa: föy "bilinmiyor" sayılır */
    const pfE={pid:'pK',R:new Map(),rows:pf.rows};const evN=agEvalFile(pfE,pf.rows[0],U,new Set());
    const dN=agDiff(evN,s0),sN=agSigStr(evN);const dBack=agDiff(ev0,sN);
    /* gerçek durum değişikliği hâlâ yazılır */
    const old=JSON.parse(s0);old[0]='devam';const dReal=agDiff(ev0,JSON.stringify(old));
    S.research=keep;S._resSeen=true;
    return {du:ev0.du,loaded,noR:!!evN.noR,dN,dBack,dReal:dReal.map(x=>x.w+':'+x.from+'>'+x.to),same:before===JSON.stringify(await Store.loadDebtors('pK'))}});
  ok(r.du==='aciz','Gerçek değerlendirmede durum Aciz',r);
  ok(r.loaded===2,'Canlı veri henüz gelmemişken ajan araştırmayı depodan okudu (2 föy)',r);
  ok(r.noR,'Araştırması okunamayan föy “bilinmiyor” işaretlendi',r);
  ok(r.dN.length===0,'Bilinmeyen föy için “Aciz → Başlanmadı” yazılmadı',r.dN);
  ok(r.dBack.length===0,'Veri geri gelince “Başlanmadı → Aciz” yazılmadı',r.dBack);
  ok(r.dReal.some(x=>/^Dosya durumu:Devam ediyor>Aciz$/.test(x)),'Gerçek durum değişikliği yine yazılıyor',r.dReal);
  ok(r.same,'Föy verisi değişmedi');
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`  ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})();
