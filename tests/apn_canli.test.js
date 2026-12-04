/* Pano › Eksik haritası canlı: veriler sonradan gelince ve föy değişince harita kendiliğinden güncellenir · node apn_canli.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,600):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  await p.evaluate(async()=>{const rows=[0,1,2].map(i=>({i,ad:['AHMET KURGU','BEYZA KURGU','CEMİL KURGU'][i],kimlik:'1000000000'+i,sirket:false,m:'',kef:[],x:{},toplam:1}));await Store.savePortfolio('pP',{name:'P',count:3},rows);
    const A=newPerson({ad:'AHMET KURGU',kimlik:'10000000000',rol:'Borçlu'});A.gibData={vkn:'1',vd:'V',durum:'FAAL'};A.src.gib={s:'var',n:'Faaliyet: FAAL'};
    await db.doc('research/pP--0').set({pid:'pP',idx:0,durum:'devam',updatedAt:new Date().toISOString(),persons:[A],companies:[],log:[]});
    S.portfolios=[{id:'pP',name:'P',count:3}];await openPortfolio('pP')});
  await p.waitForTimeout(2000);
  await p.evaluate(()=>{hxSetMode(true);hxShow('genel')});await p.waitForTimeout(1200);
  const row=()=>p.evaluate(()=>{const r=[...document.querySelectorAll('#hxScreen .apn-r')].find(x=>/^GİB/.test(x.textContent.trim()));return r?[...r.children].map(c=>c.textContent.trim()).slice(0,4).join('|'):null});
  const r0=await row();ok(/^GİB\|1\|1\|/.test(r0||''),'Açılışta mevcut veri: GİB 1 gereken / 1 bakılan',r0);
  /* başka bilgisayardan iki föy daha gelir (veritabanı güncellemesi) — ekrana dokunulmadan harita güncellenmeli */
  await p.evaluate(async()=>{const mk=(i,ad,k)=>{const P=newPerson({ad,kimlik:k,rol:'Borçlu'});P.gibData={vkn:'9'+i,vd:'V',durum:'FAAL'};P.src.gib={s:'var',n:'FAAL'};return {pid:'pP',idx:i,durum:'devam',updatedAt:new Date().toISOString(),persons:[P],companies:[],log:[]}};
    await db.doc('research/pP--1').set(mk(1,'BEYZA KURGU','10000000001'));await db.doc('research/pP--2').set(mk(2,'CEMİL KURGU','10000000002'))});
  await p.waitForTimeout(2000);const r1=await row();ok(/^GİB\|3\|3\|/.test(r1||''),'Yeni gelen veriyle harita kendiliğinden güncellendi: GİB 3 / 3',r1);
  const at=await p.evaluate(()=>(document.querySelector('#hxScreen .apn-at')||{}).textContent||'');ok(/güncel \d\d:\d\d/.test(at),'Son güncelleme saati görünüyor',at);
  /* Aşamalar: açıkken yeni föy gelirse kendiliğinden yenilenir */
  await p.evaluate(()=>{hxSetMode(false);showScreen('asama');S.asK='me';renderAsama()});await p.waitForTimeout(800);
  const n0=await p.evaluate(()=>S._asN);
  await p.evaluate(async()=>{await Store.savePortfolio('pP',{name:'P',count:4},[0,1,2,3].map(i=>({i,ad:['AHMET KURGU','BEYZA KURGU','CEMİL KURGU','DENİZ KURGU'][i],kimlik:'1000000000'+i,sirket:false,m:'',kef:[],x:{},toplam:1})));S.debtors.push({i:3,ad:'DENİZ KURGU',kimlik:'10000000003',sirket:false,m:'',kef:[],x:{},toplam:1});
    const P=newPerson({ad:'DENİZ KURGU',kimlik:'10000000003',rol:'Borçlu'});await db.doc('research/pP--3').set({pid:'pP',idx:3,durum:'devam',updatedAt:new Date().toISOString(),persons:[P],companies:[],log:[]})});
  await p.waitForTimeout(2200);const n1=await p.evaluate(()=>S._asN);ok(n1===n0+1,'Aşamalar açıkken yeni föy verisi gelince ekran kendiliğinden yenilendi',{n0,n1});
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`\n${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})();
