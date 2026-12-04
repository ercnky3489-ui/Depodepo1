/* Veri koruması · 10 kabul testi (kurgusal veri). node veri_koruma_10.test.js <app.html>
   Sahte veritabanı sayfa içinde tutulur; TEST 7/9 “yeniden açma”, veritabanı içeriği yeni bir sayfaya aynen aktarılarak sınanır. */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]||'../out55.html');let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,700):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const url='http://127.0.0.1:'+srv.address().port+'/';const b=await chromium.launch();const errs=[];
  const open=async seed=>{const p=await b.newPage({viewport:{width:1300,height:900}});p.on('pageerror',e=>errs.push(e.message));await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());
    await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
    if(seed)await p.addInitScript(s=>{for(const [k,v] of s)window.__fakeDb.store.set(k,v)},seed);await p.goto(url);await p.waitForTimeout(1500);return p};
  let p=await open();const W=ms=>p.waitForTimeout(ms);
  const get=k=>p.evaluate(async k=>{const s=await db.doc(k).get();return s.exists?dcl(s):null},k);
  const flush=async()=>{await p.evaluate(()=>flushAll());await W(1200)};
  const cntRes=pid=>p.evaluate(pid=>[...window.__fakeDb.store.keys()].filter(k=>k.startsWith('research/'+pid+'--')).length,pid);

  /* kurulum: 100 dosyalık portföy, her föyde borçlu + 2 hane; 0. föyde şirket */
  await p.evaluate(async()=>{const rows=[];for(let i=0;i<110;i++)rows.push({i,ad:'KURGU '+i,kimlik:String(20000000000+i*7),sirket:false,m:'',kef:[],x:{}});
    await Store.savePortfolio('pT',{name:'Kurgu T',importedAt:'2026-11-01T10:00:00Z',count:110},rows);
    for(let i=0;i<100;i++){const P=newPerson({ad:'KURGU '+i,kimlik:String(20000000000+i*7),rol:'Borçlu'});P.src.gib={s:'yok',n:'GİB: bilinmiyor (01.11.2026)'};
      const H=[1,2,3].map(k=>newPerson({ad:'KURGU HANE '+i+'-'+k,rol:'Hane',yakinlik:'Yakını '+k}));const C=i===0?[newCompany({unvan:'KURGU A.Ş.',vkn:'1111111111'})]:[];
      await db.doc('research/pT--'+i).set({pid:'pT',idx:i,durum:'devam',persons:[P,...H],companies:C,log:[],updatedAt:'2026-11-01T10:00:00.000Z'})}
    S.portfolios=S.portfolios||[];if(!S.portfolios.some(x=>x.id==='pT'))S.portfolios.push({id:'pT',name:'Kurgu T',count:110});await openPortfolio('pT')});
  await W(1500);
  /* uygulamanın açılıştaki kendi arka plan yazımları (otomatik “yok”, ajan turu) bitene kadar bekle: depo 1,5 sn değişmeyince */
  await p.evaluate(async()=>{const snap=()=>JSON.stringify([...window.__fakeDb.store].filter(([k])=>k.startsWith('research/pT--')));let last=snap(),still=0;
    for(let t=0;t<40&&still<3;t++){await new Promise(z=>setTimeout(z,500));const now=snap();if(now===last&&!timers.size)still++;else{still=0;last=now}}});
  const before=await p.evaluate(()=>{const o={};for(const [k,v] of window.__fakeDb.store)if(k.startsWith('research/pT--'))o[k]=JSON.stringify(v);return o});

  /* TEST 1: 100 kayıt varken 10 yeni kayıt → 110, eskiler değişmez */
  await p.evaluate(async()=>{for(let i=100;i<110;i++){const R=initResearch(S.debtors[i]);R.pid='pT';R.idx=i;delete R._fresh;R.persons[0].not='yeni';await Store.saveResearch(R)}});await W(300);
  const after1=await p.evaluate(()=>{const o={};for(const [k,v] of window.__fakeDb.store)if(k.startsWith('research/pT--'))o[k]=JSON.stringify(v);return o});
  ok(Object.keys(after1).length===110&&Object.keys(before).every(k=>after1[k]===before[k]),'TEST 1: 100 kayıt + 10 yeni = 110; mevcut 100 kayıt hiç değişmedi',Object.keys(after1).length);

  /* TEST 2: GİB güncelle (bilinmiyor → FAAL); geçmiş tutulur, diğer kişiler ve ilişkiler korunur */
  await p.evaluate(()=>{const R=getR(5);const P=R.persons.find(x=>x.rol==='Borçlu');gbApplyOne({durum:'FAAL',vkn:'5555555555',gad:P.ad,vd:'KURGU VD'},{i:5,pid:P.id},true)});await flush();
  let R5=await get('research/pT--5');const p5=R5.persons.find(x=>x.rol==='Borçlu');
  ok(p5.src.gib.s==='var'&&(p5.gibData||{}).durum==='FAAL','TEST 2: GİB faaliyet durumu FAAL olarak güncellendi',p5.src.gib);
  ok((p5.sorguGecmis||[]).some(h=>h.k==='gib'&&/bilinmiyor/.test(h.eski.n)),'TEST 2: önceki GİB sonucu sorgu geçmişinde',p5.sorguGecmis);
  ok(R5.persons.filter(x=>x.rol==='Hane').length===3,'TEST 2: hane bireyleri korundu',R5.persons.map(x=>x.ad));

  /* TEST 3: aynı kişiye 3 Google araştırması → son sonuç güncel, öncekiler geçmişte */
  for(const n of ['Google 1: işyeri sitesi','Google 2: sosyal medya profili','Google 3: ticari ilan']){await p.evaluate(n=>{const R=getR(6);const P=R.persons.find(x=>x.rol==='Borçlu');P.src.google={s:'var',n};touch(R,true)},n);await flush()}
  const R6=await get('research/pT--6');const p6=R6.persons.find(x=>x.rol==='Borçlu');const gh=(p6.sorguGecmis||[]).filter(h=>h.k==='google').map(h=>h.eski.n);
  ok(p6.src.google.n==='Google 3: ticari ilan'&&gh.includes('Google 1: işyeri sitesi')&&gh.includes('Google 2: sosyal medya profili'),'TEST 3: 3 Google araştırması: güncel + 2 eski sonuç geçmişte',{g:p6.src.google,gh});

  /* TEST 4: aynı şirkete yeni MERSİS sorgusu → geçmiş korunur, şirket kimliği değişmez */
  const cid=await p.evaluate(()=>getR(0).companies[0].id);
  await p.evaluate(()=>{const C=getR(0).companies[0];C.src.mersis={s:'var',n:'MERSİS 1: tescilli'};touch(getR(0),true)});await flush();
  await p.evaluate(()=>{const C=getR(0).companies[0];C.src.mersis={s:'var',n:'MERSİS 2: adres değişikliği'};touch(getR(0),true)});await flush();
  const R0=await get('research/pT--0');const c0=R0.companies[0];
  ok(R0.companies.length===1&&c0.id===cid&&c0.src.mersis.n==='MERSİS 2: adres değişikliği'&&(c0.sorguGecmis||[]).some(h=>h.k==='mersis'&&h.eski.n==='MERSİS 1: tescilli'),'TEST 4: yeni MERSİS sonucu işlendi, eski sonuç geçmişte, şirket kimliği aynı',c0);

  /* TEST 5: 100 kişilik Excel → yeni portföy; mevcut portföy ve araştırmaları değişmez */
  const snap5=await p.evaluate(()=>{const o={};for(const [k,v] of window.__fakeDb.store)if(k.startsWith('research/pT--'))o[k]=JSON.stringify(v);return o});
  await p.evaluate(async()=>{const rows=[];for(let i=0;i<100;i++)rows.push({i,ad:'KURGU '+i,kimlik:String(20000000000+i*7),sirket:false,m:'',kef:[],x:{}});await Store.savePortfolio('pX',{name:'Kurgu X',importedAt:new Date().toISOString(),count:100},rows)});await W(300);
  const after5=await p.evaluate(()=>{const o={};for(const [k,v] of window.__fakeDb.store)if(k.startsWith('research/pT--'))o[k]=JSON.stringify(v);return o});
  ok(Object.keys(after5).length===110&&Object.keys(snap5).every(k=>after5[k]===snap5[k])&&(await get('portfolios/pT')).count===110,'TEST 5: 100 kişilik Excel içe aktarıldı; mevcut 110 föy ve portföy aynen duruyor');

  /* TEST 6: borçlunun bilgisini güncelle → hane bireyleri değişmez */
  const h6=JSON.stringify((await get('research/pT--7')).persons.filter(x=>x.rol==='Hane'));
  await p.evaluate(()=>{const R=getR(7);const P=R.persons.find(x=>x.rol==='Borçlu');P.adres='KURGU MAH. 1';P.tel='5550001111';touch(R,true)});await flush();
  const R7=await get('research/pT--7');
  /* anlamlı içerik: uygulamanın kendi normalleştirmesi (_sig/t imzası, boş sorgu alanı ekleme) yok sayılır */
  const norm=L=>JSON.stringify(L,(k,v)=>k==='_sig'||k==='t'?undefined:(k==='src'&&v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([,x])=>x&&(x.s||String(x.n||'').trim()))):v));
  ok(R7.persons.find(x=>x.rol==='Borçlu').adres==='KURGU MAH. 1'&&norm(R7.persons.filter(x=>x.rol==='Hane'))===norm(JSON.parse(h6)),'TEST 6: borçlu güncellendi, 3 hane bireyinin içeriği aynı',[norm(JSON.parse(h6)).slice(0,300),norm(R7.persons.filter(x=>x.rol==='Hane')).slice(0,300)]);

  /* TEST 8: iki ajan aynı föye eş zamanlı yazar (ikisi de aynı sürümden) → ikisinin sonucu da kalır */
  await p.evaluate(async()=>{const s=await db.doc('research/pT--8').get();const A=dcl(s),B=dcl(s);
    A.persons[0].src.google={s:'var',n:'Google ajanı bulgusu'};B.persons[1].src.mersis={s:'var',n:'MERSİS ajanı bulgusu'};
    await Promise.all([Store.saveResearch(A),Store.saveResearch(B)])});await W(300);
  const R8=await get('research/pT--8');
  ok(R8.persons[0].src.google.s==='var'&&R8.persons[1].src.mersis.s==='var'&&R8.persons.length===4,'TEST 8: Google ve MERSİS ajanlarının eş zamanlı yazımları birbirini ezmedi',[R8.persons[0].src.google,R8.persons[1].src.mersis]);

  /* TEST 10: yanlışlıkla toplu silme (föydeki 3 hane bireyini birden çıkar) → engellenir */
  await p.evaluate(()=>{const R=getR(9);R.persons=R.persons.filter(x=>x.rol!=='Hane');touch(R,true)});await flush();
  const R9=await get('research/pT--9');const aud=await p.evaluate(()=>JSON.stringify(AG.auditQ||[])+JSON.stringify([...window.__fakeDb.store.entries()].filter(([k])=>k.startsWith('ag/audit')).map(([,v])=>v)));
  ok(R9.persons.filter(x=>x.rol==='Hane').length===3,'TEST 10: toplu silme girişimi engellendi, 3 hane bireyi yerinde',R9.persons.map(x=>x.ad));
  ok(/toplu silme engellendi/.test(aud),'TEST 10: Veri koruması denetim kaydına “toplu silme engellendi” yazdı');

  /* TEST 7: portföyden çık-gir (ekran geçişi) → bütün föyler veritabanıyla aynı */
  await p.evaluate(async()=>{await openPortfolio('pX');await new Promise(r=>setTimeout(r,500));await openPortfolio('pT')});await W(1500);
  const v7=await p.evaluate(async()=>{let same=0,n=0;for(let i=0;i<110;i++){const s=await db.doc('research/pT--'+i).get();if(!s.exists)continue;n++;const L=S.research.get(i);if(L&&JSON.stringify(L.persons.map(x=>x.id))===JSON.stringify(dcl(s).persons.map(x=>x.id)))same++}return {same,n}});
  ok(v7.n===110&&v7.same===110,'TEST 7: portföyden çıkıp girince 110 föyün tamamı ekranda veritabanıyla aynı',v7);

  /* TEST 9: uygulamayı kapat-aç → aynı veritabanıyla yeni sayfa; kayıtlar erişilebilir */
  const dump=await p.evaluate(()=>[...window.__fakeDb.store.entries()]);await p.close();
  p=await open(dump);
  const v9=await p.evaluate(async()=>{S.portfolios=S.portfolios||[];if(!S.portfolios.some(x=>x.id==='pT'))S.portfolios.push({id:'pT',name:'Kurgu T',count:110});await openPortfolio('pT');await new Promise(r=>setTimeout(r,1500));
    const R5=S.research.get(5),R0=S.research.get(0);return {n:S.research.size,gib:R5&&R5.persons.find(x=>x.rol==='Borçlu').src.gib.s,mersis:R0&&R0.companies[0].src.mersis.n,hist:R5&&(R5.persons.find(x=>x.rol==='Borçlu').sorguGecmis||[]).length}});
  ok(v9.n===110&&v9.gib==='var'&&v9.mersis==='MERSİS 2: adres değişikliği'&&v9.hist>0,'TEST 9: kapat-aç sonrası 110 föy, güncel sonuçlar ve sorgu geçmişi erişilebilir',v9);

  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
