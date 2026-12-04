/* Akıllı yapıştır (Sorgulamalar › 📥): tür tanıma, TCKN/VKN ile tüm portföylerde eşleşme, çoklu yapıştırma, aynı kişi tüm föyler,
   kötüleşen sonuç işaretsiz, hiçbir şey silinmez; föyden yapıştırmada “diğer föylere de yaz” (kurgusal). node akilli_yapistir.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,900):''))}};
const GIB=(vkn,ad,vd,du)=>`Vergi Kimlik Numarası\n${vkn}\nAdı Soyadı / Unvanı\n${ad}\nVergi Dairesi\n${vd}\nFaaliyet Durumu\n${du}\n`;
const LEV=(ad,no,vd)=>`Adı Soyadı / Ünvan\n${ad}\nVergi / T.C. Kimlik No\n${no}\nVergi Dairesi\n${vd}\nVergi Türü\nGELİR VERGİSİ\nAna Faaliyet\nTİCARET\nOnay Kodu\nK${no.slice(-4)}\nTablo\nYıl\nBeyan Olunan Matrah\n2025\n100.000,00\n1.000,00`;
const firm=(u,ms,vd)=>`Firma Bilgileri
Unvan
${u}Kuruluş Tarihi 08-03-2006Firma Durumu Aktif
MERSİS No
${ms}VergiDairesi/No
ÖRNEK VERGİ DAİRESİ / ${vd}Ticaret Sicil No / Dosya No
123456
Firma Türü
LİMİTED ŞİRKETTicaret Sicili Müdürlüğü
ANKARA TİCARET SİCİLİ MÜDÜRLÜĞÜŞehir
ANKARA
Toplam Sermaye
1.100.000,00 TLFirma Adres Bilgisi
DENEME MAH. NO:5 ÇANKAYA/ANKARAElektronik Tebligat Adresi
11111-22222-33333
Yetkililer
Adı Soyadı\tYetki\tYetki Şekli\tYetki Süresi\tYetki Bitiş Tarihi
KURGU YETKİLİ\tMüdür\tMünferiden Temsile Yetkilidir.\tAksi Karar Alınıncaya Kadar\t
Ticari Temsilciler/Sınırlı Yetkililer
Firmanın sınırlı yetkilisi bulunmamaktadır.`;
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:950}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  await p.evaluate(async()=>{const row=(i,ad,tc)=>({i,ad,kimlik:tc,sirket:false,m:'',kef:[],x:{},toplam:1});const P=(ad,tc,rol,f)=>{const x=newPerson({ad,kimlik:tc,rol});if(f)f(x);return x};
    await Store.savePortfolio('pA',{name:'Kurgu A',count:2},[row(0,'AHMET KURGU','10000000146'),row(1,'BEYZA KURGU','10000000210')]);
    await Store.savePortfolio('pB',{name:'Kurgu B',count:1},[row(0,'CEMİL KURGU','10000000358')]);
    /* AYŞE (10000000420) üç föyde: pA#0 hane, pA#1 kefil (GİB FAAL), pB#0 hane */
    await db.doc('research/pA--0').set({pid:'pA',idx:0,durum:'devam',log:[],companies:[],persons:[P('AHMET KURGU','10000000146','Borçlu'),P('AYŞE KURGU','10000000420','Hane',x=>{x.src.gib={s:'yok',n:'eski sorgu',t:1}})]});
    await db.doc('research/pA--1').set({pid:'pA',idx:1,durum:'devam',log:[],companies:[],persons:[P('BEYZA KURGU','10000000210','Borçlu'),P('AYŞE KURGU','10000000420','Kefil',x=>{x.gibData={vkn:'4444444444',vd:'VD',durum:'FAAL'};x.src.gib={s:'var',n:'Faaliyet: FAAL',t:2}})]});
    await db.doc('research/pB--0').set({pid:'pB',idx:0,durum:'devam',log:[],companies:[],persons:[P('CEMİL KURGU','10000000358','Borçlu'),P('AYŞE KURGU','10000000420','Hane')]});
    S.portfolios=[{id:'pA',name:'Kurgu A',count:2},{id:'pB',name:'Kurgu B',count:1}];await openPortfolio('pA')});
  await p.waitForTimeout(3000);await p.evaluate(()=>{S.hzTab='ap';showScreen('hizli')});await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!!document.querySelector('[data-hz-tab="ap"].on')&&!!document.getElementById('apTx')),'Sorgulamalar’da “📥 Akıllı yapıştır” sekmesi açıldı');
  /* 1) çoklu GİB: AYŞE potansiyel (pA#0 yok → pot ✓, pA#1 FAAL → pot kötüleşme ✗, pB#0 boş ✓) + CEMİL FAAL */
  await p.fill('#apTx',GIB('10000000420','AYŞE KURGU','KADIKÖY','POTANSİYEL')+'\n'+GIB('10000000358','CEMİL KURGU','ÜSKÜDAR','FAAL'));
  await p.click('[data-ap="read"]');await p.waitForTimeout(1200);
  let r=await p.evaluate(()=>({ty:AP.plan.ty,n:AP.plan.items.length,T:AP.plan.items.map(it=>it.T.map(t=>t.pid+'#'+t.idx+':'+(t.on?'✓':'✗')+(t.worse?'(kötü)':'')))}));
  ok(r.ty==='gib'&&r.n===2,'Tür GİB olarak tanındı, iki kişinin sonucu ayrı bloklara bölündü (çoklu yapıştırma)',r);
  const ay=r.T[0]||[];ok(ay.length===3&&ay.includes('pA#0:✓')&&ay.includes('pB#0:✓')&&ay.includes('pA#1:✗(kötü)'),'Aynı kişi 3 föyde bulundu; FAAL olan föyde kötüleşme işaretsiz geldi',r);
  await p.screenshot({path:path.join(__dirname,'_ap.png')});
  ok(await p.evaluate(()=>/3 föyde var/.test(document.getElementById('apRes').innerText)),'Önizlemede “3 föyde var” görünüyor');
  await p.click('[data-ap="save"]');await p.waitForTimeout(2000);await p.evaluate(()=>flushAll());await p.waitForTimeout(1500);
  r=await p.evaluate(async()=>{const g=async k=>dcl(await db.doc('research/'+k).get());const a0=await g('pA--0'),a1=await g('pA--1'),b0=await g('pB--0');const f=(R,n)=>R.persons.find(x=>x.ad===n);
    return {a0:[f(a0,'AYŞE KURGU').src.gib.s,(f(a0,'AYŞE KURGU').gibData||{}).durum,f(a0,'AYŞE KURGU').src.gib.n,(f(a0,'AYŞE KURGU').sorguGecmis||[]).length],a1:(f(a1,'AYŞE KURGU').gibData||{}).durum,
      b0:[(f(b0,'AYŞE KURGU').gibData||{}).durum,(f(b0,'CEMİL KURGU').gibData||{}).durum],np:[a0.persons.length,a1.persons.length,b0.persons.length]}});
  ok(r.a0[0]==='var'&&r.a0[1]==='POTANSİYEL'&&/önceki sonuç: Yok/.test(r.a0[2])&&r.a0[3]>=1,'Açık portföydeki föy: yok → POTANSİYEL, önceki sonuç notta ve sorgu geçmişinde',r);
  ok(r.b0[0]==='POTANSİYEL'&&r.b0[1]==='FAAL','Diğer portföydeki föye de yazıldı (açmadan); CEMİL FAAL',r);
  ok(r.a1==='FAAL','İşaretsiz (kötüleşen) föyde FAAL korundu',r);ok(JSON.stringify(r.np)==='[2,2,2]','Hiçbir kişi silinmedi',r);
  /* 2) levha: TCKN ile */
  await p.evaluate(()=>{AP.txt='';AP.plan=null;apRender()});await p.fill('#apTx',LEV('BEYZA KURGU','10000000210','KADIKÖY'));await p.click('[data-ap="read"]');await p.waitForTimeout(1200);
  r=await p.evaluate(()=>({ty:AP.plan.ty,T:AP.plan.items.map(it=>it.T.map(t=>t.pid+'#'+t.idx+':'+(t.on?'✓':'✗')))}));ok(r.ty==='levha'&&JSON.stringify(r.T)==='[["pA#1:✓"]]','Levha tanındı, TCKN ile doğru föydeki kişi bulundu',r);
  await p.click('[data-ap="save"]');await p.waitForTimeout(1500);r=await p.evaluate(()=>{const R=S.research.get(1);const x=R.persons.find(q=>q.ad==='BEYZA KURGU');return [(x.levhalar||[]).length,x.src.levha.s]});
  ok(r[0]===1&&r[1]==='var','Levha kaydedildi',r);
  /* 3) tanınmayan metin */
  await p.evaluate(()=>{AP.txt='';AP.plan=null;apRender()});await p.fill('#apTx','merhaba dünya');await p.click('[data-ap="read"]');await p.waitForTimeout(500);
  ok(await p.evaluate(()=>/tanınamadı/.test(document.getElementById('apRes').innerText)),'Tanınmayan metinde uyarı, hiçbir şey yazılmadı');
  /* 4) föyden GİB yapıştırma → “diğer föylere de yaz” */
  await p.evaluate(()=>{showScreen('dosyalar');select(1)});await p.waitForTimeout(300);
  await p.evaluate(()=>{const R=cur();const e=R.persons.find(x=>x.ad==='BEYZA KURGU');window.__x=importGib(`Vergi Kimlik Numarası\n5555555555\nAdı Soyadı / Unvanı\nBEYZA KURGU\nVergi Dairesi\nBEŞİKTAŞ\nFaaliyet Durumu\nFAAL\n`,e.id)});
  await p.waitForTimeout(2500);ok(await p.evaluate(()=>!/başka föylerde/.test((document.querySelector('.modal h3')||{}).textContent||'')),'Kişi başka föyde yoksa soru çıkmadı');
  await p.evaluate(()=>{const R=cur();const e=R.persons.find(x=>x.ad==='AYŞE KURGU');importGib(`Vergi Kimlik Numarası\n4444444444\nAdı Soyadı / Unvanı\nAYŞE KURGU\nVergi Dairesi\nVD\nFaaliyet Durumu\nTERK\n`,e.id)});
  await p.waitForTimeout(2500);r=await p.evaluate(()=>({h:(document.querySelector('.modal h3')||{}).textContent||'',n:document.querySelectorAll('.modal [data-apo]').length,c:[...document.querySelectorAll('.modal [data-apo]')].map(c=>c.checked)}));
  ok(/başka föylerde/.test(r.h)&&r.n===2,'Föyden GİB yapıştırınca: aynı kişinin diğer 2 föyü soruldu',r);
  await p.click('.modal [data-m="ok"]');await p.waitForTimeout(2500);
  r=await p.evaluate(async()=>{const g=async k=>dcl(await db.doc('research/'+k).get());const b0=await g('pB--0');return (b0.persons.find(x=>x.ad==='AYŞE KURGU').gibData||{}).durum});
  ok(r==='TERK','Seçili diğer föye de yazıldı (POTANSİYEL → TERK)',r);
  /* 5) SGK yetkili tablosu: Yetkili TC ile */
  await p.evaluate(()=>{showScreen('hizli');S.hzTab='ap';AP.txt='';AP.plan=null;renderHizli()});await p.waitForTimeout(200);
  await p.fill('#apTx','İşyeri ID\tİşyeri Ünvanı\tSGK Sicil No\tYetki Türü\tYetkili Durumu\tYetkili Ad Soyad\tYetkili TC\tİşe Giriş Tarihi\n123\tKURGU İŞYERİ LTD\t123456789012345678\tİşveren Vekili\tAktif\tCEMİL KURGU\t10000000358\t01.01.2020');
  await p.click('[data-ap="read"]');await p.waitForTimeout(1200);r=await p.evaluate(()=>({ty:AP.plan.ty,T:AP.plan.items.map(it=>it.T.map(t=>t.pid+'#'+t.idx+':'+(t.on?'✓':'✗')))}));
  ok(r.ty==='sgk'&&JSON.stringify(r.T)==='[["pB#0:✓"]]','SGK yetkili tablosu tanındı, Yetkili TC ile diğer portföydeki kişi bulundu',r);
  await p.click('[data-ap="save"]');await p.waitForTimeout(2000);
  r=await p.evaluate(async()=>{const b0=dcl(await db.doc('research/pB--0').get());const x=b0.persons.find(q=>q.ad==='CEMİL KURGU');return [(x.sgkYet||[]).length,(x.src.sgkyet||{}).s]});ok(r[0]===1&&r[1]==='var','SGK yetkili işyeri kaydedildi',r);
  /* 6) MERSİS firma: şirket föyde yok → Yetkililer’deki kişinin altına şirket eklenir */
  await p.evaluate(async()=>{const R=getR(0);R.persons.push(newPerson({ad:'KURGU YETKİLİ',kimlik:'10000000594',rol:'Hane'}));touch(R,true)});await p.waitForTimeout(1200);
  await p.evaluate(()=>{AP.txt='';AP.plan=null;renderHizli()});await p.fill('#apTx',firm('KURGU MERSİS LİMİTED ŞİRKETİ','0123456789000015','1234567890'));await p.click('[data-ap="read"]');await p.waitForTimeout(1200);
  r=await p.evaluate(()=>({ty:AP.plan.ty,T:AP.plan.items.map(it=>it.T.map(t=>t.pid+'#'+t.idx+':'+t.ad+':'+(t.on?'✓':'✗')))}));
  ok(r.ty==='mersis'&&JSON.stringify(r.T)==='[["pA#0:KURGU YETKİLİ:✓"]]','MERSİS firma tanındı; föyde olmayan şirket Yetkililer’deki kişiyle eşleşti',r);
  const nc0=await p.evaluate(()=>getR(0).companies.length);await p.click('[data-ap="save"]');await p.waitForTimeout(1500);
  r=await p.evaluate(()=>{const R=getR(0);const c=R.companies.find(x=>/KURGU MERSİS/.test(x.unvan||''));const k=R.persons.find(x=>x.ad==='KURGU YETKİLİ');return {n:R.companies.length,c:c&&{ms:c.mersis,kk:c.kaynakKisi===k.id},s:(k.src.mersis||{}).s}});
  ok(r.n===nc0+1&&r.c&&r.c.kk&&r.s==='var','Şirket MERSİS bilgileriyle kişinin altına eklendi, kişinin MERSİS sonucu “var”',r);
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
