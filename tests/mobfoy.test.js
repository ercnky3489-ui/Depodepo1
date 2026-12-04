/* Mobil Akıllı Dosya Föyü — iPhone + Android görünümü, masaüstü etkilenmez, veri kaybı / tekrar kayıt testleri. Kurgusal veri. node mobfoy.test.js <app.html> */
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,700):''))}};
const html='<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
async function setup(b,ctxOpt,errs){const ctx=await b.newContext(ctxOpt);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.googleapis|fonts\.gstatic|cdnjs/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','K');sessionStorage.setItem('ia-ku','1');window.claude={use:async()=>null}});await p.goto(U);await p.waitForTimeout(1500);
  await p.evaluate(async()=>{const N=['KURGU BORÇLU','KURGU İKİ','KURGU KEFİL'];await Store.savePortfolio('pM',{name:'Kurgu M',importedAt:'2026-11-01T10:00:00Z',count:3},N.map((ad,i)=>({i,ad,kimlik:i===2?'30000000328':'1000000000'+i,sirket:false,m:'D-'+(100+i),toplam:'12500,5',kef:[],x:{}})))});
  await p.reload();await p.waitForTimeout(2500);await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
  await p.evaluate(async()=>{await openPortfolio('pM');showScreen('dosyalar');const R=getR(0);R._fresh=false;R.durum='devam';
    const b=R.persons[0];b.src.gib={s:'var',n:'FAAL',t:Date.now()-864e5};b.gibData={vkn:'1',vd:'X',durum:'FAAL'};b.telefonlar=[{id:'t',tel:'05001112233',def:true}];b.adres='Kurgu Mah.';
    b.sorguGecmis=[{id:'h1',k:'gib',t:Date.now()-3600e3,by:'Akıllı yapıştırma',eski:{s:'yok',n:'eski not'},yeni:{s:'var',n:'FAAL'}}];
    const c=newCompany({unvan:'KURGU TİCARET LTD. ŞTİ.',vkn:'1111111111',mersis:'0111111111100001',faaliyet:'Toptan ticaret',iliski:ILISKI[1]});c.src.tsg={s:'var',n:'İlan var',t:Date.now()};c.uyap=[{ad:'KURGU BORÇLU',gorev:'ortak',aktif:true}];R.companies.push(c);
    R.persons.push(newPerson({ad:'KURGU KEFİL',kimlik:'30000000328',rol:'Kefil'}));R.persons.push(newPerson({ad:'KURGU ORTAK',kimlik:'',rol:'Ortak',sirket:c.id,pay:'%50'}));
    R.persons.push(newPerson({ad:'KURGU EŞ',rol:'Hane',yakinlik:'Eş'}));R.persons[3].src.sgkyet={s:'var',n:'SORGULANAMADI hata',t:Date.now()};
    R.log=[{t:Date.now()-7200e3,who:'K',m:'Şirket eklendi: KURGU TİCARET'}];R.updatedAt=new Date().toISOString();S.research.set(0,R);
    const R2=getR(2);R2._fresh=false;S.research.set(2,R2)});return {ctx,p}}
let U;
(async()=>{const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));U='http://127.0.0.1:'+srv.address().port+'/';
  const b=await chromium.launch();const errs=[];
  for(const [dev,opt] of [['iPhone 13',devices['iPhone 13']],['Pixel 7 (Android)',devices['Pixel 7']]]){
    console.log('— '+dev);const {ctx,p}=await setup(b,Object.assign({},opt,{defaultBrowserType:undefined}),errs);
    let r=await p.evaluate(()=>{select(0);return {open:MF.open,sc:document.getElementById('layout').classList.contains('show-card')}});
    ok(!r.open&&!r.sc,'Dokunma olmadan (açılışta) seçim klasik föyü göstermiyor, liste kalıyor',r);
    await p.tap('.li[data-i="0"]');await p.waitForTimeout(600);
    r=await p.evaluate(()=>({open:MF.open,vis:document.getElementById('mfOv').checkVisibility(),h1:(document.querySelector('#mfOv .mf-h1')||{}).textContent,kv:[...document.querySelectorAll('#mfOv .mf-hero .mf-kv b')].map(x=>x.textContent),prog:(document.querySelector('#mfOv .mf-prog')||{}).textContent,
      prof:(document.querySelector('#mfOv .mf-prof')||{}).textContent,nav:document.getElementById('mbNav')&&document.getElementById('mbNav').checkVisibility(),sw:document.getElementById('mfOv').scrollWidth,vw:innerWidth}));
    ok(r.open&&r.vis&&r.h1==='KURGU BORÇLU','Föy listesinden dokununca akıllı föy tam ekran açılıyor',r);
    ok(r.kv[0]==='Müşteri no D-100'&&/12\.500,50/.test(r.kv[1])&&r.kv[3]!=='—'&&/%\d+/.test(r.prog),'Özet: dosya no, bakiye, alacaklı, son araştırma, ilerleme',r);
    ok(/Borçlu/.test(r.prof)&&/05001112233/.test(r.prof)&&/Faal/.test(r.prof),'İlk ekranda borçlu profili (TCKN, telefon, GİB)',r.prof);
    ok(r.nav===false&&r.sw<=r.vw,'Alt menü gizli, yatay taşma yok',r);
    r=await p.evaluate(()=>{const bar=document.querySelector('#mfOv .mf-bar');const bs=[...bar.querySelectorAll('button')];return {lbl:bs.map(x=>x.textContent.trim()),h:Math.min(...bs.map(x=>x.getBoundingClientRect().height)),bot:bar.getBoundingClientRect().bottom<=innerHeight,
      hs:getComputedStyle(document.querySelector('#mfOv .mf-hs')).overflowX,pcs:document.querySelectorAll('#mfOv .mf-pc').length,ccs:document.querySelectorAll('#mfOv .mf-cc').length,src:[...document.querySelectorAll('#mfOv .mf-sc b')].map(x=>x.textContent)}});
    ok(r.lbl.join('|')==='Araştır|Kişi Ekle|Rapor|Diğer'&&r.h>=44&&r.bot,'Sabit alt çubuk: Araştır · Kişi Ekle · Rapor · Diğer (≥44px dokunma alanı)',r);
    ok(r.hs==='auto'&&r.pcs===4&&r.ccs===1,'Kişi ve şirket kartları yatay kaydırılıyor',r);
    ok(r.src.join('|')==='GİB|SGK|MERSİS|Ticaret Sicili|Google / OSINT|UYAP','Kaynaklar: GİB · SGK · MERSİS · Ticaret Sicili · Google/OSINT · UYAP',r.src);
    r=await p.evaluate(()=>({oth:[...document.querySelectorAll('#mfOv .mf-pc')].map(x=>x.textContent.replace(/\s+/g,' ')).find(t=>/KURGU KEFİL/.test(t)),al:[...document.querySelectorAll('#mfOv .mf-ai b')].map(x=>x.textContent),hist:[...document.querySelectorAll('#mfOv .mf-hist li')].map(x=>x.textContent.replace(/\s+/g,' '))}));
    ok(/1 diğer dosya/.test(r.oth),'Kefil kartında bağlı diğer dosya (aynı TCKN) gösteriliyor',r.oth);
    ok(r.al[0]&&/^Sorgu hatası/.test(r.al[0])&&r.al.some(a=>/Faal mükellef/.test(a))&&r.al.some(a=>/Ortaklık: KURGU ORTAK/.test(a))&&r.al.some(a=>/Yeni şirket bağlantısı/.test(a))&&r.al.some(a=>/Eksik araştırma/.test(a))&&r.al.some(a=>/Tebligat/.test(a)),'Önemli bulgular: hata önce, faal, ortaklık, yeni şirket, eksik araştırma, tebligat',r.al);
    ok(r.hist.some(h=>/GİB: yok → var/.test(h)&&/eski not/.test(h))&&r.hist.some(h=>/Şirket eklendi/.test(h)),'İşlem geçmişi: eski → yeni değer ve tarih',r.hist.slice(0,3));
    /* kaynak kartı → sonuçlar */
    await p.click('#mfOv .mf-sc[data-k="sgk"]');await p.waitForTimeout(300);
    r=await p.evaluate(()=>({h:document.querySelector('#mfSheet h3').textContent,t:document.querySelector('#mfSheet').textContent.replace(/\s+/g,' ')}));
    ok(r.h==='SGK'&&/Hata/.test(r.t)&&/KURGU EŞ/.test(r.t),'Kaynak kartı açılınca sonuçlar ve hata durumu görünüyor',r.h);
    await p.click('#mfSheet [data-mf="shx"]');
    /* kişi detayı */
    await p.evaluate(()=>{[...document.querySelectorAll('#mfOv .mf-pc')].find(x=>/KURGU KEFİL/.test(x.textContent)).click()});await p.waitForTimeout(300);
    r=await p.evaluate(()=>({h:document.querySelector('#mfSheet h3').textContent,go:document.querySelectorAll('#mfSheet [data-mf="go"]').length,tb:document.querySelectorAll('#mfSheet .mf-tb tr').length}));
    ok(r.h==='KURGU KEFİL'&&r.go===1&&r.tb>=8,'Kişi kartı detay profili açıyor (kaynaklar + bağlı dosya)',r);
    /* veri kaybı: ilişki kaldırma kişiyi silmez */
    const before=await p.evaluate(()=>JSON.stringify(getR(0).persons.map(x=>[x.id,x.ad,x.kimlik,x.rol])));
    await p.evaluate(()=>{const o=getR(0).persons.find(x=>x.ad==='KURGU ORTAK');mfEntSheet(o.id)});await p.click('#mfSheet [data-mf="unlink"]');await p.waitForTimeout(150);
    r=await p.evaluate(()=>({t:document.querySelector('#mfSheet').textContent,sirket:getR(0).persons.find(x=>x.ad==='KURGU ORTAK').sirket}));
    ok(/silinmez/.test(r.t)&&r.sirket,'İlişki kaldırma önce onay istiyor (onaysız değişiklik yok)',r.sirket);
    await p.click('#mfSheet [data-mf="unlinkok"]');await p.waitForTimeout(300);
    r=await p.evaluate(()=>{const R=getR(0);const o=R.persons.find(x=>x.ad==='KURGU ORTAK');return {n:R.persons.length,c:R.companies.length,sirket:o.sirket,old:o.eskiBaglantilar,log:R.log.some(l=>/bağlantısı kaldırıldı/.test(l.m)),ids:JSON.stringify(R.persons.map(x=>[x.id,x.ad,x.kimlik,x.rol]))}});
    ok(r.n===4&&r.c===1&&r.sirket===''&&r.old&&r.old[0].unvan==='KURGU TİCARET LTD. ŞTİ.'&&r.old[0].pay==='%50'&&r.log&&r.ids===before,'İlişki kaldırıldı: kişi ve şirket duruyor, eski bağlantı ve işlem kaydı saklandı',r);
    /* kişi ekle: tekrar kayıt otomatik birleştirilmez */
    await p.click('#mfSheet [data-mf="shx"]');await p.click('#mfOv .mf-bar [data-mf="add"]');await p.waitForTimeout(200);
    await p.fill('#mfSheet input[name="ad"]','Kurgu Yeni');await p.fill('#mfSheet input[name="kimlik"]','30000000328');await p.selectOption('#mfSheet select[name="rol"]','Hane');
    const snap=await p.evaluate(()=>JSON.stringify(getR(0).persons));
    await p.click('#mfSheet button[type="submit"]');await p.waitForTimeout(250);
    r=await p.evaluate(()=>({conf:(document.querySelector('#mfSheet .mf-conf')||{}).textContent,same:JSON.stringify(getR(0).persons)}));
    ok(/aynı TCKN/.test(r.conf||'')&&/birleştirilmez/.test(r.conf||'')&&r.same===snap,'Aynı TCKN: çakışma kullanıcıya soruluyor, kayıt değişmiyor/birleşmiyor',r.conf);
    await p.click('#mfSheet .mf-conf [data-mf="shx"]');await p.waitForTimeout(150);
    ok(await p.evaluate(s=>JSON.stringify(getR(0).persons)===s,snap),'Vazgeç: hiçbir şey eklenmedi');
    await p.click('#mfOv .mf-bar [data-mf="add"]');await p.waitForTimeout(150);
    ok(await p.evaluate(()=>document.querySelector('#mfSheet input[name="kimlik"]').value==='30000000328'),'Form taslağı korunuyor');
    await p.click('#mfSheet button[type="submit"]');await p.waitForTimeout(200);await p.click('#mfSheet [data-mf="addforce"]');await p.waitForTimeout(300);
    r=await p.evaluate(s=>{const R=getR(0);const old=JSON.parse(s);return {n:R.persons.length,prefix:JSON.stringify(R.persons.slice(0,old.length))===s,last:R.persons[R.persons.length-1],kef:R.persons.filter(x=>x.kimlik==='30000000328').length,log:R.log.some(l=>/Mobil föyden kişi eklendi: KURGU YENİ/.test(l.m)),card:[...document.querySelectorAll('#mfOv .mf-pc')].some(x=>/KURGU YENİ/.test(x.textContent))}},snap);
    ok(r.n===5&&r.prefix&&r.kef===2&&r.last.ad==='KURGU YENİ'&&r.last.rol==='Hane'&&r.log&&r.card,'“Ayrı kişi olarak ekle”: yeni kişi eklendi, mevcut kayıtlar aynen duruyor',r);
    /* yeni kişi + şirket bağlantısı */
    await p.click('#mfOv .mf-bar [data-mf="add"]');await p.fill('#mfSheet input[name="ad"]','Kurgu Yetkili');await p.selectOption('#mfSheet select[name="rol"]','Yetkili');
    await p.evaluate(()=>{const s=document.querySelector('#mfSheet select[name="sirket"]');s.selectedIndex=1});await p.click('#mfSheet button[type="submit"]');await p.waitForTimeout(300);
    r=await p.evaluate(()=>{const R=getR(0);const x=R.persons.find(p=>p.ad==='KURGU YETKİLİ');return x&&{sirket:x.sirket===R.companies[0].id,n:R.persons.length}});
    ok(r&&r.sirket&&r.n===6,'Kişi ekle + şirket ilişkisi kuruldu',r);
    /* favori */
    await p.click('#mfOv [data-mf="fav"]');await p.waitForTimeout(150);
    r=await p.evaluate(()=>({fav:[...mfFavs()],ls:localStorage.getItem('ia-mf-fav-pM'),on:document.querySelector('#mfOv .mf-top .mf-fav').classList.contains('on')}));
    ok(r.fav.includes(0)&&r.on,'Dosya favorilere eklendi',r);
    /* rapor: onay olmadan başlamıyor */
    r=await p.evaluate(async()=>{let n=0;const o=buildPdf;window.buildPdf=buildPdf=async()=>{n++};document.querySelector('#mfOv [data-mf="pdf"]').click();await new Promise(r=>setTimeout(r,100));const a=n;document.querySelector('#mfSheet [data-mf="pdfok"]').click();await new Promise(r=>setTimeout(r,100));buildPdf=o;return [a,n]});
    ok(r[0]===0&&r[1]===1,'Rapor: onay sayfası, onaydan sonra mevcut PDF raporu çağrılıyor',r);
    /* Araştır: sorgu kendiliğinden başlamıyor */
    await p.click('#mfOv .mf-bar [data-mf="ara"]');await p.waitForTimeout(200);
    r=await p.evaluate(()=>({t:document.querySelector('#mfSheet').textContent,n:document.querySelectorAll('#mfSheet .mf-arc').length}));
    ok(/kendiliğinden başlamaz/.test(r.t)&&r.n>=1,'Araştır: eksik sorgu listesi, otomatik sorgu yok',r.n);
    /* canlı güncelleme */
    await p.click('#mfSheet [data-mf="shx"]');
    await p.evaluate(()=>{const R=getR(0);R.persons[0].src.levha={s:'var',n:'2025',t:Date.now()};R.persons[0].levhalar=[{yil:'2025'}];scheduleList()});await p.waitForTimeout(1200);
    r=await p.evaluate(()=>[...document.querySelectorAll('#mfOv .mf-ai b')].map(x=>x.textContent).some(t=>/Levha gerekli: KURGU BORÇLU/.test(t)));
    ok(!r,'Veri değişince föy kendiliğinden yenileniyor (levha uyarısı kalktı)');
    /* salt okunur */
    r=await p.evaluate(()=>{S.ro=true;const n=getR(0).persons.length;MF.addDraft={ad:'X',kimlik:'',rol:'Hane',yakinlik:'',sirket:'',haneOf:''};const okk=mfAddSave(MF.addDraft);S.ro=false;return [okk,getR(0).persons.length===n]});
    ok(r[0]===false&&r[1],'Yalnız görüntüleme yetkisinde kişi eklenmiyor',r);
    await p.click('#mfOv [data-mf="close"]');await p.waitForTimeout(200);
    r=await p.evaluate(()=>({open:MF.open,sc:document.getElementById('layout').classList.contains('show-card'),list:document.getElementById('listPane').checkVisibility(),nav:document.getElementById('mbNav').checkVisibility()}));
    ok(!r.open&&!r.sc&&r.list&&r.nav,'Kapatınca klasik föy değil, föy listesi + alt menü geliyor',r);
    /* bölümler: mevcut föy bölümleri akıllı föyün içinde */
    await p.tap('.li[data-i="0"]');await p.waitForTimeout(500);
    r=await p.evaluate(()=>({tiles:[...document.querySelectorAll('#mfOv .mf-tl span')].map(x=>x.textContent),pills:[...document.querySelectorAll('#mfOv .mf-pl b')].map(x=>x.textContent)}));
    ok(r.tiles.join('|')==='Kişiler|Şirketler|Toplu sonuç|Toplu detay|Saha|MERSİS|TSG|Bulgular|Değerlendir.|UYAP & Haciz|Borç|Araçlar','Bölümler ızgarası (eski föyün tüm bölümleri)',r.tiles);
    ok(r.pills.includes('Ajan')&&r.pills.includes('Sonuç'),'Özette Ajan ve Sonuç kartları',r.pills);
    const home=await p.evaluate(()=>{const c=document.getElementById('cardPane');return c.parentElement.id});
    await p.click('#mfOv .mf-tl[data-k="kisi"]');await p.waitForTimeout(400);
    r=await p.evaluate(()=>{const h=document.getElementById('mfHost');const c=document.getElementById('cardPane');const tw=c.querySelector('.tabwrap');return {inHost:!!h&&h.contains(c),tw:tw&&tw.checkVisibility(),dh:c.querySelector('.dh')?c.querySelector('.dh').checkVisibility():false,tab:S.tab,title:document.querySelector('#mfPanel .mf-tt b').textContent,sw:document.getElementById('mfPanel').scrollWidth<=innerWidth+1}});
    ok(r.inHost&&r.tw&&!r.dh&&r.tab==='kisi'&&/Kişiler/.test(r.title),'Kişiler bölümü akıllı föyün içinde açılıyor (eski föy başlığı yok)',r);
    const n0=await p.evaluate(()=>getR(0).persons.length);
    await p.evaluate(()=>{const b=document.querySelector('#mfHost [data-act="add-hane"]');b&&b.click()});await p.waitForTimeout(300);
    r=await p.evaluate(()=>({n:getR(0).persons.length,in:document.getElementById('mfHost').contains(document.getElementById('cardPane')),tw:document.querySelector('#mfHost .tabwrap').checkVisibility()}));
    ok(r.n===n0+1&&r.in&&r.tw,'Bölüm içindeki mevcut düzenleme aracı çalışıyor (hane eklendi), panel yerinde',r);
    await p.click('#mfPanel [data-mf="secback"]');await p.waitForTimeout(300);
    r=await p.evaluate(()=>({home:document.getElementById('cardPane').parentElement.id,panel:!!document.getElementById('mfPanel'),pcs:document.querySelectorAll('#mfOv .mf-pc').length,mfh:document.querySelectorAll('[data-mfh]').length}));
    ok(r.home===home&&!r.panel&&r.pcs===n0+1&&r.mfh===0,'Geri: föy bölümü yerine döndü, özet yeni kişiyle güncel',r);
    await p.click('#mfOv .mf-tl[data-k="araclar"]');await p.waitForTimeout(300);
    r=await p.evaluate(()=>({t:document.querySelector('#mfHost #tacc').checkVisibility(),tw:document.querySelector('#mfHost .tabwrap').checkVisibility()}));
    ok(r.t&&!r.tw,'Araçlar (yapıştırma) bölümü açılıyor',r);await p.click('#mfPanel [data-mf="secback"]');
    await p.click('#mfOv .mf-tl[data-k="borc"]');await p.waitForTimeout(300);
    ok(await p.evaluate(()=>document.querySelector('#mfHost .dh-hero .amounts').checkVisibility()),'Borç bölümü: tutarlar');await p.click('#mfPanel [data-mf="secback"]');
    /* durum: dokun → seç */
    await p.click('#mfOv .mf-hero [data-mf="durum"]');await p.waitForTimeout(200);
    await p.click('#mfSheet [data-mf="setdur"][data-v="aciz"]');await p.waitForTimeout(300);
    r=await p.evaluate(()=>{const R=getR(0);return {d:R.durum,s:R.sonuc,log:R.log.some(l=>l.m==='Durum: Aciz'),tag:document.querySelector('#mfOv .mf-hero .mf-tag').textContent}});
    ok(r.d==='aciz'&&r.s==='Tespit yok'&&r.log&&/Aciz/.test(r.tag),'Durum seçimi mevcut kuralla işlendi (Aciz → Tespit yok, işlem kaydı)',r);
    /* hero sola çek → durum sayfası */
    const sw=async(sel,dx)=>p.evaluate(([sel,dx])=>{const el=document.querySelector(sel);const r=el.getBoundingClientRect();const y=r.top+20,x=r.right-30;
      const T=(x)=>new Touch({identifier:1,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(x)]}));
      for(let k=1;k<=6;k++)document.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,touches:[T(x+dx*k/6)]}));document.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[]}))},[sel,dx]);
    await sw('#mfOv .mf-hero',-140);await p.waitForTimeout(300);
    ok(await p.evaluate(()=>MF.sheet==='durum'),'Özet kartı sola çekilince durum seçimi açılıyor');
    await p.click('#mfSheet [data-mf="shx"]');await p.click('#mfOv [data-mf="close"]');await p.waitForTimeout(300);
    /* listede sola çek → durum şeridi */
    await sw('#listPane .li[data-i="1"]',-160);await p.waitForTimeout(300);
    r=await p.evaluate(()=>({strip:[...document.querySelectorAll('#listPane .li[data-i="1"] .mf-sw button')].map(x=>x.textContent),open:MF.open}));
    ok(r.strip.join('|')==='Başlanmadı|Devam|Hacze|Aciz|Talimat'&&!r.open,'Listede satır sola çekilince durum şeridi çıkıyor, föy açılmıyor',r);
    await p.tap('#listPane .li[data-i="1"] [data-mfsw="hacze"]');await p.waitForTimeout(600);
    r=await p.evaluate(()=>{const R=getR(1);return {d:R.durum,s:R.sonuc,open:MF.open,n0:getR(0).durum}});
    ok(r.d==='hacze'&&r.s==='Tespit var'&&!r.open&&r.n0==='aciz','Şeritten “Hacze” işaretlendi; yalnız o dosya değişti, föy açılmadı',r);
    /* kişi profili ayrı ekranı yok */
    r=await p.evaluate(()=>{openProfile(0,getR(0).persons[0].id);return {scr:S.screen,open:MF.open,sh:MF.sheet}});
    ok(r.scr!=='prof'&&r.open&&/^ent:/.test(r.sh),'Kişi profili ayrı ekran yerine akıllı föyde açılıyor',r);
    await p.evaluate(()=>mfClose());
    /* alt menü ve ana sayfa */
    r=await p.evaluate(()=>{mbOpen('home');return {tabs:[...document.querySelectorAll('#mbNav .mb-nl')].map(x=>x.textContent),secs:[...document.querySelectorAll('#mbOv > *')].map(x=>x.className)}});
    ok(r.tabs.join('|')==='Ana Sayfa|Föyler|YZ|Saha|Sicil','Mobil alt menüde Ofis yok, yerine Sicil; Pano yerine YZ',r.tabs);
    ok(r.secs.length===4&&/mb-top/.test(r.secs[0])&&/mb-pick/.test(r.secs[1])&&/mf-st-row/.test(r.secs[2])&&/ms-home/.test(r.secs[3]),'Ana Sayfa: üst bant + portföy seçimi + bugünün hikâyeleri + kim ne yaptı',r.secs);
    r=await p.evaluate(()=>{const b=document.querySelector('#mbOv .mf-sto[data-mfst="pM"]');return b&&{on:b.classList.contains('on'),n:+(b.querySelector('em')||{}).textContent}});
    ok(r&&r.on&&r.n>=5,'Açık portföyün hikâye halkası bugünkü işlem sayısıyla parlıyor',r);
    if(dev.startsWith('iPhone'))await p.screenshot({path:'_mf_home.png'});
    await p.tap('#mbOv .mf-sto[data-mfst="pM"]');await p.waitForTimeout(300);
    if(dev.startsWith('iPhone'))await p.screenshot({path:'_mf_story.png'});
    r=await p.evaluate(()=>({vis:document.getElementById('mfStory').checkVisibility(),t:document.querySelector('#mfStory .mf-sl').textContent.replace(/\s+/g,' '),bars:document.querySelectorAll('#mfStory .mf-sl-bars i').length}));
    ok(r.vis&&/işlem · \d+ föy/.test(r.t)&&/Durum/.test(r.t)&&r.bars>=3,'Hikâye: bugünün özeti (işlem, föy, türler) ve ilerleme çubukları',r);
    await p.mouse.click(350,400);await p.waitForTimeout(250);
    r=await p.evaluate(()=>({h:document.querySelector('#mfStory h3').textContent,li:document.querySelectorAll('#mfStory .mf-sl-l li').length,go:!!document.querySelector('#mfStory [data-mfsg]')}));
    ok(r.li>=1&&r.go&&/KURGU/.test(r.h),'Sonraki slayt: föy föy bugün yapılanlar + “Föyü aç”',r);
    const gi=await p.evaluate(()=>+document.querySelector('#mfStory [data-mfsg]').dataset.mfsg);
    await p.click('#mfStory [data-mfsg]');await p.waitForTimeout(700);
    r=await p.evaluate(()=>({st:document.getElementById('mfStory').hidden,open:MF.open,i:MF.i}));
    ok(r.st&&r.open&&r.i===gi,'Hikâyeden föye dokununca akıllı föy açılıyor',r);
    await p.evaluate(()=>{mfClose();mbClose()});
    if(dev.startsWith('iPhone')){await p.evaluate(()=>{mfOpen(0)});await p.waitForTimeout(400);await p.screenshot({path:'_mobfoy_iphone.png'});await p.evaluate(()=>{document.querySelector('#mfOv .mf-body').scrollTop=520});await p.waitForTimeout(200);await p.screenshot({path:'_mobfoy_iphone2.png'});
      await p.evaluate(()=>mfSec('kisi'));await p.waitForTimeout(400);await p.screenshot({path:'_mobfoy_iphone3.png'});await p.evaluate(()=>mfSecClose(true))}
    await ctx.close()}
  /* masaüstü */
  console.log('— Masaüstü');const {ctx,p}=await setup(b,{viewport:{width:1400,height:900}},errs);
  await p.click('.li[data-i="0"]');await p.waitForTimeout(600);
  let r=await p.evaluate(()=>({ui:document.documentElement.getAttribute('data-ui'),open:MF.open,ov:!!document.getElementById('mfOv')&&!document.getElementById('mfOv').hidden,fab:false,card:!!document.querySelector('#cardPane .dh-hero'),forced:mfOpen(0)}));
  ok(r.ui==='desk'&&!r.open&&!r.ov&&!r.fab&&r.card&&r.forced===false,'Masaüstü: akıllı föy açılmıyor, klasik föy kartı aynen',r);
  r=await p.evaluate(()=>({base:mfHTML.length===2&&/mf-i/.test(mfHTML.toString()),mine:typeof mfxHTML==='function'}));
  ok(r.base&&r.mine,'Mevcut MERSİS kart fonksiyonu (mfHTML) ezilmedi; mobil föy ayrı adla',r);
  await ctx.close();
  ok(!errs.length,'Sayfa hatası yok',errs);
  await b.close();srv.close();console.log(`\n${pass} geçti, ${fail} kaldı`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
