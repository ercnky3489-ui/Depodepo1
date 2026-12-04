/* @@MOBYZ — yalnız telefonda: alt menüde Pano yerine "YZ" (Yapay Zeka) sekmesi.
   Beş alt sekme: Anomali · Çapraz teyit · Sıcak sinyaller · Tahsilat fırsatı · Gözden kaçan.
   M1: uygulamadaki istihbarat kurallarıyla anında yorum (veri dışarı çıkmaz).
   M2: kartta "✦ YZ yorumu" düğmesi — basınca yalnız o föyün özeti (TCKN/VKN hariç) Claude'a gönderilir.
   YZ hiçbir kaydı değiştirmez, durum değiştirmez, silmez. Bilgisayardaki Pano aynen durur. */
const YZ={tab:'kacan',ai:{},aiBusy:null,cache:null,more:{},undo:[],showKept:false};
const YZ_T=[['kacan','👁 Kaçan'],['anom','⚠ Anomali'],['capraz','⇄ Çapraz'],['sicak','⚡ Sıcak'],['tahsil','₺ Tahsilat'],['levha','💹 Levha gelir'],['hisse','⚖ Hisse haczi'],['sermaye','📈 Sermaye'],['mlevha','🏛 MERSİS+Levha']];
const YZ_DAY=864e5,YZ_HOT=45;
const yzE=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const yzF=s=>{try{return msFold(s)}catch(e){return String(s||'').toLocaleUpperCase('tr').replace(/[^0-9A-ZÇĞİÖŞÜ]+/g,' ').trim()}};
const yzP=s=>{try{return zcP(s)}catch(e){return null}};
const yzD=t=>t?new Date(t).toLocaleDateString('tr-TR'):'';
const yzDays=(a,b)=>Math.round((a-b)/YZ_DAY);
const YZ_STOP=new Set(['LTD','LİMİTED','ŞTİ','ŞİRKETİ','ŞİRKET','A','Ş','AŞ','ANONİM','SAN','SANAYİ','VE','TİC','TİCARET','İNŞ','İNŞAAT','PAZ','PAZARLAMA','İTH','İHR','LIMITED','STI']);
const yzCoW=s=>yzF(s).split(' ').filter(w=>w&&!YZ_STOP.has(w));
function yzCoSame(a,b){const x=yzCoW(a),y=yzCoW(b);if(!x.length||!y.length)return false;const n=Math.min(2,x.length,y.length);for(let k=0;k<n;k++)if(x[k]!==y[k])return false;return true}
const yzKis=c=>c&&c.kisiler?(c.kisiler instanceof Map?[...c.kisiler.values()]:c.kisiler):[];
const yzPName=p=>p.ad||p.unvan||'Ad yok';
const yzTc=s=>String(s||'').replace(/\D/g,'');
function yzPerMatch(p,k){const a=yzTc(p.kimlik),b=yzTc(k.tc);if(a.length===11&&b.length===11)return a===b;return !!p.ad&&!!k.ad&&yzF(p.ad)===yzF(k.ad)}
function yzSrcS(e,k){return (((e||{}).src||{})[k]||{}).s||''}
function yzLevhaYil(e){const out=[];(e.levhalar||[]).forEach(l=>(l.yillar||[]).forEach(y=>{if(y&&y.yil)out.push({yil:String(y.yil),matrah:y.matrah||'',vd:l.vd||''})}));return out.sort((a,b)=>a.yil.localeCompare(b.yil))}
function yzGib(e){try{const g=gibInfo(e);return g?gibDurumClass(g.durum):''}catch(x){return ''}}
function yzDebs(){try{return msDebs()}catch(e){const L=[];(S.debtors||[]).forEach(d=>{const R=S.research.get(d.i);if(R&&!R._fresh)L.push({d,R})});return L}}
function yzSeen(){try{return +localStorage.getItem('yz-seen')||0}catch(e){return 0}}
function yzSetSeen(){try{localStorage.setItem('yz-seen',String(Date.now()))}catch(e){}}

/* TSG: föydeki kişilerle eşleşen gazete kişileri (yalnız okunmuş gazeteler) */
function yzTsgIdx(){const T=MS.tsg;if(!T||!(T.cos||[]).length)return null;if(YZ._ix&&YZ._ix.T===T&&YZ._ix.at===T.at&&YZ._ix.n===T.cos.length)return YZ._ix.v;
  const byTc=new Map(),byNm=new Map();const put=(M,k,v)=>{let L=M.get(k);if(!L)M.set(k,L=[]);L.push(v)};
  T.cos.forEach(c=>yzKis(c).forEach(k=>{const t=yzTc(k.tc);if(t.length===11)put(byTc,t,{c,k});if(k.ad)put(byNm,yzF(k.ad),{c,k})}));
  const v={byTc,byNm};YZ._ix={T,at:T.at,n:T.cos.length,v};YZ._lk=new WeakMap();return v}
function yzTsgLinks(R){const ix=yzTsgIdx();if(!ix)return [];if(!YZ._lk)YZ._lk=new WeakMap();const m=YZ._lk.get(R);if(m&&m.np===(R.persons||[]).length)return m.out;
  const out=[];(R.persons||[]).forEach(p=>{const seen=new Set();const C=[];const t=yzTc(p.kimlik);if(t.length===11)C.push(...(ix.byTc.get(t)||[]));if(p.ad)C.push(...(ix.byNm.get(yzF(p.ad))||[]));
    C.forEach(x=>{if(seen.has(x))return;seen.add(x);if(yzPerMatch(p,x.k))out.push({p,c:x.c,k:x.k})})});
  YZ._lk.set(R,{np:(R.persons||[]).length,out});return out}

/* ---------- Y1 · Anomali ---------- */
function yzAnom(d,R){let z;try{z=zcEvents(R,d.i,'all')}catch(e){z={ev:[],ref:{}}}const ref=z.ref||{};const L=[];
  if(ref.t){z.ev.filter(e=>(e.lvl==='red'||e.lvl==='amber')&&e.t>=ref.t&&e.k!=='takip').forEach(e=>L.push({lvl:e.lvl,t:e.t,ti:e.ti,sub:[e.sub,e.who].filter(Boolean).join(' · '),src:e.src,note:e.note||''}));
    const past=typeof TSG_PAST!=='undefined'?TSG_PAST:new Set(['Pay devreden','Görevi sona erdi']);
    yzTsgLinks(R).forEach(({p,c,k})=>{(k.roller||[]).forEach(r=>{const t=yzP(r.d);if(t&&t>=ref.t&&past.has(r.r))L.push({lvl:'red',t,ti:r.r==='Pay devreden'?'Payını devretti':'Görevi sona erdi',sub:(c.unvan||'')+' · '+yzPName(p),src:'Ticaret Sicil Gazetesi',note:'takipten '+yzDays(t,ref.t)+' gün sonra · mal kaçırma şüphesi'})});
      (c.olaylar||[]).forEach(o=>{const t=yzP(o.d);if(t&&t>=ref.t&&/^(devir|tasfiye|kapanis)$/.test(o.t))L.push({lvl:o.t==='devir'?'red':'amber',t,ti:o.t==='devir'?'Hisse devri ilanı':o.t==='tasfiye'?'Tasfiyeye girdi':'Şirket kapandı / terkin',sub:(c.unvan||'')+(o.txt?' · '+String(o.txt).slice(0,80):''),src:'Ticaret Sicil Gazetesi',note:'takipten '+yzDays(t,ref.t)+' gün sonra'})})})}
  const seen=new Set();const U=L.filter(x=>{const k=x.ti+'|'+x.sub+'|'+x.t;if(seen.has(k))return false;seen.add(k);return true}).sort((a,b)=>(a.lvl==='red'?0:1)-(b.lvl==='red'?0:1)||b.t-a.t);
  return {ref,L:U}}

/* ---------- Y2 · Çapraz teyit (SGK yetkili · MERSİS · TSG) ---------- */
function yzCross(d,R){const out=[];const links=yzTsgLinks(R);
  (R.companies||[]).forEach(c=>(R.persons||[]).forEach(p=>{
    const sgkR=(p.sgkYet||[]).find(r=>yzCoSame(r.unvan,c.unvan));
    const merY=(c.yetkililer||[]).find(y=>p.ad&&yzF(y.ad)===yzF(p.ad));
    const mer=!!merY||(c.kaynakKisi===p.id&&yzSrcS(c,'mersis')==='var');
    const tsg=links.some(x=>x.p===p&&yzCoSame(x.c.unvan,c.unvan))||(c.kaynakKisi===p.id&&yzSrcS(c,'tsg')==='var'&&(c.tsgRef||[]).length>0);
    const uyap=(c.uyap||[]).some(u=>yzTc(p.kimlik).length===11&&u.tc===yzTc(p.kimlik));
    const n=(sgkR?1:0)+(mer?1:0)+(tsg?1:0);if(n<2)return;
    const lv=[...yzLevhaYil(c),...yzLevhaYil(p)];const g=yzGib(c)||yzGib(p);
    const conflict=(sgkR&&merY&&merY.bitis)?'SGK’da yetkili görünüyor, MERSİS’te yetkisi '+merY.bitis+' tarihinde bitmiş':'';
    out.push({c,p,n,sgk:!!sgkR,mer,tsg,uyap,lv,g,adr:!!String(c.adres||'').trim(),conflict})}));
  return out.sort((a,b)=>(b.lv.length?1:0)-(a.lv.length?1:0)||b.n-a.n)}
function yzBrief(x){const L=[];const un=x.c.unvan||'Şirket',nm=yzPName(x.p);
  const srcs=[x.sgk&&'SGK yetkili',x.mer&&'MERSİS',x.tsg&&'Ticaret Sicil Gazetesi'].filter(Boolean);
  L.push(`${un}: ${nm} ile bağlantı ${srcs.length} kaynakta aynı (${srcs.join(', ')})${x.uyap?'; UYAP ortaklık kaydı da var':''}.`);
  if(x.lv.length){const ys=x.lv.map(y=>y.yil+(y.matrah?' ('+y.matrah+')':''));L.push(`E-vergi levhasında beyan var: ${ys.join(', ')}. Şirket gelir beyan ediyor; faaliyet sürüyor olabilir.`)}
  L.push(x.g==='faal'?'GİB kaydı faal.':x.g==='terk'?'GİB kaydı terk — levha ile birlikte değerlendirin.':'GİB durumu bilinmiyor.');
  L.push(x.adr?'Açık işyeri adresi var.':'Açık işyeri adresi eksik — haciz talimatı için önce adres tamamlanmalı.');
  const s=[];if(x.lv.length||x.g==='faal')s.push('işyerinde menkul haczi');if(x.uyap||x.tsg)s.push('ortaklık payı (hisse) haczi');if(x.lv.length)s.push('şirketin üçüncü kişilerdeki alacaklarına (İİK 89) haciz ihbarnamesi');
  if(s.length)L.push('Haciz için ayrıca bakılmalı: '+s.join(', ')+'.');
  if(x.conflict)L.push('Dikkat: '+x.conflict+'.');
  return L}

/* ---------- Y3 · Sıcak sinyaller (yeni gazete ilanı · ihale) ---------- */
function yzHot(d,R,now){const out=[];const seen=yzSeen();
  yzTsgLinks(R).forEach(({p,c})=>(c.ilanlar||[]).forEach(il=>{const t=yzP(il.tescil||il.gTarih);if(!t||now-t>YZ_HOT*YZ_DAY)return;
    out.push({k:'tsg',t,yeni:!!(MS.tsg&&MS.tsg.at)&&t>=seen-YZ_DAY,un:c.unvan||'',who:yzPName(p),rol:p.rol||'',tur:(il.turler||[])[0]||(il.olay||[])[0]||'İlan',konu:il.konu||'',gs:il.gSayi||''})}));
  let G=[];try{G=owgFoy(R)||[]}catch(e){}
  G.forEach(g=>(g.items||[]).forEach(it=>{const s=[it.t,it.s,it.u].join(' ');if(/ihale|ekap|kamu ihale|ihalesi|hakediş|hak ediş/i.test(s))out.push({k:'ihale',t:yzP(it.tarih)||0,un:g.kayit||'',ttl:it.t||'',u:it.u||''})}));
  const sg=new Set();return out.filter(x=>{const k=x.k+'|'+x.un+'|'+(x.konu||x.ttl)+'|'+x.t;if(sg.has(k))return false;sg.add(k);return true})}

/* ---------- Y4 · Tahsilat fırsatı ---------- */
function yzTah(d,R){if(R.durum==='tamam')return null;let a;try{a=analyzeFile(R,d)}catch(e){return null}if(!a)return null;
  const tek=(a.isyeri&&!a.isyeriAdr)||(a.flags||[]).some(f=>f.t==='eksik');return {a,tek}}

/* ---------- Y6 · E-levha gelir analizi ---------- */
function yzNum(s){let x=String(s==null?'':s).replace(/[^\d,.\-]/g,'');if(!x)return null;if(x.includes(','))x=x.replace(/\./g,'').replace(',','.');else if((x.match(/\./g)||[]).length>1||/\.\d{3}$/.test(x))x=x.replace(/\./g,'');const n=parseFloat(x);return isFinite(n)?n:null}
const yzTL=n=>n==null?'?':Math.round(n).toLocaleString('tr-TR')+' TL';
function yzRefT(d,R){try{return zcRef(R,d.i).t||null}catch(e){return null}}
function yzLevhaRow(e,refT){const ys=yzLevhaYil(e);if(!ys.length)return null;const nowY=new Date().getFullYear();const refY=refT?new Date(refT).getFullYear():null;
  const V=ys.map(y=>({yil:+y.yil,m:yzNum(y.matrah),raw:y.matrah})).filter(y=>y.yil);if(!V.length)return null;const N=[];
  const last=V[V.length-1],prev=V.length>1?V[V.length-2]:null;
  if(prev&&prev.m&&last.m!=null){const ch=Math.round((last.m-prev.m)/prev.m*100);
    if(ch<=-30)N.push({lvl:refY&&last.yil>=refY?'red':'amber',x:`Beyan ${prev.yil}→${last.yil} %${-ch} düştü${refY&&last.yil>=refY?' (takipten sonra) · gelir gizleme ya da faaliyet aktarımı şüphesi':''}.`});
    else if(ch>=20)N.push({lvl:'good',x:`Gelir artıyor: ${prev.yil}→${last.yil} %${ch} artış.`})}
  if(last.m!=null&&last.m>=1e6)N.push({lvl:'good',x:`Son beyan yüksek (${last.yil}: ${yzTL(last.m)}) · işyeri menkul haczi ve alacak (İİK 89) haczi için güçlü aday.`});
  else if(last.m!=null&&last.m>0&&last.m<1e5)N.push({lvl:'amber',x:`Son beyan düşük (${last.yil}: ${yzTL(last.m)}).`});
  if(last.yil<nowY-2)N.push({lvl:'amber',x:`Son levha ${last.yil} yılına ait · faaliyet durmuş olabilir; GİB durumu ile karşılaştırın.`});
  const g=yzGib(e);if(g==='terk'&&last.yil>=nowY-1)N.push({lvl:'red',x:`GİB kaydı terk görünüyor ama ${last.yil} levhası var · kaynaklar çelişiyor, güncel sorgu yapın.`});
  if(g==='faal'&&last.yil>=nowY-1)N.push({lvl:'good',x:'GİB faal ve güncel levha var · faaliyet sürüyor.'});
  if(refY&&!V.some(y=>y.yil>=refY))N.push({lvl:'info',x:`Takip yılından (${refY}) sonraki levha yok.`});
  return {e,V,last,N}}
function yzLevha(d,R){const refT=yzRefT(d,R);const out=[];[...(R.persons||[]),...(R.companies||[])].forEach(e=>{const r=yzLevhaRow(e,refT);if(r)out.push(r)});return out}

/* ---------- Y7 · Aktif hisse haczi ---------- */
function yzHisse(d,R){const out=[];const links=yzTsgLinks(R);const past=typeof TSG_PAST!=='undefined'?TSG_PAST:new Set(['Pay devreden','Görevi sona erdi']);
  (R.companies||[]).forEach(c=>{const ak=(c.uyap||[]).filter(u=>u.aktif);if(!ak.length)return;const N=[];
    const hT=ak.map(u=>yzP(u.bas)||yzP(u.dt)).filter(Boolean).sort((a,b)=>a-b)[0]||null;
    const g=yzGib(c),dur=String(c.durum||(c.mersisData||{}).durum||'');
    if(/tasfiye|terk|kapan|kapal|silin/i.test(dur)||g==='terk')N.push({lvl:'red',x:`Şirket durumu: ${dur||'GİB terk'} · hisse değeri düşük olabilir; tasfiye payı haczi değerlendirilmeli.`});
    else if(g==='faal'||/faal|aktif/i.test(dur))N.push({lvl:'good',x:'Şirket faal · ortaklık payının değeri ve kâr payı haczi değerlendirilebilir.'});
    const lv=yzLevhaYil(c);if(lv.length){const l=lv[lv.length-1];N.push({lvl:'good',x:`Şirket beyan veriyor (son ${l.yil}${l.matrah?': '+l.matrah:''}) · kâr payı / alacak haczi için bakılmalı.`})}else if(!yzSrcS(c,'levha'))N.push({lvl:'amber',x:'Şirketin e-vergi levhasına bakılmamış.'});
    links.filter(x=>yzCoSame(x.c.unvan,c.unvan)).forEach(({p,c:tc,k})=>{(k.roller||[]).forEach(r=>{const t=yzP(r.d);if(t&&hT&&t>=hT&&past.has(r.r))N.push({lvl:'red',x:`Hisse haczinden sonra ${yzPName(p)}: “${r.r}” (${yzD(t)}) · haczedilen payın devri şüphesi.`})});
      (tc.olaylar||[]).forEach(o=>{const t=yzP(o.d);if(!t||(hT&&t<hT))return;if(/^(tasfiye|kapanis)$/.test(o.t))N.push({lvl:'red',x:`Haciz sonrası ${o.t==='tasfiye'?'tasfiye':'kapanış/terkin'} ilanı (${yzD(t)}).`});else if(o.t==='sermaye')N.push({lvl:'amber',x:`Haciz sonrası sermaye değişikliği (${yzD(t)}) · pay oranı değişmiş olabilir.`});else if(o.t==='devir')N.push({lvl:'red',x:`Haciz sonrası hisse devri ilanı (${yzD(t)}).`})})});
    if(!String(c.adres||'').trim())N.push({lvl:'amber',x:'Şirket adresi eksik · hacze ilişkin bildirim için adres tamamlanmalı.'});
    N.push({lvl:'info',x:'Ortaklık payı haczinin şirkete bildirildiğini ve pay defterine/sicile işlendiğini kontrol edin.'});
    out.push({c,ak,hT,N})});return out}

/* ---------- Y8 · Ticaret sicil sermaye artırımı (borçluyla ilişkili) ---------- */
function yzSermaye(d,R){const out=[];const refT=yzRefT(d,R);const seen=new Set();
  yzTsgLinks(R).forEach(({p,c,k})=>{const key=(c.unvan||'')+'|'+yzPName(p);if(seen.has(key))return;seen.add(key);
    const ev=(c.olaylar||[]).filter(o=>o.t==='sermaye').map(o=>({t:yzP(o.d),txt:o.txt||'Sermaye değişikliği',eski:o.eski,yeni:o.yeni}));
    const sm=(c.sermayeler||[]).map(s=>({t:yzP(s.d),v:s.v,n:yzNum(s.v)})).filter(s=>s.t).sort((a,b)=>a.t-b.t);
    if(!ev.length&&sm.length<2)return;const N=[];
    const rol=(k.roller||[]).map(r=>r.r).filter(Boolean);const pay=k.pay||'';
    ev.forEach(o=>{if(!o.t)return;const after=refT&&o.t>=refT;N.push({lvl:after?'red':'info',x:`${yzD(o.t)} · ${o.txt}${after?' · takipten '+yzDays(o.t,refT)+' gün sonra':''}`})});
    if(sm.length>=2){const a=sm[0],b=sm[sm.length-1];if(a.n&&b.n&&b.n>a.n)N.push({lvl:'info',x:`Sermaye ${a.v} → ${b.v} (${yzD(a.t)} – ${yzD(b.t)}).`})}
    const aft=ev.some(o=>o.t&&refT&&o.t>=refT);
    if(aft)N.push({lvl:'amber',x:`${yzPName(p)} artırıma katıldıysa yeni payları da haczedilebilir; katılmadıysa payı sulandırılmış olabilir (pay ${pay||'bilinmiyor'}).`});
    if(rol.some(r=>/kurucu|ortak|pay sahibi|pay devralan/i.test(r)))N.push({lvl:'good',x:`${yzPName(p)} gazetede ortak olarak geçiyor (${rol.slice(0,3).join(', ')}) · ortaklık payı haczi için bakılmalı.`});
    if(!refT)N.push({lvl:'info',x:'Takip tarihi bilinmediği için “takipten sonra” karşılaştırması yapılamadı.'});
    out.push({c,p,ev,sm,aft,N})});
  return out.sort((a,b)=>(b.aft?1:0)-(a.aft?1:0))}

/* ---------- Y9 · MERSİS sorgulanmış + levhası çıkmış şirketler ---------- */
function yzMlevha(d,R){const out=[];const nowY=new Date().getFullYear();
  (R.companies||[]).forEach(c=>{const mer=yzSrcS(c,'mersis')==='var'||!!c.mersisData;const lv=yzLevhaYil(c);if(!mer||!lv.length)return;const N=[];
    const md=c.mersisData||{};const dur=String(c.durum||md.durum||'');const last=lv[lv.length-1];const ly=+last.yil;
    if(/terk|kapan|kapal|silin|tasfiye/i.test(dur)&&ly>=nowY-1)N.push({lvl:'red',x:`MERSİS durumu “${dur}” ama ${ly} levhası var · kaynaklar çelişiyor, faaliyet başka adla sürüyor olabilir.`});
    else if(/faal|aktif|açık/i.test(dur)&&ly>=nowY-1)N.push({lvl:'good',x:`MERSİS “${dur}” ve ${ly} levhası var · faaliyette olan şirket.`});
    else if(ly<nowY-2)N.push({lvl:'amber',x:`Son levha ${ly} · MERSİS durumu ${dur||'bilinmiyor'}.`});
    const yk=(c.yetkililer||[]);const act=yk.filter(y=>!y.bitis);const deb=(R.persons||[]).filter(p=>p.ad&&yk.some(y=>yzF(y.ad)===yzF(p.ad)));
    deb.forEach(p=>{const y=yk.find(z=>yzF(z.ad)===yzF(p.ad));N.push({lvl:y.bitis?'amber':'good',x:`${yzPName(p)} MERSİS’te yetkili${y.yetki?' ('+y.yetki+')':''}${y.bitis?' · yetkisi '+y.bitis+' tarihinde bitmiş':' · yetkisi sürüyor'}.`})});
    if(!deb.length&&act.length)N.push({lvl:'info',x:`Güncel yetkili: ${act.slice(0,3).map(y=>y.ad).join(', ')}.`});
    const m=yzNum(last.matrah);if(m!=null)N.push({lvl:m>=1e6?'good':'info',x:`${ly} beyanı: ${yzTL(m)}${last.vd?' · '+last.vd:''}.`});
    const adr=!!String(c.adres||'').trim();
    const ok=adr&&!/terk|kapan|kapal|silin|tasfiye/i.test(dur)&&ly>=nowY-1;
    N.push(ok?{lvl:'good',x:'Haciz talimatına uygun görünüyor: güncel levha, faal kayıt ve adres var · işyeri menkul haczi + İİK 89 ihbarnamesi.'}:{lvl:'amber',x:adr?'Haciz öncesi güncel durum teyit edilmeli.':'Adres eksik · haciz talimatı için önce adres tamamlanmalı.'});
    out.push({c,lv,dur,ok,N})});return out}

/* ---------- Kaçan · ikinci onay (acizde kalsın / durum değiştir) ---------- */
function yzSig(R){let mt=0,lv=0;[...(R.persons||[]),...(R.companies||[])].forEach(e=>{Object.values(e.src||{}).forEach(v=>{if(v&&v.t>mt)mt=v.t});lv+=(e.levhalar||[]).length});
  return [mt,String(R.degerlendirme||'').length,(R.persons||[]).length,(R.companies||[]).length,lv].join('.')}
function yzKept(R){const k=R&&R.yzOk&&R.yzOk.kacan;return !!(k&&k.sig===yzSig(R))}

/* ---------- Y5 · Gözden kaçan (aciz dosyalar) ---------- */
const YZ_KW=[[/i[şs]yer/i,'işyeri'],[/\be[şs]i?\b|e[şs]inin/i,'eşi'],[/ara[çc]/i,'araç'],[/maa[şs]|sgk/i,'maaş/SGK'],[/kira/i,'kira geliri'],[/ortak/i,'ortaklık'],[/gayrimenkul|tapu|daire|arsa/i,'gayrimenkul'],[/baba|anne|karde[şs]|o[ğg]ul|k[ıi]z[ıi]/i,'aile bireyi']];
function yzMiss(d,R){if(R.durum!=='aciz')return null;const W=[];const txt=String(R.degerlendirme||'');
  const acizT=(R.log||[]).filter(l=>/^Durum:.*aciz/i.test(l.m||'')).reduce((m,l)=>Math.max(m,l.t||0),0);
  if(txt.trim()){const hits=YZ_KW.filter(([rx])=>rx.test(txt)).map(x=>x[1]);
    const coRx=typeof COMP_RX!=='undefined'?COMP_RX:/(ŞTİ|LTD|A\.?Ş\.?|ŞİRKET)/;
    txt.split(/[\n.;]+/).forEach(s=>{if(!coRx.test(s.toLocaleUpperCase('tr-TR')))return;const known=(R.companies||[]).some(c=>yzCoW(c.unvan)[0]&&yzF(s).includes(yzCoW(c.unvan)[0]));if(!known)W.push({lvl:'red',x:`Değerlendirmede bir şirket geçiyor ama föyde kayıtlı değil: “${s.trim().slice(0,90)}”`})});
    if(hits.includes('işyeri')&&!(R.companies||[]).length)W.push({lvl:'red',x:'Değerlendirmede işyeri geçiyor; föyde hiç şirket/işyeri kaydı yok.'});
    if(hits.includes('eşi')&&!(R.persons||[]).some(p=>/e[şs]/i.test(p.yakinlik||'')))W.push({lvl:'amber',x:'Değerlendirmede eşten söz ediliyor; eş föyde kişi olarak yok.'});
}
  (R.persons||[]).forEach(p=>{const m=[];if(!yzSrcS(p,'gib'))m.push('GİB');if(!yzSrcS(p,'sgkyet'))m.push('SGK yetkili');if(m.length)W.push({lvl:p.self||p.rol==='Borçlu'?'red':'amber',x:`${yzPName(p)}${p.rol?' ('+p.rol+')':''}: ${m.join(', ')} sorgulanmamış.`})});
  (R.companies||[]).forEach(c=>{const m=[];if(!yzSrcS(c,'mersis'))m.push('MERSİS');if(!yzSrcS(c,'tsg'))m.push('Ticaret Sicil Gazetesi');if(!(c.levhalar||[]).length&&!yzSrcS(c,'levha'))m.push('e-vergi levhası');if(m.length)W.push({lvl:'amber',x:`${c.unvan||'Şirket'}: ${m.join(', ')} bakılmamış.`})});
  let yeni=null;if(acizT){[...(R.persons||[]),...(R.companies||[])].forEach(e=>Object.entries(e.src||{}).forEach(([k,v])=>{if(k!=='sgk'&&v&&v.s==='var'&&v.t&&v.t>acizT&&(!yeni||v.t>yeni.t))yeni={t:v.t,k,ad:yzPName(e)}}))}
  const hits2=txt.trim()?YZ_KW.filter(([rx])=>rx.test(txt)).map(x=>x[1]):[];if(hits2.length)W.push({lvl:'info',x:'Değerlendirmede geçenler: '+hits2.join(', ')+'.'});
  if(yeni)W.unshift({lvl:'new',x:`Aciz işaretlendikten sonra yeni olumlu sonuç: ${yeni.ad} · ${yeni.k.toUpperCase()} (${yzD(yeni.t)}). Acizden çıkarılması değerlendirilebilir.`});
  return W.filter(w=>w.lvl!=='info').length?{W,yeni,acizT}:null}

function yzKey(){return [S.pid,(S.debtors||[]).length,MS.tsg&&MS.tsg.at,(MS.tsg&&MS.tsg.cos||[]).length,YZ.rev||0,yzSeen()].join('|')}
function yzEmptyO(n){return {anom:[],capraz:[],sicak:[],tahsil:[],kacan:[],kept:[],levha:[],hisse:[],sermaye:[],mlevha:[],noRef:0,n}}
function yzScanOne(O,d,R,now){try{const a=yzAnom(d,R);if(!a.ref.t)O.noRef++;if(a.L.length)O.anom.push({d,R,L:a.L,ref:a.ref});
    const c=yzCross(d,R);if(c.length)O.capraz.push({d,R,L:c});
    const h=yzHot(d,R,now);if(h.length)O.sicak.push({d,R,L:h});
    const t=yzTah(d,R);if(t)O.tahsil.push(Object.assign({d,R},t));
    const m=yzMiss(d,R);if(m){if(yzKept(R))O.kept.push(Object.assign({d,R},m));else O.kacan.push(Object.assign({d,R},m))}
    const lv=yzLevha(d,R);if(lv.length)O.levha.push({d,R,L:lv});
    const hs=yzHisse(d,R);if(hs.length)O.hisse.push({d,R,L:hs});
    const se=yzSermaye(d,R);if(se.length)O.sermaye.push({d,R,L:se});
    const ml=yzMlevha(d,R);if(ml.length)O.mlevha.push({d,R,L:ml})}catch(e){console.warn('yz',d&&d.i,e)}}
function yzSortO(O){const red=x=>x.L.filter(l=>l.lvl==='red').length;
  O.anom.sort((a,b)=>red(b)-red(a)||b.L[0].t-a.L[0].t);
  O.sicak.sort((a,b)=>Math.max(...b.L.map(x=>x.t||0))-Math.max(...a.L.map(x=>x.t||0)));
  O.tahsil.sort((a,b)=>b.a.sc-a.a.sc);
  O.kacan.sort((a,b)=>(b.yeni?1:0)-(a.yeni?1:0)||b.W.filter(w=>w.lvl==='red').length-a.W.filter(w=>w.lvl==='red').length);
  const nr=x=>x.L.reduce((s,y)=>s+y.N.filter(n=>n.lvl==='red').length,0),ng=x=>x.L.reduce((s,y)=>s+y.N.filter(n=>n.lvl==='good').length,0);
  ['levha','hisse','sermaye','mlevha'].forEach(k=>O[k].sort((a,b)=>nr(b)-nr(a)||ng(b)-ng(a)));return O}
/* Tek föyü yeniden değerlendir (Kaçan işlemlerinden sonra bütün portföyü taramamak için) */
function yzPatchOne(i){i=+i;const C=YZ.cache;if(!C||YZ.job){YZ.cache=null;return}const O=C.O;const d=(S.debtors||[]).find(x=>x.i===i);const R=S.research.get(i);if(!d||!R){YZ.cache=null;return}
  ['anom','capraz','sicak','tahsil','kacan','kept','levha','hisse','sermaye','mlevha'].forEach(k=>{O[k]=O[k].filter(x=>x.d.i!==i)});
  if(YZ._lk)YZ._lk.delete(R);const T=yzEmptyO(0);yzScanOne(T,d,R,Date.now());['anom','capraz','sicak','tahsil','kacan','kept','levha','hisse','sermaye','mlevha'].forEach(k=>O[k].push(...T[k]));
  yzSortO(O);C.key=yzKey()}
/* Senkron tarama (eski çağrılar için); ekran için yzScanAsync kullanılır */
function yzScan(){const key=yzKey();if(YZ.cache&&YZ.cache.key===key)return YZ.cache.O;const t0=Date.now();YZ._lk=new WeakMap();
  const debs=yzDebs();const now=Date.now();const O=yzEmptyO(debs.length);debs.forEach(({d,R})=>yzScanOne(O,d,R,now));yzSortO(O);
  O.ms=Date.now()-t0;YZ.cache={key,O};YZ.job=null;return O}
/* Parça parça tarama: her ~12 ms'de bir ekrana nefes aldırır, böylece uygulama donmaz. İlk parça hemen çalışır (küçük portföy anında biter). */
function yzScanAsync(){const key=yzKey();if(YZ.cache&&YZ.cache.key===key)return YZ.cache.O;
  if(YZ.job&&YZ.job.key===key)return null;
  const debs=yzDebs();const job={key,debs,i:0,O:yzEmptyO(debs.length),now:Date.now(),t0:Date.now()};YZ.job=job;YZ._lk=new WeakMap();
  const step=first=>{if(YZ.job!==job)return;const lim=performance.now()+12;while(job.i<job.debs.length&&performance.now()<lim){const {d,R}=job.debs[job.i++];yzScanOne(job.O,d,R,job.now)}
    if(job.i<job.debs.length){yzProg(job);setTimeout(()=>step(false),0);return}
    yzSortO(job.O);job.O.ms=Date.now()-job.t0;YZ.cache={key,O:job.O};YZ.job=null;if(!first)yzRefresh();return true};
  if(step(true)===true)return YZ.cache.O;return null}
function yzProg(job){const el=document.querySelector('#mbOv .yz-prog b,#yzScreen .yz-prog b');if(el){const pc=Math.round(job.i/Math.max(1,job.debs.length)*100);el.style.width=pc+'%';const s=el.parentNode.parentNode.querySelector('small');if(s)s.textContent=job.i+' / '+job.debs.length+' föy tarandı'}}
/* ---------- görünüm ---------- */
const YZ_ICON=`<svg class="yz-wave" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="8" width="2.4" height="8" rx="1.2"/><rect x="8.6" y="5" width="2.4" height="14" rx="1.2"/><rect x="13.2" y="7" width="2.4" height="10" rx="1.2"/><rect x="17.8" y="9.5" width="2.4" height="5" rx="1.2"/></svg>`;
function yzAct(i,extra){return `<div class="yz-ac"><button type="button" data-yz="go" data-i="${i}"${extra?' data-t="'+extra+'"':''}>Föyü aç</button><button type="button" class="ai" data-yz="ai" data-i="${i}">✦ YZ yorumu</button></div>`}
/* Dosya durumu madalyonu (M3 · kapsül + nabız): yalnız gösterir, durumu değiştirmez */
const YZ_DUR={'':['s0','BAŞLANMADI'],devam:['s1','DEVAM'],hacze:['s2','HACZE'],aciz:['s3','ACİZ'],tamam:['s4','TALİMAT']};
function yzDurHTML(i){const R=S.research.get(+i);const v=(R&&R.durum)||'';const m=YZ_DUR[v]||YZ_DUR[''];let t='';try{t=DURUM_TXT[v]||'Başlanmadı'}catch(e){}return `<span class="yz-dm ${m[0]}" data-dur="${v||'yok'}" title="Dosya durumu: ${yzE(t)}" aria-label="Dosya durumu: ${yzE(t)}"><b></b>${m[1]}</span>`}
function yzCard(cls,head,tag,body,i,extra){return `<article class="yz-cd ${cls}"><h4>${yzDurHTML(i)}<span>${head}</span>${tag?`<em>${tag}</em>`:''}</h4>${body}${yzAct(i,extra)}</article>`}
const yzNm=x=>yzE(x.d.ad||x.d.m||'Föy');
function yzLimit(k,L){const n=YZ.more[k]?L.length:25;return {S:L.slice(0,n),rest:L.length-n}}
function yzMore(k,rest){return rest>0?`<button type="button" class="yz-more" data-yz="more" data-k="${k}">+${rest} föy daha</button>`:''}
function yzEmpty(t){return `<p class="yz-empty">${t}</p>`}
function yzAnomHTML(O){const {S:L,rest}=yzLimit('anom',O.anom);
  const head=`<p class="yz-lead">Takip tarihinden <b>sonra</b> olan ortaklıktan ayrılma, hisse devri, görev sona ermesi, terkin, tasfiye ve adres değişiklikleri.${O.noRef?` <span>${O.noRef} föyde takip tarihi bilinmiyor; bunlar taranamadı.</span>`:''}</p>`;
  if(!L.length)return head+yzEmpty('Takipten sonra şüpheli bir değişiklik bulunmadı.');
  return head+L.map(x=>{const r=x.L.some(l=>l.lvl==='red');return yzCard(r?'r':'w',yzNm(x),r?'YÜKSEK':'ORTA',
    x.L.slice(0,3).map(l=>`<p><b>${yzE(l.ti)}</b> · ${yzE(l.sub)}<br><small>${yzE(yzD(l.t))} · ${yzE(l.src)}${l.note?' · '+yzE(l.note):''}</small></p>`).join('')+(x.L.length>3?`<p class="yz-sm">+${x.L.length-3} olay daha</p>`:'')+
    `<div class="yz-tl"><span>takip ${yzE(yzD(x.ref.t))}</span><i></i><s>${yzE(yzD(x.L[0].t))}</s></div>`,x.d.i,'zaman')}).join('')+yzMore('anom',rest)}
function yzCrossHTML(O){const {S:L,rest}=yzLimit('capraz',O.capraz);
  const head=`<p class="yz-lead">SGK yetkili, MERSİS ve Ticaret Sicil Gazetesi’nden <b>en az ikisi</b> aynı ortaklığı/yetkiyi gösteriyor. E-vergi levhasında beyan olanlara haciz brifingi yazılır.</p>`;
  if(!L.length)return head+yzEmpty('İki ya da üç kaynakta teyit edilen ortaklık bulunamadı.');
  return head+L.map(x=>{const b=x.L[0];const lv=x.L.some(y=>y.lv.length);
    return yzCard(lv?'t':b.n===3?'g':'w',yzNm(x),lv?'BRİFİNG':b.n+'/3 TEYİT',x.L.slice(0,3).map((y,k)=>`<p><b>${yzE(y.c.unvan||'Şirket')}</b> · ${yzE(yzPName(y.p))}</p><div class="yz-chk"><span class="${y.sgk?'y':''}">SGK ${y.sgk?'✓':'–'}</span><span class="${y.mer?'y':''}">MERSİS ${y.mer?'✓':'–'}</span><span class="${y.tsg?'y':''}">TSG ${y.tsg?'✓':'–'}</span>${y.uyap?'<span class="y">UYAP ✓</span>':''}${y.lv.length?`<span class="y">Levha ${y.lv.length} yıl</span>`:''}</div>${y.lv.length||y.conflict?`<button type="button" class="yz-br" data-yz="brief" data-i="${x.d.i}" data-k="${k}">Brifingi oku ›</button>`:''}`).join(''),x.d.i,'sirket')}).join('')+yzMore('capraz',rest)}
function yzHotHTML(O){const {S:L,rest}=yzLimit('sicak',O.sicak);const tsgN=MS.tsg?MS.tsg.docs:0;
  const head=`<p class="yz-lead">Son ${YZ_HOT} günde Ticaret Sicil Gazetesi’nde borçlunun ya da föydeki bir kişinin adının geçtiği ilanlar, ve kaydedilen Google sonuçlarında “ihale” geçen şirketler. <span>${MS.tsg?tsgN+' okunmuş gazete tarandı':'Gazeteler okunuyor…'}</span></p>${L.length?'<button type="button" class="yz-seen" data-yz="seen">Hepsini görüldü say</button>':''}`;
  if(!L.length)return head+yzEmpty('Yeni ilan ya da ihale sinyali yok.');
  return head+L.map(x=>{const ts=x.L.filter(y=>y.k==='tsg'),ih=x.L.filter(y=>y.k==='ihale');const yeni=ts.some(y=>y.yeni);
    return yzCard(ts.length?'p':'t',(yeni?'<i class="yz-new">YENİ</i> ':'')+yzNm(x),ts.length?'HEMEN':'İHALE',
      ts.slice(0,3).map(y=>`<p><b>${yzE(yzD(y.t))}</b> · ${yzE(y.un)} · ${yzE(String(y.tur))}<br><small>${yzE(y.who)}${y.rol?' ('+yzE(y.rol)+')':''} ilanda geçiyor${y.gs?' · sayı '+yzE(y.gs):''}${y.konu?' · '+yzE(String(y.konu).slice(0,80)):''}</small></p>`).join('')+
      ih.slice(0,2).map(y=>`<p><b>İhale izi</b> · ${yzE(y.un)}<br><small>${yzE(String(y.ttl).slice(0,100))}</small></p><p class="yz-sm">Alacak / hakediş haczi düşünülebilir.</p>`).join(''),x.d.i,ts.length?'tsg':'')}).join('')+yzMore('sicak',rest)}
function yzTahHTML(O){const L0=O.tahsil;const hi=L0.filter(x=>x.a.sc>=70).length,md=L0.filter(x=>x.a.sc>=45&&x.a.sc<70).length,tek=L0.filter(x=>x.tek).length;
  const L1=YZ.tekOnly?L0.filter(x=>x.tek):L0;const {S:L,rest}=yzLimit('tahsil',L1);
  const head=`<div class="yz-sum"><div><b class="g">${hi}</b><small>yüksek şans</small></div><div><b class="w">${md}</b><small>orta</small></div><button type="button" data-yz="tek" class="${YZ.tekOnly?'on':''}"><b class="v">${tek}</b><small>tek adım kaldı</small></button></div>`;
  if(!L.length)return head+yzEmpty('Değerlendirilecek föy yok.');
  return head+L.map(x=>{const a=x.a;const c=a.sc>=70?'g':a.sc>=45?'w':'t';const st=(a.steps||[])[0]||'';
    return `<article class="yz-cd ${c}"><div class="yz-fl"><span class="yz-ring" style="--v:${a.sc}"><b>${a.sc}</b></span><div><h4>${yzDurHTML(x.d.i)}<span>${yzNm(x)}</span>${x.tek?'<em>TEK ADIM</em>':''}</h4><p>${yzE((a.why||[]).join(' · ')||'belirgin bulgu yok')}</p>${st?`<p><b>Öneri:</b> ${yzE(String(st).slice(0,160))}</p>`:''}${(a.flags||[])[0]?`<p class="yz-sm">⚠ ${yzE(a.flags[0].x)}</p>`:''}</div></div>${yzAct(x.d.i)}</article>`}).join('')+yzMore('tahsil',rest)}
/* “Geri al” şeridi kullanıcı isteğiyle gizlendi (kayıtlar ve yzUndo yerinde). */
function yzUndoHTML(){return '';const U=YZ.undo.filter(u=>u.pid===S.pid);if(!U.length)return '';
  return `<div class="yz-und">${U.slice(-3).reverse().map(u=>`<p><b>${yzE(u.ad)}</b> · ${yzE(u.txt)}<button type="button" data-yz="undo" data-u="${u.id}">Geri al</button></p>`).join('')}</div>`}
function yzMissHTML(O){const {S:L,rest}=yzLimit('kacan',O.kacan);
  const head=`<p class="yz-lead">Aciz dosyalarda “Genel değerlendirme” yazısı okunur; geçen şirket/kişi ve yapılmamış sorgular dosya dosya listelenir. Aciz işaretlendikten sonra yeni olumlu sonuç girilen dosya en üste çıkar. <b>Durumu değiştir</b> ve <b>Acizde kalsın</b> ikinci onay ister.</p>${yzUndoHTML()}`;
  const kept=O.kept.length?`<button type="button" class="yz-seen yz-kt" data-yz="kept">${YZ.showKept?'Gizle':'Göster'} · “acizde kalsın” denen ${O.kept.length} föy</button>`:'';
  const card=(x,k)=>{const a=yzCard(k?'g':x.yeni?'w':'r',(x.yeni&&!k?'<i class="yz-new">YENİ</i> ':'')+yzNm(x),k?'GÖRÜLDÜ':x.yeni?'YENİDEN':'BAK',
    x.W.slice(0,6).map(w=>`<p class="lv-${w.lvl}">${yzE(w.x)}</p>`).join('')+(x.W.length>6?`<p class="yz-sm">+${x.W.length-6} not daha</p>`:'')+(k?`<p class="yz-sm">Acizde kalsın: ${yzE((x.R.yzOk.kacan.who||'')+' · '+yzD(x.R.yzOk.kacan.t))} · yeni bilgi girilirse listeye geri döner.</p>`:''),x.d.i,'degerlendirme');
    const ex=k?`<button type="button" data-yz="unkeep" data-i="${x.d.i}">Listeye geri al</button>`:`<button type="button" class="dur" data-yz="dur" data-i="${x.d.i}">Durumu değiştir</button><button type="button" class="keep" data-yz="keep" data-i="${x.d.i}">Acizde kalsın</button>`;
    return a.replace('<div class="yz-ac">','<div class="yz-ac">'+ex)};
  const body=L.length?L.map(x=>card(x,false)).join('')+yzMore('kacan',rest):yzEmpty('Aciz dosyalarda gözden kaçan bir şey bulunmadı.');
  return head+body+kept+(YZ.showKept?O.kept.map(x=>card(x,true)).join(''):'')}

/* yeni araçların görünümü */
function yzNotes(N){return N.map(n=>`<p class="lv-${n.lvl}">${yzE(n.x)}</p>`).join('')}
function yzToolHTML(k,O,lead,emptyTxt,row,tag){const {S:L,rest}=yzLimit(k,O[k]);const head=`<p class="yz-lead">${lead}</p>`;
  if(!L.length)return head+yzEmpty(emptyTxt);
  return head+L.map(x=>{const r=x.L.some(y=>y.N.some(n=>n.lvl==='red')),g=x.L.some(y=>y.N.some(n=>n.lvl==='good'));
    return yzCard(r?'r':g?'g':'t',yzNm(x),r?'DİKKAT':g?tag:'BİLGİ',x.L.slice(0,4).map(row).join('<hr class="yz-hr">')+(x.L.length>4?`<p class="yz-sm">+${x.L.length-4} kayıt daha</p>`:''),x.d.i,'sirket')}).join('')+yzMore(k,rest)}
function yzSpark(V){const M=V.filter(v=>v.m!=null);if(M.length<2)return '';const mx=Math.max(...M.map(v=>v.m))||1;
  return `<div class="yz-bars">${M.slice(-6).map(v=>`<span style="--h:${Math.max(6,Math.round(v.m/mx*100))}%"><i></i><small>${v.yil}</small></span>`).join('')}</div>`}
const yzLevhaHTML=O=>yzToolHTML('levha',O,'E-vergi levhalarındaki <b>beyan edilen matrah</b> yıllara göre okunur: takipten sonra düşüş, yüksek gelir, eski levha ve GİB ile çelişki.','Levhası girilmiş kişi ya da şirket yok.',
  y=>`<p><b>${yzE(y.e.unvan||y.e.ad||'Kayıt')}</b> · ${y.V.map(v=>v.yil).join(', ')}</p>${yzSpark(y.V)}${yzNotes(y.N)}`,'GELİR');
const yzHisseHTML=O=>yzToolHTML('hisse',O,'UYAP’ta <b>aktif hisse haczi</b> olan şirketler: şirketin durumu, levhası ve haczin konduğu tarihten sonraki gazete ilanları (pay devri, tasfiye, sermaye).','Aktif hisse haczi olan şirket bulunamadı.',
  y=>`<p><b>${yzE(y.c.unvan||'Şirket')}</b> · ${y.ak.map(u=>yzE((u.gorev||'ortak')+(u.bas?' · '+u.bas:''))).join('; ')}</p>${yzNotes(y.N)}`,'HACİZ');
const yzSermayeHTML=O=>yzToolHTML('sermaye',O,'Ticaret Sicil Gazetesi’nde borçlu ya da föydeki bir kişinin geçtiği şirketlerde <b>sermaye artırımı</b>. Takip tarihinden sonraki artırımlar öne çıkar. <span>Yalnız okunmuş gazeteler taranır.</span>','Borçluyla ilişkili sermaye değişikliği bulunamadı.',
  y=>`<p><b>${yzE(y.c.unvan||'Şirket')}</b> · ${yzE(yzPName(y.p))}</p>${yzNotes(y.N)}`,'ORTAKLIK');
const yzMlevhaHTML=O=>yzToolHTML('mlevha',O,'<b>MERSİS’i sorgulanmış ve e-vergi levhası çıkmış</b> şirketler: MERSİS durumu ile levha yılı, yetkililer, adres ve haciz uygunluğu.','MERSİS ve levhası birlikte olan şirket yok.',
  y=>`<p><b>${yzE(y.c.unvan||'Şirket')}</b>${y.dur?' · '+yzE(y.dur):''}</p><div class="yz-chk"><span class="y">MERSİS ✓</span><span class="y">Levha ${y.lv.length} yıl</span><span class="${String(y.c.adres||'').trim()?'y':''}">Adres ${String(y.c.adres||'').trim()?'✓':'–'}</span>${y.ok?'<span class="y">Hacze uygun</span>':''}</div>${yzNotes(y.N)}`,'UYGUN');

function yzProgHTML(stale){const j=YZ.job;const n=j?j.debs.length:0,i=j?j.i:0;return `<div class="yz-prog"><span><b style="width:${Math.round(i/Math.max(1,n)*100)}%"></b></span><small>${i} / ${n} föy tarandı</small>${stale?'<em>Önceki sonuçlar gösteriliyor · güncelleniyor</em>':''}</div>`}
function yzBodyHTML(){let O=yzScanAsync();let pre='';if(!O){const st=YZ.cache&&String(YZ.cache.key).split('|')[0]===String(S.pid)?YZ.cache.O:null;pre=yzProgHTML(!!st);if(!st)return pre;O=st}
  return pre+yzBodyHTML2(O)}
function yzBodyHTML2(O){const n={anom:O.anom.length,capraz:O.capraz.length,sicak:O.sicak.length,tahsil:O.tahsil.filter(x=>x.a.sc>=70).length,kacan:O.kacan.length,levha:O.levha.length,hisse:O.hisse.length,sermaye:O.sermaye.length,mlevha:O.mlevha.length};
  const tabs=`<div class="yz-tabs" role="tablist">${YZ_T.map(([k,l])=>`<button type="button" role="tab" aria-selected="${YZ.tab===k}" class="${YZ.tab===k?'on':''}" data-yz="tab" data-k="${k}">${l}${n[k]?`<b>${n[k]}</b>`:''}</button>`).join('')}</div>`;
  const body=YZ.tab==='anom'?yzAnomHTML(O):YZ.tab==='capraz'?yzCrossHTML(O):YZ.tab==='sicak'?yzHotHTML(O):YZ.tab==='tahsil'?yzTahHTML(O):YZ.tab==='levha'?yzLevhaHTML(O):YZ.tab==='hisse'?yzHisseHTML(O):YZ.tab==='sermaye'?yzSermayeHTML(O):YZ.tab==='mlevha'?yzMlevhaHTML(O):yzMissHTML(O);
  return tabs+`<div class="yz-list">${body}</div>`}
function yzHTML(){const n=yzDebs().length;
  return `<div class="yz-wrap"><header class="yz-hd"><span class="yz-logo">${YZ_ICON}</span><div><h2>Yapay Zeka</h2><small>${n} föy tarandı · kayıtlar değiştirilmez</small></div></header>
  ${n?`<div id="yzBody">${yzBodyHTML()}</div>`:'<p class="yz-empty">Önce bir portföy açın.</p>'}</div>`}
function yzHost(){if(typeof MB!=='undefined'&&MB.ov==='yz'){const o=document.getElementById('mbOv');if(o&&!o.hidden)return {box:o,sc:o}}
  const d=document.getElementById('yzScreen');if(d&&!d.hidden&&S.screen==='yz')return {box:d,sc:d};return null}
function yzRefresh(){const h=yzHost();if(!h)return;const b=h.box.querySelector('#yzBody');if(!b){h.box.innerHTML=yzHTML();return}const st=h.sc.scrollTop;b.innerHTML=yzBodyHTML();h.sc.scrollTop=st}
/* masaüstü: sol menüde Aşamalar ile İçe Aktarma arasında "Yapay Zeka" ekranı */
function yzDeskRender(){const el=document.getElementById('yzScreen');if(!el)return;YZ.more={};YZ.tab='kacan';el.innerHTML=yzHTML();el.scrollTop=0;
  try{if(S.pid&&(!MS.tsg||MS.tsg.pid!==S.pid))msTsgLoad()}catch(e){}}
function yzGo(i,t){if(typeof MB!=='undefined'&&MB.ov==='yz'){try{msGo(i,t||'')}catch(x){}return}
  try{msSheetClose()}catch(x){}i=+i;const tab=({sirket:'sirket',tsg:'tsg',degerlendirme:'degerlendirme'})[t]||'';
  const fin=()=>{try{select(i);if(tab){S.tab=tab;renderCard(true)}}catch(x){console.warn('yzGo',x)}};
  if(document.body.classList.contains('hx-on')&&typeof hxOpenEmbed==='function'){Promise.resolve(hxOpenEmbed('dosyalar')).then(fin)}else{showScreen('dosyalar');fin()}}
/* Kaçan · ikinci onay */
function yzDurSheet(i){i=+i;const R=getR(i),d=(S.debtors||[]).find(x=>x.i===i);if(!R||!d)return;
  const V=[['devam','Devam ediyor'],['hacze','Hacze çıkılabilir'],['tamam','Haciz Talimatı Alınanlar'],['','Başlanmadı']];
  msSheet(`<h3 style="--c:#F5B84B">Durumu değiştir · 1/2</h3><p class="ms-sub">${yzE(d.ad||'Föy')} şu an <b>${yzE(DURUM_TXT[R.durum||'']||'Başlanmadı')}</b>. Yeni durumu seçin; bir sonraki adımda onay istenir. Föydeki bilgiler silinmez.</p><div class="yz-dl">${V.map(([v,l])=>`<button type="button" data-yz="dur2" data-i="${i}" data-v="${v}">${yzE(l)}</button>`).join('')}</div>`)}
function yzDurConfirm(i,v){i=+i;const R=getR(i),d=(S.debtors||[]).find(x=>x.i===i);if(!R||!d)return;
  msSheet(`<h3 style="--c:#FF5C7A">İkinci onay · 2/2</h3><p class="ms-sub"><b>${yzE(d.ad||'Föy')}</b><br>${yzE(DURUM_TXT[R.durum||'']||'Başlanmadı')} → <b>${yzE(DURUM_TXT[v]||'Başlanmadı')}</b></p><p class="ms-sub">Değişiklik föy günlüğüne yazılır ve “Geri al” ile eski haline döner.</p><div class="yz-ac"><button type="button" class="ok" data-yz="durok" data-i="${i}" data-v="${v}">Evet, değiştir</button><button type="button" data-yz="no">Vazgeç</button></div>`)}
function yzUndoPush(R,d,txt,back){const id=Date.now()+'_'+Math.random().toString(36).slice(2,6);YZ.undo.push({id,pid:S.pid,i:d.i,ad:d.ad||'Föy',txt,back});if(YZ.undo.length>20)YZ.undo.shift();return id}
function yzDurApply(i,v){i=+i;const R=getR(i),d=(S.debtors||[]).find(x=>x.i===i);if(!R||!d)return;
  const old={durum:R.durum||'',sonuc:R.sonuc,durumMan:R.durumMan};
  slSetDurum(i,v,'YZ › Gözden kaçan · 2. onay');
  yzUndoPush(R,d,(DURUM_TXT[old.durum]||'Başlanmadı')+' → '+(DURUM_TXT[v]||'Başlanmadı'),()=>{const X=getR(i);if(!X)return;X.durum=old.durum;X.sonuc=old.sonuc;X.durumMan=old.durumMan;logAct(X,'Durum geri alındı: '+(DURUM_TXT[old.durum]||'Başlanmadı')+' (YZ)');touch(X,true)});
  msSheetClose();yzPatchOne(i);yzRefresh();toast('Durum değişti · “Geri al” Kaçan sekmesinin üstünde.');try{if(typeof renderList==='function')renderList()}catch(e){}}
function yzKeepSheet(i){i=+i;const d=(S.debtors||[]).find(x=>x.i===i);if(!d)return;
  msSheet(`<h3 style="--c:#00E5A0">Acizde kalsın · ikinci onay</h3><p class="ms-sub"><b>${yzE(d.ad||'Föy')}</b> aciz olarak kalır ve bu föy <b>yeni bir bilgi girilene kadar</b> Gözden kaçan listesinde gösterilmez. Durum ve kayıtlar değişmez.</p><div class="yz-ac"><button type="button" class="ok" data-yz="keepok" data-i="${i}">Evet, acizde kalsın</button><button type="button" data-yz="no">Vazgeç</button></div>`)}
function yzKeepApply(i){i=+i;const R=getR(i),d=(S.debtors||[]).find(x=>x.i===i);if(!R||!d)return;const prev=R.yzOk&&R.yzOk.kacan?Object.assign({},R.yzOk.kacan):null;
  R.yzOk=Object.assign({},R.yzOk,{kacan:{sig:yzSig(R),t:Date.now(),who:getArastiran()}});logAct(R,'YZ: Acizde kalsın (görüldü, 2. onay)');touch(R,true);
  yzUndoPush(R,d,'Acizde kalsın',()=>{const X=getR(i);if(!X)return;X.yzOk=Object.assign({},X.yzOk,{kacan:prev});logAct(X,'YZ: “Acizde kalsın” geri alındı');touch(X,true)});
  msSheetClose();yzPatchOne(i);yzRefresh();toast('Föy “acizde kalsın” olarak işaretlendi · geri alınabilir.')}
function yzUnkeep(i){i=+i;const R=getR(i);if(!R||!R.yzOk)return;const prev=R.yzOk.kacan;R.yzOk=Object.assign({},R.yzOk,{kacan:Object.assign({},prev,{sig:'geri:'+Date.now()})});logAct(R,'YZ: Gözden kaçan listesine geri alındı');touch(R,true);yzPatchOne(i);yzRefresh()}
function yzUndo(id){const k=YZ.undo.findIndex(u=>u.id===id);if(k<0)return;const u=YZ.undo[k];try{u.back()}catch(e){console.warn(e)}YZ.undo.splice(k,1);yzPatchOne(u.i);yzRefresh();toast('Geri alındı.');try{if(typeof renderList==='function')renderList()}catch(e){}}
function yzOpen(){const ov=document.getElementById('mbOv');if(!ov)return;try{if(MB.ov&&MB.ov!=='yz')mbClose()}catch(e){}MB.ov='yz';ov.dataset.k='yz';YZ.more={};YZ.tab='kacan';ov.innerHTML=yzHTML();ov.hidden=false;ov.scrollTop=0;document.body.classList.add('mb-ov-on');try{mbSync()}catch(e){}
  try{if(S.pid&&(!MS.tsg||MS.tsg.pid!==S.pid))msTsgLoad()}catch(e){}}

/* ---------- M2 · Claude yorumu (yalnız düğmeye basınca, o föy için) ---------- */
function yzSummary(d,R){const L=[];const tl=x=>String(x||'').replace(/\b\d{10,11}\b/g,'[no]');
  L.push(`Föy: ${tl(d.ad||'')} · durum: ${R.durum||'başlanmadı'}${d.toplam?' · toplam alacak: '+d.toplam:''}`);
  let ref={};try{ref=zcRef(R,d.i)}catch(e){}if(ref.t)L.push('Takip tarihi: '+yzD(ref.t));
  (R.persons||[]).slice(0,12).forEach(p=>{const lv=yzLevhaYil(p);L.push(`Kişi: ${tl(p.ad)} (${p.rol||''}${p.yakinlik?' / '+p.yakinlik:''}) · GİB: ${yzGib(p)||yzSrcS(p,'gib')||'sorgulanmadı'} · SGK yetkili: ${yzSrcS(p,'sgkyet')||'sorgulanmadı'}${(p.sgkYet||[]).length?' ('+p.sgkYet.map(r=>tl(r.unvan)).slice(0,4).join('; ')+')':''}${lv.length?' · levha: '+lv.map(y=>y.yil+(y.matrah?' '+y.matrah:'')).join(', '):''}${p.adres?' · ev adresi var':''}`)});
  (R.companies||[]).slice(0,12).forEach(c=>{const lv=yzLevhaYil(c);L.push(`Şirket: ${tl(c.unvan)} · ilişki: ${c.iliski||''} · durum: ${c.durum||''} · GİB: ${yzGib(c)||'?'} · MERSİS: ${yzSrcS(c,'mersis')||'bakılmadı'} · TSG: ${yzSrcS(c,'tsg')||'bakılmadı'}${(c.uyap||[]).length?' · UYAP ortaklık: '+c.uyap.map(u=>(u.gorev||'ortak')+(u.bit?' (çıkış '+u.bit+')':'')).join('; '):''}${lv.length?' · levha: '+lv.map(y=>y.yil+(y.matrah?' '+y.matrah:'')).join(', '):''}${c.adres?' · adres var':' · adres yok'}`)});
  try{const a=yzAnom(d,R);a.L.slice(0,6).forEach(l=>L.push(`Takip sonrası olay: ${l.ti} · ${tl(l.sub)} · ${yzD(l.t)} · ${l.src}`))}catch(e){}
  try{const a=analyzeFile(R,d);L.push(`Kural skoru: ${a.sc}/100 (${(a.why||[]).join(', ')})`);(a.flags||[]).slice(0,4).forEach(f=>L.push('Uyarı: '+tl(f.x)))}catch(e){}
  if(R.degerlendirme)L.push('Genel değerlendirme notu: '+tl(String(R.degerlendirme).slice(0,1500)));
  return L.join('\n')}
async function yzAI(i){i=+i;const d=(S.debtors||[]).find(x=>x.i===i);const R=S.research.get(i);if(!d||!R)return;
  const show=(txt,busy)=>msSheet(`<h3 style="--c:#22D3EE">✦ YZ yorumu</h3><p class="ms-sub">${yzE(d.ad||'Föy')} · Claude tarafından, yalnız bu föyün özetine göre. Kayıtlara yazılmaz; hukuki karar sizindir.</p><div class="yz-ai${busy?' busy':''}">${yzE(txt||'')}</div>${busy?'':'<div class="yz-ac"><button type="button" data-yz="copy">Kopyala</button><button type="button" data-yz="go" data-i="'+i+'">Föyü aç</button></div>'}`);
  if(YZ.ai[i]){show(YZ.ai[i],false);return}
  if(YZ.aiBusy)return;YZ.aiBusy=i;show('Düşünüyor…',true);
  let sm=null;try{sm=(window.claude&&typeof claude.use==='function')?await claude.use('sample'):null}catch(e){}
  if(!sm){YZ.aiBusy=null;show('YZ yorumu bu görünümde kullanılamıyor. Kurallarla yapılan yorumlar ekranda kalmaya devam eder.',false);return}
  const prompt=`Sen Türk icra hukukunda deneyimli bir alacak tahsilat uzmanısın. Aşağıda bir icra föyünün özeti var (kişi ve şirket sorgu sonuçları).
Yalnız verilen bilgilere dayan; bilgi yoksa "bilgi yok" de, uydurma. Türkçe, kısa ve madde madde yaz:
1) Tahsilat şansı (yüksek / orta / düşük) ve tek cümle gerekçe
2) Dikkat çeken / şüpheli durumlar (takip sonrası devir, ortaklıktan ayrılma, kaynak çelişkisi vb.)
3) Yapılacak en fazla 4 somut adım (hangi haciz türü, hangi sorgu)
4) Eksik kalan sorgular

FÖY ÖZETİ:
${yzSummary(d,R)}`;
  try{const r=await sm(prompt,{modelTier:'default',onText:({text})=>{const b=document.querySelector('#msSheet .yz-ai');if(b)b.textContent=text}});YZ.ai[i]=r.text||'';show(YZ.ai[i],false)}
  catch(e){const c=e&&e.code;show(c==='not_granted'?'YZ yorumu için izin verilmedi.':c==='rate_limited'?'Şu an çok fazla istek var; biraz sonra tekrar deneyin.':'YZ yorumu alınamadı'+(e&&e.message?': '+e.message:'.'),false)}
  finally{YZ.aiBusy=null}}

function yzBriefSheet(i,k){const x=(YZ.cache&&YZ.cache.O.capraz||[]).find(z=>z.d.i===+i);if(!x)return;const y=x.L[+k];if(!y)return;
  msSheet(`<h3 style="--c:#2DD4D4">Haciz brifingi</h3><p class="ms-sub">${yzE(x.d.ad||'')} · ${yzE(y.c.unvan||'')}</p><ul class="yz-bl">${yzBrief(y).map(s=>`<li>${yzE(s)}</li>`).join('')}</ul><div class="yz-ac"><button type="button" data-yz="go" data-i="${x.d.i}" data-t="sirket">Föyü aç</button><button type="button" class="ai" data-yz="ai" data-i="${x.d.i}">✦ YZ yorumu</button></div>`)}

/* ---------- alt menü: Pano → YZ ---------- */
function yzNav(){const nav=document.getElementById('mbNav');if(!nav)return;const b=nav.querySelector('[data-mb-go="pano"]');if(!b){yzNavOrder();return}
  b.dataset.mbGo='yz';b.classList.add('yz-nb');b.setAttribute('aria-label','Yapay Zeka');b.innerHTML=`<span class="yz-ic">${YZ_ICON}</span><span class="mb-nl">YZ</span>`;yzNavOrder()}
function yzNavOrder(){const nav=document.getElementById('mbNav');if(!nav)return;const sh=nav.querySelector('[data-mb-go="saha"].mb-nb-saha');if(sh){sh.classList.remove('mb-nb-saha');sh.innerHTML=mbI('saha',24)+'<span class="mb-nl">Saha</span>'}const y=nav.querySelector('[data-mb-go="yz"]'),s=nav.querySelector('[data-mb-go="saha"]');if(y&&s&&y.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_PRECEDING)nav.insertBefore(y,s)}
if(typeof mbBuild==='function'){const _b=mbBuild;mbBuild=function(){const r=_b.apply(this,arguments);try{yzNav()}catch(e){}return r}}
try{yzNav()}catch(e){}
if(typeof mbGo==='function'){const _g=mbGo;mbGo=function(t){if(t==='yz'){yzOpen();return}return _g.apply(this,arguments)}}
if(typeof mbOpen==='function'){const _o=mbOpen;mbOpen=function(k){if(k==='yz'){yzOpen();return}return _o.apply(this,arguments)}}
if(typeof msRefresh==='function'){const _r=msRefresh;msRefresh=function(){const x=_r.apply(this,arguments);try{if(((typeof MB!=='undefined'&&MB.ov==='yz')||S.screen==='yz')&&(!YZ.cache||YZ.cache.key!==yzKey())&&!YZ.job)yzRefresh()}catch(e){}return x}}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-yz]');if(!b)return;if(!b.closest('#mbOv')&&!b.closest('#msSheet')&&!b.closest('#yzScreen'))return;e.preventDefault();e.stopPropagation();const a=b.dataset.yz;
  if(a==='tab'){YZ.tab=b.dataset.k;yzRefresh();const h=yzHost();if(h)h.sc.scrollTop=0;return}
  if(a==='more'){YZ.more[b.dataset.k]=1;yzRefresh();return}
  if(a==='tek'){YZ.tekOnly=!YZ.tekOnly;yzRefresh();return}
  if(a==='seen'){yzSetSeen();yzRefresh();return}
  if(a==='go'){yzGo(b.dataset.i,b.dataset.t||'');return}
  if(a==='dur'){yzDurSheet(b.dataset.i);return}
  if(a==='dur2'){yzDurConfirm(b.dataset.i,b.dataset.v||'');return}
  if(a==='durok'){yzDurApply(b.dataset.i,b.dataset.v||'');return}
  if(a==='keep'){yzKeepSheet(b.dataset.i);return}
  if(a==='keepok'){yzKeepApply(b.dataset.i);return}
  if(a==='unkeep'){yzUnkeep(b.dataset.i);return}
  if(a==='undo'){yzUndo(b.dataset.u);return}
  if(a==='kept'){YZ.showKept=!YZ.showKept;yzRefresh();return}
  if(a==='no'){msSheetClose();return}
  if(a==='ai'){yzAI(b.dataset.i);return}
  if(a==='brief'){yzBriefSheet(b.dataset.i,b.dataset.k);return}
  if(a==='copy'){const t=(document.querySelector('#msSheet .yz-ai')||{}).textContent||'';try{navigator.clipboard.writeText(t);toast('Kopyalandı.')}catch(x){}return}},true);

(function(){const st=document.createElement('style');st.id='yzCss';st.textContent=`
#mbNav .yz-nb{color:#CFF7FF}#mbNav .yz-nb .yz-ic{display:grid;place-items:center;width:60px;height:60px;margin-top:-30px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#1A2540,#0B0F1A 70%);color:#22D3EE;box-shadow:0 0 0 2.5px #22D3EE inset,0 0 18px rgba(34,211,238,.45),0 6px 18px rgba(0,0,0,.55);transition:box-shadow .3s}
#mbNav .yz-nb .yz-ic .yz-wave{width:32px;height:32px}#mbNav .yz-nb .mb-nl{margin-top:-2px;font-weight:800}
#mbNav .yz-wave rect{fill:currentColor;transform-box:fill-box;transform-origin:center;animation:yzW 1.1s ease-in-out infinite}
#mbNav .yz-wave rect:nth-child(2){animation-delay:.15s}#mbNav .yz-wave rect:nth-child(3){animation-delay:.3s}#mbNav .yz-wave rect:nth-child(4){animation-delay:.45s}
#mbNav .yz-nb[aria-pressed="true"]{color:#22D3EE}#mbNav .yz-nb[aria-pressed="true"] .yz-ic{background:radial-gradient(circle at 50% 40%,#173A4A,#0B1A22 70%);box-shadow:0 0 0 2.5px #22D3EE inset,0 0 30px rgba(34,211,238,.75),0 6px 18px rgba(0,0,0,.55)}
@keyframes yzW{50%{transform:scaleY(.4)}}
:is(#mbOv,#yzScreen) .yz-wrap{--ai:#A78BFA;--ai2:#22D3EE;--e:#00E5A0;--w:#F5B84B;--r:#FF5C7A;--t:#2DD4D4;--p:#FF5C9A;--mu:#8FA39A;padding:14px 14px 110px;color:#EAF2EE;font-family:Inter,system-ui,sans-serif}
:is(#mbOv,#yzScreen) .yz-hd{display:flex;align-items:center;gap:12px;margin:4px 2px 12px}:is(#mbOv,#yzScreen) .yz-hd h2{margin:0;font:700 24px Fraunces,Georgia,serif}:is(#mbOv,#yzScreen) .yz-hd small{color:var(--mu);font-size:12.5px}
:is(#mbOv,#yzScreen) .yz-logo{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#0F1420;color:var(--ai2);box-shadow:0 0 0 2px var(--ai2) inset,0 0 18px rgba(34,211,238,.45)}
:is(#mbOv,#yzScreen) .yz-logo svg{width:32px;height:32px}:is(#mbOv,#yzScreen) .yz-logo rect{fill:currentColor;transform-box:fill-box;transform-origin:center;animation:yzW 1.1s ease-in-out infinite}:is(#mbOv,#yzScreen) .yz-logo rect:nth-child(2){animation-delay:.15s}:is(#mbOv,#yzScreen) .yz-logo rect:nth-child(3){animation-delay:.3s}:is(#mbOv,#yzScreen) .yz-logo rect:nth-child(4){animation-delay:.45s}
:is(#mbOv,#yzScreen) .yz-tabs{display:flex;gap:7px;overflow-x:auto;padding:2px 2px 10px;scrollbar-width:none;position:sticky;top:0;z-index:2;background:linear-gradient(#070A0A 80%,transparent)}
:is(#mbOv,#yzScreen) .yz-tabs button{flex:none;display:flex;align-items:center;gap:6px;min-height:42px;padding:0 14px;border-radius:999px;border:1px solid #262C33;background:#0D1013;color:#B8C6C0;font:700 13.5px Inter,sans-serif;cursor:pointer;transition:.25s}
:is(#mbOv,#yzScreen) .yz-tabs button b{font-size:11px;min-width:20px;padding:1px 6px;border-radius:999px;background:#1C2228;color:#EAF2EE}
:is(#mbOv,#yzScreen) .yz-tabs button.on{background:var(--ai);border-color:var(--ai);color:#0B0618;box-shadow:0 0 14px rgba(167,139,250,.6)}:is(#mbOv,#yzScreen) .yz-tabs button.on b{background:#0B0618;color:var(--ai)}
:is(#mbOv,#yzScreen) .yz-list{display:flex;flex-direction:column;gap:10px}
:is(#mbOv,#yzScreen) .yz-lead{margin:0 2px 4px;color:#B9C7C1;font-size:13.5px;line-height:1.5}:is(#mbOv,#yzScreen) .yz-lead span{color:var(--w)}:is(#mbOv,#yzScreen) .yz-lead b{color:#fff}
:is(#mbOv,#yzScreen) .yz-empty{color:var(--mu);text-align:center;padding:30px 10px;font-size:14px}
:is(#mbOv,#yzScreen) .yz-cd{--c:var(--ai);border-radius:18px;padding:12px 12px 12px 14px;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 11%,#0D1013),#0D1013 60%);border-left:4px solid var(--c);box-shadow:-8px 0 18px -10px var(--c);animation:yzUp .45s ease-out both}
:is(#mbOv,#yzScreen) .yz-cd.r{--c:var(--r)}:is(#mbOv,#yzScreen) .yz-cd.w{--c:var(--w)}:is(#mbOv,#yzScreen) .yz-cd.g{--c:var(--e)}:is(#mbOv,#yzScreen) .yz-cd.t{--c:var(--t)}:is(#mbOv,#yzScreen) .yz-cd.p{--c:var(--p)}
:is(#mbOv,#yzScreen) .yz-cd h4{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:15px}:is(#mbOv,#yzScreen) .yz-cd h4 span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:is(#mbOv,#yzScreen) .yz-cd h4 em{flex:none;font:800 10.5px Inter,sans-serif;font-style:normal;color:var(--c);border:1px solid var(--c);border-radius:999px;padding:2px 8px;box-shadow:0 0 8px -2px var(--c)}
:is(#mbOv,#yzScreen) .yz-cd p{margin:4px 0;color:#C4D2CB;font-size:13px;line-height:1.45}:is(#mbOv,#yzScreen) .yz-cd p b{color:#fff}:is(#mbOv,#yzScreen) .yz-cd small{color:var(--mu);font-size:12px}
:is(#mbOv,#yzScreen) .yz-cd p.lv-red{color:#FFC2CC}:is(#mbOv,#yzScreen) .yz-cd p.lv-new{color:var(--ai2);font-weight:700}
:is(#mbOv,#yzScreen) .yz-sm{font-size:12px!important;color:var(--mu)!important}
:is(#mbOv,#yzScreen) .yz-tl{display:flex;align-items:center;gap:6px;margin-top:6px;font:600 11px "JetBrains Mono",ui-monospace,monospace;color:var(--mu)}:is(#mbOv,#yzScreen) .yz-tl i{flex:1;height:2px;border-radius:2px;background:linear-gradient(90deg,var(--t),var(--r))}:is(#mbOv,#yzScreen) .yz-tl s{text-decoration:none;color:var(--c)}
:is(#mbOv,#yzScreen) .yz-chk{display:flex;flex-wrap:wrap;gap:5px;margin:4px 0}:is(#mbOv,#yzScreen) .yz-chk span{font-size:11.5px;padding:2px 8px;border-radius:8px;border:1px solid #2A3238;color:#7E8C86}:is(#mbOv,#yzScreen) .yz-chk span.y{border-color:var(--e);color:var(--e);box-shadow:0 0 6px -2px var(--e)}
:is(#mbOv,#yzScreen) .yz-br{margin:2px 0 4px;padding:0;border:0;background:none;color:var(--t);font:700 13px Inter,sans-serif;cursor:pointer}
.yz-ac{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.yz-ac button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid color-mix(in srgb,var(--c,#00E5A0) 50%,transparent);background:color-mix(in srgb,var(--c,#00E5A0) 15%,transparent);color:var(--c,#00E5A0);font:700 13px Inter,sans-serif;cursor:pointer}
.yz-ac button.ai{--c:#22D3EE;border-color:rgba(34,211,238,.6);background:linear-gradient(90deg,rgba(167,139,250,.22),rgba(34,211,238,.18));color:#CFF7FF;box-shadow:0 0 12px -3px #22D3EE}
:is(#mbOv,#yzScreen) .yz-new{font:800 10px Inter,sans-serif;font-style:normal;color:#0B0618;background:#22D3EE;border-radius:6px;padding:1px 6px;animation:yzBl 1.2s ease-in-out infinite}
@keyframes yzBl{50%{box-shadow:0 0 10px #22D3EE}}
:is(#mbOv,#yzScreen) .yz-sum{display:flex;gap:8px;margin-bottom:4px}:is(#mbOv,#yzScreen) .yz-sum>*{flex:1;border-radius:16px;padding:10px;background:#0D1013;border:1px solid #1E242A;text-align:left;font:inherit;color:inherit}
:is(#mbOv,#yzScreen) .yz-sum b{display:block;font:800 24px Inter,sans-serif;line-height:1.05}:is(#mbOv,#yzScreen) .yz-sum small{color:var(--mu);font-size:11.5px}:is(#mbOv,#yzScreen) .yz-sum .g{color:var(--e)}:is(#mbOv,#yzScreen) .yz-sum .w{color:var(--w)}:is(#mbOv,#yzScreen) .yz-sum .v{color:var(--ai)}
:is(#mbOv,#yzScreen) .yz-sum button{cursor:pointer}:is(#mbOv,#yzScreen) .yz-sum button.on{border-color:var(--ai);box-shadow:0 0 12px rgba(167,139,250,.5)}
:is(#mbOv,#yzScreen) .yz-fl{display:flex;gap:12px;align-items:flex-start}:is(#mbOv,#yzScreen) .yz-fl>div{flex:1;min-width:0}
:is(#mbOv,#yzScreen) .yz-ring{flex:none;width:46px;height:46px;border-radius:50%;background:conic-gradient(var(--c) calc(var(--v)*1%),#1A2321 0);display:grid;place-items:center;box-shadow:0 0 12px -3px var(--c)}
:is(#mbOv,#yzScreen) .yz-ring b{width:36px;height:36px;border-radius:50%;background:#0D1013;display:grid;place-items:center;font:800 13px Inter,sans-serif;color:var(--c)}
:is(#mbOv,#yzScreen) .yz-more,:is(#mbOv,#yzScreen) .yz-seen{align-self:center;min-height:42px;padding:0 18px;border-radius:999px;border:1px solid #2A3238;background:#0D1013;color:#C4D2CB;font:700 13px Inter,sans-serif;cursor:pointer}
:is(#mbOv,#yzScreen) .yz-seen{align-self:flex-end;min-height:34px;font-size:12px}
#msSheet .yz-ai{white-space:pre-wrap;font-size:14px;line-height:1.55;color:#DDE7E2;background:#0B1110;border:1px solid #1E2A26;border-radius:14px;padding:12px;max-height:55vh;overflow:auto}
#msSheet .yz-ai.busy{color:#22D3EE;animation:yzBl 1.2s ease-in-out infinite}
#msSheet .yz-bl{margin:6px 0;padding-left:18px;font-size:14px;line-height:1.55;color:#DDE7E2}#msSheet .yz-bl li{margin:4px 0}
:is(#mbOv,#yzScreen) .yz-cd p.lv-good{color:#B6F5DC}:is(#mbOv,#yzScreen) .yz-cd p.lv-amber{color:#FFE0A8}:is(#mbOv,#yzScreen) .yz-cd p.lv-info{color:#9FB2AA;font-size:12.5px}
:is(#mbOv,#yzScreen) .yz-cd p[class^="lv-"]{padding-left:14px;position:relative}:is(#mbOv,#yzScreen) .yz-cd p[class^="lv-"]::before{content:"";position:absolute;left:2px;top:.55em;width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 6px currentColor}
:is(#mbOv,#yzScreen) .yz-hr{border:0;border-top:1px dashed #26302C;margin:8px 0}
:is(#mbOv,#yzScreen) .yz-bars{display:flex;align-items:flex-end;gap:6px;height:54px;margin:6px 0 4px}
:is(#mbOv,#yzScreen) .yz-bars span{flex:1;max-width:44px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px}
:is(#mbOv,#yzScreen) .yz-bars i{display:block;width:100%;height:var(--h);border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,var(--c),color-mix(in srgb,var(--c) 30%,transparent));box-shadow:0 0 8px -2px var(--c)}
:is(#mbOv,#yzScreen) .yz-bars small{font-size:10px!important}
:is(#mbOv,#yzScreen) .yz-und{display:flex;flex-direction:column;gap:6px;margin:2px 0 6px}
:is(#mbOv,#yzScreen) .yz-und p{display:flex;align-items:center;gap:8px;margin:0;padding:8px 10px;border-radius:14px;background:#14110A;border:1px solid #F5B84B55;color:#FFE0A8;font-size:13px}
:is(#mbOv,#yzScreen) .yz-und p b{color:#fff}:is(#mbOv,#yzScreen) .yz-und button{margin-left:auto;flex:none;min-height:36px;padding:0 14px;border-radius:999px;border:1px solid #F5B84B;background:#F5B84B22;color:#F5B84B;font:800 13px Inter,sans-serif;cursor:pointer}
.yz-ac button.dur{--c:#F5B84B}.yz-ac button.keep{--c:#8FA39A}.yz-ac button.ok{--c:#00E5A0;background:#00E5A0;color:#04130D}
#msSheet .yz-dl{display:flex;flex-direction:column;gap:8px;margin-top:8px}
#msSheet .yz-dl button{min-height:48px;border-radius:14px;border:1px solid #2A3238;background:#0D1013;color:#EAF2EE;font:700 15px Inter,sans-serif;text-align:left;padding:0 16px;cursor:pointer}
#msSheet .yz-dl button:hover,#msSheet .yz-dl button:focus-visible{border-color:#F5B84B;color:#F5B84B}
#yzScreen{background:#070A0A;overflow-y:auto}
#yzScreen .yz-wrap{max-width:1100px;margin:0 auto;padding:22px 28px 60px}
#yzScreen .yz-tabs{flex-wrap:wrap;overflow:visible}
#yzScreen .yz-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:12px;align-items:start}
#yzScreen .yz-list>.yz-lead,#yzScreen .yz-list>.yz-sum,#yzScreen .yz-list>.yz-empty,#yzScreen .yz-list>.yz-und,#yzScreen .yz-list>.yz-more,#yzScreen .yz-list>.yz-seen{grid-column:1/-1}
#yzScreen .yz-list>.yz-seen{justify-self:end}#yzScreen .yz-list>.yz-more{justify-self:center}
:root[data-ui="desk"] #msSheet{align-items:center;justify-content:center}
:root[data-ui="desk"] #msSheet .ms-sh{max-width:620px;border-radius:22px;border:1.5px solid #00E5A066;max-height:80vh}
.bottomnav .bn.yz-bn .bn-ic{color:#22D3EE;text-shadow:0 0 8px rgba(34,211,238,.7)}
.bottomnav .bn.yz-bn[aria-pressed="true"]{box-shadow:inset 3px 0 0 #22D3EE}
:is(#mbOv,#yzScreen) .yz-prog{display:flex;flex-direction:column;gap:6px;margin:4px 2px 12px}
:is(#mbOv,#yzScreen) .yz-prog span{display:block;height:6px;border-radius:6px;background:#141C1A;overflow:hidden}
:is(#mbOv,#yzScreen) .yz-prog b{display:block;height:100%;background:linear-gradient(90deg,#A78BFA,#22D3EE);box-shadow:0 0 10px #22D3EE;transition:width .2s}
:is(#mbOv,#yzScreen) .yz-prog small{color:#8FA39A;font-size:12.5px}:is(#mbOv,#yzScreen) .yz-prog em{font-style:normal;color:#F5B84B;font-size:12px}
:is(#mbOv,#yzScreen) .yz-dm{--k:#8FA39A;flex:none;display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 7px;border-radius:999px;border:1.5px solid var(--k);background:color-mix(in srgb,var(--k) 14%,#0A0D0C);color:var(--k);font:800 10.5px Inter,sans-serif;letter-spacing:.02em;white-space:nowrap;box-shadow:0 0 12px -3px var(--k)}
:is(#mbOv,#yzScreen) .yz-cd h4 span.yz-dm{flex:none;min-width:auto;overflow:visible}
:is(#mbOv,#yzScreen) .yz-dm b{width:8px;height:8px;border-radius:50%;background:var(--k);animation:yzDp 1.6s ease-out infinite}
:is(#mbOv,#yzScreen) .yz-dm.s1{--k:#22D3EE}:is(#mbOv,#yzScreen) .yz-dm.s2{--k:#00E5A0}:is(#mbOv,#yzScreen) .yz-dm.s3{--k:#FF5C7A}:is(#mbOv,#yzScreen) .yz-dm.s4{--k:#F5B84B}
@keyframes yzDp{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--k) 70%,transparent)}100%{box-shadow:0 0 0 8px transparent}}
@keyframes yzUp{from{transform:translateY(12px);opacity:0}to{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){:is(#mbOv,#yzScreen) .yz-wrap *,#mbNav .yz-nb *{animation:none!important;transition:none!important}}`;document.head.appendChild(st)})();
if(typeof touch==='function'){const _t=touch;touch=function(){YZ.rev=(YZ.rev||0)+1;return _t.apply(this,arguments)}}
/* @@MOBYZ bitir */
