/* @@TSGHUB başla */
/* Aşamalar · Ticaret Sicil Gazetesi merkezi: (1) bütün şirketler (2) toplu PDF + OCR + föye kayıt (3) kaydedilen gazeteler.
   Kurallar: hiçbir veri silinmez; yalnızca boş alanlar doldurulur; kesin eşleşme (sicil no) dışındakiler kullanıcıya sorulur;
   PDF dosyası yalnızca kullanıcının tıklaması + onayıyla silinir (ajan/otomatik işlem silemez). */
(function(){const st=document.createElement('style');st.textContent=`
.tsh{display:grid;gap:12px;min-width:0}
.tsh-tabs{display:flex;flex-wrap:wrap;gap:6px}.tsh-tab{border:1px solid var(--line);background:var(--surface-2);color:var(--muted);border-radius:999px;padding:6px 13px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.tsh-tab span{margin-left:6px;font-size:11px;opacity:.8}.tsh-tab.on{background:#FF9F43;border-color:#FF9F43;color:#1b0f02}
.tsh-note{font-size:12px;color:var(--muted)}
.tsh-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}@media(max-width:700px){.tsh-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
.tsh-st{border:1px solid var(--line);border-radius:12px;padding:9px 12px;background:var(--surface-2);text-align:left;font:inherit;color:inherit;cursor:pointer}.tsh-st b{display:block;font-size:20px;font-weight:800}.tsh-st span{font-size:11px;color:var(--muted)}
.tsh-st.g b{color:#00D68F}.tsh-st.r b{color:#ff8f8f}.tsh-st.y b{color:#FBBF24}.tsh-st.on{outline:2px solid #FF9F43}
.tsh-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.tsh-ch{border:1px solid var(--line);background:var(--surface-2);color:var(--ink);border-radius:8px;padding:4px 10px;font:inherit;font-size:11.5px;cursor:pointer}.tsh-ch.on{border-color:#FF9F43;color:#FF9F43}
.tsh-chips input{flex:1 1 200px;min-width:160px;border:1px solid var(--line);background:var(--surface-2);color:var(--ink);border-radius:8px;padding:6px 10px;font:inherit;font-size:12.5px}
.tsh-tw{overflow:auto;border:1px solid var(--line);border-radius:12px}
.tsh-t{width:100%;border-collapse:collapse;font-size:12.5px}.tsh-t th{font-size:10.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap}
.tsh-t td{padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}.tsh-t tr.go{cursor:pointer}.tsh-t tr.go:hover td{background:rgba(255,159,67,.07)}
.tsh-t td small{display:block;color:var(--muted);font-size:11px}
.tsh-k{display:inline-block;font-size:10.5px;font-weight:800;padding:1px 7px;border-radius:6px;margin:0 3px 2px 0}
.tsh-k.bor{background:rgba(255,122,122,.14);color:#ff8f8f}.tsh-k.kef{background:rgba(185,164,255,.15);color:#b9a4ff}.tsh-k.mer{background:rgba(108,195,255,.14);color:#6cc3ff}.tsh-k.sgk{background:rgba(251,191,36,.14);color:#FBBF24}
.tsh-s{display:inline-block;font-size:11px;font-weight:800;padding:2px 9px;border-radius:999px;white-space:nowrap}.tsh-s.var{background:rgba(0,214,143,.14);color:#00D68F}.tsh-s.yok{background:rgba(255,122,122,.12);color:#ff8f8f}.tsh-s.no{background:rgba(138,151,168,.14);color:var(--muted)}.tsh-s.run{background:rgba(45,226,196,.13);color:#2DE2C4}.tsh-s.w{background:rgba(251,191,36,.14);color:#FBBF24}
.tsh-fy{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line);background:var(--surface-2);color:var(--ink);border-radius:7px;padding:2px 8px;font:inherit;font-size:11.5px;margin:0 4px 3px 0;cursor:pointer}.tsh-fy:hover{border-color:#FF9F43;color:#FF9F43}
.tsh-drop{border:1.5px dashed #FF9F43;border-radius:14px;padding:14px 16px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;background:rgba(255,159,67,.05)}.tsh-drop.over{background:rgba(255,159,67,.14)}
.tsh-drop .ic{font-size:26px;flex:0 0 auto!important}
.as-main.ts .as-bar>:not(h2){display:none!important}.tsh-drop b{display:block}.tsh-drop span{font-size:12px;color:var(--muted)}.tsh-drop>div{flex:1 1 260px}
.tsh-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}
.tsh-card{border:1px solid var(--line);border-radius:14px;padding:11px;background:var(--surface-2);display:grid;gap:7px;align-content:start;position:relative;overflow:hidden}
.tsh-card.ok{border-color:rgba(0,214,143,.45)}.tsh-card.w{border-color:rgba(251,191,36,.45)}
.tsh-ch2{display:flex;gap:8px;align-items:center;justify-content:space-between;font-size:12px}.tsh-ch2 b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tsh-pg{height:64px;border-radius:8px;background:repeating-linear-gradient(180deg,#efe9da 0 6px,#d9d1bd 6px 8px,#efe9da 8px 13px);position:relative;overflow:hidden;opacity:.85}
.tsh-pg i{position:absolute;left:0;right:0;height:18px;background:linear-gradient(180deg,transparent,rgba(45,226,196,.6),transparent);animation:tshScan 1.4s linear infinite}
@keyframes tshScan{from{top:-18px}to{top:64px}}@media(prefers-reduced-motion:reduce){.tsh-pg i{animation:none;top:20px}}
.tsh-bar{height:6px;border-radius:3px;background:rgba(127,127,127,.2);overflow:hidden}.tsh-bar i{display:block;height:100%;background:linear-gradient(90deg,#2DE2C4,#00D68F);transition:width .3s}
.tsh-f{display:flex;justify-content:space-between;gap:10px;font-size:11.5px;padding:2px 0;border-bottom:1px dashed var(--line)}.tsh-f span{color:var(--muted);white-space:nowrap}.tsh-f b{text-align:right;font-weight:700}
.tsh-res{font-size:11.5px;font-weight:700;padding:7px 9px;border-radius:9px;display:grid;gap:5px}.tsh-res.ok{background:rgba(0,214,143,.1);color:#00D68F}.tsh-res.w{background:rgba(251,191,36,.1);color:#FBBF24}.tsh-res.er{background:rgba(255,122,122,.1);color:#ff8f8f}
.tsh-res .row{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.tsh-res .row>span{flex:1 1 160px}
.tsh-b{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:7px;padding:3px 9px;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer}.tsh-b.p{background:#00D68F;border-color:#00D68F;color:#03170f}.tsh-b.dg{color:#ff8f8f;border-color:rgba(255,122,122,.5)}
.tsh-res select{font:inherit;font-size:11.5px;max-width:100%;border-radius:7px;border:1px solid var(--line);background:var(--surface);color:var(--ink);padding:3px 6px}
.tsh-gauge{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--surface-2);display:grid;gap:7px;font-size:12.5px}.tsh-gauge .g{height:10px;border-radius:5px;background:rgba(127,127,127,.2);overflow:hidden}.tsh-gauge .g i{display:block;height:100%;background:#FF9F43}
.tsh-tb{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.tsh-tb .sp{flex:1}
.tsh-empty{padding:18px;text-align:center;color:var(--muted);border:1px dashed var(--line);border-radius:12px}
/* föy: zaman çizelgesi */
.tsg-evl{display:grid;gap:7px;padding-left:16px;position:relative}.tsg-evl:before{content:"";position:absolute;left:5px;top:6px;bottom:6px;width:2px;background:rgba(127,127,127,.25);border-radius:1px}
.tsg-ev{position:relative;border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--surface-2);display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline}
.tsg-ev:before{content:"";position:absolute;left:-16px;top:10px;width:10px;height:10px;border-radius:50%;background:var(--c,#2DE2C4);box-shadow:0 0 0 3px var(--surface)}
.tsg-ev b{font-size:12px;color:var(--c)}.tsg-ev .d{font-family:var(--f-mono,monospace);font-size:11px;color:var(--muted)}.tsg-ev .x{flex:1 1 200px;font-size:12px}
.tsg-evh{margin:0;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.tsg-co-card.in{border-color:rgba(0,214,143,.4);background:linear-gradient(160deg,rgba(0,214,143,.07),rgba(0,0,0,.1) 55%),var(--surface)}
.tsg-co-card .tsg-ch .tsg-ic{background:linear-gradient(135deg,rgba(255,159,67,.25),rgba(45,226,196,.18))}
.tsg-hubm{font-size:11px;color:#FF9F43;font-weight:700}
.tsg-hid{margin-top:8px;font-size:12px;color:var(--muted)}.tsg-hid summary{cursor:pointer}
`;document.head.appendChild(st)})();
TSG.hub={pid:null,docs:null,all:null,loading:false,tab:'sirket',src:'',st:'',q:'',sel:new Set()};
const tshFold=s=>tsgFold(String(s||''));
const tshIsCoName=s=>/(LTD|LİMİTED|LIMITED|A\.?\s?Ş\.?|ANONİM|ŞİRKET|SIRKET|TİCARET|SANAYİ|KOLEKTİF|KOMANDİT|KOOPERATİF)/i.test(String(s||''));
const tshDeb=i=>S.debtors.find(d=>d.i===i);
const tshFoyLbl=i=>{const d=tshDeb(i);return d?(d.ad||('föy '+(i+1))):('föy '+(+i+1))};
/* ---------- 1) bütün şirketler ---------- */
function tshRows(){const G=new Map(),A=new Map();const keys=(vkn,sicil,un)=>{const o=[];const v=String(vkn||'').replace(/\D/g,'');if(v.length===10)o.push('V'+v);const s=String(sicil||'').replace(/\D/g,'');if(s.length>=3)o.push('S'+s+'|'+tshFold(un).split(' ')[0]);o.push('U'+tshFold(un));return o};
  const add=(d,R,e,un,vkn,sicil,src)=>{if(!un||!tshFold(un))return;const ks=keys(vkn,sicil,un);let g=null;for(const k of ks){if(A.has(k)){g=A.get(k);break}}
    if(!g){g={k:ks[0],unvan:un,vkn:'',sicil:'',srcs:new Set(),foys:new Map()};G.set(ks[0],g)}ks.forEach(k=>{if(!A.has(k))A.set(k,g)});const v10=String(vkn||'').replace(/\D/g,'');if(!g.vkn&&v10.length===10)g.vkn=v10;
    g.srcs.add(src);if(!g.sicil&&sicil)g.sicil=sicil;let f=g.foys.get(d.i);if(!f){f={i:d.i,d,R,es:[]};g.foys.set(d.i,f)}if(e&&!f.es.includes(e))f.es.push(e)};
  S.debtors.forEach(d=>{const R=S.research.get(d.i);
    if(d.sirket){const self=R&&(R.persons||[]).find(p=>p.self||p.rol==='Borçlu');add(d,R,self||null,d.ad,d.kimlik,'','bor')}
    if(!R)return;
    (R.companies||[]).forEach(c=>{if(c.esnafAt)return;const ml=mmeHas&&(()=>{try{return mmeHas(c)}catch(_){return false}})();
      const src=c.iliski===ILISKI[0]?'bor':c.iliski===ILISKI[3]?'kef':(ml||c.mfAt||c.mersisData||(c.uyap||[]).length)?'mer':'';
      if(src)add(d,R,c,c.unvan,c.vkn,c.sicil,src);if(src&&src!=='mer'&&(ml||c.mfAt||c.mersisData))add(d,R,c,c.unvan,c.vkn,c.sicil,'mer')});
    (R.persons||[]).forEach(p=>{if(p.rol==='Kefil'&&(String(p.kimlik||'').replace(/\D/g,'').length===10||tshIsCoName(p.ad)))add(d,R,p,p.ad,p.kimlik,'','kef');
      (p.sgkYet||[]).forEach(r=>{if(!r.unvan)return;const co=(R.companies||[]).find(c=>c.unvan&&tshFold(c.unvan)===tshFold(r.unvan));add(d,R,co||null,r.unvan,co&&co.vkn,co&&co.sicil,'sgk')})})});
  return [...G.values()].map(g=>{const es=[...g.foys.values()].flatMap(f=>f.es);const ss=es.map(e=>((e.src||{}).tsg||{}).s||'');
    const st=es.some(e=>((e.src||{}).tsg||{}).s==='var'||(e.tsgRef||[]).length)?'var':ss.length&&ss.every(x=>x==='yok')?'yok':'no';
    const e0=es.find(e=>(e.tsgRef||[]).length||((e.src||{}).tsg||{}).s==='var')||es[0]||null;
    const info=e0?[e0.sicil&&('sicil '+e0.sicil),e0.kurulus&&('kuruluş '+e0.kurulus),e0.sermaye&&('sermaye '+e0.sermaye),e0.durum&&e0.durum!=='Aktif'&&e0.durum].filter(Boolean).join(' · ')||(((e0.src||{}).tsg||{}).n||''):'';
    return Object.assign(g,{st,info,foyL:[...g.foys.values()]})}).sort((a,b)=>asCmp?asCmp(a.unvan,b.unvan):String(a.unvan).localeCompare(String(b.unvan),'tr'))}
const TSH_KL={bor:'Borçlu şirket',kef:'Kefil şirket',mer:'MERSİS',sgk:'SGK yetkili'};
const TSH_SL={var:'Gazete var',yok:'Gazete yok',no:'Bakılmadı'};
function tshSirketHTML(){const H=TSG.hub;const all=tshRows();const n=x=>all.filter(r=>r.srcs.has(x)).length;
  let rows=all.filter(r=>(!H.src||r.srcs.has(H.src))&&(!H.st||r.st===H.st));const q=tshFold(H.q);if(q)rows=rows.filter(r=>tshFold(r.unvan+' '+r.vkn+' '+r.sicil+' '+r.foyL.map(f=>f.d.ad).join(' ')).includes(q));
  const c=k=>all.filter(r=>r.st===k).length;
  return `<div class="tsh-stats"><button type="button" class="tsh-st${!H.st?' on':''}" data-tsh="st" data-v=""><b>${all.length}</b><span>şirket · bütün dosyalar</span></button><button type="button" class="tsh-st g${H.st==='var'?' on':''}" data-tsh="st" data-v="var"><b>${c('var')}</b><span>gazete var</span></button><button type="button" class="tsh-st r${H.st==='yok'?' on':''}" data-tsh="st" data-v="yok"><b>${c('yok')}</b><span>gazete yok</span></button><button type="button" class="tsh-st y${H.st==='no'?' on':''}" data-tsh="st" data-v="no"><b>${c('no')}</b><span>bakılmadı</span></button></div>
  <div class="tsh-chips"><button type="button" class="tsh-ch${!H.src?' on':''}" data-tsh="src" data-v="">Tümü ${all.length}</button>${Object.entries(TSH_KL).map(([k,l])=>`<button type="button" class="tsh-ch${H.src===k?' on':''}" data-tsh="src" data-v="${k}">${l} ${n(k)}</button>`).join('')}<input type="search" id="tshQ" placeholder="Şirket, VKN, sicil no, borçlu ara…" value="${esc(H.q)}"></div>
  ${rows.length?`<div class="tsh-tw"><table class="tsh-t"><thead><tr><th>Şirket</th><th>Föy</th><th>Neden listede</th><th>Durum</th><th>Gazeteden</th></tr></thead><tbody>${rows.map(r=>`<tr class="go" data-tshgo="${r.foyL[0].i}"><td><b>${esc(r.unvan)}</b>${r.vkn||r.sicil?`<small>${r.vkn?'VKN '+esc(r.vkn):''}${r.vkn&&r.sicil?' · ':''}${r.sicil?'sicil '+esc(r.sicil):''}</small>`:''}</td>
    <td>${r.foyL.map(f=>`<button type="button" class="tsh-fy" data-tshgo="${f.i}" title="Föyü Ticaret Sicil Gazetesi sekmesinde aç">${esc(f.d.ad||'föy')} →</button>`).join('')}</td><td>${[...r.srcs].map(k=>`<span class="tsh-k ${k}">${TSH_KL[k]}</span>`).join('')}</td><td><span class="tsh-s ${r.st}">${TSH_SL[r.st]}</span></td><td><small style="font-size:11.5px">${esc(r.info||'—')}</small></td></tr>`).join('')}</tbody></table></div>`:'<div class="tsh-empty">Bu süzgece uyan şirket yok.</div>'}
  <p class="tsh-note">Liste, bu portföydeki bütün dosyalardan (durum süzgecinden bağımsız) borçlu/kefil şirketleri, MERSİS'te çıkan ve SGK yetkilisi olunan şirketleri toplar. Satıra tıklayınca föy, Ticaret Sicil Gazetesi sekmesinde açılır.</p>`}
/* ---------- havuz belgeleri ---------- */
async function tshLoad(force){const H=TSG.hub;if(H.loading)return;if(!force&&H.pid===S.pid&&H.docs)return;H.loading=true;
  try{const L=await TSGS.docsOf(S.pid,'havuz');H.docs=L.sort((a,b)=>String(b.uploadedAt).localeCompare(String(a.uploadedAt)));H.pid=S.pid;
    let all=[];try{all=await TSGS.allDocs()}catch(e){}H.all=all.filter(d=>d.pid===S.pid&&!d.src&&d.idx!=='havuz');
    H.docs.forEach(m=>{if(m.status==='bekliyor'||m.status==='analiz')tsgEnqueue(m);else if(m.status==='tamam'&&!m.hub&&!S.ro)tshMatch(m).catch(e=>console.warn('tsg eşleşme',e))})}
  catch(e){H.err='Belgeler okunamadı: '+(e&&e.message||e)}H.loading=false;tshRefresh()}
function tshRefresh(){const el=document.getElementById('tsHubBody');if(!el)return;const f=document.activeElement&&document.activeElement.id==='tshQ';const pos=f?document.activeElement.selectionStart:0;el.innerHTML=tshBodyHTML();if(f){const i=document.getElementById('tshQ');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(e){}}}tshTick()}
function tshTick(){clearTimeout(TSG.hub.tm);const H=TSG.hub;if(!document.getElementById('tsHubBody'))return;if(H.tab==='ocr'&&(H.docs||[]).some(m=>m.status==='bekliyor'||m.status==='analiz'||(m.status==='tamam'&&!m.hub)))H.tm=setTimeout(()=>{if(H.tab==='ocr')tshRefresh()},700)}
async function tshUpload(files){if(S.ro){toast('Yalnızca görüntüleme yetkiniz var.');return}if(!S.pid){toast('Önce bir portföy açın.');return}const pid=S.pid;
  files=[...files].filter(f=>/\.pdf$/i.test(f.name)||f.type==='application/pdf');if(!files.length){toast('PDF dosyası seçin.');return}
  let lib;try{lib=await tsgLibs()}catch(e){toast('PDF okuyucu yüklenemedi: '+(e.message||e),5000);return}
  await tshLoad();const H=TSG.hub;let added=0,dup=0,bad=0;const by=getArastiran()||'';
  for(const f of files){try{if(f.size>25*1024*1024){toast(f.name+': 25 MB sınırını aşıyor, atlandı.',4000);bad++;continue}
      const u8=new Uint8Array(await f.arrayBuffer());if(String.fromCharCode(...u8.slice(0,5))!=='%PDF-'){bad++;continue}
      const hash=await tsgHash(u8);const id=pid+'--havuz--'+hash.slice(0,20);
      const ex=(H.docs||[]).find(d=>d.hash===hash);if(ex&&!ex.pdfSilindi){dup++;continue}
      let pages=0;try{const pdf=await lib.pdf.getDocument({data:u8.slice()}).promise;pages=pdf.numPages}catch(e){bad++;continue}
      TSG.mem.set(id,u8);const n=await TSGS.putBytes(id,u8);
      if(ex){ex.n=n;ex.pdfGeri=Object.assign({},ex.pdfSilindi,{geriAt:new Date().toISOString()});delete ex.pdfSilindi;await tsgSaveMeta(ex);added++;continue}
      const meta={id,pid,idx:'havuz',hash,name:f.name,size:f.size,pages,uploadedAt:new Date().toISOString(),by,status:'bekliyor',n,gTarih:'',gSayi:'',gSayfa:[]};await tsgSaveMeta(meta);(H.docs=H.docs||[]).unshift(meta);added++;tsgEnqueue(meta)}
    catch(e){console.warn('tsg havuz yükle',e);bad++;toast(f.name+' kaydedilemedi: '+(e&&e.message||e),5000)}}
  toast([added?added+' PDF okuma sırasına alındı':'',dup?dup+' PDF zaten yüklü':'',bad?bad+' dosya okunamadı':''].filter(Boolean).join(' · ')||'Değişiklik yok',4000);H.tab='ocr';tshRefresh()}
/* analiz bitince: portföydeki föylerle eşleştir; sicil no ile kesin olanları föye kaydet, gerisini sor */
async function tshMatch(m){if(m.pid!==S.pid||S.ro)return;const ana=await TSGS.getAna(m.id,m.an);if(!ana)return;const ag=tsgAggregate([Object.assign({},m,{ana})]);
  const hub={at:new Date().toISOString(),cos:ag.sirketler.slice(0,8).map(c=>({k:c.key,unvan:c.unvan,sicil:c.sicil,durum:c.durum,ilan:c.ilanlar.length})),links:[],olasi:[],red:[]};
  for(const d of S.debtors){const R=S.research.get(d.i);for(const c of ag.sirketler){
      const mm=R?tsgFoyCo(R,c):null;
      if(mm&&mm.lvl==='kesin'){const nf=await tshLink(m,d.i,c,mm.c);hub.links.push({i:d.i,co:mm.c.id,k:c.key,unvan:c.unvan,lvl:'kesin',nf});continue}
      if(mm){hub.olasi.push({i:d.i,co:mm.c.id,k:c.key,unvan:c.unvan,foyUnvan:mm.c.unvan});continue}
      const f=tshFold(c.unvan);if(!f)continue;
      const nameHit=(d.sirket&&tshFold(d.ad)===f)||(R&&((R.persons||[]).some(p=>p.rol==='Kefil'&&tshFold(p.ad)===f)||(R.persons||[]).some(p=>(p.sgkYet||[]).some(r=>tshFold(r.unvan)===f))));
      if(nameHit)hub.olasi.push({i:d.i,co:'',k:c.key,unvan:c.unvan,foyUnvan:d.sirket&&tshFold(d.ad)===f?d.ad:c.unvan})}}
  m.hub=hub;await tsgSaveMeta(m);tshRefresh()}
async function tshLink(m,i,c,co){const id=m.pid+'--'+i+'--'+String(m.hash).slice(0,20);
  if(!(await TSGS.get('tsg_doc',id))){await TSGS.set('tsg_doc',id,{id,pid:m.pid,idx:i,hash:m.hash,name:m.name,size:m.size,pages:m.pages,uploadedAt:m.uploadedAt,by:m.by||'',status:'tamam',n:0,an:m.an,ilanN:m.ilanN,ilanSig:m.ilanSig||[],mode:m.mode,conf:m.conf,gTarih:m.gTarih||'',gSayi:m.gSayi||'',gSayfa:m.gSayfa||[],analizAt:m.analizAt||'',src:m.id,hubAt:new Date().toISOString()});TSG.cache.delete(m.pid+'--'+i)}
  const R=S.research.get(i);if(!R)return 0;return c&&co?tshSave(R,c,co,m):0}
/* yalnızca boş alanlar dolar; durum “Var”a yükselir (önceki not korunur); hiçbir alan silinmez */
function tshSave(R,c,co,m){const want=tsgWant(c,true);let nf=0;Object.entries(want).forEach(([f,v])=>{if(v&&!String(co[f]||'').trim()&&!(f==='durum'&&v==='Aktif'&&co.durum)){co[f]=v;nf++}});
  co.tsgRef=[...new Set([...(co.tsgRef||[]),c.key])];ensureSrc({persons:[],companies:[co]});co.src=co.src||{};const v=co.src.tsg||{s:'',n:''};
  if(v.s!=='var'){const note='Ticaret Sicil Gazetesi: '+c.ilanlar.length+' ilan'+(m.gTarih?' · '+m.gTarih:'')+(v.s==='yok'?' · önceki: Yok':'')+(v.n?' · '+v.n:'');co.src.tsg=Object.assign({},v,{s:'var',n:note,t:Date.now()})}
  R.tsg=R.tsg||{};R.tsg.hubAt=new Date().toISOString();logAct(R,'Ticaret Sicil Gazetesi (Aşamalar): '+m.name+' föye kaydedildi · '+(c.unvan||'')+(nf?' · '+nf+' boş alan dolduruldu':''));touch(R,true);return nf}
async function tshOlasi(docId,j,ok){const H=TSG.hub;const m=(H.docs||[]).find(x=>x.id===docId);if(!m||!m.hub)return;const o=m.hub.olasi[j];if(!o)return;
  if(!ok){m.hub.red.push(o);m.hub.olasi.splice(j,1);await tsgSaveMeta(m);tshRefresh();return}
  const R=S.research.get(o.i);const ana=await TSGS.getAna(m.id,m.an);const ag=tsgAggregate([Object.assign({},m,{ana})]);const c=ag.sirketler.find(x=>x.key===o.k);const co=R&&o.co?(R.companies||[]).find(x=>x.id===o.co):null;
  if(R&&co&&c){R.tsg=R.tsg||{};R.tsg.karar=Object.assign({},R.tsg.karar||{},{['c|'+c.key+'|'+co.id]:'ayni'})}
  const nf=await tshLink(m,o.i,c,co);m.hub.links.push({i:o.i,co:o.co,k:o.k,unvan:o.unvan,lvl:'onay',nf});m.hub.olasi.splice(j,1);await tsgSaveMeta(m);
  toast(co?'Föye kaydedildi':'Gazete föye bağlandı · föyde “Föye aktar” ile ekleyebilirsiniz',3500,'ok');tshRefresh()}
async function tshManual(docId,i){const H=TSG.hub;const m=(H.docs||[]).find(x=>x.id===docId);if(!m||!m.hub||!(i>=0))return;await tshLink(m,i,null,null);m.hub.links.push({i,co:'',k:'',unvan:'',lvl:'elle',nf:0});await tsgSaveMeta(m);
  const R=S.research.get(i);if(R){logAct(R,'Ticaret Sicil Gazetesi (Aşamalar): '+m.name+' föye bağlandı');touch(R,true)}toast('Gazete föye bağlandı · föyde önerileri görüp aktarabilirsiniz',3500,'ok');tshRefresh()}
function tshOcrHTML(){const H=TSG.hub;const L=H.docs||[];
  const card=m=>{const p=TSG.prog[m.id];const run=m.status==='bekliyor'||m.status==='analiz';const pr=m.status==='analiz'&&p?Math.round(((p.p-1)+(p.kn?p.k/p.kn:0))/Math.max(1,p.of)*100):m.status==='tamam'?100:0;const h=m.hub;
    const stp=run?`<span class="tsh-s run">${m.status==='bekliyor'?'Sırada':p?`OCR · sayfa ${p.p}/${p.of}`:'Okunuyor'}</span>`:m.status==='tamam'?`<span class="tsh-s var">okundu</span>`:`<span class="tsh-s yok">${m.status==='ocr-yok'?'OCR yapılamadı':'Hata'}</span>`;
    const f=(l,v)=>v?`<div class="tsh-f"><span>${l}</span><b>${esc(v)}</b></div>`:'';
    let res='';if(m.status==='tamam'){if(!h)res=`<div class="tsh-res w">Föylerle eşleştiriliyor…</div>`;else{
      const ok=h.links.map(x=>`<div>✓ ${x.lvl==='kesin'?'Sicil no ile kesin':'Onaylandı'} → <b>${esc(tshFoyLbl(x.i))}</b>${x.unvan?' · '+esc(x.unvan):''}<br>✓ Föyün Ticaret Sicil Gazetesi bölümüne kaydedildi${x.nf?' · '+x.nf+' boş alan dolduruldu':''}</div>`).join('');
      const ol=h.olasi.map((o,j)=>`<div class="row"><span>⚠ Olası: <b>${esc(o.unvan)}</b> → ${esc(tshFoyLbl(o.i))}${o.co?' · föydeki “'+esc(o.foyUnvan)+'”':''}</span><button type="button" class="tsh-b p" data-tsh="ol-ok" data-id="${esc(m.id)}" data-j="${j}">Aynı · kaydet</button><button type="button" class="tsh-b" data-tsh="ol-no" data-id="${esc(m.id)}" data-j="${j}">Değil</button></div>`).join('');
      const none=!h.links.length&&!h.olasi.length?`<div class="row"><span>⚠ Hiçbir föydeki şirketle eşleşmedi</span><select data-tshsel="${esc(m.id)}"><option value="">Föy seçin…</option>${S.debtors.map(d=>`<option value="${d.i}">${esc(d.ad||'föy')}</option>`).join('')}</select><button type="button" class="tsh-b" data-tsh="manual" data-id="${esc(m.id)}">Bu föye bağla</button></div>`:'';
      res=(ok?`<div class="tsh-res ok">${ok}</div>`:'')+(ol||none?`<div class="tsh-res w">${ol}${none}</div>`:'')}}
    else if(m.status==='hata'||m.status==='ocr-yok')res=`<div class="tsh-res er">${esc(m.err||'Okunamadı')}</div>`;
    const cls=m.status==='tamam'&&h?(h.links.length&&!h.olasi.length?' ok':' w'):'';
    return `<div class="tsh-card${cls}" data-tshdoc="${esc(m.id)}"><div class="tsh-ch2"><b title="${esc(m.name)}">📄 ${esc(m.name)}</b>${stp}</div>${run?'<div class="tsh-pg"><i></i></div>':''}<div class="tsh-bar"><i style="width:${pr}%"></i></div>
      ${f('Gazete',[m.gTarih,m.gSayi&&'sayı '+m.gSayi].filter(Boolean).join(' · '))}${m.status==='tamam'?f('İlan',String(m.ilanN||0)):''}${h?h.cos.slice(0,3).map(c=>f('Şirket',c.unvan+(c.sicil?' · sicil '+c.sicil:''))).join(''):''}${m.pdfSilindi?'<div class="tsh-f"><span>PDF</span><b style="color:#FBBF24">silindi · metin duruyor</b></div>':''}${res}</div>`};
  return `<div class="tsh-drop" id="tshDrop" tabindex="0"><input type="file" id="tshFile" accept="application/pdf,.pdf" multiple hidden><div class="ic">📥</div><div><b>Taradığınız bütün gazete PDF'lerini buraya bırakın</b><span>Hangi şirkete ait olduğunu bilmeniz gerekmez · her sayfa okunur (metin katmanı yoksa OCR) · ünvan ve sicil no ile bu portföydeki doğru föy bulunur · sicil no ile kesin eşleşen föye kendiliğinden kaydedilir, diğerleri size sorulur · dolu alanların üzerine yazılmaz</span></div><button type="button" class="btn primary" data-tsh="pick">PDF seç</button></div>
  ${H.loading&&!L.length?'<div class="tsh-empty">Yükleniyor…</div>':L.length?`<div class="tsh-cards">${L.map(card).join('')}</div>`:'<div class="tsh-empty">Henüz buradan yüklenen gazete yok.</div>'}`}
/* ---------- 3) kaydedilen gazeteler ---------- */
function tshKayitList(){const H=TSG.hub;const pool=(H.docs||[]).map(m=>({m,foys:m.hub?[...new Set(m.hub.links.map(x=>x.i))]:[],havuz:1}));const fy=(H.all||[]).map(m=>({m,foys:[m.idx],havuz:0}));
  return pool.concat(fy).map(x=>{const m=x.m;const why=m.status!=='tamam'?'okunmadı':m.pdfSilindi?'PDF zaten silindi':!m.n?'PDF yok':x.havuz&&!x.foys.length?'föye kaydedilmedi':'';return Object.assign(x,{why})})}
function tshKayitHTML(){const H=TSG.hub;const L=tshKayitList();const sel=L.filter(x=>!x.why);[...H.sel].forEach(id=>{if(!sel.some(x=>x.m.id===id))H.sel.delete(id)});
  const mb=L.filter(x=>!x.m.pdfSilindi&&x.m.n).reduce((a,x)=>a+tsgPdfMB(x.m),0);const gmb=L.filter(x=>x.m.pdfSilindi).reduce((a,x)=>a+((x.m.pdfSilindi.size||x.m.size||0)/1048576),0);const smb=sel.filter(x=>H.sel.has(x.m.id)).reduce((a,x)=>a+tsgPdfMB(x.m),0);const gone=L.filter(x=>x.m.pdfSilindi).length;
  return `<div class="tsh-gauge"><div class="tsh-tb"><span>💾 Gazete PDF'leri: <b>${L.filter(x=>!x.m.pdfSilindi&&x.m.n).length} PDF · ~${mb.toFixed(1)} MB</b>${gone?` · ${gone} PDF silinmiş (metin ve analiz duruyor)`:''}</span></div><div class="g" title="Kalan PDF / bütün gazete PDF'leri"><i style="width:${mb+gmb>0?Math.round(mb/(mb+gmb)*100):0}%"></i></div><small class="tsh-note">${gmb?`Silinen PDF'lerle ~${gmb.toFixed(1)} MB boşaltıldı.`:'Okunmuş ve föyde kayıtlı gazetelerin PDF\'ini silerek yer açabilirsiniz.'}</small></div>
  <div class="tsh-tb"><button type="button" class="tsh-b" data-tsh="selall">☑ Silinebilenlerin tümünü seç (${sel.length})</button><button type="button" class="tsh-b" data-tsh="selnone">☐ Seçimi kaldır</button><span class="tsh-note">${H.sel.size} seçili · ~${smb.toFixed(1)} MB</span><span class="sp"></span>${S.ro?'':`<button type="button" class="tsh-b dg" data-tsh="del" ${H.sel.size?'':'disabled'}>🗑 Seçilenlerin PDF'ini sil</button>`}</div>
  ${L.length?`<div class="tsh-tw"><table class="tsh-t"><thead><tr><th></th><th>Gazete PDF'i</th><th>Föy</th><th>Boyut</th><th>Durum</th></tr></thead><tbody>${L.map(x=>{const m=x.m;return `<tr><td>${x.why?'':`<input type="checkbox" data-tshck="${esc(m.id)}" ${H.sel.has(m.id)?'checked':''} aria-label="Seç">`}</td><td><b>${esc(m.name)}</b><small>${esc([m.gTarih,m.gSayi&&'sayı '+m.gSayi,x.havuz?'Aşamalar\'dan yüklendi':'föyden yüklendi'].filter(Boolean).join(' · '))}</small></td>
    <td>${x.foys.map(i=>`<button type="button" class="tsh-fy" data-tshgo="${i}">${esc(tshFoyLbl(i))} →</button>`).join('')||'<small>—</small>'}</td><td>${m.pdfSilindi?'—':tsgPdfMB(m).toFixed(2)+' MB'}</td>
    <td>${m.pdfSilindi?'<span class="tsh-s no">PDF silindi · metin duruyor</span>':x.why?`<span class="tsh-s w">${esc(x.why)}</span>`:'<span class="tsh-s var">okundu · föyde kayıtlı</span>'}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="tsh-empty">Bu portföyde gazete PDF\'i yok.</div>'}
  <p class="tsh-note">Silme yalnızca sizin seçip onayınızla yapılır; ajan ya da otomatik işlem PDF silmez. Yalnızca okunmuş ve föyde kayıtlı gazetelerin PDF'i silinebilir; okunan metin, analiz ve föye kaydedilen bilgiler kalır.</p>`}
function tshBodyHTML(){const H=TSG.hub;if(H.pid!==S.pid||!H.docs){setTimeout(()=>tshLoad(),0)}
  return H.tab==='ocr'?tshOcrHTML():H.tab==='kayit'?tshKayitHTML():tshSirketHTML()}
function tsHubHTML(){const H=TSG.hub;const n=tshRows().length;const run=(H.docs||[]).filter(m=>m.status==='bekliyor'||m.status==='analiz').length;
  return `<div class="tsh" id="tsHub"><div class="tsh-tabs" role="tablist">${[['sirket','🏢 Şirketler',n],['ocr','📥 PDF yükle & OCR',run?run+' okunuyor':(H.docs||[]).length],['kayit','🗂 Kaydedilen gazeteler',(H.docs||[]).length+(H.all||[]).length]].map(([k,l,c])=>`<button type="button" role="tab" class="tsh-tab${H.tab===k?' on':''}" data-tsh="tab" data-v="${k}" aria-selected="${H.tab===k}">${l}<span>${c}</span></button>`).join('')}</div><div id="tsHubBody">${tshBodyHTML()}</div></div>`}
/* föyü gazete sekmesinde aç */
function tshGo(i){S.tab='tsg';showScreen('dosyalar');select(+i)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-tsh],[data-tshgo],[data-tshck]');if(!b||!b.closest('#tsHub'))return;
  if(b.dataset.tshck!=null){const H=TSG.hub;b.checked?H.sel.add(b.dataset.tshck):H.sel.delete(b.dataset.tshck);tshRefresh();return}
  if(b.dataset.tshgo!=null&&!b.dataset.tsh){e.preventDefault();e.stopPropagation();tshGo(b.dataset.tshgo);return}
  const H=TSG.hub,a=b.dataset.tsh;
  if(a==='tab'){H.tab=b.dataset.v;const el=document.getElementById('tsHub');if(el)el.outerHTML=tsHubHTML();tshTick();if(H.tab==='kayit')tshLoad(true);return}
  if(a==='src'){H.src=b.dataset.v;tshRefresh();return}if(a==='st'){H.st=b.dataset.v;tshRefresh();return}
  if(a==='pick'){const f=document.getElementById('tshFile');if(f)f.click();return}
  if(a==='ol-ok'||a==='ol-no'){if(S.ro)return;tshOlasi(b.dataset.id,+b.dataset.j,a==='ol-ok');return}
  if(a==='manual'){if(S.ro)return;const s=document.querySelector(`[data-tshsel="${CSS.escape(b.dataset.id)}"]`);if(!s||s.value===''){toast('Önce föy seçin.');return}tshManual(b.dataset.id,+s.value);return}
  if(a==='selall'){tshKayitList().filter(x=>!x.why).forEach(x=>H.sel.add(x.m.id));tshRefresh();return}
  if(a==='selnone'){H.sel.clear();tshRefresh();return}
  if(a==='del'){const L=tshKayitList().filter(x=>!x.why&&H.sel.has(x.m.id)).map(x=>x.m);await tsgPdfRun(L,'seçilen '+L.length+' gazete',e);H.sel.clear();await tshLoad(true);return}},true);
document.addEventListener('change',e=>{if(e.target&&e.target.id==='tshFile'){const fs=e.target.files;if(fs&&fs.length)tshUpload(fs);e.target.value=''}});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='tshQ'){TSG.hub.q=e.target.value;clearTimeout(TSG.hub.qt);TSG.hub.qt=setTimeout(tshRefresh,180)}});
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('#tshDrop');if(z){e.preventDefault();z.classList.add('over')}});
document.addEventListener('dragleave',e=>{const z=e.target.closest&&e.target.closest('#tshDrop');if(z)z.classList.remove('over')});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('#tshDrop');if(!z)return;e.preventDefault();z.classList.remove('over');if(e.dataTransfer&&e.dataTransfer.files.length)tshUpload(e.dataTransfer.files)});
/* analiz bitince havuz belgesini eşleştir */
{const _p=tsgProcess;tsgProcess=async function(m){await _p(m);if(m&&m.idx==='havuz'){if(m.status==='tamam'){try{await tshMatch(m)}catch(e){console.warn('tsg eşleşme',e)}}tshRefresh()}}}
/* ---------- föy: şirket kartında renkli zaman çizelgesi ---------- */
const TSG_EVC={kurulus:['#2DE2C4','Kuruluş'],adres:['#6cc3ff','Adres değişikliği'],sermaye:['#b9a4ff','Sermaye'],devir:['#FBBF24','Hisse devri'],ortaklik:['#FBBF24','Ortaklık'],gorev:['#5AA9FF','Görev / yetki'],unvan:['#FF9F43','Ünvan değişikliği'],tasfiye:['#ff7a7a','Tasfiye'],kapanis:['#ff5d5d','Kapanış / terkin']};
{const _co=tsgCoHTML;tsgCoHTML=function(c,R,linked){let h=_co(c,R,linked);try{const ev=c.olaylar.slice().sort((x,y)=>(tsgDKey(x.d)||'0').localeCompare(tsgDKey(y.d)||'0'));if(!ev.length)return h;
  const tl=`<div><h4 class="tsg-evh">Zaman çizelgesi · ${ev.length} olay</h4><div class="tsg-evl">${ev.map(e=>{const k=TSG_EVC[e.t]||['#8FB3A8',e.t||'Olay'];return `<div class="tsg-ev" style="--c:${k[0]}"><b>${esc(k[1])}</b><span class="d">${esc(e.d||'—')}</span><span class="x">${esc(e.txt||'')}</span>${tsgSrcChip(e.src)}</div>`}).join('')}</div></div>`;
  const at='<div class="tsg-tw"><table class="tsg-t tsg-pt">';return h.includes(at)?h.replace(at,tl+at):h}catch(err){return h}}}
/* @@TSGHUB bitir */
