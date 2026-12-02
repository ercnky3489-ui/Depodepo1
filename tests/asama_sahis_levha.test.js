/* Aşamalar › MERSİS › “Şahıs levhaları”: MERSİS kaydı olan şahıslar kendi e-vergi levhası için Bakılacak/Bakıldı panosunda (kurgusal). node asama_sahis_levha.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,500):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>localStorage.setItem('ia-arastiran','Kurgu'));
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  await p.evaluate(async()=>{const rows=[0,1].map(i=>({i,ad:['KURGU BİR','KURGU İKİ'][i],kimlik:'1000000000'+i,sirket:false,m:'',kef:[],x:{},toplam:1}));
    await Store.savePortfolio('pM',{name:'M',count:2},rows);
    const A=newPerson({ad:'KURGU BİR',kimlik:'10000000000',rol:'Borçlu'});A.src.mersis={s:'var',n:'MERSİS: KURGU LTD',t:Date.now()};
    const C=newCompany({unvan:'KURGU LTD ŞTİ',kaynakKisi:A.id,iliski:'Borçlunun ortak/yetkili olduğu şirket'});C.mersis='0123456789000015';C.mersisQ='var';C.src.mersis={s:'var',n:'x'};
    const B=newPerson({ad:'KURGU İKİ',kimlik:'10000000001',rol:'Borçlu'});B.src.mersis={s:'var',n:'MERSİS kaydı var',t:Date.now()};B.levhalar=[{id:'l1',vd:'KURGU VD',vergiTuru:'GELİR',yillar:[]}];
    await db.doc('research/pM--0').set({pid:'pM',idx:0,durum:'devam',persons:[A],companies:[C],log:[]});
    await db.doc('research/pM--1').set({pid:'pM',idx:1,durum:'devam',persons:[B],companies:[],log:[]});
    S.portfolios.push({id:'pM',name:'M',count:2});await openPortfolio('pM')});
  await p.waitForTimeout(3000);await p.evaluate(()=>{showScreen('asama');S.asK='me';S.asView='tablo';renderAsama()});await p.waitForTimeout(400);
  ok(await p.evaluate(()=>!!document.querySelector('[data-asv="levhap"]')),'MERSİS aşamasında “Şahıs levhaları” düğmesi var (Şirket levhaları da duruyor)');
  await p.screenshot({path:path.join(__dirname,'_asama_sl.png')});ok(await p.evaluate(()=>!!document.querySelector('[data-asv="levha"]')),'“Şirket levhaları” düğmesi yerinde');
  await p.click('[data-asv="levhap"]');await p.waitForTimeout(300);await p.screenshot({path:path.join(__dirname,'_asama_sl.png')});
  const r=await p.evaluate(()=>{const cols=[...document.querySelectorAll('#asamaScreen .lv-col')].map(c=>c.innerText);return cols});
  ok(r.length===2&&/KURGU BİR/.test(r[0])&&!/KURGU LTD ŞTİ\b[\s\S]*Bakılacak/.test(r[0]),'Levhası bakılmamış şahıs “Bakılacak”ta (kişi olarak)',r);
  ok(/KURGU İKİ/.test(r[1]),'Levhası olan şahıs “Bakıldı”da',r[1]);
  /* Var/Yok işaretleme şahsın kendi levhasına yazılır */
  await p.evaluate(()=>{const b=[...document.querySelectorAll('#asamaScreen [data-lvm="yok"]')][0];b.click()});await p.waitForTimeout(400);
  const lv=await p.evaluate(()=>{const R=S.research.get(0);return {p:(R.persons[0].src.levha||{}).s,c:((R.companies[0].src||{}).levha||{}).s||''}});
  ok(lv.p==='yok'&&lv.c==='','“Yok” şahsın kendi levhasına yazıldı, şirkete dokunulmadı',lv);
  await p.evaluate(()=>{S.asK='faal';renderAsama()});ok(await p.evaluate(()=>!document.querySelector('[data-asv="levhap"]')),'Başka aşamada “Şahıs levhaları” görünmüyor');
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
