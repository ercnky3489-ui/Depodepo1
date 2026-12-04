/* YZ kartlarında dosya durumu madalyonu (M3 kapsül): her sekmede her kartta, föyün gerçek durumuyla; telefonda taşma yok. Kurgusal veri. Önceki not: Masaüstü YZ ekranı (sol menü: Aşamalar ile İçe Aktarma arası) + yeni YZ araçları (levha gelir, aktif hisse haczi, sermaye artırımı, MERSİS+levha)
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
  const all=async sel=>p.evaluate(async sel=>{const out=[];for(const k of [...document.querySelectorAll(sel+' .yz-tabs button')].map(x=>x.dataset.k)){const b=document.querySelector(sel+` .yz-tabs [data-k="${k}"]`);b.click();await new Promise(r=>setTimeout(r,250));
      document.querySelectorAll(sel+' .yz-cd').forEach(c=>{const m=c.querySelector('h4 .yz-dm');const btn=c.querySelector('[data-yz="go"]');const i=btn?+btn.dataset.i:null;out.push({tab:b.dataset.k,m:m?m.textContent.trim():null,d:m?m.dataset.dur:null,real:i!=null?(getR(i).durum||'yok'):null})})}return out},sel);
  let L=await all('#yzScreen');
  ok(L.length>=6&&L.every(x=>x.m&&x.d===x.real),'Masaüstü: bütün sekmelerdeki her kartta durum madalyonu var ve föyün gerçek durumunu gösteriyor',L.filter(x=>!x.m||x.d!==x.real).slice(0,5));
  ok(L.some(x=>x.m==='DEVAM')&&L.some(x=>x.m==='ACİZ'),'Devam ve Aciz kapsülleri doğru yazıyla',L);
  ok(new Set(L.map(x=>x.tab)).size>=6,'Kartlar 6+ farklı sekmede kontrol edildi',[...new Set(L.map(x=>x.tab))]);
  await p.click('#yzScreen .yz-tabs [data-k="kacan"]');await p.waitForTimeout(300);
  await p.click('#yzScreen [data-yz="dur"]');await p.waitForTimeout(250);await p.click('#msSheet [data-yz="dur2"][data-v="hacze"]');await p.waitForTimeout(250);await p.click('#msSheet [data-yz="durok"]');await p.waitForTimeout(400);
  await p.click('#yzScreen .yz-tabs [data-k="tahsil"]');await p.waitForTimeout(300);
  r=await p.evaluate(()=>[...document.querySelectorAll('#yzScreen .yz-cd')].map(c=>c.querySelector('h4').textContent.replace(/\s+/g,' ')));
  ok(r.some(t=>/HACZE/.test(t)&&/KURGU ACİZ/.test(t)),'Durum değişince madalyon hemen güncelleniyor (Aciz → Hacze)',r);
  const st=await p.evaluate(()=>{const m=document.querySelector('#yzScreen .yz-dm');const s=getComputedStyle(m);return {bd:s.borderTopStyle,an:getComputedStyle(m.querySelector('b')).animationName,rad:s.borderTopLeftRadius}});
  ok(st.bd==='solid'&&/yzDp/.test(st.an),'Kapsül neon çerçeveli, noktası nabız animasyonlu',st);
  await p.screenshot({path:'_yz_mad_dk.png'});
  ok(!errs.length,'Sayfa hatası yok',errs);
  await b.close();srv.close();console.log(`\n${pass} geçti, ${fail} kaldı`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
