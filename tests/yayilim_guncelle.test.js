/* Onaylı bulgu aktarımı sonucu GÜNCELLER, hiçbir şey silmez (kurgusal):
   - hedefte elle girilmiş “GİB kaydı yok” / “potansiyel” varken başka föydeki FAAL → öneri gelir, onaylanınca FAAL olur
   - hedefte “levha yok” varken başka föydeki levha → levha var olur, levha satırı eklenir
   - önceki sonuç notta ve sorgu geçmişinde saklanır; önceki GİB bilgisi gibGecmis’te durur
   - hedefte daha güçlü sonuç varsa (FAAL) zayıf olan (potansiyel) önerilmez
   node yayilim_guncelle.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,900):''))}};
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:950}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('ia-arastiran','Kurgu');sessionStorage.setItem('ia-ku','1');window.claude={use:async()=>null}});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1200);
  const T={a:'10000000146',b:'10000000210',c:'10000000358',d:'10000000420'};
  await p.evaluate(async T=>{const row=(i,ad,tc)=>({i,ad,kimlik:tc,sirket:false,m:'D'+i,m2:'',gib:'',anapara:null,toplam:10,not:'',kef:[],x:{}});
    const P=(ad,tc,rol,g)=>{const p=newPerson({ad,kimlik:tc,rol});p.src=emptySrc();if(g)g(p);return p};const old=Date.now()-7*864e5;
    await Store.savePortfolio('pI',{name:'Kurgu İstanbul',importedAt:'2026-11-01T10:00:00Z',count:2},[row(0,'KURGU KAYNAK',T.a),row(1,'KURGU HEDEF',T.c)]);
    /* kaynak föy: güncel sorgu — A FAAL, B levha var, C potansiyel */
    await Store.saveResearch({pid:'pI',idx:0,durum:'devam',updatedAt:new Date().toISOString(),companies:[],persons:[
      P('KURGU A',T.a,'Borçlu',p=>{p.gibData={vkn:'1111111111',vd:'YENİ VD',durum:'FAAL'};p.src.gib={s:'var',n:'Faaliyet: FAAL · VKN 1111111111',t:Date.now()}}),
      P('KURGU B',T.b,'Kefil',p=>{p.levhalar=[{id:'l1',vd:'KADIKÖY',vergiTuru:'GELİR VERGİSİ',onayKodu:'X1',yillar:[{yil:'2025',matrah:'100.000,00'}]}];p.src.levha={s:'var',n:'Levha 2025',t:Date.now()}}),
      P('KURGU C',T.c,'Hane',p=>{p.gibData={vkn:'3333333333',vd:'VD',durum:'POTANSİYEL'};p.src.gib={s:'var',n:'Faaliyet: POTANSİYEL',t:Date.now()}}),
      P('KURGU D',T.d,'Kefil',p=>{p.gibData={vkn:'4444444444',vd:'VD',durum:'TERK'};p.src.gib={s:'var',n:'Faaliyet: TERK',t:Date.now()}})]});
    /* hedef föy: bir hafta önceki sonuçlar — A elle “yok”, B levha “yok”, C zaten FAAL */
    await Store.saveResearch({pid:'pI',idx:1,durum:'devam',updatedAt:new Date().toISOString(),companies:[],persons:[
      P('KURGU C',T.c,'Borçlu',p=>{p.gibData={vkn:'3333333333',vd:'VD',durum:'FAAL'};p.src.gib={s:'var',n:'Faaliyet: FAAL',t:old}}),
      P('KURGU A',T.a,'Kefil',p=>{p.src.gib={s:'yok',n:'Sorgulandı, kayıt yok',t:old}}),
      P('KURGU B',T.b,'Hane',p=>{p.src.levha={s:'yok',n:'e-Vergi levhası yok',t:old}}),
      P('KURGU D',T.d,'Hane',p=>{p.gibData={vkn:'4444444444',vd:'VD',durum:'POTANSİYEL'};p.src.gib={s:'var',n:'Faaliyet: POTANSİYEL',t:old}})]})},T);
  /* şirket bağlantısı: kaynakta A’nın şirketi; hedef föyde aynı VKN’li şirket zaten var (başka kişiye bağlı) → öneri olmamalı.
     kaynakta B’nin ikinci şirketi hedefte yok → öneri olmalı */
  await p.evaluate(async()=>{const o=lsGet();const R0=o.r['pI--0'],R1=o.r['pI--1'];const A0=R0.persons.find(x=>x.ad==='KURGU A'),B0=R0.persons.find(x=>x.ad==='KURGU B');
    R0.companies=[newCompany({unvan:'ORTAK KURGU LTD',vkn:'7777777777',kaynakKisi:A0.id,iliski:'Geçmiş ortaklık (UYAP)'}),newCompany({unvan:'YENİ KURGU LTD',vkn:'8888888888',kaynakKisi:B0.id,iliski:'Geçmiş ortaklık (UYAP)'})];
    R1.companies=[newCompany({unvan:'ORTAK KURGU LTD',vkn:'7777777777',kaynakKisi:R1.persons.find(x=>x.ad==='KURGU C').id,iliski:'Şirket'})];
    await Store.saveResearch(R0);await Store.saveResearch(R1)});
  await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelectorAll('.modal-bg').forEach(x=>x.remove()));
  await p.evaluate(async()=>{await agCycle('test')});await p.waitForTimeout(300);
  const props=await p.evaluate(()=>(AG.props||[]).filter(x=>x.to.pid==='pI'&&x.to.i===1).map(x=>({ad:x.ad,k:x.k,l:x.l,id:x.id})));
  const pa=props.find(x=>x.ad==='KURGU A'&&x.k==='gib'),pb=props.find(x=>x.ad==='KURGU B'&&x.k==='levha');
  ok(pa&&/faal/i.test(pa.l),'Hedefte elle “GİB kaydı yok” varken başka föydeki FAAL öneri olarak geldi',props);
  ok(pb,'Hedefte “levha yok” varken başka föydeki levha öneri olarak geldi',props);
  ok(!props.some(x=>x.k==='sirket:v:7777777777'),'Hedef föyde zaten olan şirket için “şirket bağlantısı” önerisi yok',props.map(x=>x.ad+':'+x.k));
  ok(props.some(x=>x.ad==='KURGU B'&&x.k==='sirket:v:8888888888'),'Hedef föyde olmayan şirket için öneri var',props.map(x=>x.ad+':'+x.k));
  const pd=props.find(x=>x.ad==='KURGU D'&&x.k==='gib');ok(pd&&/terk/i.test(pd.l),'Hedefte potansiyel varken TERK (istihbarata göre daha güçlü) öneri olarak geldi',props);
  ok(!props.some(x=>x.ad==='KURGU C'&&x.k==='gib'),'Hedefte zaten FAAL olan kişiye daha zayıf “potansiyel” önerilmedi',props);
  /* onayla ve aktar */
  for(const id of [pa&&pa.id,pb&&pb.id].filter(Boolean)){await p.evaluate(id=>{window.__c=agConfirm;agConfirm=async()=>true;return agPropAct(id,'ok')},id);await p.waitForTimeout(600)}
  /* potansiyel → TERK: TOPLU onay yolundan (agBulkRun) — eskiden “mevcut” deyip yazmıyordu */
  const bulk=await p.evaluate(async id=>{const r=await agBulkRun([id]);return r||null},pd&&pd.id);await p.waitForTimeout(800);
  await p.evaluate(()=>flushAll());await p.waitForTimeout(1500);
  const r=await p.evaluate(async()=>{await openPortfolio('pI');select(1);await new Promise(z=>setTimeout(z,400));const R=cur();const f=n=>R.persons.find(x=>x.ad===n);const A=f('KURGU A'),B=f('KURGU B'),C=f('KURGU C');
    return {aS:A.src.gib.s,aD:(A.gibData||{}).durum,aN:A.src.gib.n,aH:(A.sorguGecmis||[]).filter(h=>h.k==='gib').map(h=>h.eski.s+'→'+h.yeni.s),
      bS:B.src.levha.s,bL:(B.levhalar||[]).length,bN:B.src.levha.n,bH:(B.sorguGecmis||[]).some(h=>h.k==='levha'&&h.eski.s==='yok'),dD:(f('KURGU D').gibData||{}).durum,dG:(f('KURGU D').gibGecmis||[]).map(g=>g.durum),cD:(C.gibData||{}).durum,np:R.persons.length}});
  ok(r.aS==='var'&&r.aD==='FAAL','GİB sonucu “yok”tan FAAL’e güncellendi (filtrelerde artık FAAL görünür)',r);
  ok(/önceki sonuç: Yok/.test(r.aN)&&/Ajan yayılımı/.test(r.aN)&&r.aH.includes('yok→var'),'Önceki “yok” sonucu notta ve sorgu geçmişinde saklandı; kaynak notu eklendi',r);
  ok(r.bS==='var'&&r.bL===1&&/önceki sonuç: Yok/.test(r.bN)&&r.bH,'Levha “yok”tan “var”a güncellendi, levha satırı eklendi, önceki sonuç saklandı',r);
  ok(r.dD==='TERK'&&r.dG.includes('POTANSİYEL'),'TOPLU onayla: potansiyel → TERK güncellendi (artık “mevcut” demiyor), önceki POTANSİYEL saklandı',{r,bulk});
  ok(r.cD==='FAAL'&&r.np===4,'Diğer kişilere dokunulmadı, kimse silinmedi',r);
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
