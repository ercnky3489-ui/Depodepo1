/* Aşamalar · A → Z sıralama (kurgusal veri). node asama_sirala.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,500):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  const AD=['ZEYNEP ÇAKIR','ÇAĞLA ARSLAN','İSMAİL ÖZ','AHMET YILMAZ','ŞÜKRÜ EKER','IŞIL DEMİR','ÖMER BULUT','CEMAL ŞEN'];
  await p.evaluate(async AD=>{const rows=AD.map((ad,i)=>({i,ad,kimlik:String(10000000000+i*97),sirket:false,m:'',kef:[],x:{},toplam:(i+1)*1000}));
    await Store.savePortfolio('pS',{name:'Kurgu S',importedAt:'2026-11-01T10:00:00Z',count:rows.length},rows);
    for(const r of rows){const P=newPerson({ad:r.ad,kimlik:r.kimlik,rol:'Borçlu'});P.src.gib={s:'var',n:'Faaliyet: FAAL'};P.gibData={vkn:'1'+String(r.i).padStart(9,'0'),ad:r.ad,vd:'KURGU VD',durum:'FAAL'};
      P.src.levha={s:'',n:''};await db.doc('research/pS--'+r.i).set({pid:'pS',idx:r.i,durum:'devam',persons:[P],companies:[],log:[]})}
    S.portfolios=S.portfolios||[];S.portfolios.push({id:'pS',name:'Kurgu S',count:rows.length});await openPortfolio('pS')},AD);
  await p.waitForTimeout(3000);await p.evaluate(()=>showScreen('asama'));
  await p.waitForTimeout(500);
  const names=()=>p.evaluate(()=>[...document.querySelectorAll('#asamaScreen .as-t tbody tr td:first-child b')].map(x=>x.textContent));
  const exp=AD.slice().sort((a,b)=>a.localeCompare(b,'tr',{sensitivity:'base'}));
  let n=await names();ok(JSON.stringify(n)===JSON.stringify(exp),'GİB faal tablosu varsayılan olarak A → Z (Türkçe harf sırası)',{n,exp});
  ok(await p.evaluate(()=>document.getElementById('asSort').value)==='az','Sıralama kutusu “A → Z” seçili');
  await p.selectOption('#asSort','za');await p.waitForTimeout(200);n=await names();ok(JSON.stringify(n)===JSON.stringify(exp.slice().reverse()),'Z → A seçilince ters sırada',n);
  await p.selectOption('#asSort','borc');await p.waitForTimeout(200);n=await names();ok(n[0]==='CEMAL ŞEN'&&n[n.length-1]==='ZEYNEP ÇAKIR','Borca göre seçilince en yüksek borç üstte (eski davranış)',n);
  await p.selectOption('#asSort','az');await p.waitForTimeout(200);
  /* yeni kayıt eklenince otomatik doğru yere girer */
  await p.evaluate(async()=>{const R=S.research.get(0);const r={i:8,ad:'BURAK KAYA',kimlik:'10000000999',sirket:false,m:'',kef:[],x:{},toplam:5};S.debtors.push(r);
    const P=newPerson({ad:r.ad,kimlik:r.kimlik,rol:'Borçlu'});P.src.gib={s:'var',n:'Faaliyet: FAAL'};P.gibData={vkn:'1999999999',ad:r.ad,vd:'KURGU VD',durum:'FAAL'};S.research.set(8,{pid:'pS',idx:8,durum:'devam',persons:[P],companies:[],log:[]});renderAsama()});
  await p.waitForTimeout(200);n=await names();const exp2=[...exp,'BURAK KAYA'].sort((a,b)=>a.localeCompare(b,'tr',{sensitivity:'base'}));
  ok(JSON.stringify(n)===JSON.stringify(exp2),'Yeni eklenen borçlu filtre gerekmeden alfabetik yerine girdi',n);
  /* seçim sayfa yenilenince hatırlanır */
  await p.selectOption('#asSort','za');await p.waitForTimeout(100);ok(await p.evaluate(()=>pref('asSort'))==='za','Seçim hatırlanıyor');await p.selectOption('#asSort','az');
  /* panolar ve kart görünümü de alfabetik */
  await p.evaluate(()=>{S.asView='kart';renderAsama()});await p.waitForTimeout(150);
  n=await p.evaluate(()=>[...document.querySelectorAll('#asamaScreen .as-card > div:first-child b')].map(x=>x.textContent));ok(JSON.stringify(n)===JSON.stringify(exp2),'Kart görünümü de A → Z',n);
  await p.evaluate(()=>{S.asView='levha';renderAsama()});await p.waitForTimeout(150);
  const txt=await p.evaluate(()=>document.querySelector('#asamaScreen .as-main').innerText);const pos=exp2.map(a=>txt.indexOf(a));
  ok(pos.every(x=>x>=0)&&pos.every((x,i)=>!i||x>pos[i-1]),'Levha panosu da A → Z',pos);
  await p.screenshot({path:path.join(__dirname,'_asama.png')});
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
