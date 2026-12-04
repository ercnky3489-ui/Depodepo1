/* Masaüstü YZ ekranı (sol menü: Aşamalar ile İçe Aktarma arası) + yeni YZ araçları (levha gelir, aktif hisse haczi, sermaye artırımı, MERSİS+levha)
   + Gözden kaçan: ikinci onaylı durum değiştirme / acizde kalsın ve geri alma + İşlem Geçmişi tuşu gizli + Excel Portföy Yükleme İçe Aktarma alt sekmesi.
   Hiçbir veri silinmez. Kurgusal veri. node yzmasa.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,900):''))}};
const html='<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
let U;
(async()=>{const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));U='http://127.0.0.1:'+srv.address().port+'/';
  const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.googleapis|fonts\.gstatic|cdnjs/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','K');sessionStorage.setItem('ia-ku','1')});await p.goto(U);await p.waitForTimeout(1500);
  await p.evaluate(async()=>{const N=['KURGU BORÇLU','KURGU ACİZ','KURGU ÜÇ'];await Store.savePortfolio('pY',{name:'Kurgu Y',importedAt:'2026-11-01T10:00:00Z',count:3},N.map((ad,i)=>({i,ad,kimlik:'1000000000'+i,sirket:false,m:'D-'+(100+i),toplam:'12500,5',kef:[],x:{}})))});
  await p.reload();await p.waitForTimeout(2500);await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
  await p.evaluate(async()=>{await openPortfolio('pY');showScreen('dosyalar');
    const R=getR(0);R._fresh=false;R.durum='devam';R.takipTarihi='01.01.2025';const b=R.persons[0];b.kimlik='10000000146';b.adres='Kurgu Mah.';
    const c=newCompany({unvan:'KURGU TİCARET LİMİTED ŞİRKETİ',vkn:'1111111111',iliski:ILISKI[1],kaynakKisi:b.id,adres:'Sanayi Sit. 5'});c.durum='Faal';
    c.yetkililer=[{ad:'KURGU BORÇLU',yetki:'Müdür'}];c.src.mersis={s:'var',n:'aktif',t:Date.now()};
    c.levhalar=[{vd:'KURGU VD',yillar:[{yil:'2024',matrah:'2.000.000,00'},{yil:'2025',matrah:'500.000,00'}]}];R.companies.push(c);
    const h=newCompany({unvan:'HİSSE KURGU ANONİM ŞİRKETİ',vkn:'2222222222',iliski:ILISKI[1],kaynakKisi:b.id,adres:''});h.uyap=[{tc:'10000000146',gorev:'Ortak',bas:'01.03.2025',aktif:true}];R.companies.push(h);S.research.set(0,R);
    const A=getR(1);A._fresh=false;A.durum='aciz';A.sonuc='Tespit yok';A.degerlendirme='Borçlunun eşinin işyeri var.';A.log=[{t:Date.now()-10*864e5,who:'K',m:'Durum: Devam → Aciz'}];S.research.set(1,A);
    MS.tsg={pid:S.pid,at:Date.now(),docs:1,up:[],cos:[{key:'k2',unvan:'HİSSE KURGU A.Ş.',kisiler:[{ad:'KURGU BORÇLU',tc:'',roller:[{r:'Pay devreden',d:'10.06.2025'},{r:'Kurucu ortak',d:'01.01.2019'}],pay:'%40'}],ilanlar:[],
      olaylar:[{t:'sermaye',d:'05.05.2025',txt:'Sermaye 100.000 TL → 1.000.000 TL'}],sermayeler:[{v:'100.000 TL',d:'01.01.2019'},{v:'1.000.000 TL',d:'05.05.2025'}]}]}});
  const snapE=()=>p.evaluate(()=>JSON.stringify([0,1,2].map(i=>{const R=S.research.get(i);return R&&{p:R.persons,c:R.companies}})));const before=await snapE();

  let r=await p.evaluate(()=>{const v=[...document.querySelectorAll('#bottomNav .bn')].filter(x=>x.offsetParent).map(x=>x.textContent.trim());return {ui:document.documentElement.dataset.ui,v}});
  const ia=r.v.findIndex(x=>/Aşamalar/.test(x)),iy=r.v.findIndex(x=>/Yapay Zeka/.test(x)),ii=r.v.findIndex(x=>/İçe Aktarma/.test(x));
  ok(r.ui==='desk'&&ia>=0&&iy===ia+1&&ii>iy,'Sol menüde “Yapay Zeka” Aşamalar ile İçe Aktarma arasında',r);
  await p.click('#bottomNav .bn[data-scr="yz"]');await p.waitForTimeout(600);
  r=await p.evaluate(()=>({sc:S.screen,vis:!document.getElementById('yzScreen').hidden,ly:document.getElementById('layout').hidden,pr:document.querySelector('#bottomNav .bn[data-scr="yz"]').getAttribute('aria-pressed'),tabs:[...document.querySelectorAll('#yzScreen .yz-tabs button')].map(x=>x.dataset.k),sw:document.documentElement.scrollWidth,vw:innerWidth}));
  ok(r.sc==='yz'&&r.vis&&r.ly&&r.pr==='true'&&r.tabs.join()==='kacan,anom,capraz,sicak,tahsil,levha,hisse,sermaye,mlevha'&&r.sw<=r.vw,'Masaüstü YZ ekranı açılıyor: 9 alt sekme, menüde işaretli, taşma yok',r);
  const cards=async k=>{await p.click(`#yzScreen .yz-tabs [data-k="${k}"]`);await p.waitForTimeout(300);return p.evaluate(()=>[...document.querySelectorAll('#yzScreen .yz-cd')].map(x=>x.textContent.replace(/\s+/g,' ')))};
  r=await cards('levha');
  ok(r.length===1&&/KURGU TİCARET/.test(r[0])&&/%75 düştü/.test(r[0])&&/takipten sonra/.test(r[0])&&/DİKKAT/.test(r[0]),'Levha gelir: takipten sonra %75 beyan düşüşü kırmızı',r);
  ok(await p.evaluate(()=>document.querySelectorAll('#yzScreen .yz-bars span').length===2),'Levha gelir: yıllara göre çubuk grafik');
  await p.screenshot({path:'_yz_dk_levha.png'});
  r=await cards('hisse');
  ok(r.length===1&&/HİSSE KURGU/.test(r[0])&&/Pay devreden/.test(r[0])&&/sermaye değişikliği/.test(r[0])&&/adresi eksik/.test(r[0])&&!/KURGU TİCARET/.test(r[0]),'Aktif hisse haczi: haciz sonrası pay devri ve sermaye değişikliği, eksik adres',r);
  r=await cards('sermaye');
  ok(r.length===1&&/HİSSE KURGU/.test(r[0])&&/takipten \d+ gün sonra/.test(r[0])&&/yeni payları/.test(r[0])&&/100\.000 TL → 1\.000\.000 TL/.test(r[0]),'Sermaye: borçlunun ortağı olduğu şirkette takip sonrası artırım',r);
  r=await cards('mlevha');
  ok(r.length===1&&/KURGU TİCARET/.test(r[0])&&/MERSİS ✓/.test(r[0])&&/yetkili/.test(r[0])&&/2025 beyanı/.test(r[0]),'MERSİS+Levha: MERSİS’i ve levhası olan şirket, yetkili ve beyan',r);
  ok(await snapE()===before,'Analiz sekmelerinde gezinmek kişi/şirket kayıtlarını değiştirmedi');
  /* Kaçan: durum değiştir (2 adım) + geri al */
  r=await cards('kacan');ok(r.length===1&&/KURGU ACİZ/.test(r[0])&&/Durumu değiştir/.test(r[0])&&/Acizde kalsın/.test(r[0]),'Kaçan kartında “Durumu değiştir” ve “Acizde kalsın”',r);
  await p.click('#yzScreen [data-yz="dur"]');await p.waitForTimeout(300);
  r=await p.evaluate(()=>({opts:[...document.querySelectorAll('#msSheet [data-yz="dur2"]')].map(x=>x.textContent),d:getR(1).durum}));
  ok(r.opts.length===4&&r.d==='aciz','1. adım: yeni durum seçilir, henüz değişmez',r);
  await p.click('#msSheet [data-yz="dur2"][data-v="devam"]');await p.waitForTimeout(300);
  r=await p.evaluate(()=>({t:document.querySelector('#msSheet').textContent,d:getR(1).durum}));
  ok(/İkinci onay/.test(r.t)&&/Aciz → Devam ediyor/.test(r.t)&&r.d==='aciz','2. adım: ikinci onay ekranı, hâlâ değişmedi',r);
  await p.screenshot({path:'_yz_dk_onay.png'});
  await p.click('#msSheet [data-yz="durok"]');await p.waitForTimeout(400);
  r=await p.evaluate(()=>({d:getR(1).durum,log:getR(1).log.map(l=>l.m),und:!!document.querySelector('#yzScreen .yz-und [data-yz="undo"]'),cards:document.querySelectorAll('#yzScreen .yz-cd').length,deg:getR(1).degerlendirme}));
  ok(r.d==='devam'&&r.log.some(m=>/Durum: Devam ediyor/.test(m))&&!r.und&&r.cards===0&&/eşinin/.test(r.deg),'Onaydan sonra durum Devam, günlüğe yazıldı, föy listeden çıktı, “Geri al” şeridi görünmüyor; değerlendirme yerinde',r);
  await p.evaluate(()=>{const u=YZ.undo[YZ.undo.length-1];yzUndo(u.id)});await p.waitForTimeout(400);
  r=await p.evaluate(()=>({d:getR(1).durum,s:getR(1).sonuc,log:getR(1).log.map(l=>l.m),cards:document.querySelectorAll('#yzScreen .yz-cd').length}));
  ok(r.d==='aciz'&&r.s==='Tespit yok'&&r.log.some(m=>/geri alındı/.test(m))&&r.cards===1,'Geri al: eski durum ve sonuç döndü, föy yine listede',r);
  /* Acizde kalsın (2. onay) → listeden çıkar; yeni bilgi gelince geri döner */
  await p.click('#yzScreen [data-yz="keep"]');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>/ikinci onay/.test(document.querySelector('#msSheet').textContent)&&!getR(1).yzOk),'Acizde kalsın: önce ikinci onay soruluyor');
  await p.click('#msSheet [data-yz="keepok"]');await p.waitForTimeout(400);
  r=await p.evaluate(()=>({d:getR(1).durum,ok:getR(1).yzOk,cards:document.querySelectorAll('#yzScreen .yz-cd').length,kt:(document.querySelector('#yzScreen .yz-kt')||{}).textContent}));
  ok(r.d==='aciz'&&r.ok&&r.ok.kacan&&r.ok.kacan.who==='K'&&r.cards===0&&/1 föy/.test(r.kt||''),'Onaydan sonra aciz kalıyor, Kaçan’da gösterilmiyor (gizlenenler ayrıca görülebilir)',r);
  await p.click('#yzScreen .yz-kt');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>/GÖRÜLDÜ/.test(document.querySelector('#yzScreen .yz-cd').textContent)),'“Göster” ile acizde kalsın denen föyler GÖRÜLDÜ etiketiyle görülebiliyor');
  await p.evaluate(()=>{const A=getR(1);A.persons[0].src.gib={s:'var',n:'FAAL',t:Date.now()};YZ.showKept=false;YZ.cache=null;yzRefresh()});await p.waitForTimeout(300);
  ok(await p.evaluate(()=>document.querySelectorAll('#yzScreen .yz-cd').length===1),'Föye yeni bilgi girilince Kaçan listesine geri dönüyor');
  /* Föyü aç (masaüstü) */
  await p.click('#yzScreen .yz-cd [data-yz="go"]');await p.waitForTimeout(600);
  r=await p.evaluate(()=>({sc:S.screen,sel:S.sel,tab:S.tab,yz:document.getElementById('yzScreen').hidden,ly:document.getElementById('layout').hidden}));
  ok(r.sc==='dosyalar'&&r.sel===1&&r.tab==='degerlendirme'&&r.yz&&!r.ly,'Masaüstünde “Föyü aç” föyü değerlendirme sekmesinde açıyor',r);
  /* İstanbul (HX) menüsü */
  await p.evaluate(()=>{try{hxSetMode(true)}catch(e){document.body.classList.add('hx-on')}});await p.waitForTimeout(800);await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
  r=await p.evaluate(()=>{const v=[...document.querySelectorAll('#bottomNav .bn')].filter(x=>x.offsetParent).map(x=>x.textContent.trim());return {v,gec:!!document.querySelector('#bottomNav .bn.hxn[data-hx="gecmis"]'),tabs:aktTabsHTML()}});
  const ha=r.v.findIndex(x=>/Aşamalar/.test(x)),hy=r.v.findIndex(x=>/Yapay Zeka/.test(x)),hi=r.v.findIndex(x=>/İçe Aktarma/.test(x));
  ok(ha>=0&&hy===ha+1&&hi===hy+1,'İstanbul menüsünde de Yapay Zeka Aşamalar ile İçe Aktarma arasında',r.v);
  ok(r.gec&&!r.v.some(x=>/İşlem Geçmişi/.test(x)),'İşlem Geçmişi tuşu menüde görünmüyor (yalnız gizlendi)',r.v);
  ok(/Excel Portföy Yükleme/.test(r.tabs)&&/İçe Aktarma/.test(r.tabs)&&/Otomasyon/.test(r.tabs),'İçe Aktarma alt sekmeleri: İçe Aktarma · Otomasyon · Excel Portföy Yükleme');
  const hxN=await p.evaluate(()=>HX.data.hx_debtors.length);
  if(!hxN){await p.click('#bottomNav .bn.hxn[data-hxb="aktar"]');await p.waitForTimeout(600);
    r=await p.evaluate(()=>({v:HX.view,t:!!document.querySelector('#hxScreen .yzm-tabs'),pr:document.querySelector('#bottomNav .bn.hxn[data-hxb="aktar"]').getAttribute('aria-pressed')}));
    ok(r.v==='yukle'&&r.t&&r.pr==='true','İstanbul dosyası yokken İçe Aktarma → Excel Portföy Yükleme alt sekmesi açılıyor',r);
    await p.screenshot({path:'_yz_dk_yukle.png'})}
  else ok(true,'(HX dosyası var; boş durum testi atlandı)');
  ok(!errs.length,'Sayfa hatası yok',errs);
  await b.close();srv.close();console.log(`\n${pass} geçti, ${fail} kaldı`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
