/* Genel bakış › Özet: sayı kutularının altında pano (eksik haritası + günlük ilerleme / devir); “Pano” ve “Portföy Dosya Takibi” alt sekmeleri yok; Analiz’deki Borçlu tablosu kaldırıldı (kurgusal).
   node pano.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,800):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  await p.evaluate(async()=>{const rows=[0,1,2].map(i=>({i,ad:['AHMET KURGU','BEYZA KURGU','CEMİL KURGU'][i],kimlik:'1000000000'+i,sirket:false,m:'',kef:[],x:{},toplam:1}));await Store.savePortfolio('pP',{name:'P',count:3},rows);
    const now=Date.now();
    const A=newPerson({ad:'AHMET KURGU',kimlik:'10000000000',rol:'Borçlu'});A.gibData={vkn:'1',vd:'V',durum:'FAAL'};A.src.gib={s:'var',n:'Faaliyet: FAAL'};       /* faal, levha yok → eksik */
    const B=newPerson({ad:'BEYZA KURGU',kimlik:'10000000001',rol:'Borçlu'});B.gibData={vkn:'2',vd:'V',durum:'FAAL'};B.src.gib={s:'var',n:'x'};B.levhalar=[{id:'l',vd:'V',vergiTuru:'G',yillar:[]}];B.src.levha={s:'var',n:''};
    B.src.sgkyet={s:'yok',n:''};B.src.mersis={s:'yok',n:''};                                                                                                         /* tamam */
    const C=newPerson({ad:'CEMİL KURGU',kimlik:'10000000002',rol:'Borçlu'});
    await db.doc('research/pP--0').set({pid:'pP',idx:0,durum:'devam',persons:[A],companies:[],log:[{t:now,who:'Kurgu',m:'GİB sonucu yapıştırıldı · AHMET KURGU'}]});
    await db.doc('research/pP--1').set({pid:'pP',idx:1,durum:'devam',persons:[B],companies:[],log:[{t:now,who:'Kurgu',m:'GİB sonucu yapıştırıldı · BEYZA KURGU'},{t:now,who:'Kurgu',m:'Vergi levhası eklendi · BEYZA KURGU'},{t:now,who:'Kurgu',m:'GİB terk/potansiyel/yok → MERSİS/TSG/E-Vergi otomatik yok (toplu)'}]});
    await db.doc('research/pP--2').set({pid:'pP',idx:2,durum:'devam',persons:[C],companies:[],log:[]});
    S.portfolios=[{id:'pP',name:'P',count:3}];await openPortfolio('pP')});
  await p.waitForTimeout(3000);
  /* Analiz: Borçlu tablosu yok */
  ok(await p.evaluate(()=>{showScreen('analiz');return !document.getElementById('ixtBox')&&!/Borçlu tablosu/.test(document.getElementById('analizScreen').innerText)}),'Analiz ve İstatistikler’de Borçlu tablosu kaldırıldı');
  await p.evaluate(()=>{hxSetMode(true);hxShow('genel')});await p.waitForTimeout(800);
  let r=await p.evaluate(()=>[...document.querySelectorAll('#hxScreen .hx-subnav [data-hxsub]')].map(b=>b.dataset.hxsub+':'+b.textContent.trim()));
  ok(JSON.stringify(r)==='["genel:◈ Özet"]','Alt sekmede yalnız Özet var (Pano ve Portföy Dosya Takibi sekmesi yok)',r);
  r=await p.evaluate(()=>{const el=document.getElementById('hxScreen');const k=el.querySelector('.hx-kpis');const a=el.querySelector('.apn');const two=el.querySelector('.hx-two');
    const rows=[...el.querySelectorAll('.apn-r')].map(x=>[...x.children].map(c=>c.textContent.trim()).slice(0,4).join('|'));
    return {afterKpis:!!(k&&a&&k.nextElementSibling===a),beforeTwo:!!(two&&a&&(a.compareDocumentPosition(two)&Node.DOCUMENT_POSITION_FOLLOWING)),rows,k:[...el.querySelectorAll('.apn-kc')].map(x=>x.innerText.replace(/\s+/g,' ')),dv:(el.querySelector('.apn-dv')||{}).innerText}});
  ok(r.afterKpis&&r.rows.length===5,'Pano Özet’te: sayı kutularının hemen altında',r);
  ok(await p.evaluate(()=>{const t=document.getElementById('hxScreen').innerText;return !/Hacze giden yol|Araştırma kapsamı|Uygunluk motoru|Modülü kaldır/.test(t)}),'Özet’te Hacze giden yol, Araştırma kapsamı, Uygunluk motoru ve Modül kartları yok');
  ok(r.rows.some(x=>/^GİB\|3\|2\|1 eksik/.test(x))&&r.rows.some(x=>/^Kişi levhası\|2\|1\|1 eksik/.test(x)),'Eksik haritası sayıları doğru (GİB 2/3, kişi levhası 1/2)',r.rows);
  ok(r.k.some(x=>/^2 GİB/.test(x))&&r.k.some(x=>/^1 Levha/.test(x))&&r.k.some(x=>/^2 dosyada işlem/.test(x)),'Bugünkü ilerleme: 2 GİB, 1 levha, 2 dosya (otomatik kayıt sayılmadı)',r.k);
  ok(/Sorguları tamamlanan dosyalar · 1/.test(r.dv||''),'Sorguları tamamlanan dosya: 1',r.dv);
  await p.evaluate(()=>{const a=document.querySelector('#hxScreen .apn');if(a)a.scrollIntoView()});await p.screenshot({path:path.join(__dirname,'_pano.png')});
  await p.click('#hxScreen [data-apn-miss="gib"]');await p.waitForTimeout(300);
  r=await p.evaluate(()=>({h:(document.querySelector('.modal h3')||{}).textContent,t:(document.querySelector('.modal .an-mlist')||{}).innerText}));ok(/Eksik · GİB · 1/.test(r.h||'')&&/CEMİL KURGU/.test(r.t||''),'Eksik sayısına tıklayınca liste açıldı',r);
  await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
  await p.click('#hxScreen [data-apn-day="1"]');await p.waitForTimeout(300);ok(await p.evaluate(()=>/^0 GİB/.test(document.querySelector('#hxScreen .apn-kc').innerText.replace(/\s+/g,' '))),'Dün seçilince sayılar değişti (0)');
  await p.evaluate(()=>{window.__saved=null;saveFile=async(n,d)=>{window.__saved={n,len:(d&&d.length)||0,txt:typeof d==='string'?d:''};return true}});await p.click('#hxScreen [data-apn="xls"]');await p.waitForTimeout(400);
  r=await p.evaluate(()=>window.__saved);ok(r&&/sorgusu_tamam/.test(r.n)&&(/\.csv$/.test(r.n)?/BEYZA KURGU/.test(r.txt):r.len>100),'Devir listesi dışa aktarıldı',r&&{n:r.n,len:r.len});
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
