/* Kayıt koruması: dolu föyün üstüne boş (Excel’den yeni) kart yazılamaz; normal kayıt ve tek tek silme çalışır — kurgusal veri. node kayit_koruma.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]||'../out55.html');let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,600):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  const r=await p.evaluate(async()=>{const row={i:0,ad:'KURGU BORÇLU',kimlik:'10000000146',sirket:false,m:'',kef:[],x:{}};
    await Store.savePortfolio('pR',{name:'Kurgu R',importedAt:'2026-11-01T10:00:00Z',count:1},[row]);
    const rich={pid:'pR',idx:0,durum:'devam',persons:[newPerson({ad:'KURGU BORÇLU',kimlik:'10000000146',rol:'Borçlu'}),newPerson({ad:'KURGU EŞ',kimlik:'10000000210',rol:'Hane',yakinlik:'Eşi'}),newPerson({ad:'KURGU ANNE',rol:'Hane',yakinlik:'Annesi'})],companies:[newCompany({unvan:'KURGU LTD ŞTİ'})],log:[]};
    await Store.saveResearch(rich);const get=async()=>{const s=await db.doc('research/pR--0').get();return s.exists?dcl(s):null};
    const shell=initResearch(row);shell.pid='pR';shell.idx=0;delete shell._fresh;await Store.saveResearch(shell);const a=await get();
    const rich2=JSON.parse(JSON.stringify(a));rich2.persons.push(newPerson({ad:'KURGU KARDEŞ',rol:'Hane',yakinlik:'Kardeşi'}));await Store.saveResearch(rich2);const b2=await get();
    const rich3=JSON.parse(JSON.stringify(b2));rich3.persons=rich3.persons.filter(p=>p.ad!=='KURGU ANNE');await Store.saveResearch(rich3);const c=await get();
    const fresh=initResearch({i:1,ad:'YENİ BORÇLU',kimlik:'10000000210',sirket:false,kef:[],x:{}});fresh.pid='pR';fresh.idx=1;delete fresh._fresh;await Store.saveResearch(fresh);const d=await (async()=>{const s=await db.doc('research/pR--1').get();return s.exists})();
    return {a:{p:a.persons.length,c:a.companies.length},b:b2.persons.length,c:c.persons.map(p=>p.ad),d}});
  ok(r.a.p===3&&r.a.c===1,'Dolu föyün üstüne boş kart yazılmadı: hane bireyleri ve şirket korundu',r.a);
  ok(r.b===4,'Normal kayıt (yeni hane bireyi) yazılıyor',r.b);
  ok(r.c.length===3&&!r.c.includes('KURGU ANNE'),'Kullanıcının tek tek kişi silmesi engellenmiyor',r.c);
  ok(r.d===true,'Veritabanında kaydı olmayan föy için yeni kart açılabiliyor',r.d);
  /* çöp kutusu: silinen kişi kopyalanır, engellenen kabuk yazımı çöpe bir şey düşürmez, föy başlığında rozet, tek tıkla geri ekleme */
  const t=await p.evaluate(async()=>{const s=await db.doc('research_trash/pR--0').get();const T=s.exists?dcl(s):null;
    await openPortfolio('pR');await new Promise(r=>setTimeout(r,600));S.sel=0;renderCard(true);await new Promise(r=>setTimeout(r,500));const hb=document.querySelector('#cardPane .rt-hb');const o={items:T?T.items.map(x=>x.ad):[],hb:hb&&hb.textContent};
    if(hb){hb.click();await new Promise(r=>setTimeout(r,300));const btn=document.querySelector('.rt-w [data-m^="geri:"]');o.list=(document.querySelector('.rt-w')||{}).textContent;if(btn){btn.click();await new Promise(r=>setTimeout(r,800))}document.querySelectorAll('.modal-bg').forEach(x=>x.remove())}
    const s2=await db.doc('research/pR--0').get();o.after=dcl(s2).persons.map(x=>x.ad);const s3=await db.doc('research_trash/pR--0').get();o.geri=dcl(s3).items.filter(x=>x.geri).length;return o});
  ok(t.items.length===1&&t.items[0]==='KURGU ANNE','Silinen kişinin kopyası çöp kutusuna düştü; engellenen boş kart yazımı çöpe kayıt düşürmedi',t.items);
  ok(/1 kayıt silindi/.test(t.hb||'')&&/KURGU ANNE/.test(t.list||''),'Föy başlığında “🗑 1 kayıt silindi” rozeti ve silinenler listesi',t);
  ok(t.after.includes('KURGU ANNE')&&t.geri===1,'“Geri ekle” ile silinen kişi föye döndü, çöpte geri eklendi olarak işaretlendi',t);
  /* geçici (veritabanından türetilmemiş) kart + otomatik eklenen şirket → üstüne yazılmaz, birleştirilir */
  const g=await p.evaluate(async()=>{const row={i:2,ad:'KURGU ÜÇ',kimlik:'10000000146',sirket:false,m:'',kef:[{ad:'KURGU KEFİL',kimlik:'10000000210'}],x:{}};
    const O={pid:'pR',idx:2,durum:'devam',persons:[newPerson({ad:'KURGU ÜÇ',kimlik:'10000000146',rol:'Borçlu'}),newPerson({ad:'KURGU KEFİL',kimlik:'10000000210',rol:'Kefil'}),newPerson({ad:'KURGU HANE1',rol:'Hane'}),newPerson({ad:'KURGU HANE2',rol:'Hane'})],companies:[],log:[]};
    O.persons[0].src.gib={s:'var',n:'GİB var'};await db.doc('research/pR--2').set(O);
    const F=initResearch(row);F.pid='pR';F.idx=2;delete F._fresh;F.companies.push(newCompany({unvan:'UYAP KURGU A.Ş.'}));await Store.saveResearch(F);
    const s=await db.doc('research/pR--2').get();const R=dcl(s);const t=await db.doc('research_trash/pR--2').get();
    return {p:R.persons.map(x=>x.ad+'/'+x.rol),c:R.companies.map(x=>x.unvan),gib:(R.persons.find(x=>x.rol==='Borçlu').src.gib||{}).s,trash:t.exists?dcl(t).items.length:0}});
  ok(g.p.length===4&&g.p.includes('KURGU HANE1/Hane')&&g.p.includes('KURGU HANE2/Hane')&&g.c.includes('UYAP KURGU A.Ş.')&&g.gib==='var'&&g.trash===0,'Geçici kart (otomatik eklenmiş şirketle) dolu föyün üstüne yazılmadı: hane bireyleri ve GİB sonucu korundu, yeni şirket eklendi, çöpe kayıt düşmedi',g);
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
