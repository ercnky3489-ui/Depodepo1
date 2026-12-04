/* TSG · yeni yüklenen PDF görüntüsü yalnızca bu bilgisayarda, metin/analiz paylaşılan depolamada · föyde yükleme bölümü en altta · node tsg_yerel.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,700):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{if(q.url!=='/'&&!q.url.startsWith('/?')){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await ctx.route(/cdnjs\.cloudflare\.com/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1200);
  await p.evaluate(async()=>{const D=(i,ad,k)=>({i,ad,kimlik:k,sirket:false,m:String(i+1),m2:'',gib:'',anapara:5,toplam:10,not:'',kef:[],x:{}});
    await Store.savePortfolio('pA',{name:'A',importedAt:'2026-11-01T10:00:00Z',count:1},[D(0,'AHMET KARA','11111111110')]);
    await Store.saveResearch({pid:'pA',idx:0,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad:'AHMET KARA',rol:'Borçlu'})],companies:[]})});
  await p.reload();await p.waitForTimeout(1500);
  await p.evaluate(async()=>{await openPortfolio('pA');showScreen('dosyalar');select(0);
    const M=new Map();window.__M=M;
    const q=(col,fl,lim)=>({where(f,op,v){return q(col,[...fl,[f,v]],lim)},orderBy(){return this},limit(n){return q(col,fl,n)},
      async get(){if(lim!=null&&!(lim>=1&&lim<=1000))throw new Error('invalid_argument');let L=[...M].filter(([k])=>k.startsWith(col+'/')&&k.split('/').length===2).map(([,v])=>v).filter(v=>fl.every(([f,x])=>v[f]===x));if(lim)L=L.slice(0,lim);return {docs:L.map(v=>({id:v.id,data:()=>v}))}},onSnapshot(){return ()=>{}}});
    db={collection:c=>q(c,[],null),doc:pa=>({async get(){const v=M.get(pa);return {exists:v!=null,data:()=>v}},async set(v){M.set(pa,JSON.parse(JSON.stringify(v)))},async update(v){M.set(pa,Object.assign({},M.get(pa),v))},async delete(){M.delete(pa)},onSnapshot(){return ()=>{}}})};
    /* PDF okuyucu yerine sahte: yalnız sayfa sayısı; sayfa okuma yapılmaz (depolama yeri sınanıyor) */
    tsgLibs=async()=>({pdf:{getDocument:()=>({promise:Promise.resolve({numPages:1,getPage:async()=>{throw new Error('test: sayfa okunmaz')}})})}});
    S.tab='tsg';renderCard()});
  await p.waitForTimeout(1500);
  await p.setInputFiles('#tsgFile',path.join(__dirname,'mme_a5.pdf'));await p.waitForTimeout(2500);
  const st=await p.evaluate(async()=>{const M=window.__M;const docs=[...M].filter(([k])=>k.startsWith('tsg_doc/')).map(([,v])=>v);const d=docs[0]||{};
    return {nDoc:docs.length,yerel:d.yerel,n:d.n,sharedBin:[...M.keys()].filter(k=>k.startsWith('tsg_bin/')).length,local:await TSGS.hasBytes(d.id),localRaw:!!(await TSGS.lget('tsg_bin',d.id+'__0')),id:d.id}});
  ok(st.nDoc===1&&st.yerel===true&&st.n>0,'Yeni gazete kaydı paylaşılan depolamada, “yerel PDF” olarak işaretli',st);
  ok(st.sharedBin===0,'PDF parçaları paylaşılan depolamaya yazılmadı',st);
  ok(st.localRaw,'PDF bu bilgisayarda (tarayıcı) saklandı',st);
  const by=await p.evaluate(async id=>{TSG.mem.delete(id);const u8=await TSGS.getBytes(id,(await TSGS.get('tsg_doc',id)).n);return String.fromCharCode(...u8.slice(0,5))},st.id);
  ok(by==='%PDF-','PDF yerelden geri okunabiliyor (Aç / OCR)',by);
  /* eski belge: parçaları paylaşılan depolamada → hâlâ açılır */
  const old=await p.evaluate(async()=>{const id='pA--0--eskixxxxxxxxxxxxxxxx';await TSGS.set('tsg_bin',id+'__0',{doc:id,k:0,s:'JVBERi0xLjQK'});TSG.mem.delete(id);const u8=await TSGS.getBytes(id,1);return String.fromCharCode(...u8.slice(0,5))});
  ok(old==='%PDF-','Önceden paylaşılan depolamaya yüklenmiş PDF\'ler eskisi gibi okunuyor',old);
  /* başka bilgisayar: yerel PDF yok → metin gösterilir, silme atlanır, OCR kuyruğuna alınmaz */
  const other=await p.evaluate(async()=>{const id='pA--0--baskaxxxxxxxxxxxxxxx';const txt='Ankara Ticaret Sicili\nMemurluğundan\n\nSicil No: 555001\n\nTicaret Ünvanı:\nESKİ LİMİTED ŞİRKETİ\n\nKonu: Yeni Kuruluş\n\n';
    const ana=tsgParse([{p:1,gp:1,t:txt}]);ana.v=TSG_PV;const an=await TSGS.putAna(id,ana);await TSGS.set('tsg_txt',id+'__1',{doc:id,p:1,t:txt,hdr:'',conf:90,mode:'ocr',lines:[]});
    const d={id,pid:'pA',idx:0,hash:'baska',name:'baska.pdf',size:1048576,pages:1,uploadedAt:'2026-12-01T10:00:00Z',by:'ARKADAŞ',status:'tamam',n:1,an,ilanN:1,mode:'ocr',conf:90,yerel:true};await TSGS.set('tsg_doc',id,d);
    const why=await tsgPdfCheck(d);const q0=TSG.q.length;tsgEnqueue(Object.assign({},d,{status:'bekliyor'}));await new Promise(r=>setTimeout(r,300));
    await tsgLoad(true);tsgRender();return {why,queued:TSG.q.some(x=>x.id===id)||TSG.busy&&false,mb:tsgPdfMB(d)}});
  ok(/yükleyen bilgisayarda/.test(other.why),'Başka bilgisayarda: yerelde olmayan PDF silinmez (atlanır)',other);
  ok(!other.queued,'Başka bilgisayarda: PDF olmadan OCR kuyruğuna alınmıyor (durum bozulmaz)',other);
  ok(other.mb===0,'Yerel PDF paylaşılan depolamada yer kaplamıyor (0 MB sayılır)',other);
  await p.click('#tsgBox tr[data-tsg-doc="pA--0--baskaxxxxxxxxxxxxxxx"] [data-tsg="open"]');await p.waitForTimeout(1200);
  const op=await p.evaluate(()=>({t:document.body.textContent.includes('yalnızca yükleyen bilgisayarda'),modal:!!document.querySelector('.modal-bg, .modal')}));
  ok(op.t&&op.modal,'Başka bilgisayarda “Aç”: uyarı + kayıtlı metin gösteriliyor',op);
  await p.keyboard.press('Escape');await p.waitForTimeout(300);await p.evaluate(()=>{document.querySelectorAll('.modal-bg').forEach(x=>x.remove())});
  /* yerleşim: yükleme kutusu ve belge tablosu en altta */
  const lay=await p.evaluate(()=>{const box=document.getElementById('tsgBox');const up=box.querySelector('#tsgDrop'),tb=box.querySelector('tr[data-tsg-doc]'),res=[...box.querySelectorAll('.tsg-sec')].find(x=>!x.closest('.tsg-docs-alt'));
    const pos=(a,b2)=>a&&b2?!!(a.compareDocumentPosition(b2)&Node.DOCUMENT_POSITION_FOLLOWING):null;
    const alt=box.querySelector('.tsg-docs-alt');return {res:!!res,resBeforeUp:pos(res,up),altLast:alt&&alt===[...box.children].filter(x=>x.offsetParent!==null||x.tagName!=='SCRIPT').pop(),upIn:alt&&alt.contains(up)&&alt.contains(tb),yrl:/PDF yükleyen bilgisayarda/.test(box.textContent)}});
  ok(lay.upIn&&lay.altLast,'Föyde yükleme kutusu ve “Yüklenen belgeler” en altta',lay);
  ok(!lay.res||lay.resBeforeUp,'Sonuçlar (şirketler / ilanlar) yükleme bölümünden önce',lay);
  ok(lay.yrl,'Listede “💻 PDF yükleyen bilgisayarda” etiketi görünüyor',lay);
  await p.evaluate(()=>document.getElementById('tsgBox').scrollIntoView());await p.screenshot({path:path.join(__dirname,'_yerel1.png'),fullPage:false});
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`\n${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})();
