/* Güncel veriyle güvenli birleştirme (alan bazlı upsert) — kurgusal veri. node guncel_birlestirme.test.js <app.html>
   A) Toplu içe aktarma, föyü bellekte olmayan bir dosyaya güncel GİB sonucu yazar → mevcut föyün üstüne işlenir, diğer kişi/şirketler kalır.
   B) Eski (bayat) bellek kopyası kaydedilirken başka cihazın/ajanın bu arada eklediği kişi ve sorgu sonuçları silinmez.
   C) Boş kart dolu föyün üstüne yazılmaz.
   D) Toplu “bulunamadı” sonucu dolu GİB / SGK kaydını silmez.
   E) Güncel durum (FAAL → TERK) mevcut kaydın üstüne yazılır.
   F) Kullanıcının bilerek sildiği kişi silinir (çöp kutusuna kopyalanır). */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]||'../out55.html');let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,700):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  const W=ms=>p.waitForTimeout(ms);
  /* kurulum: iki föy veritabanında hazır */
  await p.evaluate(async()=>{const rows=[{i:0,ad:'KURGU BİR',kimlik:'10000000146',sirket:false,m:'',kef:[],x:{}},{i:1,ad:'KURGU İKİ',kimlik:'10000000210',sirket:false,m:'',kef:[],x:{}}];
    await Store.savePortfolio('pG',{name:'Kurgu G',importedAt:'2026-11-01T10:00:00Z',count:2},rows);
    const P0=newPerson({ad:'KURGU BİR',kimlik:'10000000146',rol:'Borçlu'});P0.src.gib={s:'yok',n:'GİB: kayıt yok'};
    const H1=newPerson({ad:'KURGU HANE',kimlik:'10000000306',rol:'Hane',yakinlik:'Eşi'});H1.telefonlar=[{id:'t1',tel:'5550000000',def:true}];
    const C0=newCompany({unvan:'KURGU LTD ŞTİ'});C0.src.mersis={s:'var',n:'MERSİS kayıtlı'};
    await db.doc('research/pG--0').set({pid:'pG',idx:0,durum:'devam',persons:[P0,H1],companies:[C0],log:[],updatedAt:'2026-11-01T10:00:00.000Z'});
    const P1=newPerson({ad:'KURGU İKİ',kimlik:'10000000210',rol:'Borçlu'});P1.src.gib={s:'var',n:'GİB: FAAL'};P1.gibData={vkn:'1234567890',ad:'KURGU İKİ',vd:'KURGU VD',durum:'FAAL'};
    P1.src.sgk={s:'var',n:'SGK işyeri: 1 kayıt'};P1.sgkIs=[{unvan:'KURGU İŞYERİ',sicil:'1'}];
    await db.doc('research/pG--1').set({pid:'pG',idx:1,durum:'devam',persons:[P1],companies:[],log:[],updatedAt:'2026-11-01T10:00:00.000Z'});
    S.portfolios=S.portfolios||[];if(!S.portfolios.some(x=>x.id==='pG'))S.portfolios.push({id:'pG',name:'Kurgu G',count:2});await openPortfolio('pG')});
  await W(900);
  const get=k=>p.evaluate(async k=>{const s=await db.doc('research/'+k).get();return s.exists?dcl(s):null},k);
  const flush=async()=>{await p.evaluate(()=>flushAll());await W(1200)};

  /* A) föy bellekte yokken toplu GİB sonucu (geçici kart) → güncel sonuç föye işlenir, diğerleri korunur */
  await p.evaluate(()=>{S.research.delete(0);const R=getR(0);const P=R.persons.find(x=>x.rol==='Borçlu');P.src.gib={s:'var',n:'GİB: FAAL (toplu)'};P.gibData={vkn:'9999999999',ad:'KURGU BİR',vd:'KURGU VD',durum:'FAAL'};touch(R,true)});
  await flush();let A=await get('pG--0');
  const a0=A&&A.persons.find(x=>x.rol==='Borçlu');
  ok(a0&&a0.src.gib.s==='var'&&(a0.gibData||{}).durum==='FAAL','A: “yok” görünen GİB kaydının üstüne yeni sorgudaki FAAL sonucu işlendi',a0&&{gib:a0.src.gib,gd:a0.gibData});
  ok(A&&A.persons.length===2&&A.persons.some(x=>x.ad==='KURGU HANE'&&(x.telefonlar||[]).length===1)&&A.companies.length===1&&A.companies[0].src.mersis.s==='var','A: hane bireyi, telefonu, şirket ve MERSİS kaydı silinmedi',A&&{p:A.persons.map(x=>x.ad),c:A.companies.map(x=>x.unvan)});
  ok(A&&A.persons.filter(x=>x.rol==='Borçlu').length===1,'A: borçlu ikinci kez eklenmedi (TCKN ile eşleşti)',A&&A.persons.map(x=>x.ad+'/'+x.rol));

  /* B) bayat bellek kopyası: kullanıcı not yazarken başka cihaz/ajan hane bireyi + Google sonucu ekledi */
  await p.evaluate(async()=>{const L=getR(1);L.persons[0].not='yerel not';touch(L,true);
    const s=await db.doc('research/pG--1').get();const O=dcl(s);O.persons.push(newPerson({ad:'KURGU UZAK HANE',rol:'Hane',yakinlik:'Kardeşi'}));O.persons[0].src.google={s:'var',n:'Google: işyeri bulundu'};O.updatedAt=new Date(Date.now()+60000).toISOString();
    await db.doc('research/pG--1').set(O)});
  await W(60);await flush();let B=await get('pG--1');const b0=B&&B.persons.find(x=>x.rol==='Borçlu');
  ok(B&&B.persons.some(x=>x.ad==='KURGU UZAK HANE'),'B: başka cihazın eklediği hane bireyi bayat kopyayla silinmedi',B&&B.persons.map(x=>x.ad));
  ok(b0&&b0.src.google&&b0.src.google.s==='var','B: başka cihazın yazdığı Google sonucu korundu',b0&&b0.src.google);
  ok(b0&&b0.not==='yerel not'&&b0.src.gib.s==='var','B: kullanıcının yerel değişikliği de yazıldı, GİB kaydı korundu',b0&&{not:b0.not,gib:b0.src.gib});

  /* C) boş geçici kart dolu föyün üstüne yazılmaz */
  await p.evaluate(()=>{S.research.delete(1);const R=getR(1);touch(R,true)});await flush();B=await get('pG--1');
  ok(B&&B.persons.length===2&&B.persons[0].src.gib.s==='var'&&(B.persons[0].sgkIs||[]).length===1,'C: boş kart dolu föyü ezmedi',B&&B.persons.map(x=>x.ad));

  /* D) toplu “bulunamadı” dolu GİB ve SGK kaydını silmez */
  await p.evaluate(async()=>{const s=await db.doc('research/pG--1').get();S.research.set(1,dcl(s));const R=getR(1);const P=R.persons.find(x=>x.rol==='Borçlu');
    gbApplyOne({nf:true},{i:1,pid:P.id},true);sgkApplyOne({found:false,tc:'10000000210',rows:[]},{i:1,pid:P.id},true)});
  await flush();B=await get('pG--1');const d0=B&&B.persons.find(x=>x.rol==='Borçlu');
  ok(d0&&d0.src.gib.s==='var'&&(d0.gibData||{}).durum==='FAAL','D: “bulunamadı” satırı FAAL GİB kaydını silmedi',d0&&{gib:d0.src.gib,gd:d0.gibData});
  ok(d0&&d0.src.sgk.s==='var'&&(d0.sgkIs||[]).length===1,'D: “bulunamadı” satırı SGK işyeri kayıtlarını silmedi',d0&&{sgk:d0.src.sgk,is:d0.sgkIs});

  /* E) güncel durum (FAAL → TERK) üstüne yazılır */
  await p.evaluate(()=>{const R=getR(1);const P=R.persons.find(x=>x.rol==='Borçlu');gbApplyOne({durum:'TERK',vkn:'1234567890',gad:'KURGU İKİ',vd:'KURGU VD'},{i:1,pid:P.id},true)});
  await flush();B=await get('pG--1');const e0=B&&B.persons.find(x=>x.rol==='Borçlu');
  ok(e0&&(e0.gibData||{}).durum==='TERK'&&e0.src.gib.s==='var','E: yeni sorgudaki TERK durumu mevcut FAAL kaydının üstüne işlendi',e0&&{gib:e0.src.gib,gd:e0.gibData});
  ok(B&&B.persons.some(x=>x.ad==='KURGU UZAK HANE')&&(e0.sgkIs||[]).length===1,'E: güncellemede diğer kişi ve SGK kayıtları kalmaya devam etti',B&&B.persons.map(x=>x.ad));

  /* F) kullanıcının bilerek sildiği kişi silinir (çöpe kopyalanır) */
  await p.evaluate(()=>{const R=getR(0);R.persons=R.persons.filter(x=>x.ad!=='KURGU HANE');touch(R,true)});await flush();
  A=await get('pG--0');const T=await get('../research_trash/pG--0').catch(()=>null);
  const tr=await p.evaluate(async()=>{const s=await db.doc('research_trash/pG--0').get();return s.exists?dcl(s).items.map(x=>x.ad):[]});
  ok(A&&!A.persons.some(x=>x.ad==='KURGU HANE')&&A.companies.length===1,'F: kullanıcının sildiği hane bireyi silindi, şirket kaldı',A&&A.persons.map(x=>x.ad));
  ok(tr.includes('KURGU HANE'),'F: silinen kişinin kopyası çöp kutusunda',tr);

  /* G) yedekten geri ekleme: yedekteki kart bugün o sıradaki dosyanın borçlusuyla eşleşmiyorsa (portföy temizliği sırayı değiştirmiş) eklenmez */
  const g=await p.evaluate(async()=>{const s0=dcl(await db.doc('research/pG--0').get()),s1=dcl(await db.doc('research/pG--1').get());
    const yabanci={pid:'pG',idx:0,persons:[newPerson({ad:'BAŞKA BORÇLU',kimlik:'10000000390',rol:'Borçlu'}),newPerson({ad:'BAŞKA HANE',rol:'Hane'})],companies:[],log:[]};
    const kendi=JSON.parse(JSON.stringify(s1));kendi.persons.push(newPerson({ad:'YEDEKTEKİ HANE',rol:'Hane',yakinlik:'Annesi'}));
    const B={kind:'tam-yedek-acik',created:Date.now()-864e5,collections:{research:[{id:'pG--0',d:yabanci},{id:'pG--1',d:kendi}]}};
    const L=await ykPlan(B,()=>{});return L.map(x=>x.id)});
  ok(g.length===1&&g[0]==='pG--1','G: yedekten geri eklemede başka borçlunun kartı bugünkü föye karıştırılmadı, doğru föy plana alındı',g);

  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
