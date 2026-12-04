/* @@MOBSICIL — yalnız telefonda: Ana Sayfa günlük ekip (gün şeridi · kişi kartları · sorgu kuyrukları · akış) ve Sicil sekmesi
   (Gazete: haftalık rapor · ortak değişimi alarmı · madalyonlar · ilan akışı · şirket zaman çizgisi / Google: bulgu kartları · kaynak etiketleri · föye köprü).
   VERİ KORUMA: bu bölüm yalnız okur. Hiçbir kayıt yazılmaz, değiştirilmez, silinmez. */
const MS={day:0,tab:'tsg',gf:'',tsg:null,tsgBusy:false,more:false,owBusy:false};
const msE=s=>esc(String(s==null?'':s));
const msDay0=off=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-off);return d.getTime()};
const MS_NEON=['#00E5A0','#2DD4D4','#B46BFF','#F5B84B','#FF5C7A','#7CF5D0','#5AA9FF'];
function msWhoC(w){let h=0;for(const c of String(w||'?'))h=(h*31+c.charCodeAt(0))>>>0;return MS_NEON[h%MS_NEON.length]}
const MS_CAT={gib:['GİB','#00E5A0'],levha:['Levha','#2DD4D4'],sgk:['SGK','#B46BFF'],sirket:['Şirket · MERSİS · Gazete','#F5B84B'],durum:['Durum','#FF5C7A'],sonuc:['Sonuç','#7CF5D0'],kisi:['Kişi','#5AA9FF'],saha:['Saha','#FBBF24'],diger:['Diğer','#8FA39A']};
const msFold=s=>{try{return tshFold(s)}catch(e){return String(s||'').toLocaleUpperCase('tr').replace(/[^0-9A-ZÇĞİÖŞÜ]+/g,' ').trim()}};
const msHM=t=>new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
const msIni=w=>{const p=String(w||'?').trim().split(/\s+/);return ((p[0]||'?')[0]+(p[1]?p[1][0]:'')).toLocaleUpperCase('tr')};
function msDebs(){const L=[];(S.debtors||[]).forEach(d=>{const R=S.research.get(d.i);if(R&&!R._fresh)L.push({d,R})});return L}

/* ---------- Ana Sayfa: günlük ekip ---------- */
function msDayLog(off){const a=msDay0(off),b=a+864e5;const L=[];msDebs().forEach(({d,R})=>(R.log||[]).forEach(l=>{if(l&&l.t>=a&&l.t<b)L.push({t:l.t,i:d.i,ad:d.ad,m:String(l.m||''),who:l.who||'Kayıtsız',c:mfStCat(l.m)})}));return L.sort((x,y)=>y.t-x.t)}
function msDaysHTML(){const g=['Pz','Pt','Sa','Ça','Pe','Cu','Ct'];let h='';for(let off=6;off>=0;off--){const t=msDay0(off);const d=new Date(t);const n=msDayLog(off).length;
    h+=`<button type="button" class="ms-day${MS.day===off?' on':''}" data-ms="day" data-v="${off}" aria-pressed="${MS.day===off}"><small>${off===0?'Bugün':g[d.getDay()]}</small><b>${d.getDate()}</b><i style="--w:${Math.min(100,n*8)}%"></i><em>${n||''}</em></button>`}
  return `<div class="ms-days" role="group" aria-label="Gün seç">${h}</div>`}
function msPeopleHTML(L){const P=new Map();L.forEach(x=>{const o=P.get(x.who)||P.set(x.who,{w:x.who,n:0,c:{},foy:new Set(),last:0}).get(x.who);o.n++;o.last=Math.max(o.last,x.t);o.c[x.c]=(o.c[x.c]||0)+1;o.foy.add(x.i)});
  const A=[...P.values()].sort((a,b)=>b.n-a.n||b.last-a.last);if(!A.length)return '<p class="ms-empty">Bu gün kayıtlı işlem yok.</p>';const mx=Math.max(...A.map(o=>Math.max(...Object.values(o.c))));
  return `<div class="ms-ppl">${A.map((o,k)=>{const col=msWhoC(o.w);return `<article class="ms-pc" style="--c:${col};animation-delay:${k*.08}s"><header><span class="ms-av">${msE(msIni(o.w))}</span><span class="ms-pn"><b>${msE(o.w)}</b><small>${o.foy.size} föy</small></span><span class="ms-big">${o.n}<small>işlem</small></span></header>
    ${Object.entries(o.c).sort((a,b)=>b[1]-a[1]).map(([c,n])=>{const [l,cc]=MS_CAT[c]||MS_CAT.diger;return `<div class="ms-br"><small>${msE(l)}</small><span><i style="width:${Math.max(6,n/mx*100)}%;--k:${cc}"></i></span><b>${n}</b></div>`}).join('')}</article>`}).join('')}</div>`}
function msFeedHTML(L){if(!L.length)return '';const S2=MS.more?L:L.slice(0,25);
  return `<div class="ms-feed">${S2.map((x,k)=>{const col=msWhoC(x.who);const [cl]=MS_CAT[x.c]||MS_CAT.diger;return `<button type="button" class="ms-msg" data-ms="go" data-i="${x.i}" style="--c:${col};animation-delay:${Math.min(k,8)*.05}s"><span class="ms-av sm">${msE(msIni(x.who))}</span><span class="ms-bb"><small>${msE(x.who)} · ${msHM(x.t)} · ${msE(cl)}</small><b>${msE(x.ad)}</b><span>${msE(x.m.slice(0,140))}</span></span></button>`}).join('')}
    ${L.length>S2.length?`<button type="button" class="ms-more" data-ms="more">+${L.length-S2.length} işlem daha</button>`:''}</div>`}
/* sorgu kuyrukları: bakılması gereken ama sonucu girilmemiş kayıtlar */
function msQueues(){const Q={gib:{l:'GİB bakılmadı',c:'#00E5A0',t:'',L:[],tot:0},levha:{l:'Levha gerekli',c:'#2DD4D4',t:'',L:[],tot:0},sgkyet:{l:'SGK yetkili bakılmadı',c:'#B46BFF',t:'',L:[],tot:0},mersis:{l:'MERSİS bakılmadı',c:'#F5B84B',t:'',L:[],tot:0},tsg:{l:'Gazete bakılmadı',c:'#FF5C7A',t:'tsg',L:[],tot:0},google:{l:'Google bakılmadı',c:'#7CF5D0',t:'',L:[],tot:0}};
  const add=(k,ok,it)=>{Q[k].tot++;if(!ok)Q[k].L.push(it)};
  msDebs().forEach(({d,R})=>{const E=[...(R.persons||[]).map(e=>[e,'p']),...(R.companies||[]).map(e=>[e,'c'])];
    E.forEach(([e,kind])=>{const s=e.src||{};const it={i:d.i,ad:d.ad,k:e.ad||e.unvan||'',r:kind==='c'?'Şirket':(e.rol||'')};
      try{add('gib',!!((s.gib||{}).s||gibInfo(e)),it)}catch(x){}
      try{const g=gibInfo(e);const need=(g&&gibDurumClass(g.durum)==='faal')||(typeof lvPosOf==='function'&&lvPosOf(R,e).why.length);if(need)add('levha',!!lvState(e),it)}catch(x){}
      if(kind==='p'){add('sgkyet',!!((s.sgkyet||{}).s||(e.sgkYet||[]).length),it);add('mersis',!!(s.mersis||{}).s,it)}
      if(kind==='c'){let ow=false;try{ow=(OW.L||[]).some(x=>x.status==='eklendi'&&(x.refs||[]).some(r=>r.entId===e.id))}catch(x){}add('google',!!((s.google||{}).s||ow),it)}})});
  try{tshRows().forEach(r=>{const f=r.foyL&&r.foyL[0];if(!f)return;Q.tsg.tot++;if(r.st==='no')Q.tsg.L.push({i:f.i,ad:f.d.ad,k:r.unvan,r:'Şirket'})})}catch(x){}
  return Q}
function msQueueHTML(){const Q=msQueues();return `<div class="ms-qs">${Object.entries(Q).map(([k,q])=>{const done=q.tot?Math.round((q.tot-q.L.length)/q.tot*100):100;
    return `<button type="button" class="ms-q${q.L.length?'':' z'}" data-ms="q" data-v="${k}" style="--c:${q.c}"><span class="ms-qn">${q.L.length}</span><span class="ms-ql"><b>${msE(q.l)}</b><small>${q.tot?`${q.tot-q.L.length}/${q.tot} tamam · %${done}`:'kayıt yok'}</small></span><span class="ms-tube"><i style="width:${done}%"></i></span></button>`}).join('')}</div>`}
function msHomeHTML(){if(!S.pid||!(S.debtors||[]).length)return '';const L=msDayLog(MS.day);const d=new Date(msDay0(MS.day));
  return `<section class="ms-home" id="msHome" aria-label="Günlük ekip">
    <div class="ms-h"><b>Kim ne yaptı</b><small>${d.toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'})} · ${L.length} işlem</small></div>${msDaysHTML()}${msPeopleHTML(L)}
    <div class="ms-h"><b>Bekleyen sorgular</b><small>açık portföy</small></div>${msQueueHTML()}
    ${L.length?`<div class="ms-h"><b>Gün akışı</b><small>föye dokun: aç</small></div>${msFeedHTML(L)}`:''}
    <p class="ms-note">Föy işlem kayıtlarından okunur (föy başına son 60 kayıt saklanır). Bu bölüm veri değiştirmez.</p></section>`}
function msHomeRefresh(){const el=document.getElementById('msHome');if(!el)return;const w=document.createElement('div');w.innerHTML=msHomeHTML();if(w.firstElementChild)el.replaceWith(w.firstElementChild)}

/* ---------- alt sayfa (sheet) ---------- */
function msSheet(html){let sh=document.getElementById('msSheet');if(!sh){sh=document.createElement('div');sh.id='msSheet';sh.className='ms-shbg';document.body.appendChild(sh)}
  sh.innerHTML=`<div class="ms-sh" role="dialog" aria-modal="true"><div class="ms-grab"></div><button type="button" class="ms-x" data-ms="shx" aria-label="Kapat">✕</button>${html}</div>`;sh.hidden=false;document.body.classList.add('ms-sh-on')}
function msSheetClose(){const sh=document.getElementById('msSheet');if(sh){sh.hidden=true;sh.innerHTML=''}document.body.classList.remove('ms-sh-on')}
function msQSheet(k){const q=msQueues()[k];if(!q)return;const L=q.L.slice(0,300);
  msSheet(`<h3 style="--c:${q.c}">${msE(q.l)}</h3><p class="ms-sub">${q.L.length} kayıt bekliyor${q.L.length>L.length?' · ilk '+L.length+' gösteriliyor':''}</p>
    <div class="ms-ls">${L.map(x=>`<button type="button" class="ms-li" data-ms="go" data-i="${x.i}" data-t="${q.t}" style="--c:${q.c}"><b>${msE(x.k)}</b><small>${msE(x.r)} · ${msE(x.ad)}</small><span>Föy →</span></button>`).join('')||'<p class="ms-empty">Hepsi tamam.</p>'}</div>`)}
function msGo(i,tab){msSheetClose();i=+i;try{if(typeof mbClose==='function')mbClose()}catch(e){}MF.lastTap=Date.now();
  try{if(tab)mbOpenFoy(i,tab);else if(typeof mbOpenFoy0==='function')mbOpenFoy0(i,'');else select(i)}catch(e){}setTimeout(()=>{try{if(!MF.open)mfOpen(i)}catch(e){}},260)}

/* ---------- Sicil sekmesi · Gazete ---------- */
async function msTsgLoad(force){const pid=S.pid;if(!pid||MS.tsgBusy)return;if(!force&&MS.tsg&&MS.tsg.pid===pid&&Date.now()-MS.tsg.at<300000)return;MS.tsgBusy=true;
  try{let all=[],hv=[];try{all=await TSGS.allDocs(pid)}catch(e){}try{hv=await TSGS.docsOf(pid,'havuz')}catch(e){}
    const m=new Map();[...all,...hv].forEach(d=>{if(d&&d.pid===pid&&d.status==='tamam'&&!d.gizli&&!d.src)m.set(d.id,d)});
    const L=[];for(const d of m.values()){let a=null;try{a=typeof tsvAna==='function'?await tsvAna(d):await TSGS.getAna(d.src||d.id,d.an)}catch(e){}if(a&&Array.isArray(a.ilanlar))L.push(Object.assign({},d,{ana:a}))}
    const ag=L.length?tsgAggregate(L):{sirketler:[]};MS.tsg={pid,at:Date.now(),docs:m.size,cos:ag.sirketler||[],up:[...m.values()].map(d=>Date.parse(d.uploadedAt)||0)}}
  catch(e){MS.tsg={pid,at:Date.now(),docs:0,cos:[],up:[],err:String(e&&e.message||e)}}MS.tsgBusy=false;msRefresh()}
function msRows(){try{return tshRows()}catch(e){return []}}
function msCoFoys(c,rows){const f=msFold(c.unvan);const uns=new Set([f,...(c.unvanlar||[]).map(u=>msFold(u.v))]);const sic=String(c.sicil||'').replace(/\D/g,'');const out=new Map();
  rows.forEach(r=>{const hit=(r.foyL||[]).some(x=>(x.es||[]).some(e=>(e.tsgRef||[]).includes(c.key)))||uns.has(msFold(r.unvan))||(sic&&String(r.sicil||'').replace(/\D/g,'')===sic&&msFold(r.unvan).split(' ')[0]===f.split(' ')[0]);
    if(hit)(r.foyL||[]).forEach(x=>out.set(x.i,{i:x.i,ad:x.d.ad}))});return [...out.values()]}
const msDK=s=>{try{return tsgDKey(s)||''}catch(e){const m=String(s||'').match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);return m?m[3]+m[2].padStart(2,'0')+m[1].padStart(2,'0'):''}};
const MS_ORT=new Set(['devir','ortaklik']);
function msTsgHTML(){const T=MS.tsg;const rows=msRows();const cnt=k=>rows.filter(r=>r.st===k).length;
  /* T8 haftalık rapor: son 7 gün gazete işaretleri (Var/Yok) */
  const day=[];for(let off=6;off>=0;off--){const a=msDay0(off),b=a+864e5;let n=0;msDebs().forEach(({R})=>[...(R.companies||[]),...(R.persons||[])].forEach(e=>{const t=((e.src||{}).tsg||{}).t;if(t&&t>=a&&t<b)n++}));day.push({off,n,d:new Date(a)})}
  const wk=day.reduce((a,x)=>a+x.n,0),mx=Math.max(1,...day.map(x=>x.n));const up7=T?(T.up||[]).filter(t=>t>=msDay0(6)).length:0;
  const rep=`<section class="ms-rep"><small>Son 7 gün · ${day[0].d.toLocaleDateString('tr-TR',{day:'numeric',month:'short'})} – bugün</small><b class="ms-glow">${wk}<small> şirket işaretlendi</small></b>
    <div class="ms-bars">${day.map((x,k)=>`<span title="${x.n}"><i style="height:${Math.max(4,x.n/mx*100)}%;animation-delay:${k*.06}s"></i><small>${['Pz','Pt','Sa','Ça','Pe','Cu','Ct'][x.d.getDay()]}</small></span>`).join('')}</div>
    <div class="ms-kpi"><span><b class="g">${cnt('var')}</b>gazete var</span><span><b class="r">${cnt('yok')}</b>gazete yok</span><span><b class="a">${cnt('no')}</b>bakılmadı</span><span><b class="q">${up7}</b>yeni gazete</span></div></section>`;
  if(!T){return rep+`<p class="ms-load">Gazeteler okunuyor…</p>`}
  const cos=T.cos;
  /* T3 ortak değişimi alarmı */
  const al=cos.map(c=>({c,ev:(c.olaylar||[]).filter(e=>MS_ORT.has(e.t)).sort((a,b)=>msDK(b.d).localeCompare(msDK(a.d)))})).filter(x=>x.ev.length).sort((a,b)=>msDK(b.ev[0].d).localeCompare(msDK(a.ev[0].d)));
  const alarm=al.length?`<div class="ms-h"><b>🚨 Ortak değişimi</b><small>${al.length} şirket</small></div><div class="ms-alr">${al.slice(0,12).map(x=>`<button type="button" class="ms-al" data-ms="co" data-k="${msE(x.c.key)}"><span class="ms-dot"></span><b>${msE(x.c.unvan)}</b><small>${msE(String(x.ev[0].txt||'').slice(0,110))}</small><em>${msE(x.ev[0].d||'')} · ${x.ev.length} olay</em></button>`).join('')}</div>`:'';
  /* T5 madalyon duvarı: föy föy gazete bakılan şirket oranı */
  const F=new Map();rows.forEach(r=>(r.foyL||[]).forEach(x=>{const o=F.get(x.i)||F.set(x.i,{i:x.i,ad:x.d.ad,n:0,ok:0,v:0}).get(x.i);o.n++;if(r.st!=='no')o.ok++;if(r.st==='var')o.v++}));
  const FM=[...F.values()].sort((a,b)=>(b.ok/b.n)-(a.ok/a.n)||b.v-a.v);const gold=FM.filter(o=>o.ok===o.n).length;
  const med=FM.length?`<div class="ms-h"><b>🏅 Madalyonlar</b><small>${gold}/${FM.length} föy tamam</small></div><div class="ms-med">${FM.slice(0,60).map(o=>{const p=Math.round(o.ok/o.n*100);return `<button type="button" class="ms-md${p===100?' au':''}" data-ms="go" data-i="${o.i}" data-t="tsg" style="--p:${p}"><span><b>${msE(msIni(o.ad))}</b><small>%${p}</small></span><em>${msE(o.ad)}</em></button>`}).join('')}</div>`:'';
  /* T1 gazete akışı */
  const il=[];cos.forEach(c=>(c.ilanlar||[]).forEach(x=>il.push({c,x})));il.sort((a,b)=>msDK(b.x.tescil||b.x.gTarih).localeCompare(msDK(a.x.tescil||a.x.gTarih)));
  const lim=MS.more?il.length:30;
  const feed=il.length?`<div class="ms-h"><b>📰 Gazete akışı</b><small>${il.length} ilan · ${T.docs} gazete</small></div><div class="ms-ilf">${il.slice(0,lim).map(({c,x},k)=>{const tur=(x.turler||[])[0]||(x.olay||[])[0]||x.konu||'İlan';const col=MS_NEON[k%MS_NEON.length];
      return `<button type="button" class="ms-il" data-ms="co" data-k="${msE(c.key)}" style="--c:${col}"><span class="ms-ilh"><em>${msE(String(tur).slice(0,40))}</em><small>${msE(x.tescil||x.gTarih||'')}</small></span><b>${msE(c.unvan)}</b><small>${x.gSayi?'Sayı '+msE(x.gSayi)+' · ':''}${msE(String(x.konu||'').slice(0,90))}</small></button>`}).join('')}
      ${il.length>lim?`<button type="button" class="ms-more" data-ms="more">+${il.length-lim} ilan daha</button>`:''}</div>`
    :`<p class="ms-empty">Bu portföyde okunmuş gazete ilanı yok. Gazeteler bilgisayardan yüklenip okunduğunda burada akar.</p>`;
  return rep+alarm+med+feed+(T.err?`<p class="ms-empty">${msE(T.err)}</p>`:'')}
/* T4 şirket zaman çizgisi */
function msCoSheet(key){const T=MS.tsg;const c=T&&T.cos.find(x=>x.key===key);if(!c)return;const ev=(c.olaylar||[]).slice().sort((a,b)=>msDK(a.d).localeCompare(msDK(b.d)));const fy=msCoFoys(c,msRows());
  msSheet(`<h3 style="--c:#FF5C7A">${msE(c.unvan)}</h3><p class="ms-sub">${[c.sicil&&'Sicil '+c.sicil,c.mudurluk,c.durum].filter(Boolean).map(msE).join(' · ')}</p>
    <div class="ms-tl">${ev.map((e,k)=>{const m=(typeof TSG_EVC!=='undefined'&&TSG_EVC[e.t])||['#8FB3A8',e.t||'Olay'];return `<div class="ms-tle" style="--c:${m[0]};animation-delay:${Math.min(k,10)*.06}s"><i></i><b>${msE(e.d||'tarih yok')} · ${msE(m[1])}</b><small>${msE(String(e.txt||'').slice(0,220))}</small></div>`}).join('')||'<p class="ms-empty">Olay çıkarılamadı.</p>'}</div>
    ${fy.length?`<h4>Bağlı föyler</h4><div class="ms-ls">${fy.map(f=>`<button type="button" class="ms-li" data-ms="go" data-i="${f.i}" data-t="tsg" style="--c:#2DD4D4"><b>${msE(f.ad)}</b><span>Föy →</span></button>`).join('')}</div>`:''}`)}

/* ---------- Sicil sekmesi · Google ---------- */
function msGoogle(){const M=new Map();msDebs().forEach(({d,R})=>{let G=[];try{G=owgFoy(R)}catch(e){}G.filter(g=>g.tur==='sirket').forEach(g=>{const k=msFold(g.kayit);let o=M.get(k);
    if(!o){o={k,un:g.kayit,items:[],neg:true,foy:new Map(),urls:new Set()};M.set(k,o)}o.foy.set(d.i,{i:d.i,ad:d.ad});if(!g.neg||g.items.length)o.neg=false;
    g.items.forEach(i=>{if(o.urls.has(i.u))return;o.urls.add(i.u);const h=owgHost(i.u);const tr=owgTur(h);o.items.push({t:i.t,u:i.u,s:i.s||'',d:h,k:tr[0],kl:tr[1],tarih:i.tarih})})})});
  return [...M.values()].map(o=>Object.assign(o,{neg:o.neg&&!o.items.length})).sort((a,b)=>b.items.length-a.items.length)}
const MS_GK={haber:['Haber','#2DD4D4'],kurum:['Oda / kurum','#00E5A0'],kayit:['Şirket kaydı','#F5B84B'],rehber:['Rehber','#5AA9FF'],sosyal:['Sosyal','#B46BFF'],diger:['Diğer','#8FA39A']};
function msGoogleHTML(){if(typeof OW!=='undefined'&&!OW.loaded){if(!MS.owBusy&&typeof owLoad==='function'){MS.owBusy=true;owLoad().catch(()=>{}).finally(()=>{MS.owBusy=false;msRefresh()})}return '<p class="ms-load">Google sonuçları okunuyor…</p>'}
  const A=msGoogle();const pos=A.filter(o=>o.items.length),neg=A.filter(o=>o.neg);const kc={};pos.forEach(o=>new Set(o.items.map(i=>i.k)).forEach(k=>kc[k]=(kc[k]||0)+1));
  const f=MS.gf;const show=f?pos.filter(o=>o.items.some(i=>i.k===f)):pos;
  const chips=`<div class="ms-chips"><button type="button" class="ms-chip${f?'':' on'}" data-ms="gf" data-v="" style="--c:#EAF2EE">Tümü <b>${pos.length}</b></button>${Object.entries(MS_GK).filter(([k])=>kc[k]).map(([k,[l,c]])=>`<button type="button" class="ms-chip${f===k?' on':''}" data-ms="gf" data-v="${k}" style="--c:${c}">${msE(l)} <b>${kc[k]}</b></button>`).join('')}</div>`;
  const cards=show.length?`<div class="ms-gc">${show.slice(0,80).map((o,n)=>{const its=f?o.items.filter(i=>i.k===f):o.items;const top=its[0];const kinds=[...new Set(o.items.map(i=>i.k))];const [,tc]=MS_GK[top.k]||MS_GK.diger;
      return `<button type="button" class="ms-g" data-ms="g" data-k="${msE(o.k)}" style="--c:${tc};animation-delay:${Math.min(n,8)*.05}s"><span class="ms-gh"><span class="ms-glogo">G</span><b>${msE(o.un)}</b></span><small>${o.items.length} sonuç · ${kinds.length} kaynak türü · ${o.foy.size} föy</small>
        <span class="ms-gtop"><em>${msE((MS_GK[top.k]||MS_GK.diger)[0])}</em>${msE(String(top.t).slice(0,90))}</span></button>`}).join('')}</div>`
    :'<p class="ms-empty">Google sonucu olan şirket yok.</p>';
  return `<div class="ms-h"><b>Google araştırması</b><small>${pos.length} şirkette sonuç · ${neg.length} olumsuz</small></div>${chips}${cards}${neg.length?`<details class="ms-neg"><summary>Sonuç çıkmayan ${neg.length} şirket</summary>${neg.slice(0,100).map(o=>`<button type="button" class="ms-li" data-ms="g" data-k="${msE(o.k)}" style="--c:#FF5C7A"><b>${msE(o.un)}</b><span>→</span></button>`).join('')}</details>`:''}`}
/* G4 şirketten föye köprü */
function msGSheet(k){const o=msGoogle().find(x=>x.k===k);if(!o)return;const fy=[...o.foy.values()];
  msSheet(`<h3 style="--c:#2DD4D4">${msE(o.un)}</h3><p class="ms-sub">${o.items.length?o.items.length+' Google sonucu':'Google aramasında sonuç çıkmadı'} · doğrulanmadı</p>
    <h4>Bağlı föyler</h4><div class="ms-fb">${fy.map(f=>`<button type="button" class="ms-big-b" data-ms="go" data-i="${f.i}"><span>Akıllı föyü aç</span><b>${msE(f.ad)}</b></button>`).join('')}</div>
    ${o.items.length?`<h4>Sonuçlar</h4><div class="ms-ls">${o.items.map(i=>{const [l,c]=MS_GK[i.k]||MS_GK.diger;return `<a class="ms-li" href="${/^https?:\/\//.test(i.u)?msE(i.u):'#'}" target="_blank" rel="noopener noreferrer" style="--c:${c}"><b>${msE(i.t)}</b><small><em class="ms-tag">${msE(l)}</em> ${msE(i.d)}${i.tarih?' · '+msE(i.tarih):''}</small>${i.s?`<small>${msE(String(i.s).slice(0,160))}</small>`:''}</a>`}).join('')}</div>`:''}`)}

/* ---------- Sicil ekranı ---------- */
function msHTML(){return `<header class="mb-top ms-top"><div class="mb-tt"><span class="mb-ov-l">TİCARET SİCİL · GOOGLE</span><h1>Sicil</h1></div></header>
  <div class="ms-seg" role="tablist"><button type="button" role="tab" class="${MS.tab==='tsg'?'on':''}" data-ms="tab" data-v="tsg" aria-selected="${MS.tab==='tsg'}">📰 Gazete</button><button type="button" role="tab" class="${MS.tab==='g'?'on':''}" data-ms="tab" data-v="g" aria-selected="${MS.tab==='g'}"><span class="ms-glogo sm">G</span> Google</button></div>
  <div id="msBody" class="ms-body">${msBodyHTML()}</div>`}
function msBodyHTML(){if(!S.pid)return '<p class="ms-empty">Önce Ana Sayfa’dan bir portföy seçin.</p>';try{if(MS.tab==='tsg'){setTimeout(()=>msTsgLoad(),0);return msTsgHTML()}return msGoogleHTML()}catch(e){console.warn('ms',e);return '<p class="ms-empty">Gösterilemedi: '+msE(e.message||e)+'</p>'}}
function msRefresh(){const b=document.getElementById('msBody');if(b&&typeof MB!=='undefined'&&MB.ov==='sicil')b.innerHTML=msBodyHTML()}
function msOpen(){const ov=document.getElementById('mbOv');if(!ov)return;try{if(MB.ov&&MB.ov!=='sicil')mbClose()}catch(e){}MB.ov='sicil';ov.dataset.k='sicil';MS.more=false;ov.innerHTML=msHTML();ov.hidden=false;ov.scrollTop=0;document.body.classList.add('mb-ov-on');try{mbSync()}catch(e){}}
function msNavAdd(){const nav=document.getElementById('mbNav');if(!nav||nav.querySelector('[data-mb-go="sicil"]'))return;
  nav.insertAdjacentHTML('beforeend',`<button type="button" class="mb-nb ms-nb" data-mb-go="sicil" aria-pressed="false"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v9a2 2 0 0 1-2 2"/><path d="M7 9h7M7 12h7M7 15h4"/></svg><span class="mb-nl">Sicil</span></button>`)}
if(typeof mbBuild==='function'){const _b=mbBuild;mbBuild=function(){const r=_b.apply(this,arguments);try{msNavAdd()}catch(e){}return r}}
msNavAdd();
if(typeof mbGo==='function'){const _g=mbGo;mbGo=function(t){if(t==='sicil'){msOpen();return}return _g.apply(this,arguments)}}
if(typeof mbOpen==='function'){const _o=mbOpen;mbOpen=function(k){if(k==='sicil'){msOpen();return}return _o.apply(this,arguments)}}
if(typeof mbHomeHTML==='function'){const _h=mbHomeHTML;mbHomeHTML=function(){const h=_h.apply(this,arguments);try{const x=msHomeHTML();return x?h+x:h}catch(e){console.warn('ms home',e);return h}}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ms]');if(!b)return;if(!b.closest('#mbOv')&&!b.closest('#msSheet'))return;e.preventDefault();e.stopPropagation();const a=b.dataset.ms,v=b.dataset.v;
  if(a==='shx'){msSheetClose();return}
  if(a==='day'){MS.day=+v;MS.more=false;msHomeRefresh();return}
  if(a==='more'){MS.more=true;if(MB.ov==='sicil')msRefresh();else msHomeRefresh();return}
  if(a==='q'){msQSheet(v);return}
  if(a==='go'){msGo(b.dataset.i,b.dataset.t||'');return}
  if(a==='tab'){MS.tab=v;MS.more=false;const ov=document.getElementById('mbOv');if(ov&&MB.ov==='sicil'){ov.innerHTML=msHTML()}return}
  if(a==='co'){msCoSheet(b.dataset.k);return}
  if(a==='gf'){MS.gf=v;msRefresh();return}
  if(a==='g'){msGSheet(b.dataset.k);return}},true);
document.addEventListener('click',e=>{const sh=document.getElementById('msSheet');if(sh&&!sh.hidden&&e.target===sh)msSheetClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const sh=document.getElementById('msSheet');if(sh&&!sh.hidden)msSheetClose()}});
(function(){const st=document.createElement('style');st.id='msCss';st.textContent=`
.ms-home,.ms-body,.ms-sh{--e:#00E5A0;--q:#2DD4D4;--mu:#8FA39A;font-family:Inter,system-ui,sans-serif;color:#EAF2EE}
.ms-home{margin:10px 16px 24px;display:flex;flex-direction:column;gap:10px}
.ms-h{display:flex;align-items:baseline;gap:10px;margin:14px 2px 0}.ms-h b{font-size:18px;font-weight:800;letter-spacing:-.01em}.ms-h small{color:var(--mu);font-size:13px}
.ms-days{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.ms-day{position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;min-height:62px;padding:7px 0 9px;border-radius:16px;border:1px solid #1E2A26;background:#0D1412;color:#C4D2CB;font:inherit;cursor:pointer;transition:all .25s}
.ms-day small{font-size:10.5px;color:var(--mu)}.ms-day b{font-size:17px}.ms-day i{position:absolute;left:8px;right:8px;bottom:6px;height:3px;border-radius:3px;background:linear-gradient(90deg,var(--e) var(--w),#1E2A26 0)}
.ms-day em{position:absolute;top:-6px;right:-3px;font-style:normal;font-size:10px;font-weight:800;color:#021;background:var(--e);border-radius:9px;padding:0 5px;box-shadow:0 0 8px var(--e)}.ms-day em:empty{display:none}
.ms-day.on{background:radial-gradient(circle at 50% 0,#0F4A39,#07110E);border-color:var(--e);color:#fff;box-shadow:0 0 0 1px var(--e) inset,0 0 18px rgba(0,229,160,.45)}.ms-day.on small{color:#9FF5D6}
.ms-ppl{display:flex;flex-direction:column;gap:10px}
.ms-pc{position:relative;padding:14px;border-radius:20px;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 14%,#0B1110),#0A0F0E 70%);border:1px solid color-mix(in srgb,var(--c) 55%,transparent);box-shadow:0 0 22px color-mix(in srgb,var(--c) 22%,transparent),inset 0 0 18px color-mix(in srgb,var(--c) 8%,transparent);animation:msUp .5s both}
.ms-pc header{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.ms-av{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:15px;color:#021;background:var(--c);box-shadow:0 0 0 3px #0A0F0E,0 0 0 5px var(--c),0 0 20px var(--c)}
.ms-av.sm{width:32px;height:32px;font-size:12px;box-shadow:0 0 0 2px #0A0F0E,0 0 0 3.5px var(--c),0 0 12px var(--c)}
.ms-pn{flex:1;display:flex;flex-direction:column}.ms-pn b{font-size:16px}.ms-pn small{color:var(--mu);font-size:12.5px}
.ms-big{font-size:30px;font-weight:800;line-height:1;color:var(--c);text-shadow:0 0 14px var(--c);display:flex;flex-direction:column;align-items:flex-end}.ms-big small{font-size:11px;color:var(--mu);text-shadow:none;font-weight:600}
.ms-br{display:grid;grid-template-columns:96px 1fr 28px;gap:8px;align-items:center;margin-top:6px}.ms-br small{font-size:12px;color:#B9C8C1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ms-br b{font-size:13px;text-align:right}
.ms-br span{height:8px;border-radius:9px;background:#141D1A;overflow:hidden}.ms-br i{display:block;height:100%;border-radius:9px;background:var(--k);box-shadow:0 0 10px var(--k);animation:msFill 1.1s ease-out both}
.ms-qs{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ms-q{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-height:118px;padding:14px;border-radius:20px;border:1.5px solid var(--c);background:#0A0F0E;color:#EAF2EE;font:inherit;text-align:left;cursor:pointer;overflow:hidden;box-shadow:0 0 16px color-mix(in srgb,var(--c) 35%,transparent),inset 0 0 22px color-mix(in srgb,var(--c) 12%,transparent);transition:transform .15s}
.ms-q:active{transform:scale(.97)}.ms-q.z{opacity:.55;box-shadow:none;border-color:#22302B}
.ms-qn{font-size:34px;font-weight:800;line-height:1;color:var(--c);text-shadow:0 0 16px var(--c)}
.ms-ql b{display:block;font-size:13.5px;line-height:1.25}.ms-ql small{color:var(--mu);font-size:11.5px}
.ms-tube{margin-top:auto;width:100%;height:6px;border-radius:9px;background:#151E1B;overflow:hidden}.ms-tube i{display:block;height:100%;background:var(--c);box-shadow:0 0 10px var(--c);animation:msFill 1.2s ease-out both}
.ms-feed{display:flex;flex-direction:column;gap:9px}
.ms-msg{display:flex;align-items:flex-start;gap:10px;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;animation:msUp .45s both}
.ms-bb{flex:1;display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:4px 18px 18px 18px;background:#0D1513;border:1px solid color-mix(in srgb,var(--c) 50%,transparent);box-shadow:0 0 14px color-mix(in srgb,var(--c) 16%,transparent)}
.ms-bb small{font-size:11.5px;color:var(--c)}.ms-bb b{font-size:14px}.ms-bb span{font-size:13px;color:#C4D2CB}
.ms-more{min-height:46px;border-radius:14px;border:1px dashed #2A3A35;background:none;color:var(--q);font:600 14px Inter,sans-serif;cursor:pointer}
.ms-note{color:#6E8279;font-size:12px;margin:6px 2px 0}.ms-empty{color:var(--mu);font-size:14px;padding:14px;border:1px dashed #22302B;border-radius:16px;margin:8px 0}.ms-load{color:var(--q);padding:16px;animation:msBl 1.2s infinite}
.ms-top{margin-bottom:6px}
.ms-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 16px 6px;padding:5px;border-radius:18px;background:#0D1412;border:1px solid #1E2A26}
.ms-seg button{min-height:46px;border:0;border-radius:14px;background:none;color:#B9C8C1;font:700 15px Inter,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:all .25s}
.ms-seg button.on{background:#0F2C24;color:#fff;box-shadow:0 0 0 1.5px var(--e,#00E5A0) inset,0 0 18px rgba(0,229,160,.4)}
.ms-glogo{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:conic-gradient(#EA4335 0 25%,#FBBC05 0 50%,#34A853 0 75%,#4285F4 0);color:#fff;font:800 12px Inter,sans-serif;flex:none}.ms-glogo.sm{width:20px;height:20px;font-size:10px}
.ms-body{padding:0 16px 120px;display:flex;flex-direction:column;gap:10px}
.ms-rep{margin-top:8px;padding:16px;border-radius:22px;background:linear-gradient(160deg,#3A1530,#120A14 55%,#0A0F0E);border:1px solid #FF5C7A66;box-shadow:0 0 26px rgba(255,92,122,.22)}
.ms-rep>small{color:#E7B7C4;font-size:12.5px}.ms-glow{display:block;font-size:40px;line-height:1.1;font-weight:800;color:#fff;text-shadow:0 0 18px #FF5C7A}.ms-glow small{font-size:14px;font-weight:600;color:#E7B7C4;text-shadow:none}
.ms-bars{display:flex;align-items:flex-end;gap:6px;height:84px;margin:10px 0 6px}.ms-bars span{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px}
.ms-bars i{width:100%;border-radius:7px 7px 3px 3px;background:linear-gradient(#FF5C7A,#B46BFF);box-shadow:0 0 12px rgba(255,92,122,.6);transform-origin:bottom;animation:msGrow .7s both}.ms-bars small{font-size:10.5px;color:#C9A7B4}
.ms-kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.ms-kpi span{display:flex;flex-direction:column;align-items:center;padding:8px 2px;border-radius:12px;background:rgba(0,0,0,.3);font-size:10.5px;color:#C9B5BE;text-align:center}
.ms-kpi b{font-size:19px}.ms-kpi .g{color:#00E5A0;text-shadow:0 0 10px #00E5A0}.ms-kpi .r{color:#FF5C7A;text-shadow:0 0 10px #FF5C7A}.ms-kpi .a{color:#F5B84B;text-shadow:0 0 10px #F5B84B}.ms-kpi .q{color:#2DD4D4;text-shadow:0 0 10px #2DD4D4}
.ms-alr,.ms-ilf,.ms-gc{display:flex;flex-direction:column;gap:9px}
.ms-al{position:relative;display:flex;flex-direction:column;gap:3px;padding:13px 14px 13px 30px;border-radius:18px;border:1.5px solid #FF5C7A88;background:linear-gradient(120deg,#2A0F18,#0A0F0E 70%);color:#EAF2EE;font:inherit;text-align:left;cursor:pointer;box-shadow:0 0 18px rgba(255,92,122,.25)}
.ms-al b{font-size:15px}.ms-al small{font-size:12.5px;color:#E3C3CC}.ms-al em{font-style:normal;font-size:11.5px;color:#2DD4D4}
.ms-dot{position:absolute;left:12px;top:18px;width:9px;height:9px;border-radius:50%;background:#FF5C7A;box-shadow:0 0 10px #FF5C7A}.ms-dot::after{content:"";position:absolute;inset:0;border-radius:50%;background:#FF5C7A;animation:msPing 1.4s infinite}
.ms-med{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:10px}
.ms-md{display:flex;flex-direction:column;align-items:center;gap:5px;border:0;background:none;color:#EAF2EE;font:inherit;cursor:pointer;padding:0}
.ms-md>span{width:74px;height:74px;border-radius:50%;display:grid;place-items:center;align-content:center;background:radial-gradient(circle,#101816 58%,transparent 60%),conic-gradient(#2DD4D4 calc(var(--p)*1%),#1A2421 0);box-shadow:0 0 14px rgba(45,212,212,.25)}
.ms-md b{font-size:16px;line-height:1}.ms-md small{font-size:10.5px;color:var(--mu)}
.ms-md.au>span{background:radial-gradient(circle at 35% 30%,#FFE9A8,#C9932E 60%,#6B4A12);color:#3A2603;box-shadow:0 0 0 2px #F5B84B,0 0 22px #F5B84B;animation:msGlowA 2.6s infinite}.ms-md.au small{color:#5A3E08}
.ms-md em{font-style:normal;font-size:11px;color:#B9C8C1;max-width:84px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ms-il,.ms-g{display:flex;flex-direction:column;gap:4px;padding:13px 14px;border-radius:18px;background:#0B1110;border:1px solid color-mix(in srgb,var(--c) 45%,transparent);border-left:4px solid var(--c);color:#EAF2EE;font:inherit;text-align:left;cursor:pointer;box-shadow:0 0 14px color-mix(in srgb,var(--c) 15%,transparent);animation:msUp .45s both}
.ms-ilh{display:flex;justify-content:space-between;gap:8px}.ms-ilh em,.ms-gtop em,.ms-tag{font-style:normal;font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);border:1px solid color-mix(in srgb,var(--c) 50%,transparent)}
.ms-ilh small{font-size:11.5px;color:var(--mu)}.ms-il b,.ms-g b{font-size:15px}.ms-il>small,.ms-g>small{font-size:12.5px;color:#A9BAB2}
.ms-gh{display:flex;align-items:center;gap:9px}.ms-gtop{display:flex;gap:7px;align-items:flex-start;font-size:13px;color:#DDE9E3;margin-top:3px}.ms-gtop em{flex:none}
.ms-chips{display:flex;gap:7px;overflow-x:auto;padding:4px 0 6px;scrollbar-width:none}
.ms-chip{flex:none;min-height:44px;padding:0 14px;border-radius:99px;border:1.5px solid color-mix(in srgb,var(--c) 60%,transparent);background:#0B1110;color:var(--c);font:700 13.5px Inter,sans-serif;cursor:pointer;transition:all .25s}.ms-chip b{opacity:.75;margin-left:3px}
.ms-chip.on{background:var(--c);color:#031009;box-shadow:0 0 16px var(--c)}
.ms-neg{margin-top:6px;border-radius:16px;border:1px solid #2A1A20;padding:10px 12px}.ms-neg summary{cursor:pointer;color:#E3A3B3;font-weight:600;min-height:32px;display:flex;align-items:center}
.ms-shbg{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.6);display:flex;align-items:flex-end}.ms-shbg[hidden]{display:none}
.ms-sh{position:relative;width:100%;max-height:86vh;overflow:auto;padding:12px 16px calc(24px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;background:#0A0F0E;border-top:1.5px solid #00E5A066;box-shadow:0 -10px 40px rgba(0,229,160,.18);animation:msUp .3s both}
.ms-grab{width:44px;height:5px;border-radius:9px;background:#2A3A35;margin:0 auto 10px}
.ms-x{position:absolute;right:12px;top:10px;width:44px;height:44px;border-radius:50%;border:1px solid #22302B;background:#0D1412;color:#EAF2EE;font-size:17px;cursor:pointer}
.ms-sh h3{margin:6px 50px 2px 0;font-size:20px;color:#fff;text-shadow:0 0 14px var(--c)}.ms-sub{margin:0 0 10px;color:var(--mu);font-size:13px}.ms-sh h4{margin:16px 0 8px;font-size:14px;color:#B9C8C1}
.ms-ls{display:flex;flex-direction:column;gap:7px}
.ms-li{display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 10px;min-height:52px;padding:10px 14px;border-radius:14px;background:#0D1412;border:1px solid #1E2A26;border-left:3px solid var(--c);color:#EAF2EE;font:inherit;text-align:left;text-decoration:none;cursor:pointer}
.ms-li b{font-size:14.5px;grid-column:1}.ms-li small{grid-column:1;color:var(--mu);font-size:12.5px}.ms-li>span{grid-column:2;grid-row:1/span 3;color:var(--c);font-weight:700;font-size:13px}
.ms-tl{position:relative;display:flex;flex-direction:column;gap:12px;padding-left:22px}.ms-tl::before{content:"";position:absolute;left:7px;top:6px;bottom:6px;width:2px;background:linear-gradient(#00E5A0,#2DD4D4,#B46BFF)}
.ms-tle{position:relative;display:flex;flex-direction:column;gap:2px;animation:msUp .4s both}.ms-tle i{position:absolute;left:-20px;top:4px;width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c)}
.ms-tle b{font-size:13.5px;color:var(--c)}.ms-tle small{font-size:13px;color:#C4D2CB}
.ms-fb{display:flex;flex-direction:column;gap:9px}
.ms-big-b{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:64px;padding:12px 16px;border-radius:18px;border:0;background:#2DD4D4;color:#03141A;font:inherit;text-align:left;cursor:pointer;box-shadow:0 0 22px rgba(45,212,212,.55)}.ms-big-b span{font-size:12px;font-weight:700;opacity:.75}.ms-big-b b{font-size:16px}
.ms-big-b:active,.ms-g:active,.ms-il:active,.ms-al:active,.ms-li:active{transform:scale(.98)}
.ms-nb[aria-pressed="true"]{color:#00E5A0}
body.ms-sh-on{overflow:hidden}
@keyframes msUp{from{transform:translateY(14px);opacity:0}to{transform:none;opacity:1}}
@keyframes msFill{from{width:0}}@keyframes msGrow{from{transform:scaleY(0)}}@keyframes msBl{50%{opacity:.35}}
@keyframes msPing{to{transform:scale(2.6);opacity:0}}@keyframes msGlowA{50%{box-shadow:0 0 0 2px #F5B84B,0 0 34px #F5B84B}}
@media(prefers-reduced-motion:reduce){.ms-home *,.ms-body *,.ms-sh,.ms-sh *{animation:none!important;transition:none!important}}`;document.head.appendChild(st)})();
/* @@MOBSICIL bitir */
