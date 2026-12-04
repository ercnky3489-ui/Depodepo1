/* Aşamalar · Ticaret Sicil Gazetesi merkezi · node tsg_hub.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,700):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{if(q.url!=='/'&&!q.url.startsWith('/?')){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await ctx.route(/cdnjs\.cloudflare\.com/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1200);
  await p.evaluate(async()=>{const D=(i,ad,k,sir)=>({i,ad,kimlik:k,sirket:sir,m:String(i+1),m2:'',gib:'',anapara:5,toplam:10,not:'',kef:[],x:{}});
    await Store.savePortfolio('pA',{name:'A',importedAt:'2026-11-01T10:00:00Z',count:3},[D(0,'DENEME LİMİTED ŞİRKETİ','1234567890',true),D(1,'AHMET KARA','11111111110',false),D(2,'MEHMET AK','22222222220',false)]);
    const co1=newCompany({unvan:'DENEME LİMİTED ŞİRKETİ',iliski:ILISKI[0]});co1.sicil='555001';co1.adres='ESKİ ADRES';
    await Store.saveResearch({pid:'pA',idx:0,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad:'DENEME LİMİTED ŞİRKETİ',rol:'Borçlu'})],companies:[co1]});
    const kef=newPerson({ad:'KEFİL ANONİM ŞİRKETİ',rol:'Kefil'});const ah=newPerson({ad:'AHMET KARA',rol:'Borçlu'});ah.sgkYet=[{unvan:'YETKİ YAPI LİMİTED ŞİRKETİ',tur:'Yetkili',durum:'Aktif',giris:'',sicil:''}];
    await Store.saveResearch({pid:'pA',idx:1,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[ah,kef],companies:[]});
    const mc=newCompany({unvan:'MERSİS TİCARET LİMİTED ŞİRKETİ',iliski:ILISKI[1]});mc.mfAt=new Date().toISOString();
    await Store.saveResearch({pid:'pA',idx:2,durum:'',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad:'MEHMET AK',rol:'Borçlu'})],companies:[mc]});
    const mk=(sn,un,t,konu)=>`Ankara Ticaret Sicili\nMemurluğundan\n\nSicil No: ${sn}\n\nTicaret Ünvanı:\n${un}\n\nAdres: Örnek Mahallesi 1. Sokak\nNo: 2/3 Çankaya/Ankara\n\nYukarıda ticaret sicili numarası,\nünvanı ve adresi yazılı şirkete ait\naşağıdaki hususların ${t}\ntarihinde tescil edildiği ilan olunur.\n\nKonu: ${konu}\n\nSermaye: 20.000,00 TL\n(5/A)(10/1)\n\n`;
    const put=async(h,name,txt)=>{const id='pA--havuz--'+h;const ana=tsgParse([{p:1,gp:1,t:txt}]);ana.v=TSG_PV;const an=await TSGS.putAna(id,ana);
      await TSGS.set('tsg_txt',id+'__1',{doc:id,p:1,t:txt,hdr:'',conf:90,mode:'ocr',lines:[]});await TSGS.set('tsg_bin',id+'__0',{doc:id,k:0,s:'JVBERi0xLjQK'});
      await TSGS.set('tsg_doc',id,{id,pid:'pA',idx:'havuz',hash:h+'xxxxxxxxxxxxxxxxxxxx',name,size:2*1024*1024,pages:1,uploadedAt:new Date().toISOString(),status:'tamam',n:1,an,ilanN:ana.ilanlar.length,mode:'ocr',conf:90,gTarih:'12.03.2019',gSayi:'9812'})};
    await put('h1','bir.pdf',mk('555001','DENEME LİMİTED ŞİRKETİ','01.02.2010','Yeni Kuruluş')+mk('555001','DENEME LİMİTED ŞİRKETİ','12.03.2019','Tasfiyeye Giriş'));
    await put('h2','iki.pdf',mk('777001','KEFİL ANONİM ŞİRKETİ','01.02.2012','Yeni Kuruluş'));
    await put('h3','uc.pdf',mk('999001','BAŞKA TİCARET LİMİTED ŞİRKETİ','01.02.2013','Yeni Kuruluş'))});
  await p.reload();await p.waitForTimeout(1500);
  await p.evaluate(async()=>{await openPortfolio('pA');showScreen('asama');S.asK='ts';TSG.hub.st='';renderAsama()});await p.waitForTimeout(2500);
  /* 1) şirketler */
  const L=await p.evaluate(()=>[...document.querySelectorAll('#tsHub .tsh-t tbody tr')].map(r=>r.textContent));
  const has=(t,k)=>L.some(x=>x.includes(t)&&x.includes(k));
  ok(has('DENEME LİMİTED','Borçlu şirket')&&has('KEFİL ANONİM','Kefil şirket')&&has('YETKİ YAPI','SGK yetkili')&&has('MERSİS TİCARET','MERSİS'),'Şirketler: borçlu, kefil, SGK yetkili ve MERSİS şirketleri tek listede',L);
  ok(L.filter(x=>x.includes('DENEME LİMİTED')).length===1,'Aynı şirket (borçlu + föydeki şirket kaydı) tek satır');
  await p.screenshot({path:path.join(__dirname,'_hub1.png')});
  /* 2) havuz → eşleştirme */
  await p.click('#tsHub [data-tsh="tab"][data-v="ocr"]');await p.waitForTimeout(3000);
  const cards=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#tsHub [data-tshdoc]')].map(c=>[c.dataset.tshdoc,c.textContent])));
  ok(/Sicil no ile kesin/.test(cards['pA--havuz--h1']||'')&&/kaydedildi/.test(cards['pA--havuz--h1']),'Sicil no ile kesin eşleşen gazete föye kaydedildi ve kartta yazıyor',cards['pA--havuz--h1']);
  ok(/Olası: KEFİL ANONİM/.test(cards['pA--havuz--h2']||''),'Yalnız ad benzerliği → olası, size soruluyor',cards['pA--havuz--h2']);
  ok(/bağlantılı değil/.test(cards['pA--havuz--h3']||''),'Eşleşmeyen gazete için föy seçimi isteniyor',cards['pA--havuz--h3']);
  const pre=await p.evaluate(()=>{const c=S.research.get(0).companies[0];return {kurulus:c.kurulus,ts:(c.src.tsg||{}).s}});
  ok(!pre.kurulus&&pre.ts!=='var','Eşleşince föy bilgileri kendiliğinden yazılmıyor (seçim sizde)',pre);
  const akv=await p.evaluate(()=>{const w=document.querySelector('#tsHub [data-tshak="pA--havuz--h1|all"]');return w&&{open:w.open,n:w.querySelectorAll('.tsg-ck[data-key]').length,btn:!!w.querySelector('[data-tsh="ak"]')}});
  ok(akv&&akv.n>0&&akv.btn,'Aşamalar kartında “Föye aktarılacak bilgiler” seçimi var',akv);
  await p.evaluate(()=>document.querySelector('#tsHub [data-tshak="pA--havuz--h1|all"]').scrollIntoView({block:'center'}));await p.screenshot({path:path.join(__dirname,'_hub2a.png')});
  await p.click('#tsHub [data-tshak="pA--havuz--h1|all"] [data-tsh="ak"]');await p.waitForTimeout(1200);
  const r0=await p.evaluate(()=>{const R=S.research.get(0);const c=R.companies[0];return {adres:c.adres,kurulus:c.kurulus,durum:c.durum,ts:c.src.tsg,ref:c.tsgRef}});
  ok(r0.adres==='ESKİ ADRES','Dolu alan (adres) ezilmedi',r0);
  ok(r0.kurulus&&r0.ts&&r0.ts.s==='var'&&(r0.ref||[]).length,'Boş alanlar dolduruldu, gazete durumu “Var”',r0);
  const ld=await p.evaluate(async()=>await TSGS.get('tsg_doc','pA--0--h1xxxxxxxxxxxxxxxxxx'));ok(ld&&ld.src==='pA--havuz--h1'&&ld.idx===0,'Föye bağlı belge oluştu (PDF kopyalanmadı)',ld);
  await p.screenshot({path:path.join(__dirname,'_hub2.png')});
  await p.click('#tsHub [data-tsh="ol-ok"][data-id="pA--havuz--h2"]');await p.waitForTimeout(1200);
  const l2=await p.evaluate(async()=>await TSGS.get('tsg_doc','pA--1--h2xxxxxxxxxxxxxxxxxx'));ok(l2&&l2.src==='pA--havuz--h2','Olası eşleşme onaylanınca föye bağlandı',l2);
  await p.selectOption('#tsHub [data-tshsel="pA--havuz--h3"]','2');await p.click('#tsHub [data-tsh="manual"][data-id="pA--havuz--h3"]');await p.waitForTimeout(1200);
  const l3=await p.evaluate(async()=>await TSGS.get('tsg_doc','pA--2--h3xxxxxxxxxxxxxxxxxx'));ok(l3&&l3.src==='pA--havuz--h3','Elle seçilen föye bağlandı',l3);
  /* 3) şirketler → tıkla → föy, gazete sekmesi */
  await p.click('#tsHub [data-tsh="tab"][data-v="sirket"]');await p.waitForTimeout(600);
  const st=await p.evaluate(()=>{const r=[...document.querySelectorAll('#tsHub .tsh-t tbody tr')].find(x=>x.textContent.includes('DENEME'));return r&&r.textContent});ok(/Gazete var/.test(st||''),'Listede durum “Gazete var” oldu',st);
  await p.click('#tsHub .tsh-t tbody tr:has-text("DENEME") td:first-child .tsh-cgo');await p.waitForTimeout(2500);
  const fy=await p.evaluate(()=>({sel:S.sel,tab:S.tab,box:!!document.getElementById('tsgBox'),hub:(document.getElementById('tsgBox')||{textContent:''}).textContent.includes("Aşamalar'dan kaydedildi"),tl:!!document.querySelector('#tsgBox .tsg-evl')}));
  ok(fy.sel===0&&fy.tab==='tsg'&&fy.box,'Satıra tıklayınca föy Ticaret Sicil Gazetesi sekmesinde açıldı',fy);
  ok(fy.hub,'Föyde belge “Aşamalar’dan kaydedildi” olarak görünüyor',fy);ok(fy.tl,'Föyde şirket kartında renkli zaman çizelgesi var',fy);
  await p.screenshot({path:path.join(__dirname,'_hub3.png')});
  /* gizle: veri silinmez */
  await p.click('#tsgBox [data-tsg="del"]');await p.waitForTimeout(200);await p.click('#tsgBox [data-tsg="del"]');await p.waitForTimeout(900);
  const gz=await p.evaluate(async()=>{const d=await TSGS.get('tsg_doc','pA--0--h1xxxxxxxxxxxxxxxxxx');return {g:!!(d&&d.gizli),ana:!!(await TSGS.getAna('pA--havuz--h1',1)),bin:!!(await TSGS.get('tsg_bin','pA--havuz--h1__0')),hidUI:/Gizlenen belgeler \(1\)/.test(document.getElementById('tsgBox').textContent)}});
  ok(gz.g&&gz.ana&&gz.bin&&gz.hidUI,'“Gizle” belgeyi yalnızca gizliyor, hiçbir veri silinmiyor',gz);
  await p.click('#tsgBox .tsg-hid summary');await p.click('#tsgBox [data-tsg="unhide"]');await p.waitForTimeout(800);const ug=await p.evaluate(async()=>!(await TSGS.get('tsg_doc','pA--0--h1xxxxxxxxxxxxxxxxxx')).gizli);ok(ug,'“Geri getir” çalışıyor');
  /* 4) silme kilidi: kod içinden çağrı silemez */
  const lock=await p.evaluate(async()=>{const d=await TSGS.get('tsg_doc','pA--havuz--h1');await tsgPdfRun([d],'test',{isTrusted:false});await tsgPdfRun([d],'test');return !!(await TSGS.get('tsg_bin','pA--havuz--h1__0'))&&!document.querySelector('.modal-bg')});
  ok(lock,'Kullanıcı tıklaması olmadan (ajan/otomatik) PDF silme çağrısı hiçbir şey yapmıyor');
  /* kaydedilen gazeteler → seç → onayla → yalnızca PDF silinir */
  await p.evaluate(()=>{showScreen('asama');S.asK='ts';TSG.hub.tab='kayit';renderAsama()});await p.waitForTimeout(2000);
  await p.click('#tsHub [data-tsh="selall"]');await p.waitForTimeout(400);
  const nsel=await p.evaluate(()=>TSG.hub.sel.size);ok(nsel===3,'Föyde kayıtlı 3 gazete seçilebildi',nsel);
  await p.click('#tsHub [data-tsh="del"]');await p.waitForTimeout(1000);
  const dlg=await p.evaluate(()=>{const m=document.querySelector('.modal-bg .modal');return m&&m.textContent});ok(dlg&&/3 PDF'i sil/.test(dlg),'Onay penceresi açıldı (3 PDF)',dlg&&dlg.slice(0,200));
  await p.check('#tpxOk');await p.click('.modal-bg [data-m="ok"]');await p.waitForTimeout(2000);
  const af=await p.evaluate(async()=>({bin:!!(await TSGS.get('tsg_bin','pA--havuz--h1__0')),txt:!!(await TSGS.get('tsg_txt','pA--havuz--h1__1')),ana:!!(await TSGS.getAna('pA--havuz--h1',1)),doc:!!(await TSGS.get('tsg_doc','pA--havuz--h1')),link:!!(await TSGS.get('tsg_doc','pA--0--h1xxxxxxxxxxxxxxxxxx')),co:S.research.get(0).companies[0].kurulus}));
  ok(!af.bin&&af.txt&&af.ana&&af.doc&&af.link&&af.co,'PDF silindi; metin, analiz, belge, föy bağlantısı ve föy bilgileri duruyor',af);
  await p.screenshot({path:path.join(__dirname,'_hub4.png')});
  /* föyde kaynak açılınca kayıtlı metin */
  await p.evaluate(()=>tshGo(0));await p.waitForTimeout(2000);await p.click('#tsgBox [data-tsg="open"]');await p.waitForTimeout(1000);
  const tv=await p.evaluate(()=>{const e=document.querySelector('#tsgTv');return e&&e.textContent});ok(tv&&/DENEME LİMİTED/.test(tv),'PDF silindikten sonra föyde “Aç” kayıtlı metni gösteriyor',tv&&tv.slice(0,80));
  console.log('\nSayfa hataları:',errs.length?errs:'yok');ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
