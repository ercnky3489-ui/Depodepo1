/* Aşamalar · Kaydedilen gazeteler: föylerdeki eski gazete PDF'leri de listelenir (paylaşılan db 1000 sınırı) · node tsg_kayit.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,700):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{if(q.url!=='/'&&!q.url.startsWith('/?')){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await ctx.route(/cdnjs\.cloudflare\.com/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Test');sessionStorage.setItem('ia-ku','1')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1200);
  await p.evaluate(async()=>{const D=(i,ad,k)=>({i,ad,kimlik:k,sirket:false,m:String(i+1),m2:'',gib:'',anapara:5,toplam:10,not:'',kef:[],x:{}});
    await Store.savePortfolio('pA',{name:'A',importedAt:'2026-11-01T10:00:00Z',count:2},[D(0,'AHMET KARA','11111111110'),D(1,'MEHMET AK','22222222220')]);
    for(const i of [0,1])await Store.saveResearch({pid:'pA',idx:i,durum:'devam',sonuc:'',updatedAt:new Date().toISOString(),persons:[newPerson({ad:i?'MEHMET AK':'AHMET KARA',rol:'Borçlu'})],companies:[]})});
  await p.reload();await p.waitForTimeout(1500);
  await p.evaluate(async()=>{await openPortfolio('pA');
    /* paylaşılan veritabanı taklidi: limit 1-1000 dışı sorgu reddedilir (gerçek db sözleşmesi) */
    const M=new Map();window.__M=M;window.__Q=[];
    const q=(col,fl,lim)=>({where(f,op,v){return q(col,[...fl,[f,v]],lim)},orderBy(){return this},limit(n){return q(col,fl,n)},
      async get(){window.__Q.push({col,fl:fl.map(x=>x[0]),lim});if(lim!=null&&!(lim>=1&&lim<=1000)){const e=new Error('invalid_argument: limit must be 1-1000');e.code='invalid_argument';throw e}
        let L=[...M].filter(([k])=>k.startsWith(col+'/')&&k.split('/').length===2).map(([,v])=>v).filter(v=>fl.every(([f,x])=>v[f]===x));if(lim)L=L.slice(0,lim);return {docs:L.map(v=>({id:v.id,data:()=>v}))}},onSnapshot(){return ()=>{}}});
    db={collection:c=>q(c,[],null),doc:pa=>({async get(){const v=M.get(pa);return {exists:v!=null,data:()=>v}},async set(v){M.set(pa,JSON.parse(JSON.stringify(v)))},async update(v){M.set(pa,Object.assign({},M.get(pa),v))},async delete(){M.delete(pa)},onSnapshot(){return ()=>{}}})};
    const txt='Ankara Ticaret Sicili\nMemurluğundan\n\nSicil No: 555001\n\nTicaret Ünvanı:\nESKİ LİMİTED ŞİRKETİ\n\nKonu: Yeni Kuruluş\n\n';
    const put=async(idx,h,name,extra)=>{const id='pA--'+idx+'--'+h;const ana=tsgParse([{p:1,gp:1,t:txt}]);ana.v=TSG_PV;const an=await TSGS.putAna(id,ana);
      await TSGS.set('tsg_txt',id+'__1',{doc:id,p:1,t:txt,hdr:'',conf:90,mode:'ocr',lines:[]});if(!(extra&&extra.pdfSilindi))await TSGS.set('tsg_bin',id+'__0',{doc:id,k:0,s:'JVBERi0xLjQK'});
      await TSGS.set('tsg_doc',id,Object.assign({id,pid:'pA',idx,hash:h+'xxxxxxxxxxxxxxxxxxxx',name,size:3*1024*1024,pages:1,uploadedAt:'2026-10-01T10:00:00Z',status:'tamam',n:1,an,ilanN:1,mode:'ocr',conf:90},extra||{}))};
    /* başka portföyde 1200 belge: tek sorguda okunsaydı sınır aşılırdı */
    for(let k=0;k<1200;k++)M.set('tsg_doc/pB--0--f'+k,{id:'pB--0--f'+k,pid:'pB',idx:0,status:'tamam',n:0,name:'f'+k+'.pdf'});
    await put(0,'e1','eski1.pdf');await put(1,'e2','eski2.pdf');await put(1,'e3','eski3.pdf',{n:0,pdfSilindi:{at:'2026-11-01',n:1,size:1048576}});
    showScreen('asama');S.asK='ts';TSG.hub.docs=null;TSG.hub.tab='kayit';renderAsama()});
  await p.waitForTimeout(2500);
  const v=await p.evaluate(()=>{const h=document.getElementById('tsHub');const rows=[...h.querySelectorAll('.tsh-t tbody tr')].map(r=>r.textContent);
    return {rows,txt:h.textContent,tab:(h.querySelector('[data-v="kayit"] span')||{}).textContent,warn:!!h.querySelector('.tsg-warn'),bad:window.__Q.filter(x=>x.lim>1000).length}});
  ok(v.rows.some(r=>r.includes('eski1.pdf'))&&v.rows.some(r=>r.includes('eski2.pdf')),'Föylere önceden yüklenen gazete PDF\'leri Kaydedilen gazeteler\'de listeleniyor',v.rows);
  ok(v.rows.some(r=>r.includes('eski3.pdf'))&&/1 PDF silinmiş/.test(v.txt),'PDF\'i önceden silinmiş eski gazete de görünüyor (silinmiş olarak)',v.txt.slice(0,300));
  ok(v.tab==='3','Sekme sayısı güncel (3)',v.tab);
  ok(!v.rows.some(r=>/f\d+\.pdf/.test(r)),'Başka portföyün belgeleri bu listeye karışmıyor');
  ok(v.bad===0&&!v.warn,'1000\'den büyük sınırla sorgu yapılmıyor, hata yok',v);
  await p.screenshot({path:path.join(__dirname,'_kayit1.png')});
  /* toplu seç → onay penceresi → yalnızca PDF parçaları silinir */
  await p.click('#tsHub [data-tsh="selall"]');await p.waitForTimeout(300);
  const nsel=await p.evaluate(()=>TSG.hub.sel.size);ok(nsel===2,'Silinebilenlerin tümünü seç: 2 eski PDF seçildi',nsel);
  const before=await p.evaluate(()=>[...window.__M.keys()].filter(k=>k.startsWith('tsg_bin/')).length);
  await p.click('#tsHub [data-tsh="del"]');await p.waitForTimeout(1200);
  const mod=await p.evaluate(()=>!!document.getElementById('tpxOk'));ok(mod,'Silmeden önce onay penceresi açılıyor');
  const still=await p.evaluate(()=>[...window.__M.keys()].filter(k=>k.startsWith('tsg_bin/')).length);ok(still===before,'Onay verilmeden hiçbir şey silinmedi',{before,still});
  await p.check('#tpxOk');await p.click('.modal-bg [data-m="ok"], [data-m="ok"]');await p.waitForTimeout(2500);
  const af=await p.evaluate(async()=>{const M=window.__M;return {bin:[...M.keys()].filter(k=>k.startsWith('tsg_bin/')).length,txt:[...M.keys()].filter(k=>k.startsWith('tsg_txt/')).length,ana:[...M.keys()].filter(k=>k.startsWith('tsg_ana/')).length,docs:[...M.keys()].filter(k=>k.startsWith('tsg_doc/pA')).length,
    d1:M.get('tsg_doc/pA--0--e1'),other:[...M.keys()].filter(k=>k.startsWith('tsg_doc/pB')).length}});
  ok(af.bin===0,'Onaydan sonra yalnızca seçilen PDF parçaları silindi',af);
  ok(af.txt===3&&af.ana===3&&af.docs===3&&af.d1&&af.d1.pdfSilindi&&af.d1.status==='tamam'&&af.other===1200,'Metin, analiz, belge kayıtları ve başka portföy duruyor',{txt:af.txt,ana:af.ana,docs:af.docs,other:af.other});
  /* >1000 belge aynı portföyde: föy föy tamamlanır */
  const big=await p.evaluate(async()=>{const M=window.__M;const keep=[...M].filter(([k])=>k.startsWith('tsg_doc/pA'));keep.forEach(([k])=>M.delete(k));
    for(let k=0;k<1000;k++)M.set('tsg_doc/pA--havuz--z'+k,{id:'pA--havuz--z'+k,pid:'pA',idx:'havuz',status:'tamam',n:0});keep.forEach(([k,v])=>M.set(k,v));
    const L=await TSGS.allDocs('pA');return {n:L.length,e1:L.some(d=>d.id==='pA--0--e1'),e3:L.some(d=>d.id==='pA--1--e3')}});
  ok(big.e1&&big.e3&&big.n===1003,'Portföyde 1000\'den fazla belge olsa da eski föy gazeteleri kaybolmuyor',big);
  ok(!errs.length,'Sayfa hatası yok',errs);
  console.log(`\n${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})();
