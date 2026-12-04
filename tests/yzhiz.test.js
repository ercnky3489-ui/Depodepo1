const {chromium}=require('playwright');const fs=require('fs'),http=require('http');
/* YZ hız testi: 640 föy + 3.000 gazete şirketi. Tarama hızlı olmalı, ekran donmamalı, masaüstünde ilk sekme Kaçan. Kurgusal veri. node yzhiz.test.js <app.html> */
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x):''))}};
const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(process.argv[2],'utf8')+'</body></html>';
(async()=>{const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));const U='http://127.0.0.1:'+srv.address().port+'/';
 const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/cdn\.jsdelivr\.net|fonts\.googleapis|fonts\.gstatic|cdnjs/,r=>r.abort());
 await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','K');sessionStorage.setItem('ia-ku','1')});await p.goto(U);await p.waitForTimeout(1500);
 await p.evaluate(async()=>{const N=[];for(let i=0;i<640;i++)N.push({i,ad:'KURGU KİŞİ '+i,kimlik:String(10000000000+i),sirket:false,m:'D-'+i,toplam:'100',kef:[],x:{}});await Store.savePortfolio('pB',{name:'B',importedAt:'2026-11-01T10:00:00Z',count:N.length},N)});
 await p.reload();await p.waitForTimeout(2500);await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
 await p.evaluate(async()=>{await openPortfolio('pB');for(let i=0;i<640;i++){const R=getR(i);R._fresh=false;R.takipTarihi='01.01.2025';R.durum=i%5==0?'aciz':'devam';R.degerlendirme='eşinin işyeri var ABC LTD ŞTİ';
   for(let k=0;k<3;k++){const c=newCompany({unvan:'ŞİRKET '+i+'-'+k+' LTD ŞTİ',vkn:'1',iliski:ILISKI[1],kaynakKisi:R.persons[0].id,adres:'x'});c.src.mersis={s:'var',n:'',t:1};c.levhalar=[{vd:'V',yillar:[{yil:'2024',matrah:'1.000.000'},{yil:'2025',matrah:'300.000'}]}];c.uyap=[{tc:'1',gorev:'Ortak',bas:'01.03.2025',aktif:true}];R.companies.push(c)}
   for(let k=0;k<3;k++)R.persons.push({id:'x'+i+'_'+k,ad:'YAKIN '+i+'-'+k,rol:'Hane',src:{}});S.research.set(i,R)}
   const cos=[];for(let j=0;j<3000;j++)cos.push({key:'k'+j,unvan:'TSG '+j+' LTD',kisiler:[{ad:'KURGU KİŞİ '+(j%640),tc:'',roller:[{r:'Pay devreden',d:'10.06.2025'}]},{ad:'BAŞKA '+j,tc:'',roller:[]}],ilanlar:[{turler:['x'],tescil:'01.11.2026'}],olaylar:[{t:'sermaye',d:'05.05.2025',txt:'s'}],sermayeler:[]});
   MS.tsg={pid:S.pid,at:Date.now(),docs:1,up:[],cos}});
 const t=await p.evaluate(()=>{const t0=performance.now();YZ.cache=null;yzScan();const a=performance.now()-t0;const t1=performance.now();showScreen('yz');const b=performance.now()-t1;const t2=performance.now();YZ.tab='levha';yzRefresh();const c=performance.now()-t2;return {scan:Math.round(a),open:Math.round(b),tab:Math.round(c)}});
 ok(t.scan<3000&&t.open<1500&&t.tab<500,'640 föyün tam YZ taraması 3 sn altında; açılış ve sekme değişimi hızlı',t);
 const lt=await p.evaluate(()=>new Promise(res=>{const L=[];let t0=performance.now();let mx=0;const f=()=>{const n=performance.now();mx=Math.max(mx,n-t0);t0=n;};const id=setInterval(f,10);YZ.cache=null;showScreen('yz');setTimeout(()=>{clearInterval(id);res({maxGap:Math.round(mx),hasCards:document.querySelectorAll('#yzScreen .yz-cd').length,prog:!!document.querySelector('#yzScreen .yz-prog')})},6000)}));
 ok(lt.maxGap<300&&lt.hasCards>0,'Tarama sırasında ekran donmuyor (en uzun takılma 300 ms altında)',lt);
 const f=await p.evaluate(()=>({tab:YZ.tab,on:(document.querySelector('#yzScreen .yz-tabs button.on')||{}).dataset.k,first:(document.querySelector('#yzScreen .yz-tabs button')||{}).dataset.k}));ok(f.tab==='kacan'&&f.on==='kacan'&&f.first==='kacan','Masaüstünde YZ açılınca ilk ekran Kaçan, 1. sırada',f);
 ok(!errs.length,'Sayfa hatası yok',errs);await b.close();srv.close();console.log(`
${pass} geçti, ${fail} kaldı`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
