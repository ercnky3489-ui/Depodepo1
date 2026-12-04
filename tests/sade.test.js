/* Sadeleştirme: Haciz Operasyon Planı ve Sonuç listesi kaldırıldı, TSG animasyonu yok, pano kartları ve ilişki haritası yok,
   TSG şirket arama kutusu; görseller sınırlı eşzamanlı okunur ve okunamayan görsel kaybolmaz · node sade.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);const SRC=fs.readFileSync(APP,'utf8');
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,700):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+SRC+'</body></html>';
  const srv=http.createServer((q,r)=>{if(q.url!=='/'&&!q.url.startsWith('/?')){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:1000}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await ctx.route(/cdnjs\.cloudflare\.com/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1200);
  await p.evaluate(async()=>{const N=40;const D=i=>({i,ad:'KİŞİ '+i,kimlik:String(10000000000+i*7),sirket:false,m:String(i),m2:'',gib:'',anapara:5,toplam:10,not:'',kef:[],x:{}});
    const ds=[];for(let i=0;i<N;i++)ds.push(D(i));await Store.savePortfolio('pA',{name:'A',importedAt:'2026-11-01T10:00:00Z',count:N},ds);
    for(let i=0;i<N;i++){const c=newCompany({unvan:'FİRMA '+i+' TİCARET LİMİTED ŞİRKETİ',iliski:ILISKI[1]});c.sicil=String(1000+i);
      await Store.saveResearch({pid:'pA',idx:i,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad:'KİŞİ '+i,rol:'Borçlu'})],companies:[c]})}});
  await p.reload();await p.waitForTimeout(1200);
  /* 1 · Haciz Operasyon Planı */
  ok(!SRC.includes('Hacze giden yol · açık borçlu kaydı')&&!SRC.includes('Uygunluk motoru · bütün borçlu kayıtları</h6>')&&!SRC.includes('<h6>Modül</h6>'),'Pano: Hacze giden yol, Araştırma kapsamı, Uygunluk motoru, Modül kartları kaldırıldı');
  ok(!SRC.includes('${mnHTML()}'),'Çakışma analizi · ilişki haritası panoda gösterilmiyor');
  const ops=await p.evaluate(()=>{const b=document.querySelector('#bottomNav .bn[data-hx="ops"]');return {vis:!!b&&getComputedStyle(b).display!=='none',sub:typeof HX_SUB!=='undefined'&&!!HX_SUB.ops}});
  ok(!ops.vis&&!ops.sub,'Haciz Operasyon Planı sekmesi ve alt sekmeleri yok',ops);
  const hv=await p.evaluate(()=>{const o=HX.view;let v;try{hxShow('istihkak');v=HX.view}catch(e){v='err:'+e.message}try{showScreen('dosyalar')}catch(e){}return v});ok(hv==='genel','Operasyon alt sekmesine gidilmek istenirse Genel bakış açılır',hv);
  /* 2 · Sorgulamalar › Sonuç listesi */
  const hz=await p.evaluate(async()=>{await openPortfolio('pA');S.hzTab='pano';showScreen('hizli');await new Promise(r=>setTimeout(r,600));return {tabs:[...document.querySelectorAll('#hizliScreen .hz-tab')].map(x=>x.dataset.hzTab),t:S.hzTab}});
  ok(!hz.tabs.includes('pano')&&hz.tabs.includes('hizli')&&hz.t==='hizli','Sorgulamalar alt sekmelerinde “Sonuç listesi” yok',hz);
  /* 3 · TSG animasyonu yok, sayı kalır */
  const an=await p.evaluate(()=>{const d=document.createElement('span');d.className='tsg-medal new';document.body.appendChild(d);const a=getComputedStyle(d).animationName,a2=getComputedStyle(d,'::after').animationName,disp=getComputedStyle(d,'::after').display;d.remove();
    const s=document.createElement('div');s.className='tsh-pg';s.innerHTML='<i></i>';document.body.appendChild(s);const a3=getComputedStyle(s.querySelector('i')).animationName;s.remove();return {a,a2,disp,a3}});
  ok(an.a==='none'&&(an.a2==='none'||an.disp==='none')&&an.a3==='none','Ticaret Sicil Gazetesi animasyonları kapalı',an);
  /* 6 · arama kutusu, kaynak çipleri yok, gazeteler okunmadan durum gösterilmez */
  await p.evaluate(()=>{TSG.hub.viz=null;showScreen('asama');S.asK='ts';TSG.hub.tab='sirket';renderAsama()});
  const ld=await p.evaluate(()=>!!document.querySelector('#tsHub .tsh-ld'));ok(ld,'Gazeteler okunurken liste yerine “okunuyor” (durumlar sonradan değişmesin)');
  await p.waitForTimeout(2500);
  const sb=await p.evaluate(()=>({chips:!!document.querySelector('#tsHub .tsh-chips, #tsHub .tsh-ch'),q:!!document.querySelector('#tsHub .tsh-qbar .tsh-qf #tshQ'),n:(document.querySelector('#tsHub .tsh-qn')||{}).textContent,ld:!!document.querySelector('#tsHub .tsh-ld'),med:(document.querySelector('#asamaScreen .as-med[data-as="ts"] .as-mc')||{}).textContent}));
  ok(!sb.chips&&sb.q&&/40 şirket/.test(sb.n)&&!sb.ld,'Kaynak çipleri yok; arama kutusu ve sonuç sayısı var',sb);
  ok(sb.med==='0','Yuvarlakta bakılan sayısı (gazeteler okununca)',sb.med);
  await p.fill('#tshQ','FİRMA 12');await p.waitForTimeout(600);
  const sr=await p.evaluate(()=>({n:document.querySelectorAll('#tsHub .tsh-t tbody tr').length,x:!!document.querySelector('#tsHub [data-tsh="qx"]')}));ok(sr.n===1&&sr.x,'Arama süzüyor, temizle düğmesi çıkıyor',sr);
  await p.click('#tsHub [data-tsh="qx"]');await p.waitForTimeout(400);
  const sc=await p.evaluate(()=>({n:document.querySelectorAll('#tsHub .tsh-t tbody tr').length,q:document.getElementById('tshQ').value}));ok(sc.n===40&&sc.q==='','Temizle ile tüm liste geri geldi',sc);
  await p.screenshot({path:path.join(__dirname,'_sade1.png')});
  /* 7 · görseller: en çok 4 eşzamanlı; okunamayan görsel kaybolmaz, yeniden denenir */
  const md=await p.evaluate(async()=>{const real=Store.loadMedia;let run=0,max=0,calls=0;const failed=new Set();
    Store.loadMedia=async(pid,idx)=>{calls++;run++;max=Math.max(max,run);await new Promise(r=>setTimeout(r,30));run--;if(idx%5===0&&!failed.has(idx)){failed.add(idx);const e=new Error('yoğun');e.code='resource_exhausted';throw e}return [{id:'m'+idx,entId:'x',label:'L',dataUrl:'data:,'}]};
    S.media=new Map();await Promise.all(S.debtors.map(d=>loadMedia(d.i)));const early=[...S.media.values()].filter(a=>!a.length).length;
    await new Promise(r=>setTimeout(r,5500));const late=S.debtors.filter(d=>!(S.media.get(d.i)||[]).length).length;Store.loadMedia=real;return {max,early,late,calls}});
  ok(md.max<=4,'Görseller en çok 4 eşzamanlı okunuyor',md);
  ok(md.early===8&&md.late===0,'Okunamayan görseller kalıcı “yok” sayılmadı; yeniden denenip geldi',md);
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`\n${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})();
