/* Mobil Föyler ekranı: P1 neon durum halkası + yuvarlak durum tuşları, S1 neon şeritli satırlar. Yalnız görünüm, veri değişmez, masaüstü etkilenmez. Kurgusal veri. node mobliste.test.js <app.html> */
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
    await p.evaluate(()=>{const R=getR(1);R._fresh=false;R.durum='aciz';S.research.set(1,R);renderList()});await p.waitForTimeout(400);
    /* föy açılınca uygulamanın eklediği boş yer tutucular ({s:'',n:''}) veri değildir; karşılaştırmada yok sayılır */
    const snap=()=>p.evaluate(()=>JSON.stringify([0,1,2].map(i=>{const R=S.research.get(i);return R&&{p:R.persons,c:R.companies,l:R.log,d:R.durum}}),(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&v.s===''&&v.n===''?undefined:v));const before=await snap();
    let r=await p.evaluate(()=>({mp:!!document.querySelector('#mbLH.mp-on'),d:!!document.querySelector('#mbLH .mb-ld.mp-d'),nb:[...document.querySelectorAll('#mbLH .mp-nb')].map(x=>x.dataset.v+':'+x.querySelector('b').textContent+':'+x.querySelector('small').textContent),
      on:[...document.querySelectorAll('#mbLH .mp-nb.on')].map(x=>x.dataset.v),h:Math.min(...[...document.querySelectorAll('#mbLH .mp-nb')].map(x=>x.getBoundingClientRect().height)),x:!!document.querySelector('#mbLH .mb-lx'),hx:document.querySelectorAll('#mbLH .mb-lwc').length,sw:document.documentElement.scrollWidth,vw:innerWidth}));
    ok(r.mp&&r.d,'Föyler üst paneli neon halka görünümünde',r);
    ok(r.nb.join('|')==='all:3:Tümü|:1:Başlanmadı|devam:1:Devam|hacze:0:Hacze|aciz:1:Aciz|tamam:0:Talimat'&&r.on.join()==='all','Altı büyük yuvarlak durum tuşu, sayılarıyla; “Tümü” seçili',r);
    ok(r.h>=44&&r.x&&r.sw<=r.vw,'Tuşlar ≥44px, Excel tuşu duruyor, yatay taşma yok',r);
    r=await p.evaluate(()=>{const lp=document.querySelector('#listPane'),l=document.querySelector('#listPane .list');lp.scrollTop=1e5;const rows=[...l.querySelectorAll('.li')];const last=rows[rows.length-1].getBoundingClientRect(),pr=lp.getBoundingClientRect();const o={lov:getComputedStyle(l).overflowY,lh:Math.round(l.getBoundingClientRect().height),sc:lp.scrollTop>0||lp.scrollHeight<=lp.clientHeight+1,vis:last.bottom<=pr.bottom+1&&last.top>=pr.top-1};lp.scrollTop=0;return o});
    ok(r.lov==='visible'&&r.sc&&r.vis,'Föyler: üst panel ile liste birlikte aşağı kayar, son föye ulaşılır',r);
    await p.tap('#mbLH .mp-nb[data-v="aciz"]');await p.waitForTimeout(900);
    r=await p.evaluate(()=>({f:S.fDurum,on:[...document.querySelectorAll('#mbLH .mp-nb.on')].map(x=>x.dataset.v),anim:!!document.querySelector('#mbLH .mp-nb.on.anim'),rows:[...document.querySelectorAll('.list-pane .list .li')].map(x=>x.dataset.i)}));
    ok(r.f==='aciz'&&r.on.join()==='aciz'&&r.anim&&r.rows.join()==='1','Tuşa basınca halka dolar, tuş yanar ve liste o duruma süzülür',r);
    if(dev.startsWith('iPhone'))await p.screenshot({path:'_mp_panel.png'});
    await p.tap('#mbLH .mp-nb[data-v="all"]');await p.waitForTimeout(500);
    r=await p.evaluate(()=>{const d=document.querySelector('#mbLH .mb-ld');d.dispatchEvent(new MouseEvent('click',{bubbles:true}));return {t:d.querySelector('.mp-rg').style.transform,txt:d.querySelector('text').parentNode===d,f:S.fDurum,n:document.querySelectorAll('.list-pane .list .li').length}});
    ok(/rotate\(\d+deg\)/.test(r.t)&&r.t!=='rotate(0deg)'&&r.txt&&r.f==='all'&&r.n===3,'Halkaya dokununca döner; “Tümü” ile bütün föyler geri geliyor',r);
    r=await p.evaluate(()=>{const g=i=>{const li=document.querySelector(`.list-pane .list .li[data-i="${i}"]`);const cs=getComputedStyle(li);return {c:cs.getPropertyValue('--c').trim(),bl:cs.borderLeftWidth,sh:cs.boxShadow!=='none'}};return {a:g(0),b:g(1),c:g(2)}});
    ok(r.a.c==='#F5B84B'&&r.b.c==='#FF5C7A'&&r.a.bl==='4px'&&r.a.sh,'Satırlar: duruma göre renkli neon sol şerit (Devam sarı, Aciz kırmızı)',r);
    await p.evaluate(()=>document.querySelector('.list-pane .list .li[data-i="2"]').scrollIntoView({block:'center'}));
    if(dev.startsWith('iPhone'))await p.screenshot({path:'_mp_rows.png'});
    await p.tap('.list-pane .list .li[data-i="0"]');await p.waitForTimeout(700);
    r=await p.evaluate(()=>({open:MF.open,i:MF.i}));ok(r.open&&r.i===0,'Satıra dokununca akıllı föy açılıyor (davranış aynı)',r);
    await p.evaluate(()=>mfClose());
    ok(await snap()===before,'Hiçbir veri değişmedi');
    await ctx.close()}
  console.log('— Masaüstü');const {ctx,p}=await setup(b,{viewport:{width:1400,height:900}},errs);
  const r=await p.evaluate(()=>{renderList();const li=document.querySelector('.list-pane .list .li');return {ui:document.documentElement.dataset.ui,mp:!!document.querySelector('#mbLH.mp-on'),bl:getComputedStyle(li).borderLeftWidth,c:getComputedStyle(li).getPropertyValue('--c').trim()}});
  ok(r.ui!=='mob'&&!r.mp&&r.c==='','Masaüstü: Föyler listesi değişmedi',r);
  ok(!errs.length,'Sayfa hatası yok',errs.slice(0,3));
  await ctx.close();await b.close();srv.close();console.log(`\n${pass} geçti, ${fail} kaldı`);process.exit(fail?1:0)})();