/* TSG: yalnızca PDF dosyasını sil — metin, analiz, belge bilgisi ve föy kayıtları kalır · node tsg_pdfsil.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,600):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{if(q.url!=='/'&&!q.url.startsWith('/?')){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await ctx.route(/cdnjs\.cloudflare\.com/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1200);
  await p.evaluate(async()=>{await Store.savePortfolio('pA',{name:'A',importedAt:'2026-11-01T10:00:00Z',count:2},[{i:0,ad:'ÖRNEK ŞİRKET',kimlik:'1234567890',sirket:true,m:'1',m2:'',gib:'',anapara:5,toplam:10,not:'',kef:[],x:{}},{i:1,ad:'BAŞKA',kimlik:'22222222220',sirket:false,m:'2',m2:'',gib:'',anapara:5,toplam:10,not:'',kef:[],x:{}}]);
    const co=newCompany({unvan:'DENEME LTD',iliski:'Kefil şirket'});await Store.saveResearch({pid:'pA',idx:0,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad:'ÖRNEK ŞİRKET',rol:'Borçlu'})],companies:[co]});
    const txt=`Ankara Ticaret Sicili\nMemurluğundan\n\nSicil No: 555001\n\nTicaret Ünvanı:\nDENEME LİMİTED ŞİRKETİ\n\nAdres: Örnek Mahallesi 1. Sokak\nNo: 2/3 Çankaya/Ankara\n\nYukarıda ticaret sicili numarası,\nünvanı ve adresi yazılı şirkete ait\naşağıdaki hususların 01.02.2010\ntarihinde tescil edildiği ilan olunur.\n\nKonu: Yeni Kuruluş\n\nSermaye: 20.000,00 TL\n`;
    const mk=async(id,idx,status,name,hasTxt)=>{const ana=tsgParse([{p:1,gp:1,t:txt}]);ana.v=TSG_PV;const an=await TSGS.putAna(id,ana);
      if(hasTxt)await TSGS.set('tsg_txt',id+'__1',{doc:id,p:1,t:txt,hdr:'',conf:90,mode:'ocr',lines:[]});
      await TSGS.set('tsg_bin',id+'__0',{doc:id,k:0,s:'JVBERi0xLjQK'});await TSGS.set('tsg_bin',id+'__1',{doc:id,k:1,s:'AAAA'});
      await TSGS.set('tsg_doc',id,{id,pid:'pA',idx,hash:id,name,size:3*1024*1024,pages:1,uploadedAt:new Date().toISOString(),status,n:2,an,ilanN:ana.ilanlar.length,mode:'ocr',conf:90})};
    await mk('pA--0--d1',0,'tamam','bir.pdf',true);await mk('pA--0--d2',0,'tamam','iki-metinsiz.pdf',false);await mk('pA--0--d3',0,'bekliyor','uc.pdf',true);await mk('pA--1--d4',1,'tamam','dort.pdf',true)});
  await p.reload();await p.waitForTimeout(1800);
  await p.evaluate(async()=>{await openPortfolio('pA');showScreen('dosyalar');select(0)});await p.waitForTimeout(1200);
  await p.evaluate(()=>{S.tab='tsg';renderCard()});await p.waitForTimeout(1800);
  const row=async id=>p.evaluate(id=>{const r=document.querySelector(`#tsgBox [data-tsg-doc="${id}"]`);return r?{txt:r.textContent,pdf:!!r.querySelector('[data-tsgpdf="one"]'),reocr:!!r.querySelector('[data-tsg="reocr"]')}:null},id);
  const r1=await row('pA--0--d1'),r3=await row('pA--0--d3');
  ok(r1&&r1.pdf&&r3&&!r3.pdf,'Analizi bitmiş belgede "PDF\'i sil" var, bitmemişte yok',{r1,r3});
  const bar=await p.evaluate(()=>{const e=document.querySelector('#tsgBox .tsg-pdfbar');return e&&e.textContent});ok(bar&&/2 PDF/.test(bar)&&/6\.0 MB/.test(bar),'Depolama çubuğu boşaltılabilir PDF sayısını ve MB\'ı gösteriyor',bar);
  /* föy düğmesi: onay penceresi, metinsiz belge atlanır */
  await p.click('#tsgBox [data-tsgpdf="foy"]');await p.waitForTimeout(800);
  const dlg=await p.evaluate(()=>{const m=document.querySelector('.modal-bg .modal');return m&&{t:m.textContent,dis:m.querySelector('[data-m="ok"]').disabled}});
  ok(dlg&&/1 PDF'i sil/.test(dlg.t)&&/atlanacak · sayfa 1 metni kayıtlı değil/.test(dlg.t),'Onay penceresi: metni kayıtlı olmayan belge atlanıyor, 1 PDF silinecek',dlg&&dlg.t.slice(0,400));
  await p.click('.modal-bg [data-m="ok"]');await p.waitForTimeout(400);
  const still=await p.evaluate(()=>!!document.querySelector('.modal-bg .modal #tpxOk'));ok(still,'Onay kutusu işaretlenmeden silmiyor');
  await p.check('#tpxOk');await p.click('.modal-bg [data-m="ok"]');await p.waitForTimeout(1500);
  const st=await p.evaluate(async()=>{const g=(c,i)=>TSGS.get(c,i);return {b0:await g('tsg_bin','pA--0--d1__0'),b1:await g('tsg_bin','pA--0--d1__1'),tx:!!(await g('tsg_txt','pA--0--d1__1')),ana:!!(await TSGS.getAna('pA--0--d1',1)),doc:await g('tsg_doc','pA--0--d1'),
    d2bin:!!(await g('tsg_bin','pA--0--d2__0')),d4bin:!!(await g('tsg_bin','pA--1--d4__0')),d3bin:!!(await g('tsg_bin','pA--0--d3__0')),log:JSON.stringify(cur().log||cur().akt||'').includes('PDF dosyası silindi')}});
  ok(!st.b0&&!st.b1,'PDF parçaları silindi',st);
  ok(st.tx&&st.ana&&st.doc&&st.doc.status==='tamam'&&st.doc.pdfSilindi&&st.doc.pdfSilindi.n===2,'Metin, analiz ve belge kaydı duruyor; "PDF silindi" bilgisi kaydedildi',st.doc);
  ok(st.d2bin&&st.d3bin&&st.d4bin,'Metinsiz belge, analizi bitmemiş belge ve başka föyün PDF\'i silinmedi',st);
  const r1b=await row('pA--0--d1');ok(r1b&&/PDF silindi · metin ve analiz duruyor/.test(r1b.txt)&&!r1b.pdf&&!r1b.reocr,'Satırda "PDF silindi" yazıyor; Yeniden oku ve PDF\'i sil gizli',r1b);
  const res=await p.evaluate(()=>{const e=document.querySelector('#tsgBox');return /DENEME|bağlantısı olmayan 1 şirket/.test(e.textContent)});ok(res,'Analiz sonuçları ekranda duruyor (ilgisiz şirket notu)');
  /* Aç → kayıtlı metin */
  await p.click('#tsgBox [data-tsg="open"][data-id="pA--0--d1"]');await p.waitForTimeout(900);
  const tv=await p.evaluate(()=>{const e=document.querySelector('#tsgTv');return e&&e.textContent});ok(tv&&/DENEME LİMİTED ŞİRKETİ/.test(tv),'"Aç" PDF yerine kayıtlı sayfa metnini gösteriyor',tv&&tv.slice(0,120));
  await p.screenshot({path:path.join(__dirname,'_pdfsil.png')});
  await p.click('.modal-bg [data-m="no"]');await p.waitForTimeout(300);
  /* tüm föyler */
  await p.click('#tsgBox [data-tsgpdf="all"]');await p.waitForTimeout(900);
  const dlg2=await p.evaluate(()=>{const m=document.querySelector('.modal-bg .modal');return m&&m.textContent});ok(dlg2&&/dort\.pdf/.test(dlg2)&&/föy 2/.test(dlg2)&&!/bir\.pdf/.test(dlg2),'"Tüm föylerde" başka föydeki PDF\'i de listeliyor (silinmiş olanı değil)',dlg2&&dlg2.slice(0,500));
  await p.click('.modal-bg [data-m="no"]');await p.waitForTimeout(300);
  const d4=await p.evaluate(async()=>!!(await TSGS.get('tsg_bin','pA--1--d4__0')));ok(d4,'Vazgeç → hiçbir şey silinmedi');
  /* gazete PDF'i olmayan föy: satır ve "Tüm föylerde…" yine görünüyor */
  await p.evaluate(async()=>{await Store.savePortfolio('pB',{name:'B',importedAt:'2026-11-01T10:00:00Z',count:1},[{i:0,ad:'BOŞ KİŞİ',kimlik:'33333333330',sirket:false,m:'1',m2:'',gib:'',anapara:5,toplam:10,not:'',kef:[],x:{}}]);await openPortfolio('pB');select(0);S.tab='tsg';renderCard()});await p.waitForTimeout(1500);
  const e0=await p.evaluate(()=>{const e=document.querySelector('#tsgBox .tsg-pdfbar');return e&&{t:e.textContent,all:!!e.querySelector('[data-tsgpdf="all"]')}});ok(e0&&e0.all&&/bu föyde gazete PDF'i yok/.test(e0.t),'Gazetesi olmayan föyde de "Tüm föylerde…" düğmesi görünüyor',e0);
  await p.evaluate(async()=>{await openPortfolio('pA');select(1);S.tab='tsg';renderCard()});await p.waitForTimeout(1500);
  const e2=await p.evaluate(()=>{const e=document.querySelector('#tsgBox .tsg-pdfbar');return e&&{t:e.textContent,all:!!e.querySelector('[data-tsgpdf="all"]')}});ok(e2&&e2.all,'Başka föyde de "Tüm föylerde…" düğmesi görünüyor',e2);
  await p.click('#tsgBox [data-tsgpdf="all"]');await p.waitForTimeout(900);const dlg3=await p.evaluate(()=>{const m=document.querySelector('.modal-bg .modal');return m&&m.textContent});ok(dlg3&&/dort\.pdf/.test(dlg3),'Oradan açılan liste diğer föylerin PDF\'lerini gösteriyor',dlg3&&dlg3.slice(0,300));await p.click('.modal-bg [data-m="no"]');
  console.log('\nSayfa hataları:',errs.length?errs:'yok');ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
