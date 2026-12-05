/* Ortak / Yetkili kişilerde GİB, MERSİS, E-Vergi levhası, Ticaret Sicil listelerde gösterilmez (yalnız görünüm).
   Kurgusal veri. node ortakgizle.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,500):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test Kullanıcı');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  await p.evaluate(async()=>{const row={i:0,ad:'KURGU BORÇLU',kimlik:'10000000146',sirket:false,m:'',m2:'',gib:'',anapara:null,toplam:1000,not:'',kef:[],x:{}};
    await Store.savePortfolio('pT',{name:'Kurgu',importedAt:'2026-11-01T10:00:00Z',count:1},[row]);
    const R=initResearch(row);R.pid='pT';R.idx=0;delete R._fresh;R.durum='devam';R.updatedAt='2026-11-20T10:00:00Z';
    R.companies=[{id:'c1',unvan:'KURGU YAPI LİMİTED ŞİRKETİ',vkn:'1234567890',mersis:'',iliski:'Borçlunun ortak/yetkili olduğu şirket',src:{}}];
    R.persons.push({id:'o1',ad:'KURGU ORTAK',kimlik:'20000000002',rol:'Ortak',sirket:'c1',src:{}});
    R.persons.push({id:'o2',ad:'KURGU YETKİLİ',kimlik:'30000000004',rol:'Yetkili',sirket:'silinmis',src:{}});
    ensureSrc(R);R.persons[0].src.gib={s:'yok',n:''};
    await Store.saveResearch(JSON.parse(JSON.stringify(R)))});
  await p.reload();await p.waitForTimeout(1500);
  const r=await p.evaluate(async()=>{await openPortfolio('pT');await new Promise(r=>setTimeout(r,800));
    const R=S.research.get(0);const before=JSON.stringify(R);
    const G=slGroups();const g=G[0];const xs=g.ents.filter(x=>x.kind==='p');
    const cellsO=slCells(xs.find(x=>x.e.id==='o1'),0),cellsY=slCells(xs.find(x=>x.e.id==='o2'),0),cellsB=slCells(xs.find(x=>x.e.rol==='Borçlu'),0);
    const o1=R.persons.find(p=>p.id==='o1'),bor=R.persons.find(p=>p.rol==='Borçlu');
    const card=srcGrid(o1),cardB=srcGrid(bor);
    const has=(h,k)=>new RegExp('data-s="'+k+'"').test(h);
    const todos=autoTodos(R).map(t=>t.t);
    const pdO=panoDone(o1,'p'),pdB=panoDone(bor,'p');
    const q=anaQueue('gib').map(x=>x.ad);const cov=coverage(R);
    const nf=computeNotifs().filter(n=>/^q:gib:/.test(n.id)).map(n=>n.x);
    return {rows:xs.length,cellsO:cellsO.slice(0,4),cellsY:cellsY.slice(0,4),cellsB0:cellsB[0],cls:g.cls,
      cardO:['gib','mersis','tsg','levha'].filter(k=>has(card,k)),cardOother:has(card,'sgkyet'),cardB:['gib'].filter(k=>has(cardB,k)),
      todosO:todos.filter(t=>/KURGU ORTAK|KURGU YETKİLİ/.test(t)),pdO,pdB,q,cov,nf,same:JSON.stringify(R)===before}});
  ok(r.rows===3,'Sonuç listesinde Ortak ve Yetkili satırları duruyor',r.rows);
  ok(r.cellsO.every(c=>c==='')&&r.cellsY.every(c=>c===''),'Ortak/Yetkili satırında GİB, E-Vergi, MERSİS, Tic. Sicil hücreleri boş',[r.cellsO,r.cellsY]);
  ok(r.cellsB0!=='','Borçlunun GİB hücresi değişmedi',r.cellsB0);
  ok(r.cls!=='miss','Dosya Ortak/Yetkili yüzünden “eksik” sayılmadı',r.cls);
  ok(r.cardO.length===0&&r.cardOother,'Ortak kişi kartında 4 kaynak kutusu yok, diğer kaynaklar duruyor',r);
  ok(r.cardB.length===1,'Borçlu kartında GİB kutusu duruyor',r.cardB);
  ok(r.todosO.every(t=>!/GİB|MERSİS|Levha|Ticaret/i.test(t)),'Yapılacaklarda Ortak/Yetkili için GİB/MERSİS/levha/TSG yok',r.todosO);
  ok(r.pdO.tot===r.pdB.tot-4,'Ortak ilerleme yüzdesi 4 kaynak düşülerek hesaplanıyor',[r.pdO,r.pdB]);
  ok(!r.q.includes('KURGU ORTAK')&&!r.q.includes('KURGU YETKİLİ'),'GİB sorgu kuyruğunda Ortak/Yetkili yok',r.q);
  ok(!r.nf.length||/^1 kişi/.test(r.nf[0])||!r.nf.some(x=>/^[23] kişi/.test(x)),'GİB bildirimi Ortak/Yetkili saymıyor',r.nf);
  ok(r.same,'Föy verisi değişmedi');
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`  ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})();
