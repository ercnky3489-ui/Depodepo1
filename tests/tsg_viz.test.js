/* TSG · Gazeteden görünümü (özet cümle + mini zaman çizelgesi + sermaye eğrisi), A→Z, föyler tek tek, MERSİS müdürlüğü, okunmamışta boş, föyler arası bağlama · node tsg_viz.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,900):''))}};
const mkTc=b9=>{const d=b9.split('').map(Number);const d10=(((d[0]+d[2]+d[4]+d[6]+d[8])*7-(d[1]+d[3]+d[5]+d[7]))%10+10)%10;const d11=(d.reduce((x,y)=>x+y,0)+d10)%10;return b9+d10+d11};
const A=mkTc('100000001');
const head=(t)=>`Ankara Ticaret Sicili\nMemurluğu'ndan\n\nSicil No: 100001\n\nTicaret Ünvanı:\nDENEME YAPI İNŞAAT SANAYİ\nTİCARET LİMİTED ŞİRKETİ\n\nAdres: Örnek Mahallesi 1. Sokak\nNo: 2/3 Çankaya/Ankara\n\nYukarıda ticaret sicili numarası,\nünvanı ve adresi yazılı şirkete ait\naşağıdaki hususların ${t}\ntarihinde tescil edildiği ilan olunur.\n\n`;
const TXT=head('10.01.2012')+`Konu: Yeni Kuruluş\n\nSermaye: 20.000,00 TL\n\nKuruluş:\nMadde 1-\nAşağıda adları soyadları yazılı\nkurucular arasında bir limited\nşirket kurulmuştur.\n\n1- Ayşe Deneme; Örnek Mahallesi\n5. Sokak No: 1 Çankaya/Ankara\n${A} T.C. Uyruğundadır.\n\nŞirketin İdaresi:\nMadde 8-\nİlk 5 yıl için Ayşe Deneme şirket\nmüdürü olarak seçilmiştir.\n(5/A)(10/100001)\n\n`
  +head('05.06.2016')+`Konu: Sermaye Artırımı\n\nSermaye: 250.000,00 TL\n(5/A)(10/100001)\n\n`
  +head('12.03.2019')+`Konu: Tasfiyeye Giriş\n\n(5/A)(10/100001)\n\n`;
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{if(q.url!=='/'&&!q.url.startsWith('/?')){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:1000},reducedMotion:'reduce'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await ctx.route(/cdnjs\.cloudflare\.com/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1200);
  await p.evaluate(async A=>{const D=(i,ad,k)=>({i,ad,kimlik:k,sirket:false,m:String(i+1),m2:'',gib:'',anapara:5,toplam:10,not:'',kef:[],x:{}});
    await Store.savePortfolio('pA',{name:'A',importedAt:'2026-11-01T10:00:00Z',count:3},[D(0,'ZEYNEP SON','33333333330'),D(1,'AYŞE DENEME',A),D(2,'BURAK ORTA','22222222220')]);
    const co=(u,sic,mud)=>{const c=newCompany({unvan:u,iliski:ILISKI[1]});c.sicil=sic;if(mud){c.mudurluk=mud;c.mfAt=new Date().toISOString()}return c};
    /* aynı şirket iki föyde (Zeynep, Ayşe); Burak'ın şirketi taranmadı ama kuruluş/sicil alanı dolu */
    const cz=co('DENEME YAPI İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ','100001','ANKARA TİCARET SİCİLİ MÜDÜRLÜĞÜ');
    await Store.saveResearch({pid:'pA',idx:0,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad:'ZEYNEP SON',rol:'Borçlu'})],companies:[cz]});
    await Store.saveResearch({pid:'pA',idx:1,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad:'AYŞE DENEME',kimlik:A,rol:'Borçlu'})],companies:[co('DENEME YAPI İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ','100001','ANKARA TİCARET SİCİLİ MÜDÜRLÜĞÜ')]});
    const cb=co('ALFA OKUNMAMIŞ TİCARET LİMİTED ŞİRKETİ','4411','İSTANBUL TİCARET SİCİLİ MÜDÜRLÜĞÜ');cb.kurulus='01.01.2003';cb.sermaye='10.000 TL';
    await Store.saveResearch({pid:'pA',idx:2,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad:'BURAK ORTA',rol:'Borçlu'})],companies:[cb]})},A);
  await p.reload();await p.waitForTimeout(1500);
  /* gazete Ayşe'nin föyüne (föy içinden) yüklenmiş, analiz edilmiş */
  await p.evaluate(async TXT=>{await openPortfolio('pA');const id='pA--1--gz1xxxxxxxxxxxxxxxxx';const ana=tsgParse([{p:1,gp:1,t:TXT}]);ana.v=TSG_PV;const an=await TSGS.putAna(id,ana);
    await TSGS.set('tsg_txt',id+'__1',{doc:id,p:1,t:TXT,hdr:'',conf:90,mode:'ocr',lines:[]});await TSGS.set('tsg_bin',id+'__0',{doc:id,k:0,s:'JVBERi0xLjQK'});
    await TSGS.set('tsg_doc',id,{id,pid:'pA',idx:1,hash:'gz1xxxxxxxxxxxxxxxxxxxx',name:'gazete.pdf',size:1048576,pages:1,uploadedAt:'2026-11-20T10:00:00Z',status:'tamam',n:1,an,ilanN:ana.ilanlar.length,mode:'ocr',conf:90,gTarih:'12.03.2019',gSayi:'9812'});
    showScreen('asama');S.asK='ts';TSG.hub.docs=null;TSG.hub.tab='sirket';TSG.hub.st='';renderAsama()},TXT);
  await p.waitForTimeout(4000);
  const v=await p.evaluate(()=>{const rows=[...document.querySelectorAll('#tsHub .tsh-t tbody tr')];return rows.map(r=>({un:(r.querySelector('td b')||{}).textContent,mud:(r.querySelector('.tsh-mud')||{}).textContent||'',fy:[...r.querySelectorAll('.tsh-fy')].map(x=>x.textContent.replace(' →','').trim()),st:(r.querySelector('.tsh-s')||{}).textContent,
    cell:(r.querySelector('td.tsv-td')||{}).textContent||'',tl:[...r.querySelectorAll('.tsv-tl i b')].map(x=>x.textContent),sp:!!r.querySelector('.tsv-sp svg'),sen:(r.querySelector('.tsv-sen')||{}).textContent||''}))});
  const un=v.map(x=>x.un);const sorted=un.slice().sort((a,b)=>a.localeCompare(b,'tr',{sensitivity:'base'}));
  ok(JSON.stringify(un)===JSON.stringify(sorted),'Şirketler A→Z sıralı',un);
  const d=v.find(x=>/DENEME YAPI/.test(x.un))||{};const al=v.find(x=>/ALFA OKUNMAMIŞ/.test(x.un))||{};
  ok(JSON.stringify(d.fy)===JSON.stringify(['AYŞE DENEME','ZEYNEP SON']),'Şirketin geçtiği föyler tek tek ve A→Z',d.fy);
  ok(/ANKARA TİCARET SİCİLİ MÜDÜRLÜĞÜ/.test(d.mud),'MERSİS\'ten okunan ticaret sicil müdürlüğü satırda',d.mud);
  ok(d.tl&&d.tl[0]==='2012'&&d.tl.includes('2016')&&d.tl[d.tl.length-1]==='2019','1 · Mini zaman çizelgesi: 2012 → 2016 → 2019',d.tl);
  ok(d.sp&&/20\.000 TL → 250\.000 TL/.test(d.cell),'4 · Sermaye eğrisi: 20.000 TL → 250.000 TL',d.cell);
  ok(/2012 yılında/.test(d.sen)&&/kurulmuş/.test(d.sen)&&/tasfiyeye girmiş/.test(d.sen)&&/AYŞE DENEME/i.test(d.sen)&&/1 gazete/.test(d.sen),'10 · Tek cümlelik özet (kuruluş, föydeki kişi, tasfiye, kaynak)',d.sen);
  ok(d.st==='Gazete var','Durum analizden: Gazete var',d.st);
  ok(/gazete okunmadı/.test(al.cell)&&!/2003|4411|10\.000/.test(al.cell)&&!al.tl.length,'Taranmamış şirkette yalnızca “— gazete okunmadı” (föydeki alanlar yazılmıyor)',al);
  const ln=await p.evaluate(async()=>{const x=await TSGS.get('tsg_doc','pA--0--gz1xxxxxxxxxxxxxxxxx');const y=await TSGS.get('tsg_doc','pA--2--gz1xxxxxxxxxxxxxxxxx');return {z:x&&x.src,b:!!y}});
  ok(ln.z==='pA--1--gz1xxxxxxxxxxxxxxxxx'&&!ln.b,'Föyden yüklenen gazete şirketin geçtiği diğer föye de bağlandı (ilgisiz föye bağlanmadı)',ln);
  const nofill=await p.evaluate(()=>{const c=S.research.get(0).companies[0];return {kurulus:c.kurulus,ts:(c.src&&c.src.tsg||{}).s||''}});ok(!nofill.kurulus,'Bağlanınca föy bilgileri kendiliğinden yazılmadı',nofill);
  /* Kaynaklar listesi yok; üç kutu (bakılmadı · gazete var · gazete yok), varsayılan “bakılmadı”; yuvarlakta bakılan sayısı */
  const ui=await p.evaluate(()=>{TSG.hub.st='no';renderAsama();const m=document.querySelector('#asamaScreen .as-menu');const ts=document.querySelector('#asamaScreen .as-med[data-as="ts"]');
    return {menu:!!m&&getComputedStyle(m).display!=='none',st:[...document.querySelectorAll('#tsHub .tsh-st')].map(b=>b.querySelector('span').textContent+(b.classList.contains('on')?'*':'')),
      rows:[...document.querySelectorAll('#tsHub .tsh-t tbody tr')].map(r=>(r.querySelector('td b')||{}).textContent),mc:ts&&ts.querySelector('.as-mc').textContent,sm:ts&&ts.querySelector('small').textContent}});
  ok(!ui.menu,'Sol “Kaynaklar” listesi görünmüyor',ui.menu);
  ok(JSON.stringify(ui.st)===JSON.stringify(['bakılmadı*','gazete var','gazete yok']),'Üç kutu: bakılmadı (seçili) · gazete var · gazete yok; “bütün dosyalar” yok',ui.st);
  ok(ui.rows.length===1&&/ALFA/.test(ui.rows[0]),'Varsayılan liste yalnız bakılmamış şirketler',ui.rows);
  ok(ui.mc==='1'&&/1 \/ 2 şirket bakıldı/.test(ui.sm),'Tic. Sicil Gaz. yuvarlağında bakılan şirket sayısı',ui);
  await p.screenshot({path:path.join(__dirname,'_viz0.png')});
  await p.evaluate(()=>{TSG.hub.st='';renderAsama()});await p.waitForTimeout(800);
  await p.evaluate(()=>document.getElementById('tsHub').scrollIntoView());await p.screenshot({path:path.join(__dirname,'_viz1.png')});
  /* föyün içinde aynı görünüm */
  await p.evaluate(()=>{showScreen('dosyalar');select(0);S.tab='tsg';renderCard()});await p.waitForTimeout(3000);
  const fv=await p.evaluate(()=>{const b=document.getElementById('tsgBox');const t=b&&b.querySelector('.tsv');return t&&{tl:t.querySelectorAll('.tsv-tl i').length,sp:!!t.querySelector('.tsv-sp'),sen:(t.querySelector('.tsv-sen')||{}).textContent}});
  ok(fv&&fv.tl>=3&&fv.sp&&/tasfiyeye girmiş/.test(fv.sen),'Föyün Ticaret Sicil Gazetesi sekmesinde de özet + çizelge + sermaye (bağlı gazeteden)',fv);
  await p.evaluate(()=>{const t=document.querySelector('#tsgBox .tsv');if(t)t.scrollIntoView({block:'center'})});await p.screenshot({path:path.join(__dirname,'_viz2.png')});
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`\n${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})();
