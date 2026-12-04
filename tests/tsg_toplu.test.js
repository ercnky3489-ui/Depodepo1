/* TSG · seçilenler aynı şirketin geçtiği bütün föylere toplu aktarılır (föyden ve Aşamalar'dan) · şirkete tıklayınca föyde o şirketin gazete detayı · node tsg_toplu.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,900):''))}};
const mk=(sn,un,t,konu,srm)=>`Ankara Ticaret Sicili\nMemurluğundan\n\nSicil No: ${sn}\n\nTicaret Ünvanı:\n${un}\n\nAdres: Örnek Mahallesi 1. Sokak\nNo: 2/3 Çankaya/Ankara\n\nYukarıda ticaret sicili numarası,\nünvanı ve adresi yazılı şirkete ait\naşağıdaki hususların ${t}\ntarihinde tescil edildiği ilan olunur.\n\nKonu: ${konu}\n\nSermaye: ${srm}\n(5/A)(10/1)\n\n`;
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{if(q.url!=='/'&&!q.url.startsWith('/?')){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:1000},reducedMotion:'reduce'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await ctx.route(/cdnjs\.cloudflare\.com/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1200);
  await p.evaluate(async()=>{const D=(i,ad,k,m)=>({i,ad,kimlik:k,sirket:false,m,m2:'',gib:'',anapara:5,toplam:10,not:'',kef:[],x:{}});
    /* aynı şirket 3 föyde (ikisi aynı kişi adına, farklı dosya no), 4. föy ilgisiz */
    await Store.savePortfolio('pA',{name:'A',importedAt:'2026-11-01T10:00:00Z',count:4},[D(0,'TÜRKAN ASLAN','11111111110','101'),D(1,'TÜRKAN ASLAN','11111111110','102'),D(2,'REFİK GÜL','22222222220','103'),D(3,'İLGİSİZ KİŞİ','33333333330','104')]);
    const co=(adr)=>{const c=newCompany({unvan:'POLAR KİMYA SANAYİ VE TİCARET ANONİM ŞİRKETİ',iliski:ILISKI[1]});c.sicil='314247';c.mudurluk='ANKARA TİCARET SİCİLİ MÜDÜRLÜĞÜ';if(adr)c.adres=adr;return c};
    for(const [i,ad,adr] of [[0,'TÜRKAN ASLAN',''],[1,'TÜRKAN ASLAN',''],[2,'REFİK GÜL','DOLU ADRES (dokunulmamalı)']])await Store.saveResearch({pid:'pA',idx:i,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad,rol:'Borçlu'})],companies:[co(adr)]});
    await Store.saveResearch({pid:'pA',idx:3,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad:'İLGİSİZ KİŞİ',rol:'Borçlu'})],companies:[]})});
  await p.reload();await p.waitForTimeout(1500);
  const TXT=mk('314247','POLAR KİMYA SANAYİ VE TİCARET ANONİM ŞİRKETİ','01.02.2010','Yeni Kuruluş','50.000,00 TL')+mk('314247','POLAR KİMYA SANAYİ VE TİCARET ANONİM ŞİRKETİ','12.03.2019','Tasfiyeye Giriş','50.000,00 TL');
  /* 3) Aşamalar OCR kartı: tek liste → ilgili tüm föylere */
  const TX2=TXT;
  await p.evaluate(async TX2=>{await openPortfolio('pA');const id='pA--havuz--hv1xxxxxxxxxxxxxxxxx';const ana=tsgParse([{p:1,gp:1,t:TX2}]);ana.v=TSG_PV;const an=await TSGS.putAna(id,ana);
    await TSGS.set('tsg_txt',id+'__1',{doc:id,p:1,t:TX2,hdr:'',conf:90,mode:'ocr',lines:[]});
    await TSGS.set('tsg_doc',id,{id,pid:'pA',idx:'havuz',hash:'hv1xxxxxxxxxxxxxxxxxxxx',name:'havuz.pdf',size:1048576,pages:1,uploadedAt:'2026-11-21T10:00:00Z',status:'tamam',n:0,an,ilanN:1,mode:'ocr',conf:90,gTarih:'05.06.2021',gSayi:'1000',analizAt:'x'});
    showScreen('asama');S.asK='ts';TSG.hub.docs=null;TSG.hub.tab='ocr';renderAsama()},TX2);await p.waitForTimeout(4000);
  const ak=await p.evaluate(()=>{const w=document.querySelector('#tsHub [data-tshak="pA--havuz--hv1xxxxxxxxxxxxxxxxx|all"]');return w&&{btn:(w.querySelector('[data-tsh="ak"]')||{}).textContent,f:(w.querySelector('.tsh-akf')||{}).textContent,n:w.querySelectorAll('.tsg-pc').length}});
  ok(ak&&ak.n===1&&/3 föy/.test(ak.btn)&&/3 föye aktarılır/.test(ak.f),'Aşamalar\'da tek liste: şirket bir kez, “3 föye aktarılır”',ak);
  await p.click('#tsHub [data-tshak="pA--havuz--hv1xxxxxxxxxxxxxxxxx|all"] [data-tsh="ak"]');await p.waitForTimeout(1500);
  const r0=await p.evaluate(()=>[0,1,2,3].map(i=>{const R=S.research.get(i);const c=(R.companies||[])[0]||{};return {kur:c.kurulus||'',adr:c.adres||'',n:(R.companies||[]).length}}));
  ok(r0[0].kur&&r0[1].kur&&r0[2].kur,'Aşamalar\'dan tek tıkla 3 föyün hepsine aktarıldı',r0);
  ok(r0[2].adr==='DOLU ADRES (dokunulmamalı)'&&r0[0].adr&&r0[0].adr!==r0[2].adr,'Boş adres doldu, dolu adres ezilmedi',r0);
  ok(r0[3].n===0,'İlgisiz föye hiçbir şey yazılmadı',r0[3]);
  /* 2) Aşamalar: aynı ada sahip föyler dosya no ile ayrılır; şirkete tıklayınca föyde o şirketin detayı */
  await p.evaluate(()=>{showScreen('asama');S.asK='ts';TSG.hub.docs=null;TSG.hub.tab='sirket';TSG.hub.st='';renderAsama()});await p.waitForTimeout(3500);
  const fy=await p.evaluate(()=>{const r=[...document.querySelectorAll('#tsHub .tsh-t tbody tr')].find(x=>/POLAR/.test(x.textContent));return r&&[...r.querySelectorAll('.tsh-fy')].map(x=>x.textContent.trim())});
  ok(fy&&fy.length===3&&fy.filter(x=>/TÜRKAN ASLAN · #10[12]/.test(x)).length===2,'Aynı adlı iki föy dosya numarasıyla ayrı ayrı görünüyor',fy);
  /* şirket adına tıklamak bir yere götürmez (seçilip kopyalanabilir); “Şirkete git →” götürür */
  await p.click('#tsHub tr:has-text("POLAR") td.tsh-cog b',{position:{x:6,y:6}});await p.waitForTimeout(1200);
  const cp=await p.evaluate(()=>{const b=document.querySelector('#tsHub tr.go td.tsh-cog b');const r=document.createRange();r.selectNodeContents(b);const s=getSelection();s.removeAllRanges();s.addRange(r);return {scr:S.screen,us:getComputedStyle(b).userSelect,sel:String(getSelection()),btn:(b.parentElement.querySelector('.tsh-cgo')||{}).textContent}});
  ok(cp.scr==='asama'&&cp.us!=='none'&&/POLAR KİMYA/.test(cp.sel)&&/Şirkete git/.test(cp.btn||''),'Şirket adına tıklayınca sayfa değişmiyor, ad seçilip kopyalanabiliyor; yanında “Şirkete git →”',cp);
  await p.click('#tsHub tr:has-text("POLAR") td.tsh-cog .tsh-cgo');await p.waitForTimeout(3500);
  const go=await p.evaluate(()=>{const a=document.querySelector('#tsgBox article.tsg-co-card[data-tsgsic="314247"]');const r=a&&a.getBoundingClientRect();return {tab:S.tab,sel:S.sel,card:!!a,inView:!!r&&r.top<innerHeight&&r.bottom>0}});
  ok(go.tab==='tsg'&&go.card&&go.inView,'Şirkete tıklayınca föyün Ticaret Sicil Gazetesi sekmesinde o şirketin kartına gidildi',go);
  await p.screenshot({path:path.join(__dirname,'_toplu1.png')});
  const TXP="Ankara Ticaret Sicili\nMemurluğu'ndan\n\nSicil No: 314247\n\nTicaret Ünvanı:\nPOLAR KİMYA SANAYİ VE TİCARET\nANONİM ŞİRKETİ\n\nAdres: Örnek Mahallesi 1. Sokak\nNo: 2/3 Çankaya/Ankara\n\nYukarıda ticaret sicili numarası,\nünvanı ve adresi yazılı şirkete ait\naşağıdaki hususların 01.02.2010\ntarihinde tescil edildiği ilan olunur.\n\nKonu: Yeni Kuruluş\n\nSermaye: 50.000,00 TL\n\nKuruluş:\nMadde 1-\nAşağıda adları soyadları yazılı\nkurucular arasında bir anonim\nşirket kurulmuştur.\n\n1- Ali Yılmaz; Örnek Mahallesi\n5. Sokak No: 1 Çankaya/Ankara\n30000000328 T.C. Uyruğundadır.\n\nŞirketin İdaresi:\nMadde 8-\nİlk 3 yıl için Ali Yılmaz şirket\nmüdürü olarak seçilmiştir.\n(5/A)(10/314247)\n\n";
  /* 1) föyün içinden aktar → diğer föylere de */
  await p.evaluate(async TXT=>{const id='pA--0--fy1xxxxxxxxxxxxxxxxx';const ana=tsgParse([{p:1,gp:1,t:TXT}]);ana.v=TSG_PV;const an=await TSGS.putAna(id,ana);
    await TSGS.set('tsg_txt',id+'__1',{doc:id,p:1,t:TXT,hdr:'',conf:90,mode:'ocr',lines:[]});
    await TSGS.set('tsg_doc',id,{id,pid:'pA',idx:0,hash:'fy1xxxxxxxxxxxxxxxxxxxx',name:'foy.pdf',size:1048576,pages:1,uploadedAt:'2026-11-20T10:00:00Z',status:'tamam',n:0,an,ilanN:ana.ilanlar.length,mode:'ocr',conf:90,gTarih:'12.03.2019',gSayi:'9812'});
    TSG.cache.clear();showScreen('dosyalar');select(0);S.tab='tsg';renderCard()},TXP);
  await p.waitForTimeout(3000);
  const has=await p.evaluate(()=>document.querySelectorAll('#tsgBox .tsg-prop .tsg-ck[data-key]:checked').length);ok(has>0,'Föyde aktarılacak öneriler işaretli',has);
  await p.click('#tsgBox [data-tsg="aktar"]');await p.waitForTimeout(1500);
  const r1=await p.evaluate(()=>[0,1,2,3].map(i=>{const R=S.research.get(i);return {ali:(R.persons||[]).some(x=>/^ali yılmaz$/.test(String(x.ad).toLocaleLowerCase("tr"))),adr:((R.companies||[])[0]||{}).adres||''}}));
  ok(r1[0].ali&&r1[1].ali&&r1[2].ali,'Föyden aktarınca yeni ortak, aynı şirketin geçtiği diğer 2 föye de eklendi (toplu)',r1);
  ok(r1[2].adr==='DOLU ADRES (dokunulmamalı)','Diğer föydeki dolu alan ezilmedi',r1[2]);
  ok(!r1[3].ali,'İlgisiz föye hiçbir şey yazılmadı',r1[3]);
  const lk=await p.evaluate(async()=>!!(await TSGS.get('tsg_doc','pA--2--fy1xxxxxxxxxxxxxxxxx')));ok(lk,'Gazete diğer föye de bağlandı (kaynak görünür)');
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`\n${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})();
