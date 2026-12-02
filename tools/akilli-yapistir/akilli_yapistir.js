/* ===== 📥 AKILLI YAPIŞTIR: tek kutu, çoklu yapıştırma, aynı kişi tüm föyler =====
   - Metin türü otomatik tanınır: GİB · E-Vergi levhası · MERSİS firma · SGK yetkili (mevcut ayrıştırıcılar kullanılır).
   - TCKN / VKN / MERSİS ile bütün portföylerde eşleşen kişi/şirket bulunur; aynı kişi birden çok föyde varsa hepsi listelenir.
   - Kaydetmeden önce önizleme: föy · kişi · şu anki sonuç → yeni sonuç. Kötüleşen GİB sonucu ve isimle eşleşme varsayılan olarak işaretsizdir.
   - Hiçbir veri silinmez: önceki sonuç nota ve sorgu geçmişine yazılır, önceki GİB bilgisi gibGecmis'te kalır, levha / SGK satırları birleştirilir.
   - Föyden yapılan GİB / levha yapıştırmasında kişi başka föylerde de varsa “onlara da yazılsın mı?” sorulur. */
const AP={idx:null,at:0,busy:false,plan:null,txt:''};
const apDg=x=>String(x||'').replace(/\D/g,'');
const apF=x=>(typeof meFold==='function'?meFold(x):String(x||'').toLocaleUpperCase('tr')).replace(/\s+/g,' ').trim();
const apGR=g=>({faal:4,terk:3,pot:2,var:2,yok:1}[g]||0);
const apNow=()=>new Date().toLocaleString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
function apEntKeys(e,kind){const k=new Set();const add=v=>{v=apDg(v);if(v.length===10||v.length===11)k.add(v)};
  if(kind==='p'){add(e.kimlik);if(e.gibData)add(e.gibData.vkn)}else{add(e.vkn);const ms=apDg(e.mersis);if(ms.length===16)k.add(ms.slice(1,11));if(e.gibData)add(e.gibData.vkn)}
  return [...k]}
/* bütün portföylerin föyleri: açık portföy canlı nesnelerden, diğerleri veritabanından */
async function apLoadIndex(force){if(AP.idx&&!force&&Date.now()-AP.at<120000)return AP.idx;
  const pfs=(S.portfolios||[]).length?S.portfolios:(S.pid?[{id:S.pid,name:(S.meta||{}).name,count:S.debtors.length}]:[]);const E=[];
  for(const pf of pfs){let rows=[],res=[];try{rows=pf.id===S.pid?S.debtors:await Store.loadDebtors(pf.id)}catch(e){}
    try{res=pf.id===S.pid?[...S.research.values()].filter(r=>!r._fresh):await pccLoadResearch(pf.id,(pf.count||rows.length||0))}catch(e){}
    for(const R of res){if(!R||R.pid==null)continue;const d=rows[R.idx]||{};
      (R.persons||[]).forEach(e=>E.push({pid:pf.id,pf:pf.name||pf.id,idx:R.idx,borclu:d.ad||'',e,kind:'p',ad:e.ad||'',rol:(e.rol||'')+(e.yakinlik?' · '+e.yakinlik:''),keys:apEntKeys(e,'p')}));
      (R.companies||[]).forEach(e=>E.push({pid:pf.id,pf:pf.name||pf.id,idx:R.idx,borclu:d.ad||'',e,kind:'c',ad:e.unvan||'',rol:e.iliski||'Şirket',keys:apEntKeys(e,'c')}))}}
  const byKey=new Map(),byName=new Map();E.forEach(x=>{x.keys.forEach(k=>{(byKey.get(k)||byKey.set(k,[]).get(k)).push(x)});const n=apF(x.ad);if(n)(byName.get(n)||byName.set(n,[]).get(n)).push(x)});
  AP.idx={E,byKey,byName};AP.at=Date.now();return AP.idx}
/* --- tür tanıma ve bloklara bölme --- */
function apType(t){t=String(t||'');if(/yetki\s*t[üu]r[üu]|yetkili\s*tc|i[şs]yeri\s*id|yetkili\s*ad\s*soyad/i.test(t))return 'sgk';
  if(/vergi\s*t[üu]r[üu]|onay\s*kodu|beyan\s*olunan\s*matrah|levha/i.test(t))return 'levha';
  if(/mers[iİı]s\s*(no|numaras)|firma\s*bilgileri|ticaret\s*sicil\s*m[üu]d|kurulu[şs]\s*tarihi|sermaye/i.test(t))return 'mersis';
  if(/faaliyet\s*durumu|vergi\s*kimlik|m[üu]kellef|vergi\s*dairesi|potansiyel|terk|faal/i.test(t))return 'gib';return ''}
function apSplit(t,ty){t=String(t||'').replace(/\r/g,'');if(ty==='mersis'&&typeof mmeSplit==='function')return mmeSplit(t);
  if(ty==='sgk')return [t];const re=ty==='levha'?/(^|\n)[ \t]*Ad[ıi]?[ \t]*Soyad[ıi]?[ \t]*\/[ \t]*[ÜU]nvan/gi:/(^|\n)[ \t]*Vergi[ \t]*Kimlik[ \t]*(Numaras[ıi]|No)/gi;
  const ix=[];let m;while((m=re.exec(t)))ix.push(m.index+(t[m.index]==='\n'?1:0));if(ix.length<2)return [t];
  const B=[];if(ix[0]>0&&t.slice(0,ix[0]).trim()&&apType(t.slice(0,ix[0]))===ty)B.push(t.slice(0,ix[0]));ix.forEach((s,i)=>B.push(t.slice(s,i+1<ix.length?ix[i+1]:t.length)));return B.filter(b=>b.trim())}
/* --- blok → bulgu + adaylar --- */
function apFind(I,keys,name,kind){const out=new Map();keys.forEach(k=>(I.byKey.get(k)||[]).forEach(x=>{if(!kind||x.kind===kind)out.set(x.pid+'|'+x.idx+'|'+x.e.id,Object.assign({how:'kimlik'},x))}));
  if(!out.size&&name){(I.byName.get(apF(name))||[]).forEach(x=>{if(!kind||x.kind===kind)out.set(x.pid+'|'+x.idx+'|'+x.e.id,Object.assign({how:'isim'},x))});
    /* isimle bulunanların hepsi aynı TCKN/VKN’yi taşıyorsa (aynı kişi, farklı föyler) güvenilir sayılır; farklı kişiler varsa işaretsiz gelir */
    const L=[...out.values()];const ids=new Set(L.map(x=>apDg(x.kind==='p'?x.e.kimlik:x.e.vkn)).filter(Boolean));const conf=ids.size<=1&&L.every(x=>x.kind===L[0].kind);L.forEach(x=>x.conf=conf)}
  return [...out.values()]}
function apGibCls(e){const g=typeof gibInfo==='function'?gibInfo(e):null;const c=g&&g.durum?gibDurumClass(g.durum):'';if(c)return c;const s=((e.src||{}).gib||{}).s;return s==='yok'?'yok':s==='var'?'var':''}
const AP_GL={faal:'FAAL',pot:'POTANSİYEL',terk:'TERK',yok:'Kayıt yok',var:'Kayıt var','':'Sorgulanmadı'};
function apAnalyze(txt,I){const ty=apType(txt);if(!ty)return {ty:'',items:[]};const items=[];
  if(ty==='sgk'){const res=parseSgkYet(txt);const by=new Map();res.rows.forEach(r=>{const tc=apDg(r.tc);(by.get(tc)||by.set(tc,[]).get(tc)).push(r)});
    by.forEach((rows,tc)=>{const T=apFind(I,tc?[tc]:[],rows[0].ad,'p');items.push({ty,rows,sum:rows.length+' işyeri: '+rows.map(r=>r.unvan).filter(Boolean).slice(0,3).join(', '),who:rows[0].ad||tc,T:T.map(x=>Object.assign(x,{now:((x.e.src||{}).sgkyet||{}).s==='var'?'Var ('+(x.e.sgkYet||[]).length+')':(((x.e.src||{}).sgkyet||{}).s==='yok'?'Yok':'Sorgulanmadı'),yeni:'Var · '+rows.length+' işyeri',on:x.how==='kimlik'}))})})
    if(!res.rows.length&&res.header)items.push({ty,rows:[],sum:'Tablo boş (kayıt yok)',who:'',T:[]});return {ty,items}}
  for(const b of apSplit(txt,ty)){
    if(ty==='gib'){const g=parseGib(b);if(g.ad)g.ad=String(g.ad).replace(/^[\s\/:]*[ÜUüu]nvan[ıi]?[\s:]*/,'').trim();const note=gibNote(g);if(!note)continue;const noReg=/mükellefiyeti yok|kayıt bulunamadı|kayıt yok/.test(lc(b));const nc=noReg?'yok':gibDurumClass(g.durum||'')||'var';
      const keys=[g.vkn,...(b.match(/\b\d{11}\b/g)||[])].map(apDg).filter(k=>k.length===10||k.length===11);const T=apFind(I,[...new Set(keys)],g.ad);
      items.push({ty,b,g,noReg,nc,sum:'GİB · '+AP_GL[nc]+(g.vkn?' · VKN '+g.vkn:'')+(g.vd?' · '+g.vd:''),who:g.ad||g.vkn,T:T.map(x=>{const oc=apGibCls(x.e);const worse=oc&&apGR(nc)<apGR(oc);return Object.assign(x,{now:AP_GL[oc]||oc,yeni:AP_GL[nc],worse,same:oc===nc&&!!oc,on:(x.how==='kimlik'||x.conf)&&!worse&&!(oc===nc&&oc)})})})}
    else if(ty==='levha'){const l=parseLevha(b);if(!l.ad&&!l.vkn&&!l.tckn&&!l.vd)continue;const keys=[l.tckn,l.vkn].map(apDg).filter(k=>k.length===10||k.length===11);
      let T=apFind(I,keys,l.ad);/* şirket VKN’siyle bulunamazsa ve TCKN yoksa isimle şirket */
      const y=(l.yillar||[])[0];items.push({ty,b,l,sum:'E-Vergi levhası · '+[l.vd,l.vergiTuru,y?y.yil+' matrah '+y.matrah:''].filter(Boolean).join(' · '),who:l.ad||l.vkn||l.tckn,
        T:T.map(x=>{const L=x.e.levhalar||[];const dup=L.some(o=>(l.onayKodu&&o.onayKodu===l.onayKodu)||(apF(o.vd)===apF(l.vd)&&apF(o.vergiTuru)===apF(l.vergiTuru)&&JSON.stringify(o.yillar||[])===JSON.stringify(l.yillar||[])));
          return Object.assign(x,{now:L.length?'Var ('+L.length+')':(((x.e.src||{}).levha||{}).s==='yok'?'Yok':'Sorgulanmadı'),yeni:'Var',same:dup,on:(x.how==='kimlik'||x.conf)&&!dup})})})}
    else if(ty==='mersis'){const mf=parseMersisFirma(b);let mp=null;try{mp=mersisParse(b)}catch(e){}const un=(mp&&mp.unvan)||mf.unvan||'';const ms=apDg((mp&&mp.mersis)||mf.mersis);const vk=apDg((mp&&mp.vkn)||mf.vkn);
      const ck=[vk,ms.length===16?ms.slice(1,11):''].filter(k=>k.length===10);let T=apFind(I,ck,'','c');
      const tcs=[...new Set((b.match(/\b\d{11}\b/g)||[]).map(apDg))];if(!T.length)T=apFind(I,tcs,'','p');if(!T.length&&un)T=apFind(I,[],un,'c');
      /* şirket föyde yoksa: “Yetkililer” tablosundaki kişiler (isim aynı kimliği taşıyorsa) → şirket o kişinin altına eklenir */
      if(!T.length){const nm=new Set();const yl=mf.yetkililer;if(Array.isArray(yl))yl.forEach(y=>{const n=typeof y==='string'?y:(y&&(y.ad||y.adSoyad||y[0]));if(n)nm.add(String(n).trim())});
        const m=/(^|\n)\s*Yetkililer\s*\n([\s\S]*?)(\n\s*Ticari\s+Temsilci|$)/i.exec(b);if(m)m[2].split('\n').forEach(l=>{const c=l.split('\t')[0].trim();if(c&&!/ad[ıi]\s*soyad/i.test(c)&&/^[A-ZÇĞİÖŞÜ][A-ZÇĞİÖŞÜ .]{3,}$/.test(c))nm.add(c)});
        nm.forEach(n=>apFind(I,[],n,'p').forEach(x=>{if(x.conf&&!T.some(t=>t.e.id===x.e.id&&t.idx===x.idx&&t.pid===x.pid))T.push(x)}))}
      if(!un&&!ms&&!vk)continue;items.push({ty,b,sum:'MERSİS · '+(un||'firma')+((mp&&(mp.durumSel||mp.durum))?' · '+(mp.durumSel||mp.durum):''),who:un,
        T:T.map(x=>Object.assign(x,{now:x.kind==='c'?(x.e.mersis?'MERSİS '+x.e.mersis:'MERSİS yok'):((((x.e.src||{}).mersis||{}).s==='var')?'Var':'Sorgulanmadı'),yeni:x.kind==='c'?'Firma bilgileri güncellenir':'Şirket kaydı eklenir / güncellenir',on:x.how==='kimlik'||!!x.conf}))})}}
  return {ty,items}}
/* --- uygulayıcılar (silmez, öncekini saklar) --- */
function apHist(e,k,t,yeni){if(!t||!t.s)return;e.sorguGecmis=(e.sorguGecmis||[]).concat([{id:'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),k,t:Date.now(),by:'Akıllı yapıştırma',eski:{s:t.s||'',n:t.n||''},yeni:{s:yeni.s,n:yeni.n}}]).slice(-200)}
const apOnceki=t=>t&&t.s?' · önceki sonuç: '+(t.s==='var'?'Var':t.s==='yok'?'Yok':t.s)+(String(t.n||'').trim()?' ('+String(t.n).replace(/\s+/g,' ').trim().slice(0,80)+')':''):'';
function apApplyGib(R,e,it){const t=(e.src||{}).gib||{};const nt={s:it.noReg?'yok':'var',n:gibNote(it.g)+' · akıllı yapıştırma '+apNow()+apOnceki(t),t:Date.now()};
  e.src=e.src||{};apHist(e,'gib',t,nt);if(e.gibData&&(e.gibData.vkn||e.gibData.vd||e.gibData.durum))e.gibGecmis=(e.gibGecmis||[]).concat([Object.assign({t:Date.now()},JSON.parse(JSON.stringify(e.gibData)))]).slice(-20);
  e.gibData={vkn:it.g.vkn||'',ad:it.g.ad||'',vd:it.g.vd||'',durum:it.g.durum||(it.noReg?'':'')};e.src.gib=nt;if(!e.vkn&&R.companies.includes(e)&&it.g.vkn)e.vkn=it.g.vkn;
  try{if(typeof gibAutoYok==='function')gibAutoYok(e,it.noReg?'yok':gibDurumClass(it.g.durum||''))}catch(x){}logAct(R,'GİB sonucu (akıllı yapıştırma) · '+(e.ad||e.unvan||'')+' · '+AP_GL[it.nc])}
function apApplyLevha(R,e,it){e.levhalar=e.levhalar||[];e.levhalar.push(JSON.parse(JSON.stringify(Object.assign({},it.l,{id:(typeof uid==='function'?uid():Date.now().toString(36))}))));
  const t=(e.src||{}).levha||{};const nt=Object.assign({},t,{s:'var',n:String(t.s==='var'&&t.n?t.n:'')||('Levha · akıllı yapıştırma '+apNow()+apOnceki(t)),t:Date.now()});delete nt._re;delete nt._reT;delete nt._sig;
  e.src=e.src||{};if(t.s!=='var')apHist(e,'levha',t,nt);e.src.levha=nt;if(e.levhaQ==='yok')e.levhaQ='var';if(R.companies.includes(e)&&!e.vkn&&it.l.vkn)e.vkn=it.l.vkn;
  logAct(R,'Vergi levhası eklendi (akıllı yapıştırma) · '+(e.ad||e.unvan||''))}
function apApplySgk(R,e,it){const have=new Set((e.sgkYet||[]).map(r=>apF(r.unvan)+'|'+(r.sicil||'')));e.sgkYet=(e.sgkYet||[]).concat(it.rows.filter(r=>!have.has(apF(r.unvan)+'|'+(r.sicil||''))));
  const t=(e.src||{}).sgkyet||{};const nt={s:'var',n:sytSummary(e.sgkYet)+(t.s&&t.s!=='var'?apOnceki(t):''),t:Date.now()};e.src=e.src||{};if(t.s!=='var')apHist(e,'sgkyet',t,nt);e.src.sgkyet=nt;
  logAct(R,'SGK yetkili (akıllı yapıştırma) · '+it.rows.length+' işyeri · '+(e.ad||''))}
function apApplyMersis(R,e,it){const c=mmeSaveText(R,e,it.b);if(!c)return false;if(!R.companies.includes(e)){e.src=e.src||{};const t=e.src.mersis||{};if(t.s!=='var'){const nt={s:'var',n:'MERSİS: '+(c.unvan||''),t:Date.now()};apHist(e,'mersis',t,nt);e.src.mersis=nt}e.mersisQ='var'}
  logAct(R,'MERSİS (akıllı yapıştırma) · '+(c.unvan||''));return true}
/* hedef föyü yaz: açık portföyde canlı nesne + touch; diğerlerinde güncel kopya okunur ve kaydedilir (Veri koruma 3 birleştirir) */
async function apWrite(tg,fn){if(tg.pid===S.pid){const R=getR(tg.idx);const e=[...(R.persons||[]),...(R.companies||[])].find(x=>x.id===tg.e.id);if(!e)return false;const r=fn(R,e);if(r===false)return false;touch(R,true);return true}
  let R=null;try{if(db){const s=await db.doc('research/'+tg.pid+'--'+tg.idx).get();R=s.exists?dcl(s):null}else{const o=lsGet();R=o.r[tg.pid+'--'+tg.idx]||null;if(R)R=JSON.parse(JSON.stringify(R))}}catch(x){R=null}
  if(!R)return false;const e=[...(R.persons||[]),...(R.companies||[])].find(x=>x.id===tg.e.id);if(!e)return false;const r=fn(R,e);if(r===false)return false;R.updatedAt=new Date().toISOString();await withRetry(()=>Store.saveResearch(R));return true}
const AP_FN={gib:apApplyGib,levha:apApplyLevha,sgk:apApplySgk,mersis:apApplyMersis};
/* --- ekran: Sorgulamalar › 📥 Akıllı yapıştır --- */
function apCss(){if(document.getElementById('apCss'))return;const st=document.createElement('style');st.id='apCss';st.textContent=`
.ap-box{display:grid;gap:12px}.ap-ta{width:100%;min-height:150px;background:#0A1511;border:1px solid #1A3328;border-radius:12px;color:#E6F2EC;font:13px/1.45 var(--f-mono,monospace);padding:12px}
.ap-ta:focus{outline:none;border-color:#00D68F;box-shadow:0 0 0 3px rgba(0,214,143,.15)}.ap-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ap-it{background:#0D1914;border:1px solid #1A3328;border-radius:14px;padding:12px 14px}.ap-it h4{margin:0 0 4px;font-size:13.5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ap-ty{font-size:11px;font-weight:800;border-radius:999px;padding:2px 9px;background:rgba(0,214,143,.14);color:#00D68F}.ap-sum{color:#8FA89C;font-size:12.5px;margin-bottom:8px}
.ap-tg{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;padding:7px 8px;border-top:1px solid rgba(0,214,143,.08);font-size:12.5px}
.ap-tg small{color:#8FA89C;display:block}.ap-ch{font-size:12px;white-space:nowrap}.ap-ch b{color:#00D68F}.ap-w{color:#F5B83D;font-size:11.5px}.ap-n{color:#FF8A95;font-size:12.5px}
.ap-multi{font-size:11px;font-weight:800;color:#03140D;background:#39FF9F;border-radius:999px;padding:2px 8px}.ap-done{color:#00D68F;font-weight:700}`;document.head.appendChild(st)}
function apItemsHTML(){const P=AP.plan;if(!P)return '';if(!P.ty)return '<div class="ap-n">Metin türü tanınamadı. GİB, e-vergi levhası, MERSİS firma ya da SGK yetkili ekranının tamamını yapıştırın.</div>';
  if(!P.items.length)return '<div class="ap-n">Metinden sonuç okunamadı. Ekranın tamamını yapıştırın.</div>';const TL={gib:'GİB',levha:'E-Vergi levhası',mersis:'MERSİS',sgk:'SGK yetkili'};
  const n=P.items.reduce((a,it)=>a+it.T.filter(t=>t.on).length,0);
  return `<div class="ap-row"><b>${P.items.length} sonuç okundu</b><span style="color:#8FA89C">· ${n} föye yazılacak</span><button type="button" class="btn primary" data-ap="save"${n?'':' disabled'}>✓ İşaretlileri kaydet</button></div>`+
   P.items.map((it,i)=>`<div class="ap-it"><h4><span class="ap-ty">${TL[it.ty]}</span>${esc(it.who||'')}${it.T.length>1?`<span class="ap-multi">${it.T.length} föyde var</span>`:''}</h4><div class="ap-sum">${esc(it.sum)}</div>
     ${it.T.length?it.T.map((t,j)=>`<label class="ap-tg"><input type="checkbox" data-apt="${i}|${j}"${t.on?' checked':''}${t.done?' disabled':''}><span><b>${esc(t.ad)}</b> <small>${esc(t.rol)} · ${esc(t.pf)} · dosya ${t.idx+1} · borçlu ${esc(t.borclu)}${t.how==='isim'?(t.conf?' · isimle eşleşti':' · ⚠ aynı isimde farklı kişiler var, kontrol edin'):''}</small>${t.worse?'<span class="ap-w">⚠ Sonuç kötüleşiyor ('+esc(t.now)+' → '+esc(t.yeni)+'); elle onaylarsanız yazılır</span>':''}${t.same?'<span class="ap-w">Bu sonuç föyde zaten aynı</span>':''}</span><span class="ap-ch">${t.done?'<span class="ap-done">✓ kaydedildi</span>':esc(t.now)+' → <b>'+esc(t.yeni)+'</b>'}</span></label>`).join('')
      :'<div class="ap-n">Bu kişi/şirket hiçbir föyde bulunamadı (TCKN / VKN eşleşmedi).</div>'}</div>`).join('')}
function apHTML(){return `<div class="an-wrap">${hzTabsHTML()}<section class="aw wide ap-box"><h3>📥 Akıllı yapıştır <span class="an-m">· GİB, e-vergi levhası, MERSİS ya da SGK yetkili ekranını yapıştırın; birden çok kişinin sonucu tek seferde olabilir</span></h3>
  <textarea id="apTx" class="ap-ta" placeholder="Sorgu ekranını buraya yapıştırın (Ctrl+V). Tür ve kişi otomatik bulunur; kaydetmeden önce hangi föye ne yazılacağını görürsünüz.">${esc(AP.txt||'')}</textarea>
  <div class="ap-row"><button type="button" class="btn" data-ap="read">🔎 Oku ve eşleştir</button><button type="button" class="btn" data-ap="clear">Temizle</button><span id="apSt" style="color:#8FA89C"></span></div>
  <div id="apRes" class="ap-box">${apItemsHTML()}</div></section></div>`}
function apRender(){apCss();const hs=$('#hizliScreen');if(!hs)return;hs.innerHTML=apHTML();const ta=hs.querySelector('#apTx');if(ta&&!AP.plan)ta.focus()}
async function apRead(){const ta=document.getElementById('apTx');AP.txt=ta?ta.value:AP.txt;if(!AP.txt.trim()){toast('Önce sorgu ekranını yapıştırın.');return}
  const st=document.getElementById('apSt');if(st)st.textContent='Föyler taranıyor…';const I=await apLoadIndex(true);AP.plan=apAnalyze(AP.txt,I);if(S.hzTab==='ap')apRender()}
async function apSave(){if(AP.busy||!AP.plan)return;AP.busy=true;let ok=0,bad=0;const fn=AP_FN[AP.plan.ty];
  try{for(const it of AP.plan.items)for(const t of it.T){if(!t.on||t.done)continue;try{const r=await apWrite(t,(R,e)=>fn(R,e,it));if(r){t.done=true;ok++}else bad++}catch(x){console.warn('ap',x);bad++}}}finally{AP.busy=false}
  try{agAudit({ag:'yayilim',act:'akıllı yapıştırma',note:ok+' föye yazıldı'+(bad?', '+bad+' yazılamadı':'')})}catch(x){}
  AP.at=0;toast(ok+' föye kaydedildi'+(bad?' · '+bad+' yazılamadı':'')+'.',3000);if(S.hzTab==='ap')apRender();try{if(S.sel!=null)renderCard(true)}catch(x){}}
(function(){if(typeof hzTabsHTML!=='function'||typeof renderHizli!=='function')return;const _t=hzTabsHTML;
  hzTabsHTML=function(){const h=_t.apply(this,arguments);const b=`<button type="button" class="hz-tab${S.hzTab==='ap'?' on':''}" data-hz-tab="ap">📥 Akıllı yapıştır</button>`;const i=h.lastIndexOf('</div>');return i>0?h.slice(0,i)+b+h.slice(i):h+b};
  const _r=renderHizli;renderHizli=function(){if(S.hzTab==='ap'){apRender();return}return _r.apply(this,arguments)}})();
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-ap]');if(!b||!document.getElementById('hizliScreen')||!document.getElementById('hizliScreen').contains(b))return;
  const a=b.dataset.ap;if(a==='read')apRead();else if(a==='save')apSave();else if(a==='clear'){AP.txt='';AP.plan=null;apRender()}});
document.addEventListener('change',ev=>{const c=ev.target.closest&&ev.target.closest('[data-apt]');if(!c||!AP.plan)return;const [i,j]=c.dataset.apt.split('|').map(Number);const t=AP.plan.items[i]&&AP.plan.items[i].T[j];if(t)t.on=c.checked;
  const n=AP.plan.items.reduce((a,it)=>a+it.T.filter(t=>t.on&&!t.done).length,0);const sv=document.querySelector('[data-ap="save"]');if(sv)sv.disabled=!n});
document.addEventListener('paste',ev=>{const ta=ev.target;if(!ta||ta.id!=='apTx')return;setTimeout(()=>{AP.txt=ta.value;apRead()},30)});
/* --- föyden yapıştırma: aynı kişi başka föylerde de varsa sor (toplu yapıştırmalarda tek pencerede birleştirilir) --- */
AP.q=[];AP.qT=null;
function apOffer(ty,R,e,it){AP.q.push({ty,R,e,it});clearTimeout(AP.qT);AP.qT=setTimeout(apOfferShow,1500)}
async function apOfferShow(){const Q=AP.q.splice(0);if(!Q.length)return;if(document.querySelector('.modal-bg')){AP.q.unshift(...Q);AP.qT=setTimeout(apOfferShow,1500);return}
  let I;try{I=await apLoadIndex(false)}catch(x){return}const rows=[];
  for(const o of Q){const kind=o.R.companies.includes(o.e)?'c':'p';const others=apFind(I,apEntKeys(o.e,kind),'',kind).filter(x=>!(x.pid===o.R.pid&&x.idx===o.R.idx));
    others.forEach(x=>{if(o.ty==='gib'){const oc=apGibCls(x.e);if(oc===o.it.nc&&oc)return;rows.push({o,t:x,now:AP_GL[oc]||oc,worse:!!oc&&apGR(o.it.nc)<apGR(oc)})}
      else{const L=x.e.levhalar||[];const l=o.it.l;if(L.some(z=>(l.onayKodu&&z.onayKodu===l.onayKodu)||(apF(z.vd)===apF(l.vd)&&apF(z.vergiTuru)===apF(l.vergiTuru)&&JSON.stringify(z.yillar||[])===JSON.stringify(l.yillar||[]))))return;
        rows.push({o,t:x,now:L.length?'Levha var ('+L.length+')':'Levha yok',worse:false})}})}
  if(!rows.length)return;
  modal(`<h3>Aynı kişi/şirket başka föylerde de var</h3><p class="hint">Yapıştırdığınız sonuç aşağıdaki föylere de yazılsın mı? Önceki sonuçlar silinmez; notta ve sorgu geçmişinde saklanır.</p>
    <div class="ap-box" style="max-height:52vh;overflow:auto">${rows.map((r,j)=>`<label class="ap-tg"><input type="checkbox" data-apo="${j}"${r.worse?'':' checked'}><span><b>${esc(r.o.e.ad||r.o.e.unvan||'')}</b> · ${r.o.ty==='gib'?'GİB '+esc(AP_GL[r.o.it.nc]):'E-vergi levhası'} <small>${esc(r.t.pf)} · dosya ${r.t.idx+1} · borçlu ${esc(r.t.borclu)} · ${esc(r.t.rol)}</small>${r.worse?'<span class="ap-w">⚠ Sonuç kötüleşiyor ('+esc(r.now)+'); işaretlerseniz yazılır</span>':''}</span><span class="ap-ch">${esc(r.now||'')}</span></label>`).join('')}</div>
    <div class="acts"><button class="btn" data-m="no">Hayır</button><button class="btn primary" data-m="ok">Seçili föylere de yaz</button></div>`,
   async(m,bg,close)=>{if(m==='no')return close();const sel=[...bg.querySelectorAll('[data-apo]')].filter(c=>c.checked).map(c=>rows[+c.dataset.apo]);close();let ok=0;
     for(const r of sel){try{if(await apWrite(r.t,(R2,e2)=>AP_FN[r.o.ty](R2,e2,r.o.it)))ok++}catch(x){console.warn('ap',x)}}AP.at=0;toast(ok+' föye daha yazıldı.',2500);try{agAudit({ag:'yayilim',act:'akıllı yapıştırma · diğer föyler',note:ok+' föye yazıldı'})}catch(x){}})}
(function(){if(typeof applyGibTo==='function'){const _g=applyGibTo;applyGibTo=function(R,c,g,note,text){const r=_g.apply(this,arguments);try{if(r&&r.ok&&c&&c.e){const noReg=/mükellefiyeti yok|kayıt bulunamadı|kayıt yok/.test(lc(text||''));
      apOffer('gib',R,c.e,{g,noReg,nc:noReg?'yok':gibDurumClass(g.durum||'')||'var'})}}catch(x){}return r}}
  if(typeof applyLevhaTo==='function'){const _l=applyLevhaTo;applyLevhaTo=function(R,c,l){const r=_l.apply(this,arguments);try{if(r&&r.ok&&c&&c.e)apOffer('levha',R,c.e,{l})}catch(x){}return r}}})();
