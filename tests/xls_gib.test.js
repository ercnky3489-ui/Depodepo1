/* Excel dışa aktarma: GİB sorgu sütunları sona eklendi, diğer sütunlar aynı — node xls_gib.test.js <yeni.html> | <eski.html> <yeni.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,700):''))}};
async function run(b,APP){const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const ctx=await b.newContext({viewport:{width:1440,height:1000}});const p=await ctx.newPage();
  await ctx.route(/cdnjs\.cloudflare\.com/,route=>{if(route.request().url().endsWith('xlsx.full.min.js'))return route.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join(__dirname,'node_modules/xlsx/dist/xlsx.full.min.js'))});return route.abort()});
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test');sessionStorage.setItem('ia-ku','1')});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1200);
  await p.evaluate(async()=>{const row=(i,ad,k,o)=>Object.assign({i,ad,kimlik:k,sirket:false,m:'M'+i,m2:'',gib:'',anapara:5,toplam:10,not:'',kef:[],x:{}},o||{});
    await Store.savePortfolio('pA',{name:'A',importedAt:'2026-11-01T10:00:00Z',count:3},[row(0,'AYLA DENEME','11111111110',{x:{'Dosya durumu':'Kapalı'}}),row(1,'zeynep örnek','22222222220',{x:{'Dosya durumu':'Vekil kaydı yok'}}),row(2,'ABC LTD ŞTİ','1234567890',{sirket:true})]);
    await Store.saveResearch({pid:'pA',idx:0,durum:'devam',sonuc:'',companies:[],updatedAt:new Date().toISOString(),persons:[newPerson({ad:'AYLA DENEME',kimlik:'11111111110',rol:'Borçlu',babaAdi:'Kemal',dogumYeri:'KONYA / SELÇUKLU',dogum:'1934-01-01'}),newPerson({ad:'Gül Naz Sınama',kimlik:'33333333330',rol:'Kefil',babaAdi:'MUSTAFA',dogumYeri:'diyarbakır-bağlar',dogum:'01/01/1953'})]});
    await Store.saveResearch({pid:'pA',idx:1,durum:'devam',sonuc:'',companies:[],updatedAt:new Date().toISOString(),persons:[newPerson({ad:'zeynep örnek',kimlik:'22222222220',rol:'Borçlu',babaAdi:'OSMAN',dogumYeri:'ERZURUM (YAKUTİYE)',dogum:'01.01.1952'})]})});
  await p.reload();await p.waitForTimeout(2500);await p.evaluate(()=>openPortfolio('pA'));await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{const {wb}=buildWorkbook();const g=n=>XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:''});return {oz:g('Özet'),kis:g('Kişiler'),sir:g('Şirketler')}});
  await ctx.close();srv.close();return r}
(async()=>{const b=await chromium.launch();/* Tek dosya verilirse (eski sürüm artık yok): “önceki” sütunlar yeni çıktının son 5 GİB sütunu çıkarılmış hali sayılır */
  const N=await run(b,path.resolve(process.argv[3]||process.argv[2]));const O=process.argv[3]?await run(b,path.resolve(process.argv[2])):{oz:N.oz.map(r=>r.slice(0,-5)),kis:N.kis.map(r=>r.slice(0,-5)),sir:N.sir};
  const G=['GİB - AD','GİB - SOYAD','GİB - BABA ADI','GİB - DOĞUM YERİ','GİB - DOĞUM TARİHİ'];
  for(const sh of ['oz','kis']){const o=O[sh],n=N[sh];const w=o[0].length;
    ok(JSON.stringify(n[0].slice(-5))===JSON.stringify(G)&&n[0].length===w+5,sh+': GİB başlıkları en sonda',n[0].slice(-6));
    const tsc=o[0].indexOf('Son Güncelleme');const cut=r=>r.slice(0,w).map((x,j)=>j===tsc?'':String(x));const bad=o.findIndex((row,i)=>JSON.stringify(cut(n[i]))!==JSON.stringify(cut(row)));ok(bad<0,sh+': önceki sütunlar ve değerler aynı (zaman damgası hariç)',bad<0?'':[o[bad],n[bad]]);}
  ok(JSON.stringify(N.sir[0].slice(0,18))===JSON.stringify(O.sir[0].slice(0,18))&&!N.sir[0].some(h=>/^(GİB|SGK)/.test(h))&&!N.sir[0].some(h=>G.includes(h)),'Şirketler sayfası: bilgi sütunları aynı, GİB sütunu eklenmedi (şirkette GİB/SGK kaynağı yok)',N.sir[0]);
  const K=N.kis.slice(1).map(r=>r.slice(-5));console.log('    Kişiler GİB:',JSON.stringify(K));
  ok(JSON.stringify(K)===JSON.stringify([['AYLA','DENEME','KEMAL','Konya','01.01.1934'],['GÜL NAZ','SINAMA','MUSTAFA','Diyarbakır','01.01.1953'],['ZEYNEP','ÖRNEK','OSMAN','Erzurum','01.01.1952']]),'Kişiler: ad/soyad ayrımı, büyük harf, doğum yerinde yalnız şehir, tarih biçimi');
  const Z=N.oz.slice(1).map(r=>r.slice(-5));console.log('    Özet GİB:',JSON.stringify(Z));
  ok(Z[0][0]==='AYLA'&&Z[1][1]==='ÖRNEK'&&Z[2].every(x=>x===''),'Özet: borçlunun GİB bilgileri; şirket borçluda boş',Z);
  {const H=N.kis[0];const ui=H.indexOf('Dosya Durumu'),di=H.indexOf('Araştırma Durumu'),si=H.indexOf('Sonuç');const v=N.kis.slice(1).map(r=>[r[ui],r[di]]);
   ok(ui===3&&di===4&&si===5&&JSON.stringify(v)===JSON.stringify([['Kapalı','Devam ediyor'],['Kapalı','Devam ediyor'],['Taraf değiliz (vekil kaydı yok)','Devam ediyor']]),'Kişiler sayfasında “Dosya Durumu” (Açık / Kapalı / Taraf değiliz), “Araştırma Durumu” ve “Sonuç” sütunları',{H:H.slice(0,7),v})}
  console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
