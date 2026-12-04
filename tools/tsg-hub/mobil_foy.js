/* @@MOBFOY başla — Premium mobil Akıllı Dosya Föyü (yalnız telefon: mbIsMob())
   Masaüstü değişmez. Yeni veri şeması yok; mevcut föy kaydı (R), logAct, touch, buildPdf, fsPerson/fsCompany kullanılır.
   Kurallar: hiçbir kayıt silinmez/üzerine yazılmaz; ilişki kaldırma kişiyi silmez (eski bağlantı saklanır);
   tekrarlanan kişi otomatik birleştirilmez (çakışma kullanıcıya sorulur); sorgu kendiliğinden başlamaz. */
const MF={open:false,i:null,sheet:null,all:false,t:0,addDraft:null};
const mfEsc=s=>esc(s);
const mfFold=s=>String(s||'').toLocaleUpperCase('tr-TR').replace(/\s+/g,' ').trim();
const mfDig=s=>String(s||'').replace(/\D/g,'');
const mfDt=t=>t?new Date(t).toLocaleString('tr-TR',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'}):'—';
const mfDay=t=>t?new Date(t).toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'}):'—';
const mfMoney=v=>{const n=Number(String(v==null?'':v).replace(/\./g,'').replace(',','.'));if(v==null||v===''||!isFinite(n))return v?String(v):'—';return n.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₺'};
function mfFavs(){try{return new Set(JSON.parse(pref('mf-fav-'+S.pid)||'[]'))}catch(e){return new Set()}}
function mfFavSet(i,on){const f=mfFavs();on?f.add(+i):f.delete(+i);pref('mf-fav-'+S.pid,JSON.stringify([...f]))}
function mfEnts(R){return [...(R.persons||[]).map(e=>({e,c:false})),...(R.companies||[]).map(e=>({e,c:true}))]}
function mfName(e){return e.ad||e.unvan||'(adsız)'}
function mfLastT(e){let t=0;Object.values(e.src||{}).forEach(v=>{if(v&&v.t>t)t=v.t});(e.sorguGecmis||[]).forEach(h=>{if(h.t>t)t=h.t});return t}
function mfReq(R,o){try{return (o.c?fsCompany(R,o.e):fsPerson(R,o.e))||[]}catch(e){return []}}
function mfProg(R){let ok=0,n=0;mfEnts(R).forEach(o=>mfReq(R,o).forEach(x=>{if(x.ok){ok++;n++}else if(x.need)n++}));return {ok,n,p:n?Math.round(ok*100/n):0}}
/* aynı TCKN/VKN'nin bu portföydeki diğer föyleri (yalnız gösterim; birleştirme yok) */
function mfOther(kim,i){kim=mfDig(kim);if(kim.length<10)return [];const out=[];(S.debtors||[]).forEach(d=>{if(d.i===i)return;const R=S.research.get(d.i);
  const hit=mfDig(d.kimlik)===kim||(R&&!R._fresh&&mfEnts(R).some(o=>mfDig(o.c?o.e.vkn:o.e.kimlik)===kim));if(hit)out.push({i:d.i,ad:d.ad})});return out}
function mfErr(v){return !!(v&&/sorgulanamad|hata|başarısız|error/i.test(String(v.n||'')))}
const MF_SRC=[{k:'gib',l:'GİB',sub:'Vergi kaydı · e-vergi levhası',keys:['gib','levha']},{k:'sgk',l:'SGK',sub:'İşyeri · yetkili sorgusu',keys:['sgk','sgkyet']},
  {k:'mersis',l:'MERSİS',sub:'Firma ve yetkili kaydı',keys:['mersis']},{k:'tsg',l:'Ticaret Sicili',sub:'Ticaret Sicil Gazetesi',keys:['tsg']},
  {k:'osint',l:'Google / OSINT',sub:'Google · sosyal medya · telefon',keys:['google','sosyal','getcontact']},{k:'uyap',l:'UYAP',sub:'Hisse haczi kayıtları',keys:[]}];
function mfSrcStat(R,S0){const st={v:0,y:0,b:0,err:0,ok:0,upd:0,rows:[],hist:[]};
  mfEnts(R).forEach(o=>{const e=o.e;if(S0.k==='uyap'){if(!o.c)return;const u=e.uyap||[];if(u.length){st.v++;st.rows.push({e,c:o.c,s:'var',n:u.map(x=>(x.gorev||'ortak')+' · '+(x.aktif?'aktif':'pasif')).join(', '),t:0})}else{st.b++;st.rows.push({e,c:o.c,s:'',n:'',t:0})}return}
    let best=null;S0.keys.forEach(k=>{const v=(e.src||{})[k];if(!v)return;if(v.t>st.upd)st.upd=v.t;if(mfErr(v))st.err++;if(v.s&&!mfErr(v)&&v.t>st.ok)st.ok=v.t;if(v.s&&(!best||v.s==='var'))best=Object.assign({k},v)});
    if(S0.k==='gib'&&(e.levhalar||[]).length&&!best)best={k:'levha',s:'var',n:e.levhalar.length+' levha',t:0};
    if(best&&best.s==='var')st.v++;else if(best&&best.s==='yok')st.y++;else st.b++;
    st.rows.push({e,c:o.c,s:best?best.s:'',n:best?String(best.n||'').split('\n')[0]:'',t:best?best.t:0,err:S0.keys.some(k=>mfErr((e.src||{})[k]))});
    (e.sorguGecmis||[]).forEach(h=>{if(S0.keys.includes(h.k))st.hist.push(Object.assign({ent:mfName(e)},h))})});
  st.hist.sort((a,b)=>b.t-a.t);return st}
/* önemli bulgular — yalnız okuma */
function mfAlerts(R,i){const A=[];const add=(lv,t,d,ent)=>A.push({lv,t,d,ent});const wk=Date.now()-14*864e5;
  mfEnts(R).forEach(o=>{const e=o.e,nm=mfName(e);
    if(!o.c){try{if(fsGib(e)==='faal')add('ok','Faal mükellef: '+nm,'GİB kaydı faal görünüyor; e-vergi levhası kontrol edilmeli.',e.id)}catch(x){}}
    if(['sgk','sgkyet'].some(k=>((e.src||{})[k]||{}).s==='var'))add('ok','SGK kaydı var: '+nm,String((((e.src||{}).sgkyet||{}).n)||(((e.src||{}).sgk||{}).n)||'').split('\n')[0]||'SGK sorgusunda kayıt bulundu.',e.id);
    mfReq(R,o).forEach(x=>{if(!x.ok&&x.need&&x.k==='levha')add('warn','Levha gerekli: '+nm,x.t,e.id)});
    if(Object.values(e.src||{}).some(mfErr))add('err','Sorgu hatası: '+nm,'Bir kaynak “sorgulanamadı” döndü. Önceki başarılı sonuç korunur; sorgu elle yeniden yapılmalı.',e.id);
    (e.sorguGecmis||[]).filter(h=>h.k==='levha'&&h.t>wk).forEach(h=>add('info','Levha güncellendi: '+nm,(h.eski&&h.eski.s?('Önceki: '+h.eski.s+' → '):'')+'Yeni: '+((h.yeni&&h.yeni.s)||'—')+' · '+mfDt(h.t),e.id));
    if(!o.c&&(e.rol==='Ortak'||e.rol==='Yetkili')&&e.sirket){const c=(R.companies||[]).find(x=>x.id===e.sirket);if(c)add('info','Ortaklık: '+nm,e.rol+' · '+c.unvan+(e.pay?' · '+e.pay:''),e.id)}
    if(!o.c&&(e.rol==='Borçlu'||e.rol==='Kefil')&&!String(e.adres||'').trim()&&!String(e.haczeAdres||'').trim())add('warn','Tebligat adresi kontrol edilmeli: '+nm,'Kayıtlı adres yok; tebligat/haciz adresi teyit edilmeli.',e.id)});
  (R.log||[]).filter(l=>l.t>wk&&/şirket/i.test(l.m)&&/ekle|eklendi|bağla/i.test(l.m)).forEach(l=>add('info','Yeni şirket bağlantısı',l.m+' · '+mfDt(l.t)));
  let miss=0;mfEnts(R).forEach(o=>mfReq(R,o).forEach(x=>{if(!x.ok&&x.need)miss++}));if(miss)add('warn','Eksik araştırma: '+miss+' sorgu','Gerekli ama henüz bakılmamış sorgular var. “Araştır” düğmesinden listeyi açın.');
  try{if(typeof AG!=='undefined'&&Array.isArray(AG.props))AG.props.filter(p=>p.s==='onay'&&p.to&&p.to.pid===S.pid&&p.to.i===i).forEach(p=>add('warn','Onay bekleyen bağlantı: '+(p.ad||''),'Başka föydeki bulgunun bu föye aktarımı onayınızı bekliyor (Ajanlar › Onay bekleyenler). Onaysız yazılmaz.'))}catch(x){}
  const o={err:0,warn:1,ok:2,info:3};return A.sort((a,b)=>o[a.lv]-o[b.lv])}
function mfHist(R){const H=(R.log||[]).map(l=>({t:l.t,m:l.m,who:l.who,src:'Föy'}));
  mfEnts(R).forEach(o=>(o.e.sorguGecmis||[]).forEach(h=>H.push({t:h.t,m:mfName(o.e)+' · '+(SRC_FULL[h.k]||h.k)+': '+((h.eski&&h.eski.s)||'boş')+' → '+((h.yeni&&h.yeni.s)||'boş'),who:h.by||'',src:h.by||'Sorgu',old:h.eski&&h.eski.n,nw:h.yeni&&h.yeni.n})));
  (R.persons||[]).forEach(p=>(p.eskiBaglantilar||[]).forEach(b=>H.push({t:b.t,m:mfName(p)+' · bağlantı kaldırıldı: '+(b.unvan||b.sirket),who:b.by||'',src:'Mobil föy'})));
  return H.sort((a,b)=>b.t-a.t)}
const MF_IC={back:'<path d="M15 5l-7 7 7 7"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',ara:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  add:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6"/>',pdf:'<path d="M6 3h9l5 5v13H6z"/><path d="M14 3v6h6M9 14h6M9 17h4"/>',more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',chev:'<path d="M9 5l7 7-7 7"/>',link:'<path d="M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1"/>'};
const mfI=(k,n)=>`<svg width="${n||20}" height="${n||20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MF_IC[k]||''}</svg>`;
const mfIni=s=>String(s||'').trim().split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('').toLocaleUpperCase('tr-TR')||'?';
function mfStC(s){return s==='var'?'pos':s==='yok'?'neg':s?'':'none'}
function mfStT(s){return s==='var'?'Kayıt var':s==='yok'?'Kayıt yok':s?String(s):'Bakılmadı'}
/* ---------- ana görünüm ---------- */
function mfxHTML(i){const d=S.debtors[i];const R=getR(i);if(!d||!R)return '<div class="mf-empty">Föy bulunamadı.</div>';
  const main=(R.persons||[]).find(p=>p.rol==='Borçlu')||(R.companies||[])[0]||(R.persons||[])[0];const pg=mfProg(R);const fav=mfFavs().has(i);
  const lastT=Math.max(0,...mfEnts(R).map(o=>mfLastT(o.e)),R.updatedAt?Date.parse(R.updatedAt)||0:0);
  const tag=typeof mbTag==='function'?mbTag(R):['',''];const al=mfAlerts(R,i);const H=mfHist(R);
  const dno=[d.m&&('Müşteri no '+d.m),d.m2&&('No 2 '+d.m2)].filter(Boolean).join(' · ')||'—';
  const mainIsC=main&&(R.companies||[]).includes(main);
  const g=main&&!mainIsC&&typeof mbGibTxt==='function'?mbGibTxt(main):{t:'—',c:''};
  const tels=(main&&main.telefonlar)||[];const tel=(tels.find(x=>x.def)||tels[0]||{}).tel||(main&&main.tel)||'';
  const people=(R.persons||[]);const cos=(R.companies||[]);
  const ring=`<svg class="mf-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" class="bg"/><circle cx="22" cy="22" r="18" class="fg" stroke-dasharray="${(pg.p*1.131).toFixed(1)} 200"/></svg>`;
  return `<header class="mf-top"><button type="button" class="mf-ib" data-mf="close" aria-label="Geri">${mfI('back',22)}</button>
      <div class="mf-tt"><span>Akıllı Dosya Föyü</span><b>${mfEsc(d.ad)}</b></div>
      <button type="button" class="mf-ib mf-fav${fav?' on':''}" data-mf="fav" aria-pressed="${fav}" aria-label="Favori">${mfI('star',22)}</button></header>
    <div class="mf-body">
    <section class="mf-hero mfx-g" aria-label="Dosya özeti">
      <div class="mf-hr"><button type="button" class="mf-tag ${tag[1]||''}" data-mf="durum" aria-label="Durumu değiştir">${mfEsc(DURUM_TXT[R.durum||'']||'Başlanmadı')} ▾</button><span class="mf-alc">${mfEsc(alacakliOf(S.meta))}</span></div>
      <h1 class="mf-h1">${mfEsc(d.ad)}</h1>
      <div class="mf-kv"><div><span>İcra dosya no</span><b>${mfEsc(dno)}</b></div><div><span>Bakiye</span><b class="mf-num">${mfEsc(mfMoney(d.toplam))}</b></div>
        <div><span>Alacaklı</span><b>${mfEsc(alacakliOf(S.meta))}</b></div><div><span>Son araştırma</span><b>${lastT?mfEsc(mfDay(lastT)):'—'}</b></div></div>
      <div class="mf-prog">${ring}<div><b>%${pg.p}</b> araştırma ilerlemesi<small>${pg.ok}/${pg.n} gerekli sorgu tamam</small></div></div>
      ${mfPills(R,i)}<small class="mf-swh">← durumu değiştirmek için kartı sola çekin</small>
    </section>
    ${main?`<section class="mf-prof mfx-g" data-mf="ent" data-id="${mfEsc(main.id)}" role="button" tabindex="0" aria-label="Borçlu profili">
      <div class="mf-av lg">${mfEsc(mfIni(mfName(main)))}</div><div class="mf-pi"><span class="mf-k">${mainIsC?'Borçlu şirket':'Borçlu'}</span><b>${mfEsc(mfName(main))}</b>
      <small>${mainIsC?'VKN ':'TCKN '}${mfEsc((mainIsC?main.vkn:main.kimlik)||'—')}${tel?' · '+mfEsc(typeof tel0==='function'?tel0(tel):tel):''}</small>
      ${mainIsC?'':`<span class="mf-pill ${g.c}">GİB · ${mfEsc(g.t)}</span>`}</div>${mfI('chev',20)}</section>`:''}
    <section class="mf-sec"><div class="mf-sh"><h2>Bölümler</h2></div><div class="mf-tiles">${mfTiles(R,i)}</div></section>
    <section class="mf-sec"><div class="mf-sh"><h2>Kişiler</h2><span>${people.length}</span></div>
      <div class="mf-hs" role="list">${people.map(p=>mfPCard(R,p,i)).join('')||'<div class="mf-empty">Kişi yok.</div>'}</div>
      ${mfPending(R,i)}</section>
    <section class="mf-sec"><div class="mf-sh"><h2>Şirketler</h2><span>${cos.length}</span></div>
      <div class="mf-hs" role="list">${cos.map(c=>mfCCard(R,c,i)).join('')||'<div class="mf-empty">Bağlı şirket yok.</div>'}</div></section>
    <section class="mf-sec"><div class="mf-sh"><h2>Kaynaklar</h2></div><div class="mf-src">${MF_SRC.map(x=>mfSrcCard(R,x)).join('')}</div></section>
    <section class="mf-sec"><div class="mf-sh"><h2>Önemli bulgular</h2><span>${al.length}</span></div>
      <div class="mf-al">${al.map((a,k)=>`<button type="button" class="mf-ai ${a.lv}" data-mf="alert" data-k="${k}"><i></i><span><b>${mfEsc(a.t)}</b><small>${mfEsc(String(a.d||'').slice(0,90))}</small></span>${mfI('chev',18)}</button>`).join('')||'<div class="mf-empty">Öne çıkan bulgu yok.</div>'}</div></section>
    <section class="mf-sec"><div class="mf-sh"><h2>İşlem geçmişi</h2><span>${H.length}</span></div>
      <ol class="mf-hist">${(MF.all?H:H.slice(0,12)).map(h=>`<li><time>${mfEsc(mfDt(h.t))}</time><p>${mfEsc(h.m)}</p><small>${mfEsc([h.who,h.src].filter(Boolean).join(' · '))}</small>${h.old||h.nw?`<div class="mf-diff">${h.old?`<s>${mfEsc(String(h.old).slice(0,120))}</s>`:''}${h.nw?`<ins>${mfEsc(String(h.nw).slice(0,120))}</ins>`:''}</div>`:''}</li>`).join('')||'<li class="mf-empty">Henüz işlem kaydı yok.</li>'}</ol>
      ${H.length>12&&!MF.all?`<button type="button" class="mf-more" data-mf="hall">Tümünü göster (${H.length})</button>`:''}</section>
    </div>
    <nav class="mf-bar" aria-label="Föy işlemleri">
      <button type="button" data-mf="ara">${mfI('ara',22)}<span>Araştır</span></button><button type="button" data-mf="add">${mfI('add',22)}<span>Kişi Ekle</span></button>
      <button type="button" data-mf="pdf">${mfI('pdf',22)}<span>Rapor</span></button><button type="button" data-mf="diger">${mfI('more',22)}<span>Diğer</span></button></nav>`}
function mfPCard(R,p,i){const q=mfReq(R,{e:p,c:false});const ok=q.filter(x=>x.ok).length,need=q.filter(x=>x.ok||x.need).length;const lt=mfLastT(p);const oth=mfOther(p.kimlik,i);
  const ts=(p.telefonlar||[]);const tel=(ts.find(x=>x.def)||ts[0]||{}).tel||p.tel||'';
  return `<button type="button" class="mf-pc mfx-g" role="listitem" data-mf="ent" data-id="${mfEsc(p.id)}"><div class="mf-pch"><div class="mf-av">${mfEsc(mfIni(p.ad))}</div><span class="mf-rol">${mfEsc(p.rol||'—')}${p.yakinlik?' · '+mfEsc(p.yakinlik):''}</span></div>
    <b class="mf-pn">${mfEsc(p.ad||'(adsız)')}</b><small class="mf-tc">${mfEsc(p.kimlik||'TCKN yok')}</small>
    <span class="mf-ln">${tel?'☎ '+mfEsc(typeof tel0==='function'?tel0(tel):tel):'İletişim yok'}</span>
    <span class="mf-st ${need&&ok===need?'pos':ok?'warn':'none'}">${need?ok+'/'+need+' sorgu':'Sorgu gerekmiyor'}</span>
    <span class="mf-ln">Son sorgu: ${lt?mfEsc(mfDay(lt)):'—'}</span>${oth.length?`<span class="mf-lk">${mfI('link',14)} ${oth.length} diğer dosya</span>`:''}</button>`}
function mfCCard(R,c,i){const lv=(c.levhalar||[]).length;const lvs=((c.src||{}).levha||{}).s;const prt=(R.persons||[]).filter(p=>p.sirket===c.id);const oth=mfOther(c.vkn,i);const ts=((c.src||{}).tsg||{}).s;
  return `<button type="button" class="mf-cc mfx-g" role="listitem" data-mf="ent" data-id="${mfEsc(c.id)}"><span class="mf-rol">${mfEsc(c.iliski||'Şirket')}</span><b class="mf-pn">${mfEsc(c.unvan||'(unvansız)')}</b>
    <small class="mf-tc">${c.mersis?'MERSİS '+mfEsc(c.mersis):c.vkn?'VKN '+mfEsc(c.vkn):'MERSİS yok'}</small>
    <span class="mf-ln">Levha: <i class="${lv||lvs==='var'?'pos':lvs==='yok'?'neg':'none'}">${lv?lv+' levha':mfStT(lvs)}</i></span>
    <span class="mf-ln">${c.faaliyet?mfEsc(String(c.faaliyet).slice(0,40)):'Faaliyet bilgisi yok'}</span>
    <span class="mf-ln">${prt.length} ortak/yetkili · Sicil: <i class="${mfStC(ts)}">${mfStT(ts)}</i></span>${oth.length?`<span class="mf-lk">${mfI('link',14)} ${oth.length} diğer dosya</span>`:''}</button>`}
function mfPending(R,i){let n=0;try{if(typeof AG!=='undefined'&&Array.isArray(AG.props))n=AG.props.filter(p=>p.s==='onay'&&p.to&&p.to.pid===S.pid&&p.to.i===i).length}catch(e){}
  return n?`<div class="mf-pend">⏳ <b>${n}</b> bağlantı onay bekliyor — onayınız olmadan föye yazılmaz.</div>`:''}
function mfSrcCard(R,x){const st=mfSrcStat(R,x);const tot=st.v+st.y+st.b;
  return `<button type="button" class="mf-sc mfx-g${st.err?' err':''}" data-mf="src" data-k="${x.k}"><div class="mf-sct"><b>${x.l}</b>${st.err?'<span class="mf-st neg">Hata</span>':st.v?'<span class="mf-st pos">Kayıt var</span>':st.y?'<span class="mf-st">Kayıt yok</span>':'<span class="mf-st none">Bakılmadı</span>'}</div>
    <small>${x.sub}</small><div class="mf-bars"><i class="pos" style="flex:${st.v}"></i><i class="neg" style="flex:${st.y}"></i><i class="none" style="flex:${st.b||(!tot?1:0)}"></i></div>
    <span class="mf-ln">Son başarılı: ${st.ok?mfEsc(mfDay(st.ok)):'—'}</span><span class="mf-ln">Güncelleme: ${st.upd?mfEsc(mfDay(st.upd)):'—'}</span></button>`}
/* ---------- alt sayfalar (bottom sheet) ---------- */
function mfSheet(html,k){const ov=document.getElementById('mfOv');if(!ov)return;let sh=document.getElementById('mfSheet');
  if(!sh){sh=document.createElement('div');sh.id='mfSheet';sh.className='mf-shbg';ov.appendChild(sh)}
  MF.sheet=k||'x';sh.innerHTML=`<div class="mf-sh-p" role="dialog" aria-modal="true"><div class="mf-grab"></div><button type="button" class="mf-ib mf-shx" data-mf="shx" aria-label="Kapat">${mfI('x',20)}</button>${html}</div>`;sh.hidden=false;
  requestAnimationFrame(()=>sh.classList.add('on'))}
function mfShClose(){const sh=document.getElementById('mfSheet');if(sh){sh.remove()}MF.sheet=null}
function mfEntById(R,id){return (R.persons||[]).find(x=>x.id===id)||(R.companies||[]).find(x=>x.id===id)||null}
function mfEntSheet(id){const i=MF.i,R=getR(i);const e=mfEntById(R,id);if(!e){toast('Kayıt bulunamadı.');return}const isC=(R.companies||[]).includes(e);
  const keys=isC?['mersis','tsg','sosyal','google','levha']:['gib','levha','sgk','sgkyet','mersis','tsg','sosyal','getcontact','google'];
  const rows=keys.map(k=>{const v=(e.src||{})[k]||{};return `<tr><th>${mfEsc(SRC_FULL[k]||k)}</th><td><span class="mf-st ${mfErr(v)?'neg':mfStC(v.s)}">${mfErr(v)?'Hata':mfStT(v.s)}</span>${v.n?`<small>${mfEsc(String(v.n).split('\n')[0].slice(0,110))}</small>`:''}</td><td class="mf-d">${v.t?mfEsc(mfDay(v.t)):''}</td></tr>`}).join('');
  const oth=mfOther(isC?e.vkn:e.kimlik,i);const sg=(e.sorguGecmis||[]).slice().sort((a,b)=>b.t-a.t).slice(0,15);
  const fld=(l,v)=>v?`<div><span>${l}</span><b>${mfEsc(v)}</b></div>`:'';let rel='';
  if(isC){const prt=(R.persons||[]).filter(p=>p.sirket===e.id);rel=`<h4>Ortaklar / yetkililer</h4>${prt.map(p=>`<button type="button" class="mf-row" data-mf="ent" data-id="${mfEsc(p.id)}"><b>${mfEsc(p.ad||'(adsız)')}</b><small>${mfEsc(p.rol)}${p.pay?' · '+mfEsc(p.pay):''}</small></button>`).join('')||'<p class="mf-mut">Kayıtlı ortak/yetkili yok.</p>'}
      ${(e.levhalar||[]).length?`<h4>Vergi levhaları</h4>${e.levhalar.map(l=>`<div class="mf-row"><b>${mfEsc(l.yil||l.donem||'')}</b><small>${mfEsc([l.matrah,l.vd,l.faaliyet].filter(Boolean).join(' · '))}</small></div>`).join('')}`:''}
      ${(e.uyap||[]).length?`<h4>UYAP</h4>${e.uyap.map(u=>`<div class="mf-row"><b>${mfEsc(u.ad||'')}</b><small>${mfEsc((u.gorev||'ortak')+' · '+(u.aktif?'aktif':'pasif'))}</small></div>`).join('')}`:''}`}
  else{const c=e.sirket&&(R.companies||[]).find(x=>x.id===e.sirket);const own=e.haneOf&&(R.persons||[]).find(x=>x.id===e.haneOf);
    rel=`<h4>Bağlantılar</h4>${c?`<div class="mf-row"><button type="button" class="mf-rl" data-mf="ent" data-id="${mfEsc(c.id)}"><b>${mfEsc(c.unvan)}</b><small>${mfEsc(e.rol)}${e.pay?' · '+mfEsc(e.pay):''}</small></button><button type="button" class="mf-btn ghost sm" data-mf="unlink" data-id="${mfEsc(e.id)}">Bağlantıyı kaldır</button></div>`:''}
      ${own?`<button type="button" class="mf-row" data-mf="ent" data-id="${mfEsc(own.id)}"><b>${mfEsc(own.ad)}</b><small>Hane sahibi${e.yakinlik?' · '+mfEsc(e.yakinlik):''}</small></button>`:''}
      ${!c&&!own?'<p class="mf-mut">Şirket veya hane bağlantısı yok.</p>':''}
      ${(e.eskiBaglantilar||[]).map(b=>`<div class="mf-row old"><b>${mfEsc(b.unvan||b.sirket)}</b><small>Kaldırıldı · ${mfEsc(mfDt(b.t))}${b.by?' · '+mfEsc(b.by):''} (kayıt saklanıyor)</small></div>`).join('')}`}
  const tels=(e.telefonlar||[]).map(t=>{const dg=mfDig(t.tel);return dg.length>=10?`<a class="mf-btn ghost sm" href="tel:${mfEsc(typeof tel0==='function'?tel0(t.tel):t.tel)}">☎ ${mfEsc(typeof tel0==='function'?tel0(t.tel):t.tel)}</a>`:''}).join('');
  mfSheet(`<div class="mf-shd"><div class="mf-av lg">${mfEsc(mfIni(mfName(e)))}</div><div><span class="mf-k">${mfEsc(isC?(e.iliski||'Şirket'):(e.rol||'Kişi')+(e.yakinlik?' · '+e.yakinlik:''))}</span><h3>${mfEsc(mfName(e))}</h3></div></div>
    <div class="mf-kv">${isC?fld('VKN',e.vkn)+fld('MERSİS',e.mersis)+fld('Sicil',[e.sicil,e.mudurluk].filter(Boolean).join(' · '))+fld('Durum',e.durum)+fld('Kuruluş',e.kurulus)+fld('Sermaye',e.sermaye)+fld('Faaliyet',e.faaliyet)+fld('Adres',e.adres)
      :fld('TCKN',e.kimlik)+fld('Doğum',[e.dogum,e.dogumYeri].filter(Boolean).join(' · '))+fld('Baba adı',e.babaAdi)+fld('Anne adı',e.anneAdi)+fld('Adres',e.adres)+fld('Haciz adresi',e.haczeAdres)+fld('Son sorgu',mfLastT(e)?mfDt(mfLastT(e)):'')}</div>
    ${tels?`<div class="mf-tels">${tels}</div>`:''}
    ${rel}
    <h4>Kaynaklar</h4><table class="mf-tb">${rows}</table>
    <h4>Bağlı diğer dosyalar</h4>${oth.map(o=>`<button type="button" class="mf-row" data-mf="go" data-i="${o.i}"><b>${mfEsc(o.ad)}</b><small>Aynı ${isC?'VKN':'TCKN'} · föyü aç</small></button>`).join('')||'<p class="mf-mut">Bu portföyde başka dosyada yok.</p>'}
    ${sg.length?`<h4>Sorgu geçmişi</h4><ol class="mf-hist">${sg.map(h=>`<li><time>${mfEsc(mfDt(h.t))}</time><p>${mfEsc(SRC_FULL[h.k]||h.k)}: ${mfEsc((h.eski&&h.eski.s)||'boş')} → ${mfEsc((h.yeni&&h.yeni.s)||'boş')}</p><small>${mfEsc(h.by||'')}</small></li>`).join('')}</ol>`:''}
    <div class="mf-act"><button type="button" class="mf-btn" data-mf="sec" data-k="${isC?'sirket':'kisi'}" data-id="${mfEsc(e.id)}">Düzenle · sonuç yapıştır</button></div>`,'ent:'+id)}
function mfSrcSheet(k){const x=MF_SRC.find(s=>s.k===k);if(!x)return;const R=getR(MF.i);const st=mfSrcStat(R,x);
  mfSheet(`<h3>${x.l}</h3><p class="mf-mut">${x.sub}</p>
    <div class="mf-kv"><div><span>Kayıt var</span><b class="pos">${st.v}</b></div><div><span>Kayıt yok</span><b>${st.y}</b></div><div><span>Bakılmadı</span><b>${st.b}</b></div><div><span>Hata</span><b class="${st.err?'neg':''}">${st.err}</b></div>
      <div><span>Son başarılı</span><b>${st.ok?mfEsc(mfDt(st.ok)):'—'}</b></div><div><span>Güncelleme</span><b>${st.upd?mfEsc(mfDt(st.upd)):'—'}</b></div></div>
    <h4>Sonuçlar</h4>${st.rows.map(r=>`<button type="button" class="mf-row" data-mf="ent" data-id="${mfEsc(r.e.id)}"><b>${mfEsc(mfName(r.e))}</b><small><span class="mf-st ${r.err?'neg':mfStC(r.s)}">${r.err?'Hata':mfStT(r.s)}</span> ${mfEsc(r.n.slice(0,90))}${r.t?' · '+mfEsc(mfDay(r.t)):''}</small></button>`).join('')||'<p class="mf-mut">Kayıt yok.</p>'}
    <h4>Sorgu geçmişi</h4>${st.hist.length?`<ol class="mf-hist">${st.hist.slice(0,25).map(h=>`<li><time>${mfEsc(mfDt(h.t))}</time><p>${mfEsc(h.ent)} · ${mfEsc((h.eski&&h.eski.s)||'boş')} → ${mfEsc((h.yeni&&h.yeni.s)||'boş')}</p><small>${mfEsc(h.by||'')}</small></li>`).join('')}</ol>`:'<p class="mf-mut">Bu kaynak için kayıtlı güncelleme geçmişi yok. Kaynak verisi ve sorgu geçmişi ayrı tutulur.</p>'}`,'src:'+k)}
function mfAraSheet(){const R=getR(MF.i);const L=[];mfEnts(R).forEach(o=>{const m=mfReq(R,o).filter(x=>!x.ok&&x.need);if(m.length)L.push({o,m})});
  mfSheet(`<h3>Araştır</h3><p class="mf-mut">Sorgular mevcut ekranlardan yapılır; buradan hiçbir sorgu kendiliğinden başlamaz. Sonuçlar mevcut kurallarla (daha güçlü sonuç gelmedikçe üzerine yazılmaz) föye işlenir.</p>
    ${L.map(({o,m})=>`<div class="mf-arc"><b>${mfEsc(mfName(o.e))}</b><div class="mf-chips">${m.map(x=>`<span class="mf-st warn">${mfEsc(x.t)}</span>`).join('')}</div><button type="button" class="mf-btn ghost sm" data-mf="sec" data-k="${o.c?'sirket':'kisi'}" data-id="${mfEsc(o.e.id)}">Sonucu gir</button></div>`).join('')||'<p class="mf-ok">✓ Gerekli tüm sorgular yapılmış.</p>'}
    <div class="mf-act"><button type="button" class="mf-btn ghost" data-mf="sec" data-k="araclar">🧰 Yapıştırma araçları</button><button type="button" class="mf-btn" data-mf="hizli">Sorgulamalar ekranı</button></div>`,'ara')}
function mfAddSheet(conf){const R=getR(MF.i);const dr=MF.addDraft||{ad:'',kimlik:'',rol:'Hane',yakinlik:'',sirket:'',haneOf:''};const own=(R.persons||[]).filter(p=>p.rol==='Borçlu'||p.rol==='Kefil');
  mfSheet(`<h3>Kişi ekle</h3><p class="mf-mut">Yeni kişi föye eklenir; mevcut kayıtlar değişmez. Aynı TCKN/ad varsa birleştirilmez, size sorulur.</p>
    <form class="mf-form" data-mff="add" autocomplete="off">
      <label>Ad soyad<input name="ad" required maxlength="120" value="${mfEsc(dr.ad)}"></label>
      <label>TCKN (isteğe bağlı)<input name="kimlik" inputmode="numeric" maxlength="11" value="${mfEsc(dr.kimlik)}"></label>
      <label>Rol<select name="rol">${ROLES.map(r=>`<option${r===dr.rol?' selected':''}>${r}</option>`).join('')}</select></label>
      <label>Yakınlık<select name="yakinlik"><option value="">—</option>${YAKIN.map(r=>`<option${r===dr.yakinlik?' selected':''}>${r}</option>`).join('')}</select></label>
      <label>Şirket bağlantısı<select name="sirket"><option value="">— yok —</option>${(R.companies||[]).map(c=>`<option value="${mfEsc(c.id)}"${c.id===dr.sirket?' selected':''}>${mfEsc(c.unvan)}</option>`).join('')}</select></label>
      <label>Hane sahibi<select name="haneOf"><option value="">— yok —</option>${own.map(p=>`<option value="${mfEsc(p.id)}"${p.id===dr.haneOf?' selected':''}>${mfEsc(p.ad)} (${mfEsc(p.rol)})</option>`).join('')}</select></label>
      ${conf?`<div class="mf-conf" role="alert"><b>Olası tekrar kayıt</b>${conf.map(c=>`<p>${mfEsc(c)}</p>`).join('')}<p>Kayıtlar otomatik birleştirilmez. Nasıl devam edilsin?</p>
        <div class="mf-act"><button type="button" class="mf-btn ghost" data-mf="shx">Vazgeç</button><button type="button" class="mf-btn warn" data-mf="addforce">Ayrı kişi olarak ekle</button></div></div>`
      :`<div class="mf-act"><button type="button" class="mf-btn ghost" data-mf="shx">Vazgeç</button><button type="submit" class="mf-btn">Kişiyi ekle</button></div>`}
    </form>`,'add')}
function mfAddRead(){const f=document.querySelector('#mfSheet form[data-mff="add"]');if(!f)return null;const g=n=>String((f.elements[n]||{}).value||'').trim();
  return {ad:g('ad').toLocaleUpperCase('tr-TR'),kimlik:mfDig(g('kimlik')),rol:g('rol')||'Diğer',yakinlik:g('yakinlik'),sirket:g('sirket'),haneOf:g('haneOf')}}
function mfAddCheck(dr){const R=getR(MF.i);const out=[];if(!dr.ad){toast('Ad soyad gerekli.');return null}
  if(dr.kimlik&&dr.kimlik.length!==11){toast('TCKN 11 haneli olmalı (ya da boş bırakın).');return null}
  if(dr.kimlik){const x=(R.persons||[]).find(p=>mfDig(p.kimlik)===dr.kimlik);if(x)out.push('Bu föyde aynı TCKN ile kayıtlı: '+x.ad+' ('+x.rol+').')}
  const y=(R.persons||[]).find(p=>mfFold(p.ad)===mfFold(dr.ad)&&!(dr.kimlik&&mfDig(p.kimlik)===dr.kimlik));if(y)out.push('Bu föyde aynı adla kayıtlı: '+y.ad+(y.kimlik?' · TCKN '+y.kimlik:'')+' ('+y.rol+').');
  const oth=mfOther(dr.kimlik,MF.i);if(oth.length)out.push('Bu TCKN portföydeki '+oth.length+' başka dosyada da var ('+oth.slice(0,3).map(o=>o.ad).join(', ')+'). Dosyalar arası bağlantı korunur.');return out}
function mfAddSave(dr){if(S.ro){toast('Yalnızca görüntüleme yetkiniz var.');return false}const R=getR(MF.i);
  const p=newPerson({ad:dr.ad,kimlik:dr.kimlik,rol:dr.rol,yakinlik:dr.yakinlik,sirket:dr.sirket,haneOf:dr.haneOf||undefined});if(!dr.haneOf)delete p.haneOf;
  R.persons.push(p);const c=dr.sirket&&(R.companies||[]).find(x=>x.id===dr.sirket);
  logAct(R,'Mobil föyden kişi eklendi: '+p.ad+' ('+p.rol+')'+(p.kimlik?' · TCKN '+p.kimlik:'')+(c?' · şirket: '+c.unvan:''));touch(R,true);MF.addDraft=null;return true}
function mfUnlinkSheet(id){const R=getR(MF.i);const p=(R.persons||[]).find(x=>x.id===id);if(!p||!p.sirket)return;const c=(R.companies||[]).find(x=>x.id===p.sirket);
  mfSheet(`<h3>Bağlantıyı kaldır</h3><p><b>${mfEsc(p.ad)}</b> ile <b>${mfEsc(c?c.unvan:p.sirket)}</b> arasındaki ${mfEsc(p.rol)} bağlantısı kaldırılsın mı?</p>
    <p class="mf-mut">Kişi kaydı silinmez; şirket kaydı silinmez. Eski bağlantı kişinin geçmişinde ve işlem geçmişinde saklanır, gerekirse föyden yeniden kurulabilir.</p>
    <div class="mf-act"><button type="button" class="mf-btn ghost" data-mf="ent" data-id="${mfEsc(id)}">Vazgeç</button><button type="button" class="mf-btn warn" data-mf="unlinkok" data-id="${mfEsc(id)}">Bağlantıyı kaldır</button></div>`,'unlink')}
function mfUnlink(id){if(S.ro){toast('Yalnızca görüntüleme yetkiniz var.');return}const R=getR(MF.i);const p=(R.persons||[]).find(x=>x.id===id);if(!p||!p.sirket)return;
  const c=(R.companies||[]).find(x=>x.id===p.sirket);const who=(typeof getArastiran==='function'&&getArastiran())||'';
  p.eskiBaglantilar=(p.eskiBaglantilar||[]).concat([{sirket:p.sirket,unvan:c?c.unvan:'',rol:p.rol,pay:p.pay||'',t:Date.now(),by:who}]);
  logAct(R,'Mobil föy: '+p.ad+' — '+(c?c.unvan:p.sirket)+' bağlantısı kaldırıldı (kişi ve şirket kaydı korunuyor; önceki değer: '+p.rol+(p.pay?' · '+p.pay:'')+')');
  p.sirket='';touch(R,true);toast('Bağlantı kaldırıldı; kişi kaydı korunuyor.');mfRender();mfEntSheet(id)}
function mfPdfSheet(){mfSheet(`<h3>PDF raporu</h3><p>Bu föy için mevcut “Kişi / dosya raporu” hazırlanır. İndirme cihazınızın onayıyla yapılır; föy verisi değişmez.</p>
  <div class="mf-act"><button type="button" class="mf-btn ghost" data-mf="shx">Vazgeç</button><button type="button" class="mf-btn" data-mf="pdfok">Raporu hazırla</button></div>`,'pdf')}
function mfDigerSheet(){const fav=mfFavs().has(MF.i);const R=getR(MF.i);const main=(R.persons||[]).find(p=>p.rol==='Borçlu');
  mfSheet(`<h3>Diğer</h3><div class="mf-list">
    <button type="button" class="mf-row" data-mf="fav"><b>${fav?'★ Favorilerden çıkar':'☆ Favorilere ekle'}</b><small>Bu cihazda, portföy bazında saklanır</small></button>
    <button type="button" class="mf-row" data-mf="durum"><b>Durumu değiştir</b><small>Başlanmadı · Devam · Hacze · Aciz · Talimat</small></button>
    <button type="button" class="mf-row" data-mf="sec" data-k="araclar"><b>🧰 Araçlar ve yapılacaklar</b><small>GİB / levha / adres yapıştırma, görevler</small></button>
    <button type="button" class="mf-row" data-mf="close"><b>Föy listesine dön</b><small>Akıllı föyü kapat</small></button></div>`,'diger')}
function mfAlertSheet(k){const R=getR(MF.i);const a=mfAlerts(R,MF.i)[+k];if(!a)return;
  mfSheet(`<span class="mf-st ${a.lv==='ok'?'pos':a.lv==='err'?'neg':a.lv==='warn'?'warn':''}">${{ok:'Bulgu',warn:'Uyarı',err:'Hata',info:'Bilgi'}[a.lv]}</span><h3>${mfEsc(a.t)}</h3><p>${mfEsc(a.d||'')}</p>
    <div class="mf-act">${a.ent?`<button type="button" class="mf-btn" data-mf="ent" data-id="${mfEsc(a.ent)}">Kaydı incele</button>`:''}${/Eksik/.test(a.t)?'<button type="button" class="mf-btn" data-mf="ara">Eksikleri gör</button>':''}</div>`,'alert')}
/* ---------- aç / kapat / yenile ---------- */
function mfBuild(){if(document.getElementById('mfOv'))return;const ov=document.createElement('div');ov.id='mfOv';ov.className='mf-ov';ov.hidden=true;ov.setAttribute('role','region');ov.setAttribute('aria-label','Akıllı dosya föyü');document.body.appendChild(ov);
  ov.addEventListener('click',mfClick);ov.addEventListener('submit',e=>{const f=e.target.closest('form[data-mff="add"]');if(!f)return;e.preventDefault();const dr=mfAddRead();if(!dr)return;MF.addDraft=dr;const c=mfAddCheck(dr);if(c==null)return;
    if(c.some(x=>/^Bu föyde/.test(x))){mfAddSheet(c);return}
    if(mfAddSave(dr)){mfShClose();mfRender();toast('Kişi eklendi'+(c.length?' · '+c[0]:'.'),3500)}});
  ov.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-mf="ent"][role="button"]')){e.preventDefault();e.target.click()}if(e.key==='Escape'){if(MF.sheet)mfShClose();else mfClose()}});}
function mfOpen(i,force){mfSecClose();if(!force&&!(typeof mbIsMob==='function'&&mbIsMob()))return false;i=+i;if(!S.debtors||!S.debtors[i])return false;mfBuild();
  const ov=document.getElementById('mfOv');if(MF.i!==i){MF.all=false;MF.addDraft=null}MF.i=i;MF.open=true;mfShClose();ov.innerHTML=mfxHTML(i);ov.hidden=false;ov.scrollTop=0;
  document.body.classList.add('mf-on');try{loadMedia(i)}catch(e){}return true}
function mfClose(){mfSecClose();const ov=document.getElementById('mfOv');const was=MF.open;MF.open=false;mfShClose();if(ov){ov.hidden=true;ov.innerHTML=''}document.body.classList.remove('mf-on');
  try{if(was&&mbIsMob()&&!(typeof MB!=='undefined'&&MB.ov)){const l=document.getElementById('layout');if(l)l.classList.remove('show-card')}}catch(e){}}
function mfRender(){if(!MF.open)return;const ov=document.getElementById('mfOv');if(!ov)return;const b=ov.querySelector('.mf-body');const y=b?b.scrollTop:0;const sh=document.getElementById('mfSheet');
  const pn=document.getElementById('mfPanel');if(pn)pn.remove();if(sh)sh.remove();ov.innerHTML=mfxHTML(MF.i);if(pn)ov.appendChild(pn);if(sh)ov.appendChild(sh);const b2=ov.querySelector('.mf-body');if(b2)b2.scrollTop=y}
function mfSoon(){clearTimeout(MF.t);MF.t=setTimeout(()=>{if(!MF.open)return;const a=document.activeElement;if(MF.sheet==='add'||(a&&a.closest&&a.closest('#mfOv form')))return;mfRender();
  if(MF.sheet&&MF.sheet.startsWith('ent:'))mfEntSheet(MF.sheet.slice(4));else if(MF.sheet&&MF.sheet.startsWith('src:'))mfSrcSheet(MF.sheet.slice(4))},700)}
function mfFab(){}
function mfClick(e){if(e.target===document.getElementById('mfSheet')){mfShClose();return}const b=e.target.closest&&e.target.closest('[data-mf]');if(!b)return;
  const a=b.dataset.mf;e.preventDefault();e.stopPropagation();
  if(a==='close')return mfClose();if(a==='shx')return mfShClose();
  if(a==='fav'){const on=!mfFavs().has(MF.i);mfFavSet(MF.i,on);toast(on?'Favorilere eklendi.':'Favorilerden çıkarıldı.');const sh=MF.sheet;mfRender();if(sh==='diger')mfDigerSheet();return}
  if(a==='ent')return mfEntSheet(b.dataset.id);if(a==='src')return mfSrcSheet(b.dataset.k);if(a==='alert')return mfAlertSheet(b.dataset.k);
  if(a==='hall'){MF.all=true;return mfRender()}
  if(a==='ara')return mfAraSheet();if(a==='add'){if(S.ro){toast('Yalnızca görüntüleme yetkiniz var.');return}return mfAddSheet()}
  if(a==='addforce'){const dr=MF.addDraft;if(dr&&mfAddSave(dr)){mfShClose();mfRender();toast('Ayrı kişi olarak eklendi; mevcut kayıt değişmedi.',3500)}return}
  if(a==='pdf')return mfPdfSheet();if(a==='diger')return mfDigerSheet();
  if(a==='pdfok'){const i=MF.i;mfShClose();try{if(S.sel!==i){S.sel=i;try{pref('sel-'+S.pid,String(i))}catch(x){}}buildPdf()}catch(x){toast('PDF hazırlanamadı.')}return}
  if(a==='unlink')return mfUnlinkSheet(b.dataset.id);if(a==='unlinkok')return mfUnlink(b.dataset.id);
  if(a==='sec')return mfSec(b.dataset.k,b.dataset.id);if(a==='secback')return mfSecClose(true);
  if(a==='durum')return mfDurumSheet();if(a==='setdur'){mfSetDurum(MF.i,b.dataset.v);mfShClose();mfRender();return}
  if(a==='google'){try{const st=owgStat(getR(MF.i));owgShow(st.G,'Google araştırması · '+((S.debtors[MF.i]||{}).ad||''))}catch(x){toast('Google araştırması açılamadı.')}return}
  if(a==='go'){const j=+b.dataset.i;mfShClose();if(S.sel!==j){try{select(j)}catch(x){}}mfOpen(j,true);return}
  if(a==='hizli'){mfClose();try{if(typeof mbGo==='function'&&typeof MB!=='undefined')mbClose();showScreen('hizli')}catch(x){toast('Sorgulamalar açılamadı.')}return}}
/* ---------- hero: Ajan · Sonuç · Google ---------- */
function mfPills(R,i){const n=f=>{try{return f()}catch(e){return 0}};let ev=null;try{ev=(AG.ev&&AG.ev.get(S.pid+'#'+i))||null}catch(e){}
  const VL={olumsuz:'Tüm kişiler olumsuz',olumlu:'Olumlu bulgu var',eksik:'Eksik sorgu var',yok:'Araştırma yok'};const gt=n(()=>agOpenTasks(t=>t.pid===S.pid&&t.i===i).length);
  let g=null;try{g=owgStat(R)}catch(e){}const sn=R.sonuc||'';const snc=/yok|aciz/i.test(sn)?'neg':sn?'pos':'none';
  return `<div class="mf-pills"><button type="button" class="mf-pl" data-mf="sec" data-k="ajan"><i>🤖</i><span><b>Ajan</b><small>${mfEsc(ev?VL[ev.v]||'':'tarama bekleniyor')}</small></span>${gt?`<em>${gt} görev</em>`:''}</button>
    <button type="button" class="mf-pl" data-mf="sec" data-k="sonuc"><i>⚑</i><span><b>Sonuç</b><small class="${snc}">${mfEsc(sn||'Seçilmedi')}</small></span></button>
    ${g?`<button type="button" class="mf-pl" data-mf="google"><i class="mf-gg">G</i><span><b>Google</b><small>${g.n?g.n+' sonuç · '+g.kay+' kayıt':'sonuç yok'}${g.neg?' · '+g.neg+' olumsuz':''}</small></span></button>`:''}</div>`}
const MF_TILES=[['kisi','👥','Kişiler'],['sirket','🏢','Şirketler'],['toplu','◉','Toplu sonuç'],['tdetay','▦','Toplu detay'],['saha','🧾','Saha'],['mersis','🏛','MERSİS'],['tsg','📰','TSG'],['bulgu','🔎','Bulgular'],['degerlendirme','⚖','Değerlendir.'],['uyap','◆','UYAP & Haciz'],['borc','💰','Borç'],['araclar','🧰','Araçlar']];
const MF_TABS=['kisi','sirket','toplu','tdetay','saha','mersis','tsg','bulgu','degerlendirme'];
function mfTiles(R,i){const n=f=>{try{return f()}catch(e){return 0}};const kis=(R.persons||[]).filter(p=>!(typeof isPartner==='function'&&isPartner(p,R))).length;
  const c={kisi:kis,sirket:(R.companies||[]).length,toplu:S.sel===i?n(()=>tsPosCount(R)):0,saha:S.sel===i?n(()=>sfTabCount()):0,bulgu:n(()=>railCount(R)),degerlendirme:n(()=>degCount(R))};
  return MF_TILES.map(([k,ic,l])=>`<button type="button" class="mf-tl${k==='uyap'?' uy':''}" data-mf="sec" data-k="${k}"><i aria-hidden="true">${ic}</i><span>${l}</span>${c[k]?`<b class="${k==='toplu'?'hot':''}">${c[k]}</b>`:''}</button>`).join('')}
/* ---------- bölüm paneli: mevcut föy bölümü akıllı föyün içinde açılır (tüm düzenleme/yapıştırma araçları aynen çalışır) ---------- */
const MF_FOCUS={borc:'.dh-hero',sonuc:'#sonucBox',araclar:'#tacc',ajan:'.ag-foy'};
function mfFocus(){const host=document.getElementById('mfHost');if(!host||!MF.sec)return;const pane=host.querySelector('#cardPane');if(!pane)return;
  pane.querySelectorAll('[data-mfh]').forEach(x=>x.removeAttribute('data-mfh'));const k=MF.sec;const sel=MF_FOCUS[k]||'.tabwrap';const t=pane.querySelector(sel);
  if(!t){host.dataset.miss='1';return}host.dataset.miss='';let el=t;while(el&&el!==pane){const par=el.parentElement;if(!par)break;[...par.children].forEach(x=>{if(x!==el&&!x.matches('.modal-bg,.mb-psheet,.mb-psh-bg,.sn-m'))x.setAttribute('data-mfh','')});el=par}
  if(k==='araclar'){const ta=pane.querySelector('#tacc');if(ta&&ta.classList.contains('closed')){const h=ta.querySelector('.tacc-h');if(h)h.click()}}
  if(k==='ajan'){const a=pane.querySelector('.ag-foy');if(a&&'open' in a)a.open=true}}
function mfSec(k,entId){if(!MF.open)return;const i=MF.i;if(k==='uyap'){mfSecOpen('kisi',null,true);const pane=document.getElementById('cardPane');const u=pane&&[...pane.querySelectorAll('button')].find(x=>!x.closest('.mb-foy')&&/UYAP\s*&\s*Haciz/.test(x.textContent));mfSecClose();if(u)u.click();else toast('UYAP & Haciz yalnız İstanbul Varlık föylerinde var.');return}
  mfShClose();mfSecOpen(k,entId)}
function mfSecOpen(k,entId,silent){const i=MF.i;MF.inSel=true;try{if(S.sel!==i)select(i)}finally{MF.inSel=false}
  const pane=document.getElementById('cardPane');const ov=document.getElementById('mfOv');if(!pane||!ov)return;
  let pn=document.getElementById('mfPanel');if(!pn){pn=document.createElement('div');pn.id='mfPanel';pn.className='mf-panel';ov.appendChild(pn)}
  const t=MF_TILES.find(x=>x[0]===k)||{ajan:['ajan','🤖','Ajan'],sonuc:['sonuc','⚑','Sonuç']}[k]||[k,'',k];
  pn.innerHTML=`<header class="mf-top"><button type="button" class="mf-ib" data-mf="secback" aria-label="Özete dön">${mfI('back',22)}</button><div class="mf-tt"><span>${mfEsc((S.debtors[i]||{}).ad||'')}</span><b>${t[1]} ${mfEsc(t[2])}</b></div></header><div class="mf-host" id="mfHost"></div>`;
  if(!MF.paneHome){MF.paneHome={p:pane.parentElement,n:pane.nextSibling}}pn.querySelector('#mfHost').appendChild(pane);pn.querySelector('#mfHost').dataset.sec=k;MF.sec=k;pn.hidden=!!silent;
  if(MF_TABS.includes(k)){const tb=pane.querySelector(`#foyTabs [data-act="tab"][data-v="${k}"]`);if(tb&&S.tab!==k)tb.click();else if(S.tab!==k){S.tab=k;renderCard()}}
  mfFocus();const h=pn.querySelector('#mfHost');if(h)h.scrollTop=0;
  if(entId){setTimeout(()=>{const el=pane.querySelector(`[data-p="${CSS.escape(entId)}"],[data-c="${CSS.escape(entId)}"]`);if(el){el.scrollIntoView({block:'start'});el.classList.add('mf-hl');setTimeout(()=>el.classList.remove('mf-hl'),1600)}},80)}
  if(k==='sonuc')setTimeout(()=>{const s=pane.querySelector('#sonucBox .sn-t');if(s&&s.getAttribute('aria-expanded')!=='true')s.click()},60)}
function mfSecClose(rerender){const pane=document.getElementById('cardPane');if(MF.paneHome&&pane){pane.querySelectorAll('[data-mfh]').forEach(x=>x.removeAttribute('data-mfh'));const h=MF.paneHome;
    if(h.n&&h.n.parentNode===h.p)h.p.insertBefore(pane,h.n);else h.p.appendChild(pane)}MF.paneHome=null;const pn=document.getElementById('mfPanel');if(pn)pn.remove();const was=MF.sec;MF.sec=null;if(rerender&&was)mfRender()}
/* ---------- durum: sola çekince / dokununca ---------- */
const MF_DUR=[['','Başlanmadı','none'],['devam','Devam','warn'],['hacze','Hacze','pos'],['aciz','Aciz','neg'],['tamam','Talimat','acc']];
function mfSetDurum(i,v){if(S.ro){toast('Yalnızca görüntüleme yetkiniz var.');return false}const R=getR(i);if(!R)return false;if((R.durum||'')===v)return true;
  /* mevcut “durum” işleminin aynısı (base data-act="durum") */
  logAct(R,'Durum: '+(DURUM_TXT[v]||v));R.durum=v;R.durumMan=!!v;if(S.sel===i)try{syncDurumUI(R)}catch(e){}
  const _as=R.durum==='aciz'?'Tespit yok':R.durum==='hacze'?'Tespit var':'';if(_as&&R.sonuc!==_as){R.sonuc=_as;logAct(R,'Sonuç: '+_as+' ('+DURUM_TXT[R.durum]+')');if(S.sel===i)try{const bx=document.getElementById('sonucBox');if(bx)bx.outerHTML=sonucHTML(R);sonucApplyCard(R);tabBadges()}catch(e){}}
  try{if(S.sel===i)updateRail()}catch(e){}touch(R,true);try{scheduleList()}catch(e){}toast('Durum: '+(DURUM_TXT[v]||'Başlanmadı'),1600);return true}
function mfDurumSheet(){const R=getR(MF.i);mfSheet(`<h3>Dosya durumu</h3><p class="mf-mut">${mfEsc((S.debtors[MF.i]||{}).ad||'')}</p><div class="mf-durs">${MF_DUR.map(([v,l,c])=>`<button type="button" class="mf-dur ${c}${(R.durum||'')===v?' on':''}" data-mf="setdur" data-v="${v}" aria-pressed="${(R.durum||'')===v}">${l}</button>`).join('')}</div>`,'durum')}
function mfSwStrip(i){const R=S.research.get(i);const cu=R&&!R._fresh?R.durum||'':'';return `<div class="mf-sw" role="group" aria-label="Durum">${MF_DUR.map(([v,l,c])=>`<button type="button" class="${c}${cu===v?' on':''}" data-mfsw="${v}" data-i="${i}">${l}</button>`).join('')}</div>`}
const MFSW={el:null,x:0,y:0,dx:0,on:false,open:null};
function mfSwClose(){const o=MFSW.open;if(o){o.style.transform='';o.classList.remove('mf-swo');const s=o.querySelector('.mf-sw');if(s)setTimeout(()=>{if(!o.classList.contains('mf-swo'))s.remove()},220)}MFSW.open=null}
document.addEventListener('touchstart',e=>{try{if(!mbIsMob()||e.touches.length!==1)return;const t=e.touches[0];
    const li=e.target.closest&&e.target.closest('#listPane .li[data-i]');const hero=e.target.closest&&e.target.closest('#mfOv .mf-hero');
    if(MFSW.open&&!(e.target.closest&&e.target.closest('.mf-sw')))mfSwClose();
    if(!li&&!hero)return;MFSW.el=li||hero;MFSW.hero=!!hero;MFSW.x=t.clientX;MFSW.y=t.clientY;MFSW.dx=0;MFSW.on=false}catch(x){}},{passive:true,capture:true});
document.addEventListener('touchmove',e=>{const el=MFSW.el;if(!el)return;const t=e.touches[0];const dx=t.clientX-MFSW.x,dy=t.clientY-MFSW.y;
  if(!MFSW.on){if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.3){if(Math.abs(dy)>14)MFSW.el=null;return}MFSW.on=true;if(!MFSW.hero&&!el.querySelector('.mf-sw')){el.insertAdjacentHTML('beforeend',mfSwStrip(+el.dataset.i));el.classList.add('mf-swl')}}
  MFSW.dx=dx;if(!MFSW.hero){const w=Math.min(0,Math.max(-330,dx+(el.classList.contains('mf-swo')?-300:0)));el.style.transition='none';el.style.transform=`translateX(${w}px)`}
  else{el.style.transition='none';el.style.transform=`translateX(${Math.min(0,Math.max(-80,dx/3))}px)`}},{passive:true,capture:true});
document.addEventListener('touchend',()=>{const el=MFSW.el;MFSW.el=null;if(!el||!MFSW.on)return;MF.swAt=Date.now();el.style.transition='';
  if(MFSW.hero){el.style.transform='';if(MFSW.dx<-60)mfDurumSheet();return}
  if(MFSW.dx<-70){if(MFSW.open&&MFSW.open!==el)mfSwClose();el.classList.add('mf-swo');el.style.transform='translateX(-300px)';MFSW.open=el}else{el.style.transform='';if(MFSW.open===el)MFSW.open=null;el.classList.remove('mf-swo');const s=el.querySelector('.mf-sw');if(s)setTimeout(()=>{if(!el.classList.contains('mf-swo'))s.remove()},220)}},{capture:true});
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mfsw]');
  if(b){e.preventDefault();e.stopImmediatePropagation();const i=+b.dataset.i;if(mfSetDurum(i,b.dataset.mfsw)){const li=b.closest('.li');if(li){li.querySelectorAll('[data-mfsw]').forEach(x=>x.classList.toggle('on',x===b))}setTimeout(mfSwClose,350)}return}
  if(MF.swAt&&Date.now()-MF.swAt<450&&e.target.closest&&e.target.closest('#listPane .li[data-i]')){e.preventDefault();e.stopImmediatePropagation();return}
  if(MFSW.open&&e.target.closest&&e.target.closest('#listPane .li[data-i]')){e.preventDefault();e.stopImmediatePropagation();mfSwClose()}},true);
/* ---------- bağlantılar: yalnız telefonda ---------- */
['pointerdown','touchstart','keydown'].forEach(ev=>window.addEventListener(ev,()=>{MF.lastTap=Date.now()},{capture:true,passive:true}));
{const _sel=select;select=function(i){const r=_sel.apply(this,arguments);try{if(!MF.inSel&&mbIsMob()&&!(typeof MB!=='undefined'&&MB.ov)){
    if(MF.lastTap&&Date.now()-MF.lastTap<2500){if(!(MF.open&&MF.i===+i&&MF.sec))mfOpen(+i)}else if(!MF.open){const l=document.getElementById('layout');if(l)l.classList.remove('show-card')}}}catch(e){}return r}}
const mbOpenFoy0=typeof mbOpenFoy==='function'?mbOpenFoy:null;
if(mbOpenFoy0){mbOpenFoy=function(i,tab){MF.lastTap=Date.now();const r=mbOpenFoy0.apply(this,arguments);try{if(tab&&mbIsMob())setTimeout(()=>{if(!MF.open)mfOpen(+i);if(MF.open)mfSec(tab)},160)}catch(e){}return r}}
if(typeof openProfile==='function'){const _op=openProfile;openProfile=function(i,pid,tab){try{if(mbIsMob()){MF.lastTap=0;mfOpen(+i);if(MF.open){mfEntSheet(pid);return}}}catch(e){}return _op.apply(this,arguments)}}
{const _rc=renderCard;renderCard=function(){const r=_rc.apply(this,arguments);try{if(MF.sec)mfFocus()}catch(e){}return r}}
{const _ss=showScreen;showScreen=function(n){if(MF.open&&n!=='dosyalar')mfClose();return _ss.apply(this,arguments)}}
{const _sl=scheduleList;scheduleList=function(){const r=_sl.apply(this,arguments);try{if(MF.open&&!MF.sec)mfSoon()}catch(e){}return r}}
document.addEventListener('click',e=>{if(MF.open&&e.target.closest&&e.target.closest('#mbNav'))mfClose()},true);
/* ---------- Ana Sayfa · Portföy hikâyeleri (A10): bugün ne değişti — yalnız okuma ---------- */
const MFS={hist:null,loading:false,at:0,cur:null,k:0,t:0};
const mfToday0=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
function mfStCat(m){m=String(m||'');const l=m.toLocaleLowerCase('tr');return /^Durum:/.test(m)?'durum':/^Sonuç:/.test(m)?'sonuc':/gib/.test(l)?'gib':/levha/.test(l)?'levha':/şirket|mersis|tsg|gazete/.test(l)?'sirket':/sgk/.test(l)?'sgk':/kişi|hane|kefil|eklendi/.test(l)?'kisi':/foto|saha|masraf|tahsilat|not/.test(l)?'saha':'diger'}
const MFS_L={durum:'Durum',sonuc:'Sonuç',gib:'GİB',levha:'Levha',sirket:'Şirket / MERSİS',sgk:'SGK',kisi:'Kişi',saha:'Saha',diger:'Diğer'};
/* açık portföy: föy işlem kayıtları; diğer portföyler: ajanın günlük değişiklik kaydı (varsa) */
function mfStoryData(){const t0=mfToday0();const P=new Map();let pfs=[];try{pfs=typeof pccPortfolios==='function'?pccPortfolios():[]}catch(e){}
  pfs.forEach(p=>P.set(p.pid,{pid:p.pid,name:p.name,hx:!!p.hx,items:[]}));
  if(S.pid){if(!P.has(S.pid))P.set(S.pid,{pid:S.pid,name:(S.meta&&S.meta.name)||'Açık portföy',items:[]});const o=P.get(S.pid);
    (S.debtors||[]).forEach(d=>{const R=S.research.get(d.i);if(!R||R._fresh)return;(R.log||[]).forEach(l=>{if(l.t>=t0)o.items.push({t:l.t,i:d.i,ad:d.ad,m:l.m,who:l.who||'',c:mfStCat(l.m)})})});o.live=true}
  (MFS.hist||[]).forEach(x=>{if(x.t<t0)return;const o=P.get(x.pid);if(!o||o.live)return;o.items.push({t:x.t,i:x.i,ad:x.ad,m:x.w+(x.to?': '+x.to:''),who:'',c:mfStCat(x.w)})});
  const L=[...P.values()];L.forEach(o=>o.items.sort((a,b)=>b.t-a.t));L.sort((a,b)=>(b.pid===S.pid)-(a.pid===S.pid)||b.items.length-a.items.length);
  /* Excel dosya adları gösterilmez: şirket adı (İstanbul Varlık / Birikim Varlık); birden çok Birikim listesi sırayla numaralanır */
  const isI=o=>o.hx||(typeof mbIsIst==='function'&&mbIsIst(o.pid));const nb=L.filter(o=>!isI(o)).length;let k=0;L.forEach(o=>{if(isI(o))o.name='İstanbul Varlık';else{k++;o.name='Birikim Varlık'+(nb>1?' '+k:'')}});return L}
function mfStoriesHTML(){const L=mfStoryData();if(!L.length)return '';
  const ab=s=>{const m=String(s||'?').match(/^(İstanbul|Birikim) Varlık( \d+)?$/);if(m)return (m[1]==='İstanbul'?'İV':'BV')+(m[2]?m[2].trim():'');return String(s||'?').replace(/[·\-].*$/,'').trim().split(/\s+/).map(w=>w[0]).slice(0,3).join('').toLocaleUpperCase('tr-TR')};
  return `<section class="mf-st-row" aria-label="Portföy hikâyeleri"><div class="mf-st-h"><b>Bugün</b><small>${new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}${MFS.loading?' · yükleniyor…':''}</small></div>
    <div class="mf-st-s">${L.map(o=>`<button type="button" class="mf-sto${o.items.length?' on':''}" data-mfst="${mfEsc(o.pid)}" aria-label="${mfEsc(o.name)} hikâyesi"><span class="mf-stc"><span>${mfEsc(ab(o.name))}</span></span><small>${mfEsc(String(o.name).split('·')[0].trim().slice(0,17))}</small>${o.items.length?`<em>${o.items.length}</em>`:''}</button>`).join('')}</div></section>`}
function mfStSlides(o){const by={};o.items.forEach(x=>{by[x.c]=(by[x.c]||0)+1});const fy=new Map();o.items.forEach(x=>{(fy.get(x.i)||fy.set(x.i,{i:x.i,ad:x.ad,L:[]}).get(x.i)).L.push(x)});
  const ppl={};o.items.forEach(x=>{if(x.who)ppl[x.who]=(ppl[x.who]||0)+1});
  const S0=[{k:'ozet',html:`<span class="mf-sl-k">Bugün</span><h3>${mfEsc(o.name)}</h3>${o.items.length?`<p class="mf-sl-big">${o.items.length}<small> işlem · ${fy.size} föy</small></p>
    <div class="mf-sl-cats">${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<span><b>${n}</b> ${mfEsc(MFS_L[c])}</span>`).join('')}</div>
    ${Object.keys(ppl).length?`<p class="mf-sl-who">Yapan: ${Object.entries(ppl).map(([w,n])=>`${mfEsc(w)} (${n} işlem)`).join('  ·  ')}</p>`:''}`:`<p class="mf-sl-empty">Bugün bu portföyde kayıtlı değişiklik yok.${o.pid!==S.pid?' (Ajan taraması yapılmadıysa diğer portföylerin değişiklikleri burada görünmez.)':''}</p>`}`}];
  [...fy.values()].slice(0,12).forEach(f=>S0.push({k:'f',i:f.i,html:`<span class="mf-sl-k">${mfEsc(o.name)}</span><h3>${mfEsc(f.ad||'')}</h3><ol class="mf-sl-l">${f.L.slice(0,7).map(x=>`<li><time>${new Date(x.t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}</time><span class="c-${x.c}">${mfEsc(MFS_L[x.c])}</span><p>${mfEsc(x.m)}</p></li>`).join('')}</ol>${o.pid===S.pid?`<button type="button" class="mf-btn" data-mfsg="${f.i}">Föyü aç</button>`:''}`}));return S0}
function mfStOpen(pid){const o=mfStoryData().find(x=>x.pid===pid);if(!o)return;MFS.cur={o,sl:mfStSlides(o)};MFS.k=0;let v=document.getElementById('mfStory');
  if(!v){v=document.createElement('div');v.id='mfStory';v.className='mf-story';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');document.body.appendChild(v);
    v.addEventListener('click',e=>{const g=e.target.closest('[data-mfsg]');if(g){const i=+g.dataset.mfsg;mfStClose();try{if(typeof mbClose==='function')mbClose();MF.lastTap=Date.now();if(typeof mbOpenFoy0==='function')mbOpenFoy0(i,'');else select(i);setTimeout(()=>{if(!MF.open)mfOpen(i)},200)}catch(x){}return}
      if(e.target.closest('[data-mfsx]')){mfStClose();return}const r=v.getBoundingClientRect();mfStGo(e.clientX<r.left+r.width*.33?-1:1)})}
  v.hidden=false;document.body.classList.add('mf-st-on');mfStShow()}
function mfStShow(){const v=document.getElementById('mfStory');const c=MFS.cur;if(!v||!c)return;const n=c.sl.length;
  v.innerHTML=`<div class="mf-sl-bars">${c.sl.map((_,j)=>`<i><b style="${j<MFS.k?'width:100%':j===MFS.k?'animation:mfStBar 5s linear forwards':''}"></b></i>`).join('')}</div>
    <button type="button" class="mf-ib mf-sl-x" data-mfsx aria-label="Kapat">${mfI('x',20)}</button><div class="mf-sl">${c.sl[MFS.k].html}<small class="mf-sl-n">${MFS.k+1}/${n} · dokun: ileri, sol kenar: geri</small></div>`;
  clearTimeout(MFS.t);MFS.t=setTimeout(()=>mfStGo(1),5000)}
function mfStGo(d){const c=MFS.cur;if(!c)return;const k=MFS.k+d;if(k<0)return;if(k>=c.sl.length){mfStClose();return}MFS.k=k;mfStShow()}
function mfStClose(){clearTimeout(MFS.t);MFS.cur=null;const v=document.getElementById('mfStory');if(v){v.hidden=true;v.innerHTML=''}document.body.classList.remove('mf-st-on')}
async function mfStLoad(){if(MFS.loading||(MFS.hist&&Date.now()-MFS.at<120000))return;MFS.loading=true;try{if(typeof agHistLoad==='function')MFS.hist=await agHistLoad(1)}catch(e){MFS.hist=MFS.hist||[]}MFS.loading=false;MFS.at=Date.now();
  const r=document.querySelector('#mbOv .mf-st-row');if(r&&typeof MB!=='undefined'&&MB.ov==='home'){const w=document.createElement('div');w.innerHTML=mfStoriesHTML();if(w.firstElementChild)r.replaceWith(w.firstElementChild)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mfst]');if(!b)return;e.preventDefault();e.stopPropagation();mfStOpen(b.dataset.mfst)},true);
document.addEventListener('keydown',e=>{if(!MFS.cur)return;if(e.key==='Escape')mfStClose();if(e.key==='ArrowRight')mfStGo(1);if(e.key==='ArrowLeft')mfStGo(-1)});
/* ---------- mobil alt menü: Ofis kaldırıldı · Ana Sayfa yalnız portföy seçimi (veri değişmez, yalnız arayüz) ---------- */
function mfNavTrim(){const b=document.querySelector('#mbNav [data-mb-go="ofis"]');if(b)b.remove()}
if(typeof mbBuild==='function'){const _mb=mbBuild;mbBuild=function(){const r=_mb.apply(this,arguments);try{mfNavTrim()}catch(e){}return r}}
mfNavTrim();
if(typeof mbHomeHTML==='function'){const _mh=mbHomeHTML;mbHomeHTML=function(){const h=_mh.apply(this,arguments);try{const w=document.createElement('div');w.innerHTML=h;
    [...w.children].forEach(x=>{if(!(x.matches('header.mb-top')||x.classList.contains('mb-pick')))x.remove()});w.querySelectorAll('[data-mb-go="ofis"]').forEach(x=>x.remove());
    try{const pk=w.querySelector('.mb-pick');const sh=mfStoriesHTML();if(sh){if(pk)pk.insertAdjacentHTML('afterend',sh);else w.insertAdjacentHTML('beforeend',sh)}setTimeout(mfStLoad,0)}catch(e){}return w.innerHTML}catch(e){return h}}}
if(typeof mbOpen==='function'){const _mo=mbOpen;mbOpen=function(k){if(k==='ofis'&&mbIsMob())k='home';return _mo.call(this,k)}}
(function(){const st=document.createElement('style');st.id='mfCss';st.textContent=`
.mf-ov{--mf-bg:#07090A;--mfx-g:rgba(255,255,255,.045);--mf-gb:rgba(255,255,255,.09);--mf-t:#EAF2EE;--mf-m:#8FA39A;--mf-e:#00E5A0;--mf-q:#2DD4D4;--mf-a:#F5B84B;--mf-r:#FF6B6B;
  position:fixed;inset:0;z-index:9000;background:radial-gradient(120% 60% at 100% 0,#0F2A22 0,transparent 60%),radial-gradient(90% 50% at 0 100%,#0B2326 0,transparent 55%),var(--mf-bg);color:var(--mf-t);
  font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;flex-direction:column;-webkit-font-smoothing:antialiased;overscroll-behavior:contain}
.mf-ov[hidden]{display:none}
body.mf-on{overflow:hidden}body.mf-on #mbNav,body.mf-on #bottomNav,body.mf-on .mf-fab{display:none!important}
.mf-top{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px;background:rgba(7,9,10,.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--mf-gb)}
.mf-tt{flex:1;min-width:0;display:flex;flex-direction:column}.mf-tt span{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--mf-e);font-weight:700}.mf-tt b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mf-ib{width:44px;height:44px;flex:0 0 44px;border-radius:14px;border:1px solid var(--mf-gb);background:var(--mfx-g);color:var(--mf-t);display:grid;place-items:center;cursor:pointer}
.mf-fav.on{color:var(--mf-a);border-color:color-mix(in srgb,var(--mf-a) 50%,transparent)}.mf-fav.on svg{fill:currentColor}
.mf-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 16px calc(96px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:14px}
.mfx-g{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.025));border:1px solid var(--mf-gb);border-radius:20px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.mf-hero{padding:16px;animation:mfIn .35s ease both}.mf-hr{display:flex;justify-content:space-between;gap:8px;align-items:center}
.mf-tag{font-size:11px;font-weight:800;letter-spacing:.06em;padding:5px 10px;border-radius:999px;background:rgba(45,212,212,.14);color:var(--mf-q);text-transform:uppercase}.mf-tag.pos{background:rgba(0,229,160,.15);color:var(--mf-e)}.mf-tag.warn{background:rgba(245,184,75,.15);color:var(--mf-a)}
.mf-alc{font-size:12px;color:var(--mf-m);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mf-h1{font-size:22px;line-height:1.2;margin:10px 0 12px;font-weight:800;letter-spacing:-.01em;overflow-wrap:anywhere}
.mf-kv{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}.mf-kv div{min-width:0}.mf-kv span{display:block;font-size:11px;color:var(--mf-m);text-transform:uppercase;letter-spacing:.05em}.mf-kv b{font-size:14px;overflow-wrap:anywhere}.mf-num{font-variant-numeric:tabular-nums;color:var(--mf-e)}
.mf-kv b.pos{color:var(--mf-e)}.mf-kv b.neg{color:var(--mf-r)}
.mf-prog{display:flex;align-items:center;gap:12px;margin-top:14px;padding-top:12px;border-top:1px solid var(--mf-gb);font-size:13px}.mf-prog b{font-size:18px;color:var(--mf-e);margin-right:4px}.mf-prog small{display:block;color:var(--mf-m)}
.mf-ring{width:44px;height:44px;transform:rotate(-90deg)}.mf-ring circle{fill:none;stroke-width:5}.mf-ring .bg{stroke:rgba(255,255,255,.08)}.mf-ring .fg{stroke:var(--mf-e);stroke-linecap:round;transition:stroke-dasharray .5s}
.mf-prof{display:flex;align-items:center;gap:12px;padding:14px;cursor:pointer;color:var(--mf-t);animation:mfIn .4s .05s ease both}.mf-pi{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.mf-pi b{font-size:16px}.mf-pi small{color:var(--mf-m)}
.mf-k{font-size:11px;color:var(--mf-q);text-transform:uppercase;letter-spacing:.06em;font-weight:700}
.mf-av{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-weight:800;font-size:14px;background:linear-gradient(135deg,rgba(0,229,160,.25),rgba(45,212,212,.18));color:var(--mf-e);flex:0 0 auto}.mf-av.lg{width:52px;height:52px;border-radius:16px;font-size:18px}
.mf-pill{align-self:flex-start;margin-top:4px;font-size:12px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.07)}.mf-pill.pos{color:var(--mf-e)}.mf-pill.warn{color:var(--mf-a)}.mf-pill.neg{color:var(--mf-r)}
.mf-sec{display:flex;flex-direction:column;gap:8px}.mf-sh{display:flex;align-items:baseline;gap:8px}.mf-sh h2{font-size:17px;margin:0;font-weight:800}.mf-sh span{font-size:12px;color:var(--mf-m);background:var(--mfx-g);border:1px solid var(--mf-gb);padding:1px 8px;border-radius:999px}
.mf-hs{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -16px;padding:2px 16px 6px;scrollbar-width:none}.mf-hs::-webkit-scrollbar{display:none}
.mf-pc,.mf-cc{flex:0 0 74%;max-width:260px;scroll-snap-align:start;text-align:left;padding:12px;display:flex;flex-direction:column;gap:4px;color:var(--mf-t);cursor:pointer;font:inherit;min-height:44px}
.mf-pch{display:flex;align-items:center;justify-content:space-between;gap:8px}.mf-rol{font-size:11px;font-weight:700;color:var(--mf-q);text-transform:uppercase;letter-spacing:.05em}
.mf-pn{font-size:15px;line-height:1.25;overflow-wrap:anywhere}.mf-tc{color:var(--mf-m);font-variant-numeric:tabular-nums}.mf-ln{font-size:12.5px;color:#C4D2CB}.mf-ln i{font-style:normal}
.mf-lk{font-size:12px;color:var(--mf-q);display:inline-flex;gap:4px;align-items:center}
.mf-st{display:inline-block;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.07);color:#C4D2CB;align-self:flex-start}
.mf-st.pos,i.pos{color:var(--mf-e)}.mf-st.pos{background:rgba(0,229,160,.13)}.mf-st.warn{color:var(--mf-a);background:rgba(245,184,75,.13)}.mf-st.neg,i.neg{color:var(--mf-r)}.mf-st.neg{background:rgba(255,107,107,.13)}.mf-st.none,i.none{color:var(--mf-m)}
.mf-pend{font-size:13px;padding:10px 12px;border-radius:14px;background:rgba(245,184,75,.1);border:1px solid rgba(245,184,75,.3);color:#F7D89A}
.mf-src{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mf-sc{text-align:left;padding:12px;display:flex;flex-direction:column;gap:4px;color:var(--mf-t);font:inherit;cursor:pointer;min-height:44px}.mf-sc.err{border-color:rgba(255,107,107,.45)}
.mf-sct{display:flex;justify-content:space-between;gap:6px;align-items:center}.mf-sct b{font-size:14px}.mf-sc small{color:var(--mf-m);font-size:11.5px}
.mf-bars{display:flex;height:5px;border-radius:99px;overflow:hidden;background:rgba(255,255,255,.06);margin:4px 0}.mf-bars i{display:block}.mf-bars .pos{background:var(--mf-e)}.mf-bars .neg{background:var(--mf-r)}.mf-bars .none{background:rgba(255,255,255,.12)}
.mf-al{display:flex;flex-direction:column;gap:8px}.mf-ai{display:flex;align-items:center;gap:10px;text-align:left;padding:12px;border-radius:16px;border:1px solid var(--mf-gb);background:var(--mfx-g);color:var(--mf-t);font:inherit;cursor:pointer;min-height:52px}
.mf-ai>i{width:9px;height:9px;border-radius:50%;flex:0 0 9px;background:var(--mf-q)}.mf-ai.ok>i{background:var(--mf-e)}.mf-ai.warn>i{background:var(--mf-a)}.mf-ai.err>i{background:var(--mf-r)}.mf-ai.err{border-color:rgba(255,107,107,.4)}
.mf-ai span{flex:1;min-width:0;display:flex;flex-direction:column}.mf-ai b{font-size:14px}.mf-ai small{color:var(--mf-m);font-size:12px}
.mf-hist{list-style:none;margin:0;padding:0 0 0 14px;border-left:2px solid var(--mf-gb);display:flex;flex-direction:column;gap:10px}.mf-hist li{position:relative}.mf-hist li::before{content:"";position:absolute;left:-19px;top:5px;width:8px;height:8px;border-radius:50%;background:var(--mf-q)}
.mf-hist time{font-size:11.5px;color:var(--mf-m);font-variant-numeric:tabular-nums}.mf-hist p{margin:2px 0 0;font-size:13.5px;overflow-wrap:anywhere}.mf-hist small{color:var(--mf-m);font-size:11.5px}
.mf-diff{font-size:12px;margin-top:4px;display:flex;flex-direction:column;gap:2px}.mf-diff s{color:#E39B9B}.mf-diff ins{color:#8FE7C6;text-decoration:none}
.mf-more{align-self:flex-start;background:none;border:1px solid var(--mf-gb);color:var(--mf-q);border-radius:12px;padding:10px 14px;font:inherit;cursor:pointer}
.mf-empty{color:var(--mf-m);font-size:13px;padding:8px 2px}.mf-mut{color:var(--mf-m);font-size:13px}.mf-ok{color:var(--mf-e)}
.mf-bar{position:absolute;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:6px;border-radius:22px;background:rgba(14,18,17,.86);border:1px solid var(--mf-gb);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 10px 30px rgba(0,0,0,.45)}
.mf-bar button{min-height:54px;border:0;border-radius:16px;background:none;color:#C4D2CB;font:inherit;font-size:11.5px;font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer}
.mf-bar button:first-child{color:#04140E;background:linear-gradient(135deg,var(--mf-e),var(--mf-q))}.mf-bar button:active{transform:scale(.96)}
.mf-shbg{position:absolute;inset:0;z-index:5;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;opacity:0;transition:opacity .18s}.mf-shbg.on{opacity:1}
.mf-sh-p{position:relative;width:100%;max-height:88%;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#0E1312;border:1px solid var(--mf-gb);border-bottom:0;border-radius:24px 24px 0 0;padding:10px 16px calc(20px + env(safe-area-inset-bottom,0px));transform:translateY(24px);transition:transform .22s ease}
.mf-shbg.on .mf-sh-p{transform:none}.mf-grab{width:40px;height:5px;border-radius:9px;background:rgba(255,255,255,.18);margin:0 auto 8px}.mf-shx{position:absolute;right:10px;top:10px}
.mf-sh-p h3{font-size:19px;margin:6px 50px 6px 0;overflow-wrap:anywhere}.mf-sh-p h4{font-size:12px;text-transform:uppercase;letter-spacing:.07em;color:var(--mf-q);margin:16px 0 6px}.mf-sh-p p{font-size:14px;line-height:1.45}
.mf-shd{display:flex;gap:12px;align-items:center;margin-right:50px}.mf-shd h3{margin:2px 0 0}
.mf-row{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:11px 12px;margin-bottom:6px;border-radius:14px;border:1px solid var(--mf-gb);background:var(--mfx-g);color:var(--mf-t);font:inherit;cursor:pointer;min-height:44px}
div.mf-row{cursor:default;flex-direction:row;align-items:center;justify-content:space-between;gap:8px}.mf-row.old{opacity:.7;flex-direction:column;align-items:flex-start}.mf-row small{color:var(--mf-m);font-size:12px}
.mf-rl{background:none;border:0;color:inherit;font:inherit;text-align:left;display:flex;flex-direction:column;gap:2px;padding:0;cursor:pointer;flex:1;min-width:0}
.mf-tb{width:100%;border-collapse:collapse;font-size:13px}.mf-tb th{text-align:left;font-weight:600;color:#C4D2CB;padding:7px 6px 7px 0;vertical-align:top;width:38%}.mf-tb td{padding:7px 0;border-top:1px solid var(--mf-gb);vertical-align:top}.mf-tb th{border-top:1px solid var(--mf-gb)}
.mf-tb small{display:block;color:var(--mf-m);font-size:11.5px;margin-top:2px;overflow-wrap:anywhere}.mf-tb .mf-d{text-align:right;color:var(--mf-m);font-size:11.5px;white-space:nowrap;padding-left:6px}
.mf-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.mf-btn{flex:1 1 auto;min-height:48px;padding:0 16px;border-radius:14px;border:0;background:linear-gradient(135deg,var(--mf-e),var(--mf-q));color:#04140E;font:inherit;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
.mf-btn.ghost{background:var(--mfx-g);border:1px solid var(--mf-gb);color:var(--mf-t)}.mf-btn.warn{background:var(--mf-a);color:#1E1404}.mf-btn.sm{min-height:40px;flex:0 0 auto;font-size:13px;padding:0 12px}
.mf-tels{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.mf-form{display:flex;flex-direction:column;gap:10px}.mf-form label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--mf-m);text-transform:uppercase;letter-spacing:.05em}
.mf-form input,.mf-form select{min-height:48px;border-radius:14px;border:1px solid var(--mf-gb);background:#141B19;color:var(--mf-t);font:inherit;font-size:16px;padding:0 12px;text-transform:none;letter-spacing:0}
.mf-form input:focus,.mf-form select:focus{outline:2px solid var(--mf-e);outline-offset:1px}
.mf-conf{border:1px solid rgba(245,184,75,.45);background:rgba(245,184,75,.08);border-radius:16px;padding:12px}.mf-conf b{color:var(--mf-a)}.mf-conf p{margin:6px 0;font-size:13.5px;color:var(--mf-t);text-transform:none;letter-spacing:0}
.mf-arc{padding:12px;border-radius:16px;border:1px solid var(--mf-gb);background:var(--mfx-g);margin-bottom:8px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}.mf-chips{display:flex;flex-wrap:wrap;gap:6px}
.mf-list{display:flex;flex-direction:column}
.mf-fab{position:fixed;right:14px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:850;min-height:46px;padding:0 16px;border-radius:999px;border:0;background:linear-gradient(135deg,#00E5A0,#2DD4D4);color:#04140E;font:700 14px Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);cursor:pointer}
.mf-fab[hidden]{display:none}
.mf-ov button:focus-visible,.mf-ov [role="button"]:focus-visible{outline:2px solid var(--mf-q);outline-offset:2px}

.mf-tag{border:0;font-family:inherit;cursor:pointer;min-height:32px}
.mf-pills{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.mf-pl{display:flex;align-items:center;gap:8px;text-align:left;padding:10px;border-radius:14px;border:1px solid var(--mf-gb);background:rgba(255,255,255,.04);color:var(--mf-t);font:inherit;cursor:pointer;min-height:48px;position:relative}
.mf-pl:first-child{grid-column:1/-1}.mf-pl i{font-style:normal;font-size:18px}.mf-pl span{display:flex;flex-direction:column;min-width:0}.mf-pl b{font-size:13px}.mf-pl small{font-size:11.5px;color:var(--mf-m);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mf-pl small.neg{color:var(--mf-r)}.mf-pl small.pos{color:var(--mf-e)}
.mf-pl em{margin-left:auto;font-style:normal;font-size:12px;font-weight:700;color:var(--mf-e);background:rgba(0,229,160,.13);padding:3px 9px;border-radius:999px}
.mf-gg{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:conic-gradient(#EA4335 0 25%,#FBBC05 0 50%,#34A853 0 75%,#4285F4 0);color:#fff;font-weight:800;font-size:12px!important}
.mf-swh{display:block;margin-top:10px;font-size:11px;color:var(--mf-m);text-align:center}
.mf-hero{touch-action:pan-y}
.mf-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.mf-tl{position:relative;min-height:84px;border-radius:18px;border:1px solid var(--mf-gb);background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02));color:var(--mf-t);font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;padding:8px 4px}
.mf-tl i{font-style:normal;font-size:24px}.mf-tl span{font-size:12.5px;font-weight:700;text-align:center}.mf-tl.uy span{color:#F49AC1}.mf-tl b{position:absolute;top:6px;right:8px;font-size:11px;padding:1px 7px;border-radius:999px;background:rgba(0,229,160,.18);color:var(--mf-e)}.mf-tl b.hot{background:rgba(255,107,107,.85);color:#fff}
.mf-tl:active{transform:scale(.96)}
.mf-panel{position:absolute;inset:0;z-index:4;background:var(--mf-bg);display:flex;flex-direction:column}.mf-panel[hidden]{display:none}
.mf-host{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 8px calc(24px + env(safe-area-inset-bottom,0px))}
#mfHost #cardPane{display:block!important;position:static!important;height:auto!important;max-height:none!important;overflow:visible!important;padding:0!important;width:auto!important}
#mfHost #cardPane .mb-foy,#mfHost #cardPane .dh-top,#mfHost [data-mfh]{display:none!important}
#mfHost #cardPane .card{margin:0!important;border-radius:18px}
:root[data-ui="mob"] body.mb-on #mfHost[data-sec="araclar"] #tacc{display:block!important}
:root[data-ui="mob"] body.mb-on #mfHost[data-sec="borc"] #cardPane .dh-hero{display:block!important}
#mfHost .mf-hl{outline:2px solid var(--mf-e,#00E5A0);outline-offset:3px;border-radius:12px;transition:outline-color 1s}
.mf-durs{display:flex;flex-direction:column;gap:8px;margin-top:8px}.mf-dur{min-height:54px;border-radius:16px;border:1px solid var(--mf-gb);background:var(--mf-g);color:var(--mf-t);font:inherit;font-size:16px;font-weight:700;cursor:pointer}
.mf-dur.on{background:linear-gradient(135deg,var(--mf-e),var(--mf-q));color:#04140E;border-color:transparent}.mf-dur.neg.on{background:var(--mf-r);color:#fff}.mf-dur.warn.on{background:var(--mf-a);color:#1E1404}
#listPane .li.mf-swl{position:relative;overflow:visible;transition:transform .2s ease}#listPane{overflow-x:hidden}
.mf-sw{position:absolute;top:0;bottom:0;left:100%;width:300px;display:grid;grid-template-columns:repeat(5,1fr);gap:3px;padding:3px 0 3px 6px}
.mf-sw button{border:0;border-radius:12px;font:700 11.5px Inter,system-ui,sans-serif;color:#EAF2EE;background:#1C2523;cursor:pointer;padding:0 2px}
.mf-sw .warn{background:#5A4318}.mf-sw .pos{background:#0F5A44}.mf-sw .neg{background:#6A2626}.mf-sw .acc{background:#174E55}.mf-sw .none{background:#2A3330}
.mf-sw button.on{outline:2px solid #fff;outline-offset:-2px}

.mf-st-row{margin:4px 16px 8px;font-family:Inter,system-ui,sans-serif;color:#EAF2EE}.mf-st-h{display:flex;align-items:baseline;gap:8px;margin:0 2px 8px}.mf-st-h b{font-size:17px}.mf-st-h small{color:#8FA39A;font-size:12px}
.mf-st-s{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none}.mf-st-s::-webkit-scrollbar{display:none}
.mf-sto{position:relative;flex:none;width:72px;display:flex;flex-direction:column;align-items:center;gap:5px;background:none;border:0;color:#C4D2CB;font:inherit;cursor:pointer;padding:0}
.mf-stc{width:66px;height:66px;border-radius:50%;padding:3px;background:#2A3330;display:block}.mf-sto.on .mf-stc{background:conic-gradient(#00E5A0,#2DD4D4,#7CF5D0,#00E5A0)}
.mf-stc>span{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;background:#0B100E;border:3px solid #07090A;font-weight:800;font-size:14px;color:#EAF2EE}
.mf-sto small{font-size:11px;max-width:72px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mf-sto em{position:absolute;top:0;right:2px;font-style:normal;font-size:10.5px;font-weight:800;background:#00E5A0;color:#04140E;border-radius:99px;padding:1px 6px}
body.mf-st-on{overflow:hidden}
.mf-story{position:fixed;inset:0;z-index:9500;background:radial-gradient(120% 70% at 80% 0,#0F3A2D,transparent 60%),#050807;color:#EAF2EE;font-family:Inter,system-ui,sans-serif;padding:calc(env(safe-area-inset-top,0px) + 12px) 18px calc(env(safe-area-inset-bottom,0px) + 18px);display:flex;flex-direction:column;user-select:none}
.mf-story[hidden]{display:none}
.mf-sl-bars{display:flex;gap:4px}.mf-sl-bars i{flex:1;height:3px;border-radius:9px;background:rgba(255,255,255,.2);overflow:hidden}.mf-sl-bars b{display:block;height:100%;width:0;background:#fff}
@keyframes mfStBar{to{width:100%}}
.mf-sl-x{position:absolute;right:14px;top:calc(env(safe-area-inset-top,0px) + 24px);--mf-gb:rgba(255,255,255,.12);--mf-g:rgba(255,255,255,.06);--mf-t:#EAF2EE}
.mf-sl{flex:1;display:flex;flex-direction:column;justify-content:center;gap:10px;animation:mfIn .3s ease both;overflow-y:auto;padding-top:40px}
.mf-sl h3{font-size:clamp(26px,8vw,36px);line-height:1.08;margin:0;letter-spacing:-.02em}.mf-sl-k{font-size:12px;font-weight:700;color:#2DD4D4;letter-spacing:.04em}
.mf-sl-big{font-size:64px;font-weight:800;margin:4px 0;color:#00E5A0;line-height:1}.mf-sl-big small{font-size:18px;color:#C4D2CB;font-weight:600}
.mf-sl-cats{display:flex;flex-wrap:wrap;gap:8px}.mf-sl-cats span{padding:8px 12px;border-radius:14px;background:rgba(255,255,255,.07);font-size:14px}.mf-sl-cats b{color:#00E5A0}
.mf-sl-who,.mf-sl-empty{color:#C4D2CB;font-size:15px}.mf-sl-n{color:#8FA39A;font-size:12px;margin-top:auto;text-align:center}
.mf-sl-l{list-style:none;margin:6px 0;padding:0;display:flex;flex-direction:column;gap:10px}.mf-sl-l li{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.06)}
.mf-sl-l time{font-size:12px;color:#8FA39A;font-variant-numeric:tabular-nums}.mf-sl-l span{font-size:12px;font-weight:700;color:#2DD4D4}.mf-sl-l p{grid-column:1/-1;margin:0;font-size:14.5px}
.mf-sl-l .c-durum,.mf-sl-l .c-sonuc{color:#F5B84B}.mf-sl-l .c-gib,.mf-sl-l .c-levha{color:#00E5A0}
.mf-story .mf-btn{background:linear-gradient(135deg,#00E5A0,#2DD4D4);color:#04140E;border:0;border-radius:14px;min-height:50px;font:700 15px Inter,system-ui,sans-serif;align-self:stretch;margin-top:8px}
@keyframes mfIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.mf-ov *{animation:none!important;transition:none!important}}
@media (min-width:600px){.mf-pc,.mf-cc{flex-basis:240px}}`;document.head.appendChild(st)})();
/* @@MOBFOY bitir */
