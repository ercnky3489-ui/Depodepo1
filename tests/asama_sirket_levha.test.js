/* Aşamalar › MERSİS › “Şirket levhaları”: Bakılacak şirketler şirket adına göre A → Z; diğer listeler borçlu adına göre; “Şahıs levhaları” sekmesi yok (kurgusal).
   node asama_sirket_levha.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,500):''))}};
const LEV=(ad,no,vd)=>`Adı Soyadı / Ünvan
${ad}
Vergi / T.C. Kimlik No
${no}
Vergi Dairesi
${vd}
Vergi Türü
KURUMLAR VERGİSİ
Ana Faaliyet
İNŞAAT
Tablo
Yıl
Beyan Olunan Matrah
2024
500.000,00
1.000,00`;
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  /* borçlu sırası A,B,C — şirket sırası ters: ZEYTİN, MAVİ, ÇINAR */
  const D=[['AHMET KURGU','ZEYTİN KURGU LTD ŞTİ'],['BURAK KURGU','MAVİ KURGU A.Ş.'],['CEMİL KURGU','ÇINAR KURGU LTD ŞTİ']];
  await p.evaluate(async D=>{const rows=D.map(([ad],i)=>({i,ad,kimlik:'1000000000'+i,sirket:false,m:'',kef:[],x:{},toplam:1}));await Store.savePortfolio('pM',{name:'M',count:rows.length},rows);
    for(let i=0;i<D.length;i++){const P=newPerson({ad:D[i][0],kimlik:'1000000000'+i,rol:'Borçlu'});P.src.mersis={s:'var',n:'MERSİS: '+D[i][1],t:Date.now()};
      P.src.gib={s:'var',n:'Faaliyet: FAAL'};P.gibData={vkn:'11111111'+i+i,vd:'KURGU VD',durum:'FAAL'};
      const C=newCompany({unvan:D[i][1],kaynakKisi:P.id,iliski:'Borçlunun ortak/yetkili olduğu şirket'});C.mersis='012345678900001'+i;C.mersisQ='var';C.mfAt=Date.now();C.src.mersis={s:'var',n:'x'};
      await db.doc('research/pM--'+i).set({pid:'pM',idx:i,durum:'devam',persons:[P],companies:[C],log:[]})}
    S.portfolios.push({id:'pM',name:'M',count:D.length});await openPortfolio('pM')},D);
  await p.waitForTimeout(3000);await p.evaluate(()=>{showScreen('asama');S.asSort='az';S.asK='me';S.asView='levha';renderAsama()});await p.waitForTimeout(400);
  ok(await p.evaluate(()=>!document.querySelector('[data-asv="levhap"]')),'“Şahıs levhaları” sekmesi kaldırıldı');
  ok(await p.evaluate(()=>!!document.querySelector('[data-asv="levha"].on')),'“Şirket levhaları” açık');
  const todo=await p.evaluate(()=>{const c=document.querySelector('#asamaScreen .lv-col');return [...c.querySelectorAll('.me-co b')].map(x=>x.textContent.trim())});
  const exp=['ÇINAR KURGU LTD ŞTİ','MAVİ KURGU A.Ş.','ZEYTİN KURGU LTD ŞTİ'];
  ok(JSON.stringify(todo)===JSON.stringify(exp),'Bakılacak şirketler şirket adına göre A → Z',todo);
  await p.evaluate(()=>{S.asSort='za';renderAsama()});await p.waitForTimeout(200);
  const todoZ=await p.evaluate(()=>[...document.querySelector('#asamaScreen .lv-col').querySelectorAll('.me-co b')].map(x=>x.textContent.trim()));
  ok(JSON.stringify(todoZ)===JSON.stringify(exp.slice().reverse()),'Z → A seçilince şirket adına göre ters',todoZ);
  await p.evaluate(()=>{S.asSort='az';S.asK='faal';S.asView='tablo';renderAsama()});await p.waitForTimeout(200);
  const faal=await p.evaluate(()=>[...document.querySelectorAll('#asamaScreen .as-t tbody tr td:first-child b')].map(x=>x.textContent));
  ok(JSON.stringify(faal)===JSON.stringify(['AHMET KURGU','BURAK KURGU','CEMİL KURGU']),'Diğer aşamalar (GİB faal) borçlu adına göre A → Z',faal);
  await p.evaluate(()=>{S.asK='me';S.asView='tablo';renderAsama()});await p.waitForTimeout(200);
  const meT=await p.evaluate(()=>[...document.querySelectorAll('#asamaScreen .as-t tbody tr td:first-child b')].map(x=>x.textContent));
  ok(JSON.stringify(meT)===JSON.stringify(['AHMET KURGU','BURAK KURGU','CEMİL KURGU']),'MERSİS tablo görünümü borçlu adına göre (değişmedi)',meT);
  /* SGK yetkili › Levha panosu: solda SGK yetkili işyerleri önce; MERSİS şirketleri silinmeden “ilgili MERSİS kaydı” olarak altta */
  await p.evaluate(()=>{const R=S.research.get(0);R.persons[0].sgkYet=[{unvan:'YETKİLİ KURGU İŞYERİ LTD',tur:'Yetkili',durum:'Aktif',sicil:'1'},{unvan:'İKİNCİ YETKİLİ KURGU A.Ş.',tur:'Yetkili',durum:'Pasif',sicil:'2'}];R.persons[0].src.sgkyet={s:'var',n:'x',t:Date.now()};touch(R,true);S.asK='yt';S.asView='levha';renderAsama()});await p.waitForTimeout(300);
  const yt=await p.evaluate(()=>{const card=[...document.querySelectorAll('#asamaScreen .lv-c')].find(c=>/AHMET KURGU/.test(c.innerText));return card?[...card.querySelectorAll('.me-co b')].map(x=>x.textContent.trim()).concat(['|'+card.querySelector('.me-co').innerText.includes('İlgili MERSİS kaydı')]):null});
  ok(yt&&yt[0]==='YETKİLİ KURGU İŞYERİ LTD'&&yt[1]==='İKİNCİ YETKİLİ KURGU A.Ş.'&&yt[2]==='ZEYTİN KURGU LTD ŞTİ'&&yt[3]==='|true','SGK yetkili levha panosunda solda önce SGK yetkili işyerleri, MERSİS şirketi silinmeden “İlgili MERSİS kaydı” olarak altta',yt);
  await p.screenshot({path:path.join(__dirname,'_asama_yt.png')});
  const kept=await p.evaluate(()=>{const R=S.research.get(0);return {c:R.companies.length,y:R.persons[0].sgkYet.length}});ok(kept.c===1&&kept.y===2,'Karttan hiçbir şirket silinmedi',kept);
  /* SGK yetkili levha panosunda ilk yapıştırılan ŞİRKET levhası kişiye değil şirkete gider */
await p.evaluate(()=>{S.asK='yt';S.asView='levha';renderAsama()});await p.waitForTimeout(200);
  await p.evaluate(()=>{const card=[...document.querySelectorAll('#asamaScreen .lv-c')].find(c=>/AHMET KURGU/.test(c.innerText));card.querySelector('[data-lvm="var"]').click()});await p.waitForTimeout(200);
  await p.fill('#lvpTx',LEV('YETKİLİ KURGU İŞYERİ LTD','4444444444','KADIKÖY'));await p.click('.modal [data-m="ok"]');await p.waitForTimeout(500);
  let lv=await p.evaluate(()=>{const R=S.research.get(0);const c=R.companies.find(x=>/YETKİLİ KURGU İŞYERİ/.test(x.unvan||''));return {pl:(R.persons[0].levhalar||[]).length,c:c&&{n:(c.levhalar||[]).length,il:c.iliski,vd:c.levhalar[0]&&c.levhalar[0].vd},nc:R.companies.length}});
  ok(lv.pl===0&&lv.c&&lv.c.n===1&&lv.c.il==='SGK yetkili işyeri'&&lv.c.vd==='KADIKÖY','İlk yapıştırılan şirket levhası “SGK yetkili işyeri” şirketine yazıldı, kişiye yazılmadı',lv);
  ok(lv.nc===2,'Mevcut MERSİS şirketi yerinde, yeni şirket eklendi (silme yok)',lv);
  /* kişinin kendi levhası (kendi TCKN’si) yine kişiye gider */
  await p.evaluate(()=>{const R=S.research.get(1);R.persons[0].sgkYet=[{unvan:'BAŞKA KURGU İŞYERİ',tur:'Yetkili',durum:'Aktif',sicil:'3'}];R.persons[0].src.sgkyet={s:'var',n:'x',t:Date.now()};touch(R,true);renderAsama()});await p.waitForTimeout(200);
  await p.evaluate(()=>{const card=[...document.querySelectorAll('#asamaScreen .lv-c')].find(c=>/BURAK KURGU/.test(c.innerText));card.querySelector('[data-lvm="var"]').click()});await p.waitForTimeout(200);
  await p.fill('#lvpTx',LEV('BURAK KURGU','5555555555 / 10000000001','ÜSKÜDAR'));await p.click('.modal [data-m="ok"]');await p.waitForTimeout(500);
  lv=await p.evaluate(()=>{const R=S.research.get(1);return {pl:(R.persons[0].levhalar||[]).length,nc:R.companies.length}});
  ok(lv.pl===1&&lv.nc===1,'Kişinin kendi levhası (kendi TCKN’si) kişiye yazıldı',lv);
  await p.evaluate(()=>{S.asK='me';S.asView='levha';renderAsama()});await p.waitForTimeout(200);
  ok(await p.evaluate(()=>!document.querySelector('#asamaScreen .lv-rel')),'MERSİS aşamasında görünüm değişmedi');
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
