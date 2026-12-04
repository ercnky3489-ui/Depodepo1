/* İşlem Geçmişi ekranında “İşlem Geçmişi · Raporlama” alt sekme düğmeleri görünmez; liste ve “Kullanıcılar ve roller” durur. Telefon + masaüstü. node gecmis_sade.test.js <app.html> */
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,600):''))}};
const html='<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
(async()=>{const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));const U='http://127.0.0.1:'+srv.address().port+'/';
  const b=await chromium.launch();const errs=[];
  for(const [dev,opt] of [['Masaüstü',{viewport:{width:1400,height:900}}],['iPhone 13',devices['iPhone 13']]]){console.log('— '+dev);
    const ctx=await b.newContext(opt);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/cdn\.jsdelivr\.net|fonts\.googleapis|fonts\.gstatic|cdnjs/,r=>r.abort());
    await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test');sessionStorage.setItem('ia-ku','1');window.claude={use:async()=>null}});await p.goto(U);await p.waitForTimeout(1200);
    await p.evaluate(()=>{document.querySelectorAll('.modal-bg').forEach(x=>x.remove());hxSetMode(true)});await p.waitForFunction(()=>HX.ready===true,null,{timeout:20000});
    await p.evaluate(()=>hxShow('gecmis'));await p.waitForTimeout(500);
    let r=await p.evaluate(()=>{const n=document.querySelector('#hxScreen .hx-subnav');const sc=document.getElementById('hxScreen');return {dom:!!n,vis:!!(n&&n.offsetParent),txt:sc.innerText.replace(/\s+/g,' ').slice(0,400)}});
    ok(r.dom&&!r.vis,'“İşlem Geçmişi · Raporlama” düğmeleri görünmüyor',r);
    ok(/Kullanıcılar ve roller/.test(r.txt)&&/İşlem geçmişi/i.test(r.txt),'İşlem geçmişi listesi ve “Kullanıcılar ve roller” duruyor',r.txt);
    await p.evaluate(()=>hxShow('ops'));await p.waitForTimeout(400);
    r=await p.evaluate(()=>{const n=document.querySelector('#hxScreen .hx-subnav');return n?{vis:!!n.offsetParent,l:n.getAttribute('aria-label')}:null});
    ok(!r||r.vis||r.l!=='İşlem geçmişi bölümleri','Başka ekranların alt sekmeleri etkilenmiyor',r);
    await ctx.close()}
  ok(!errs.length,'Sayfa hatası yok',errs.slice(0,3));await b.close();srv.close();console.log(`\n${pass} geçti, ${fail} kaldı`);process.exit(fail?1:0)})();
