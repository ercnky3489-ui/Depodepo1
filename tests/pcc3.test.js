/* MATRİX TAKİP SİSTEMİ · Aşama 3 — ilişki haritası kaldırıldı; performans raporu ve “İlişki” listesi duruyor — node pcc3.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]||'../out34.html');
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,500):''))}};
const T1='11111111110',T2='22222222220',T3='33333333330',TK='44444444440',T9='99999999990';
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test Kullanıcı');sessionStorage.setItem('ia-ku','1')});
  const U='http://127.0.0.1:'+srv.address().port+'/';
  /* önce veri: üç portföy (Aşama 1 testindeki senaryo) */
  await p.goto(U);await p.waitForTimeout(1200);
  await p.evaluate(async({T1,T2,T3,TK,T9})=>{const row=(i,ad,kimlik,o)=>Object.assign({i,ad,kimlik,sirket:false,m:'',m2:'',gib:'',anapara:null,toplam:10000*(i+1),not:'',kef:[],x:{}},o||{});
    const mk=async(pid,name,rows,res)=>{await Store.savePortfolio(pid,{name,alacakli:name+' VYŞ',importedAt:'2026-11-0'+(pid==='pA'?1:pid==='pB'?2:3)+'T10:00:00Z',count:rows.length},rows);for(const R of res)await Store.saveResearch(Object.assign({pid,durum:'',sonuc:'',persons:[],companies:[],updatedAt:new Date().toISOString()},R))};
    const P=o=>newPerson(o);
    await mk('pA','Portföy A',[row(0,'AHMET YILMAZ',T1,{m:'100'}),row(1,'AYŞE KARA',T2),row(2,'MEHMET DEMİR','')],[
      {idx:0,durum:'devam',icraDaire:'İstanbul 5. İcra Dairesi',esasNo:'2024/12345',persons:[P({ad:'AHMET YILMAZ',kimlik:T1,rol:'Borçlu',telefonlar:[{id:'a',tel:'0532 111 22 33'}]}),P({ad:'MEHMET YILMAZ',kimlik:TK,rol:'Kefil'})]},
      {idx:1,durum:'hacze',sonuc:'Tespit var',persons:[P({ad:'AYŞE KARA',kimlik:T2,rol:'Borçlu'})]}]);
    await mk('pB','Portföy B',[row(0,'AHMET YILMAZ',T1),row(1,'ALİ VURAL',T3),row(2,'MEHMET DEMİR',T9)],[
      {idx:0,icraDaire:'İSTANBUL 5. İCRA DAİRESİ',esasNo:'2024/12345',persons:[P({ad:'AHMET YILMAZ',kimlik:T1,rol:'Borçlu'})]},
      {idx:1,durum:'aciz',persons:[P({ad:'ALİ VURAL',kimlik:T3,rol:'Borçlu'}),P({ad:'MEHMET YILMAZ',kimlik:TK,rol:'Kefil'}),P({ad:'AYŞE KARA',kimlik:T2,rol:'Hane',yakinlik:'Eş'})]}]);
    await mk('pC','Portföy C',[row(0,'AHMET YILMAZ',T1,{m:'500'})],[])},{T1,T2,T3,TK,T9});
  await p.reload();await p.waitForTimeout(3500);await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
  await p.waitForFunction(()=>S.screen==='mts'&&PCC.res&&PCC.res.pfs.length===3&&!PCC.running,null,{timeout:15000});await p.waitForTimeout(600);
  console.log('\n1) Çakışma analizi · ilişki haritası kaldırıldı');
  const ov=await p.evaluate(()=>({cv:!!document.getElementById('mnCv'),card:!!document.querySelector('.mn-card'),txt:/İLİŞKİ HARİTASI/.test(document.body.innerText),perf:[...document.querySelectorAll('.mts-pt-t tbody tr')].map(r=>r.innerText.replace(/\s+/g,' ').trim())}));
  ok(!ov.cv&&!ov.card&&!ov.txt,'İlişki haritası kartı ve tuvali yok',ov);
  ok(ov.perf.length===3&&/Portföy A 67% 33% 33% \d/.test(ov.perf[0]),'Portföy performans raporu duruyor (A: araştırılan 67%, olumlu 33%, tamamlanan 33%)',ov.perf[0]);
  console.log('\n2) “İlişki” → bağlantı listesi');
  const ia=await p.evaluate(()=>mtsFiltered().findIndex(o=>o.tc==='11111111110'));await p.click(`.mts-tw tr[data-mts-row="${ia}"] [data-mts-a="rel"]`);await p.waitForTimeout(700);
  const rl=await p.evaluate(()=>{const m=document.querySelector('.modal .mts-rel');return m?m.innerText:''});
  ok(/Ortak icra dosyası/.test(rl)&&/Ortak kefil[\s\S]*MEHMET YILMAZ/.test(rl),'Ortak icra dosyası ve ortak kefil bağlantıları listeleniyor',rl.slice(0,300));
  console.log('\nSayfa hataları:',errs.length?errs:'yok');if(errs.length)fail++;
  console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
