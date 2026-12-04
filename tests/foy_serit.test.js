/* Föy kontrol şeridi: kişi/şirket kartlarında kaynak rozetleri, “levha gerekli” kuralı, şirket levhası x/y, tıklayınca doğru pencere (kurgusal). node foy_serit.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,800):''))}};
const LEV=(ad,no,vd)=>`Adı Soyadı / Ünvan\n${ad}\nVergi / T.C. Kimlik No\n${no}\nVergi Dairesi\n${vd}\nVergi Türü\nKURUMLAR VERGİSİ\nAna Faaliyet\nİNŞAAT\nTablo\nYıl\nBeyan Olunan Matrah\n2024\n500.000,00\n1.000,00`;
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  await p.evaluate(async()=>{await Store.savePortfolio('pF',{name:'F',count:1},[{i:0,ad:'AHMET KURGU',kimlik:'10000000146',sirket:false,m:'',kef:[],x:{},toplam:1}]);
    const A=newPerson({ad:'AHMET KURGU',kimlik:'10000000146',rol:'Borçlu'});A.gibData={vkn:'1111111111',vd:'VD',durum:'FAAL'};A.src.gib={s:'var',n:'Faaliyet: FAAL'};
    const B=newPerson({ad:'BEYZA KURGU',kimlik:'10000000210',rol:'Hane'});B.src.gib={s:'yok',n:'kayıt yok'};
    const C=newPerson({ad:'CEMİL KURGU',kimlik:'10000000358',rol:'Kefil'});C.sgkYet=[{unvan:'LEVHALI KURGU LTD',tur:'Yetkili',durum:'Aktif',sicil:'1'},{unvan:'LEVHASIZ KURGU A.Ş.',tur:'Yetkili',durum:'Aktif',sicil:'2'}];C.src.sgkyet={s:'var',n:'2 işyeri',t:Date.now()};
    const K=newCompany({unvan:'LEVHALI KURGU LTD',kaynakKisi:C.id,iliski:'SGK yetkili işyeri'});K.levhalar=[{id:'l1',vd:'X',vergiTuru:'KURUMLAR',yillar:[]}];K.src.levha={s:'var',n:''};
    await db.doc('research/pF--0').set({pid:'pF',idx:0,durum:'devam',log:[],persons:[A,B,C],companies:[K]});
    S.portfolios=[{id:'pF',name:'F',count:1}];await openPortfolio('pF')});
  await p.waitForTimeout(3000);await p.evaluate(()=>{showScreen('dosyalar');select(0);S.tab='kisi';renderCard(true)});await p.waitForTimeout(500);
  const strips=await p.evaluate(()=>[...document.querySelectorAll('article.ent .fs-strip')].map(s=>({who:s.closest('article').querySelector('.ent-title').textContent.trim(),c:[...s.querySelectorAll('.fs-c')].map(c=>c.className.replace('fs-c ','')+':'+c.textContent.replace(/\s+/g,' ').trim()),n:(s.querySelector('.fs-n,.fs-ok')||{}).textContent})));
  const g=n=>strips.find(s=>s.who===n)||{c:[]};
  ok(strips.length>=3,'Kişi kartlarında kontrol şeridi var',strips.map(s=>s.who));
  ok(g('AHMET KURGU').c.some(x=>/^need:⏳ Levha gerekli.*GİB faal/.test(x)),'GİB faal kişide “Levha gerekli (GİB faal)”',g('AHMET KURGU'));
  ok(g('AHMET KURGU').c.some(x=>/^ok:✓ GİB · Faal/.test(x)),'GİB faal rozeti yeşil',g('AHMET KURGU'));
  ok(g('BEYZA KURGU').c.some(x=>/^ok:✓ Levha · Yok \(otomatik\)/.test(x))&&!g('BEYZA KURGU').c.some(x=>/Levha gerekli/.test(x)),'GİB yok kişide levha “Yok (otomatik)”, levha gerekli değil',g('BEYZA KURGU'));
  ok(g('CEMİL KURGU').c.some(x=>/Şirket levhası 1\/2/.test(x)),'SGK yetkili işyerleri için “Şirket levhası 1/2”',g('CEMİL KURGU'));
  ok(g('CEMİL KURGU').c.some(x=>/^need:⏳ Levha gerekli.*SGK yetkili/.test(x)),'SGK yetkili kişide kendi levhası da gerekli',g('CEMİL KURGU'));
  await p.screenshot({path:path.join(__dirname,'_fs.png')});
  /* tıklama: AHMET levha → levha yapıştırma penceresi */
  await p.evaluate(()=>{const s=[...document.querySelectorAll('article.ent .fs-strip')].find(s=>/AHMET/.test(s.closest('article').innerText));[...s.querySelectorAll('.fs-c')].find(c=>/Levha gerekli/.test(c.textContent)).click()});await p.waitForTimeout(300);
  ok(await p.evaluate(()=>/Vergi levhası yapıştır/.test((document.querySelector('.modal h3')||{}).textContent||'')),'“Levha gerekli” rozetine tıklayınca levha penceresi açıldı');
  await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
  /* tıklama: CEMİL şirket levhası (şirket kaydı yok) → yapıştırılan şirket levhası şirkete gider */
  await p.evaluate(()=>{const s=[...document.querySelectorAll('article.ent .fs-strip')].find(s=>/CEMİL/.test(s.closest('article').innerText));[...s.querySelectorAll('.fs-c')].find(c=>/Şirket levhası/.test(c.textContent)).click()});await p.waitForTimeout(400);
  ok(await p.evaluate(()=>!!document.querySelector('#lvpTx')),'Şirket levhası rozeti levha penceresini açtı');
  await p.fill('#lvpTx',LEV('LEVHASIZ KURGU A.Ş.','2222222222','KADIKÖY'));await p.click('.modal [data-m="ok"]');await p.waitForTimeout(800);
  const r=await p.evaluate(()=>{const R=cur();const c=R.companies.find(x=>/LEVHASIZ/.test(x.unvan||''));const C=R.persons.find(x=>x.ad==='CEMİL KURGU');return {c:c&&(c.levhalar||[]).length,pl:(C.levhalar||[]).length,np:R.persons.length,nc:R.companies.length,
    strip:[...document.querySelectorAll('article.ent .fs-strip')].map(s=>s.innerText).find(t=>/Şirket levhası/.test(t))}});
  ok(r.c===1&&r.pl===0&&r.np===3&&r.nc===2,'Şirket levhası şirkete yazıldı (kişiye değil), kimse silinmedi',r);
  ok(/Şirket levhası 2\/2/.test(r.strip||''),'Şerit güncellendi: Şirket levhası 2/2',r.strip);
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
