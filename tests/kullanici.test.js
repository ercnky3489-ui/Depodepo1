/* Açılışta kullanıcı seçimi: K2 kartları (Araştırmacı), yalnız Ercan Kaya / Yakup Çoruh; sonuna kadar basılı tutunca seçilir, erken bırakınca seçilmez;
   seçim yapılmadan kapanmaz; telefon ve masaüstü. Föy verisi değişmez. node kullanici.test.js <app.html> */
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,700):''))}};
const html='<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
let U;
(async()=>{const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));U='http://127.0.0.1:'+srv.address().port+'/';
  const b=await chromium.launch();const errs=[];
  for(const [dev,opt,mob] of [['iPhone 13',devices['iPhone 13'],true],['Masaüstü',{viewport:{width:1400,height:900}},false]]){
    console.log('— '+dev);const ctx=await b.newContext(opt);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
    await p.route(/cdn\.jsdelivr\.net|fonts\.googleapis|fonts\.gstatic|cdnjs/,r=>r.abort());
    await p.addInitScript(()=>{if(!sessionStorage.getItem('t-init')){sessionStorage.setItem('t-init','1');localStorage.setItem('ia-arastiran','Av. Eski Ad')}window.claude={use:async()=>null}});
    await p.goto(U);await p.waitForTimeout(1500);
    let r=await p.evaluate(()=>{const ov=document.getElementById('kuOv');if(!ov)return null;const ks=[...ov.querySelectorAll('.ku-k')];return {n:ks.map(k=>k.querySelector('.ku-nm').textContent),rol:ks.map(k=>k.querySelector('.ku-rol').textContent),inp:!!ov.querySelector('input'),sonra:/Sonra|Vazgeç/.test(ov.textContent),
      h:Math.min(...ks.map(k=>k.getBoundingClientRect().height)),w:Math.min(...ks.map(k=>k.getBoundingClientRect().width)),z:getComputedStyle(ov).zIndex,sw:document.documentElement.scrollWidth,vw:innerWidth}});
    ok(r&&r.n.join('|')==='Ercan Kaya|Yakup Çoruh'&&r.rol.every(x=>x==='ARAŞTIRMACI')&&!r.inp&&!r.sonra,'Açılışta iki “Araştırmacı” kartı; yazı kutusu ve “Sonra” yok',r);
    ok(r&&r.h>=250&&r.w>=150&&r.sw<=r.vw,'Kartlar büyük (≥250px yükseklik), yatay taşma yok',r);
    await p.keyboard.press('Escape');await p.mouse.click(5,5);await p.waitForTimeout(300);
    ok(await p.evaluate(()=>!!document.getElementById('kuOv')),'Escape ya da boşluğa dokunmak kapatmıyor; seçim yapılmadan girilemiyor');
    const box=await p.locator('#kuOv .ku-k[data-ku="Yakup Çoruh"]').boundingBox();const cx=box.x+box.width/2,cy=box.y+box.height/2;
    await p.mouse.move(cx,cy);await p.mouse.down();await p.waitForTimeout(400);await p.mouse.up();await p.waitForTimeout(300);
    r=await p.evaluate(()=>({ov:!!document.getElementById('kuOv'),on:!!document.querySelector('#kuOv .ku-k.on'),me:getArastiran(),msg:document.querySelector('#kuOv .ku-msg').textContent}));
    ok(r.ov&&!r.on&&r.me==='Av. Eski Ad'&&/basılı tutun/.test(r.msg),'Kısa basış seçmiyor; “sonuna kadar basılı tutun” uyarısı',r);
    await p.mouse.move(cx,cy);await p.mouse.down();await p.waitForTimeout(500);
    r=await p.evaluate(()=>{const f=document.querySelector('#kuOv .ku-k.hold .ku-rg .f');return f?parseFloat(getComputedStyle(f).strokeDashoffset):null});
    ok(r!==null&&r>10&&r<275,'Basılı tutarken halka doluyor',r);
    if(mob)await p.screenshot({path:'_ku_hold.png'});
    await p.waitForTimeout(700);await p.mouse.up();
    r=await p.evaluate(()=>({on:(document.querySelector('#kuOv .ku-k.on')||{}).dataset,me:getArastiran(),msg:(document.querySelector('#kuOv .ku-msg')||{}).textContent}));
    ok(r.on&&r.on.ku==='Yakup Çoruh'&&r.me==='Yakup Çoruh'&&/Hoş geldiniz, Yakup/.test(r.msg),'Sonuna kadar basılı tutunca seçiliyor; kullanıcı adı “Yakup Çoruh”',r);
    await p.waitForTimeout(1000);
    ok(await p.evaluate(()=>!document.getElementById('kuOv')&&!document.body.classList.contains('ku-on')),'Seçimden sonra ekran kapanıyor');
    await p.reload();await p.waitForTimeout(1500);
    ok(await p.evaluate(()=>!document.getElementById('kuOv')),'Aynı oturumda tekrar sorulmuyor');
    await p.evaluate(()=>askUserName(true));await p.waitForTimeout(200);
    r=await p.evaluate(()=>({last:(document.querySelector('#kuOv .ku-k .ku-last')||{}).parentNode?.dataset.ku,x:!!document.querySelector('#kuOv [data-kux]')}));
    ok(r.last==='Yakup Çoruh'&&r.x,'Ayarlardan değiştirirken “son seçilen” işareti ve “Vazgeç” var',r);
    await p.click('#kuOv [data-kux]');await p.waitForTimeout(200);
    ok(await p.evaluate(()=>!document.getElementById('kuOv')&&getArastiran()==='Yakup Çoruh'),'Vazgeç: ad değişmeden kapanıyor');
    const p2=await ctx.newPage();await p2.goto(U);await p2.waitForTimeout(1500);
    ok(await p2.evaluate(()=>!!document.getElementById('kuOv')),'Yeni açılışta (yeni sekme) yeniden soruluyor');
    await p2.close();await ctx.close()}
  ok(!errs.length,'Sayfa hatası yok',errs.slice(0,3));
  await b.close();srv.close();console.log(`\n${pass} geçti, ${fail} kaldı`);process.exit(fail?1:0)})();
