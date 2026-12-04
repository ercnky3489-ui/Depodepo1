/* Mobil Sicil sekmesi (Gazete + Google) ve Ana Sayfa "kim ne yaptı" — iPhone + Android, masaüstü etkilenmez, yalnız okuma (veri değişmez). Kurgusal veri. node mobsicil.test.js <app.html> */
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,700):''))}};
const html='<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
async function setup(b,ctxOpt,errs){const ctx=await b.newContext(ctxOpt);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.googleapis|fonts\.gstatic|cdnjs/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','K');sessionStorage.setItem('ia-ku','1');window.claude={use:async()=>null}});await p.goto(U);await p.waitForTimeout(1500);
  await p.evaluate(async()=>{const N=['KURGU BORÇLU','KURGU İKİ','KURGU ÜÇ'];await Store.savePortfolio('pS',{name:'Kurgu S',importedAt:'2026-11-01T10:00:00Z',count:3},N.map((ad,i)=>({i,ad,kimlik:'1000000000'+i,sirket:false,m:'D-'+(100+i),toplam:'1000',kef:[],x:{}})))});
  await p.reload();await p.waitForTimeout(2500);await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
  await p.evaluate(async()=>{await openPortfolio('pS');showScreen('dosyalar');const now=Date.now();
    const R=getR(0);R._fresh=false;const b=R.persons[0];b.src.gib={s:'var',n:'FAAL',t:now};b.gibData={vkn:'1',vd:'X',durum:'FAAL'};
    const c=newCompany({unvan:'KURGU İNŞAAT LTD. ŞTİ.',vkn:'1111111111',iliski:ILISKI[0]});c.src.tsg={s:'var',n:'İlan var',t:now-3600e3};
    c.src.google={s:'var',n:'Web araması (01.12.2026, Google): Kurgu İnşaat belediye ihalesini kazandı — https://www.hurriyet.com.tr/kurgu\nWeb araması (01.12.2026, Google): Kurgu İnşaat Ltd — https://www.instagram.com/kurgu'};R.companies.push(c);
    const c2=newCompany({unvan:'KURGU GIDA A.Ş.',vkn:'2222222222',iliski:ILISKI[0]});c2.src.google={s:'yok',n:'Google: sonuç yok'};R.companies.push(c2);
    R.log=[{t:now-600e3,who:'Kerem',m:'GİB: var'},{t:now-900e3,who:'Kerem',m:'Levha eklendi'},{t:now-1200e3,who:'Aslı',m:'Durum: Hacze çıkılabilir'},{t:now-864e5-60e3,who:'Aslı',m:'Şirket eklendi: KURGU GIDA'}];
    S.research.set(0,R);const R2=getR(1);R2._fresh=false;R2.log=[{t:now-300e3,who:'Aslı',m:'GİB: yok'}];S.research.set(1,R2);
    /* okunmuş gazete (kurgusal): ortak değişimi içeren ilan */
    const ana={v:3,ilanlar:[{no:1,unvan:'KURGU İNŞAAT LTD. ŞTİ.',sicil:'12345',tescil:'10.03.2024',konu:'Hisse devri',turler:['Hisse devri'],olaylar:[{t:'devir',txt:'KURGU ORTAK hisselerini KURGU YENİ’ye devretmiştir'}],kisiler:[]},
      {no:2,unvan:'KURGU İNŞAAT LTD. ŞTİ.',sicil:'12345',tescil:'05.01.2015',konu:'Kuruluş',turler:['Kuruluş'],olaylar:[{t:'kurulus',txt:'Şirket kurulmuştur'}],kisiler:[]}]};
    const id='pS--0--kurgu';await TSGS.set('tsg_doc',id,{id,pid:'pS',idx:0,name:'kurgu.pdf',status:'tamam',an:1,uploadedAt:new Date().toISOString()});await TSGS.set('tsg_ana',id+'__0',{s:JSON.stringify(ana)})});
  return {ctx,p}}
let U;
(async()=>{const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));U='http://127.0.0.1:'+srv.address().port+'/';
  const b=await chromium.launch();const errs=[];
  for(const [dev,opt] of [['iPhone 13',devices['iPhone 13']],['Pixel 7 (Android)',devices['Pixel 7']]]){
    console.log('— '+dev);const {ctx,p}=await setup(b,Object.assign({},opt,{defaultBrowserType:undefined}),errs);
    /* föy açılınca uygulamanın eklediği boş yer tutucular ({s:'',n:''}) veri değildir; karşılaştırmada yok sayılır */
    const snap=()=>p.evaluate(()=>JSON.stringify([0,1,2].map(i=>{const R=S.research.get(i);return R&&{p:R.persons,c:R.companies,l:R.log,d:R.durum}}),(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&v.s===''&&v.n===''?undefined:v));const before=await snap();
    /* Ana Sayfa */
    await p.evaluate(()=>mbOpen('home'));await p.waitForTimeout(300);
    let r=await p.evaluate(()=>({h:!!document.querySelector('#mbOv #msHome'),days:document.querySelectorAll('#msHome .ms-day').length,on:(document.querySelector('#msHome .ms-day.on small')||{}).textContent,
      ppl:[...document.querySelectorAll('#msHome .ms-pc')].map(x=>x.querySelector('.ms-pn b').textContent+':'+x.querySelector('.ms-big').firstChild.textContent),
      qs:[...document.querySelectorAll('#msHome .ms-q')].map(x=>x.querySelector('.ms-ql b').textContent+'='+x.querySelector('.ms-qn').textContent),feed:document.querySelectorAll('#msHome .ms-msg').length,
      sw:document.getElementById('mbOv').scrollWidth,vw:innerWidth,minH:Math.min(...[...document.querySelectorAll('#msHome .ms-day,#msHome .ms-q')].map(x=>x.getBoundingClientRect().height))}));
    ok(r.h&&r.days===7&&r.on==='Bugün','Ana Sayfa: “kim ne yaptı” bölümü ve 7 günlük şerit (bugün seçili)',r);
    ok(r.ppl.join(',')==='Aslı:2,Kerem:2','Kişi kartları: bugün kim kaç işlem yaptı',r.ppl);
    {const k=await p.evaluate(()=>[...document.querySelectorAll('#msHome .ms-pc')].map(x=>[...x.querySelectorAll('.ms-br small')].map(y=>y.textContent).sort().join('+')));ok(k.join(',')==='Durum+GİB,GİB+Levha','Kişi kartında işlem türleri (GİB, Levha, Durum) doğru sayılıyor',k)}
    ok(r.qs.length===6&&r.qs.some(q=>/^Google bakılmadı=0$/.test(q))&&r.qs.some(q=>/^GİB bakılmadı=\d+$/.test(q)),'Bekleyen sorgu kuyrukları (6 tür)',r.qs);
    ok(r.feed===4,'Gün akışı: işlemler mesaj balonu olarak',r.feed);
    ok(r.sw<=r.vw&&r.minH>=44,'Yatay taşma yok, dokunma alanları ≥44px',r);
    if(dev.startsWith('iPhone')){await p.evaluate(()=>document.getElementById('msHome').scrollIntoView());await p.screenshot({path:'_ms_home.png'})}
    await p.tap('#msHome .ms-day[data-v="1"]');await p.waitForTimeout(200);
    r=await p.evaluate(()=>({ppl:[...document.querySelectorAll('#msHome .ms-pc .ms-pn b')].map(x=>x.textContent),on:document.querySelector('#msHome .ms-day.on').dataset.v,feed:[...document.querySelectorAll('#msHome .ms-msg b')].map(x=>x.textContent)}));
    ok(r.on==='1'&&r.ppl.join()==='Aslı'&&r.feed.join()==='KURGU BORÇLU','Gün şeridi: dünkü gün seçilince dünkü işlemler',r);
    await p.tap('#msHome .ms-day[data-v="0"]');await p.waitForTimeout(150);
    await p.tap('#msHome .ms-q[data-v="gib"]');await p.waitForTimeout(250);
    r=await p.evaluate(()=>({h:(document.querySelector('#msSheet h3')||{}).textContent,n:document.querySelectorAll('#msSheet .ms-li').length}));
    ok(r.h==='GİB bakılmadı'&&r.n>=1,'Kuyruğa dokununca bekleyen kayıtlar listesi açılıyor',r);
    await p.tap('#msSheet [data-ms="shx"]');await p.waitForTimeout(150);
    await p.tap('#msHome .ms-msg[data-i="1"]');await p.waitForTimeout(700);
    r=await p.evaluate(()=>({open:MF.open,i:MF.i,ov:MB.ov}));ok(r.open&&r.i===1,'Akıştaki işleme dokununca o föy akıllı föyde açılıyor',r);
    await p.evaluate(()=>mfClose());
    /* Sicil sekmesi */
    await p.tap('#mbNav [data-mb-go="sicil"]');await p.waitForTimeout(1500);
    r=await p.evaluate(()=>({ov:MB.ov,pr:document.querySelector('#mbNav [data-mb-go="sicil"]').getAttribute('aria-pressed'),seg:[...document.querySelectorAll('#mbOv .ms-seg button')].map(x=>x.textContent.trim()),
      bars:document.querySelectorAll('#mbOv .ms-bars span').length,kpi:[...document.querySelectorAll('#mbOv .ms-kpi b')].map(x=>x.textContent),
      al:[...document.querySelectorAll('#mbOv .ms-al b')].map(x=>x.textContent),med:document.querySelectorAll('#mbOv .ms-md').length,il:[...document.querySelectorAll('#mbOv .ms-il em')].map(x=>x.textContent),cos:MS.tsg&&MS.tsg.cos.length,
      sw:document.getElementById('mbOv').scrollWidth,vw:innerWidth}));
    ok(r.ov==='sicil'&&r.pr==='true'&&r.seg.join('|')==='📰 Gazete|G Google','Sicil sekmesi açılıyor: Gazete · Google',r);
    ok(r.bars===7&&r.kpi[0]==='1','Haftalık rapor: 7 günlük çubuklar, gazete var sayısı',r);
    ok(r.al.join()==='KURGU İNŞAAT LTD. ŞTİ.','Ortak değişimi alarmı (hisse devri olan şirket)',r.al);
    ok(r.med>=1&&r.il.length===2&&r.cos===1,'Madalyon duvarı ve gazete ilan akışı',r);
    ok(r.sw<=r.vw,'Sicil: yatay taşma yok',r);
    if(dev.startsWith('iPhone'))await p.screenshot({path:'_ms_tsg.png'});
    await p.tap('#mbOv .ms-al');await p.waitForTimeout(250);
    r=await p.evaluate(()=>({h:document.querySelector('#msSheet h3').textContent,ev:[...document.querySelectorAll('#msSheet .ms-tle b')].map(x=>x.textContent),fy:[...document.querySelectorAll('#msSheet .ms-li b')].map(x=>x.textContent)}));
    ok(r.ev.length===2&&/^05\.01\.2015/.test(r.ev[0])&&/Hisse devri/.test(r.ev[1])&&r.fy.join()==='KURGU BORÇLU','Şirket zaman çizgisi (eskiden yeniye) ve bağlı föy',r);
    if(dev.startsWith('iPhone'))await p.screenshot({path:'_ms_tl.png'});
    await p.tap('#msSheet [data-ms="shx"]');
    /* Google */
    await p.tap('#mbOv .ms-seg [data-v="g"]');await p.waitForTimeout(400);
    r=await p.evaluate(()=>({chips:[...document.querySelectorAll('#mbOv .ms-chip')].map(x=>x.textContent.trim()),cards:[...document.querySelectorAll('#mbOv .ms-g b')].map(x=>x.textContent),top:(document.querySelector('#mbOv .ms-gtop')||{}).textContent,neg:(document.querySelector('#mbOv .ms-neg summary')||{}).textContent}));
    ok(r.cards.join()==='KURGU İNŞAAT LTD. ŞTİ.'&&/Haber/.test(r.top)&&/1 şirket/.test(r.neg),'Google bulgu kartı, en güçlü bulgu ve olumsuzlar ayrı',r);
    ok(r.chips.some(c=>/^Haber/.test(c))&&r.chips.some(c=>/^Sosyal/.test(c)),'Kaynak etiketleri (Haber · Sosyal …)',r.chips);
    await p.tap('#mbOv .ms-chip[data-v="sosyal"]');await p.waitForTimeout(200);
    r=await p.evaluate(()=>({on:document.querySelector('#mbOv .ms-chip.on').dataset.v,top:document.querySelector('#mbOv .ms-gtop').textContent}));ok(r.on==='sosyal'&&/Sosyal/.test(r.top),'Etikete dokununca o türdeki sonuçlar öne çıkıyor',r);
    if(dev.startsWith('iPhone'))await p.screenshot({path:'_ms_g.png'});
    await p.tap('#mbOv .ms-g');await p.waitForTimeout(250);
    r=await p.evaluate(()=>({b:[...document.querySelectorAll('#msSheet .ms-big-b')].map(x=>x.textContent),n:document.querySelectorAll('#msSheet a.ms-li').length}));
    ok(r.b.length===1&&/Akıllı föyü aç/.test(r.b[0])&&r.n===2,'Şirketten föye köprü: “Akıllı föyü aç” ve sonuçlar',r);
    await p.tap('#msSheet .ms-big-b');await p.waitForTimeout(700);
    r=await p.evaluate(()=>({open:MF.open,i:MF.i,sh:!!document.querySelector('#msSheet:not([hidden])')}));ok(r.open&&r.i===0&&!r.sh,'Köprü akıllı föyü açıyor',r);
    await p.evaluate(()=>mfClose());
    ok(await snap()===before,'Hiçbir veri değişmedi (yalnız okuma)');
    await ctx.close()}
  console.log('— Masaüstü');const {ctx,p}=await setup(b,{viewport:{width:1400,height:900}},errs);
  const r=await p.evaluate(()=>({ui:document.documentElement.dataset.ui,sic:!!(document.querySelector('[data-mb-go="sicil"]')||{}).offsetParent,home:!!document.getElementById('msHome')}));
  ok(r.ui!=='mob'&&!r.sic&&!r.home,'Masaüstü: Sicil sekmesi ve ana sayfa bölümü görünmüyor',r);
  ok(!errs.length,'Sayfa hatası yok',errs.slice(0,3));
  await ctx.close();await b.close();srv.close();console.log(`\n${pass} geçti, ${fail} kaldı`);process.exit(fail?1:0)})();
