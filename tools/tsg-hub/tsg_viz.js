/* @@TSGVIZ başla */
/* Gazeteden görünümü (seçilen 1 + 4 + 10): tek cümlelik özet, mini zaman çizelgesi, sermaye eğrisi.
   Yalnızca ANALİZ EDİLMİŞ gazetelerden dolar; okunmamış şirkette “— gazete okunmadı”.
   Aşamalar'da föye aktarma seçimi (föydeki gibi) ve gazetenin ilgili bütün föylere bağlanması. Hiçbir veri silinmez; dolu alan ezilmez. */
const TSV_SH={kurulus:'kuruluş',adres:'adres',sermaye:'sermaye',devir:'hisse devri',ortaklik:'ortaklık',gorev:'yetki',unvan:'ünvan',tasfiye:'tasfiye',kapanis:'terkin'};
function tsvNum(t){const m=String(t||'').replace(/\s/g,'').match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/);if(!m)return NaN;return parseFloat(m[0].replace(/\./g,'').replace(',','.'))}
function tsvMoney(n){if(!(n>0))return '';if(n>=1e6)return (n/1e6).toLocaleString('tr-TR',{maximumFractionDigits:1})+' M TL';return Math.round(n).toLocaleString('tr-TR')+' TL'}
function tsvY(d){const k=String(tsgDKey(d)||'');const m=k.match(/(19|20)\d\d/)||String(d||'').match(/(19|20)\d\d/);return m?m[0]:''}
const tsvSort=a=>a.slice().sort((x,y)=>(tsgDKey(x.d)||'0').localeCompare(tsgDKey(y.d)||'0'));
/* 1 · mini zaman çizelgesi (en çok 6 olay: kuruluş, tasfiye/terkin ve en yeniler) */
function tsvTimeline(c){const ev=tsvSort(c.olaylar||[]).filter(e=>tsvY(e.d));if(!ev.length)return '';let pick=ev;
  if(ev.length>6){const must=new Set([ev[0],...ev.filter(e=>e.t==='tasfiye'||e.t==='kapanis')]);const rest=ev.filter(e=>!must.has(e));pick=ev.filter(e=>must.has(e)||rest.slice(-Math.max(0,6-must.size)).includes(e))}
  return `<div class="tsv-tl" role="list" aria-label="Gazetelerdeki olaylar">${pick.map(e=>{const k=TSG_EVC[e.t]||['#8FB3A8',e.t];return `<i role="listitem" style="--c:${k[0]}" title="${esc((e.d||'')+' · '+k[1]+(e.txt?' · '+e.txt:''))}"><b>${esc(tsvY(e.d))}</b>${esc(TSV_SH[e.t]||k[1])}</i>`}).join('')}</div>`}
/* 4 · sermaye eğrisi */
function tsvSpark(c){const v=(c.sermayeler||[]).map(x=>({n:tsvNum(x.v),y:tsvY(x.d)})).filter(x=>x.n>0);if(!v.length)return '';
  if(v.length===1)return `<div class="tsv-sp"><div class="v"><b>${esc(tsvMoney(v[0].n))}</b><small>sermaye${v[0].y?' · '+esc(v[0].y):''}</small></div></div>`;
  const W=120,H=30,mx=Math.max(...v.map(x=>x.n)),mn=Math.min(...v.map(x=>x.n)),lg=x=>Math.log10(x);const span=lg(mx)-lg(mn)||1;
  const pts=v.map((x,i)=>[4+i*(W-8)/(v.length-1),H-4-((lg(x.n)-lg(mn))/span)*(H-8)]);const a=v[0],z=v[v.length-1];const up=z.n>=a.n;
  return `<div class="tsv-sp"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${pts.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${up?'#10d9a0':'#f87171'}" stroke-width="2"/>${pts.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i===pts.length-1?3.2:2.2}" fill="${i===pts.length-1?(up?'#10d9a0':'#f87171'):'#6ee7b7'}"/>`).join('')}</svg>
    <div class="v"><b>${esc(tsvMoney(a.n))} → ${esc(tsvMoney(z.n))}</b><small>${v.length-1} sermaye değişikliği${a.y&&z.y?' · '+esc(a.y)+'–'+esc(z.y):''}</small></div></div>`}
/* 10 · tek cümlelik icra özeti (Rs: şirketin geçtiği föyler) */
function tsvSentence(c,Rs){const out=[];const ev=tsvSort(c.olaylar||[]);const kur=ev.find(e=>e.t==='kurulus');const sv=(c.sermayeler||[]).map(x=>tsvNum(x.v)).filter(n=>n>0);
  if(kur&&tsvY(kur.d))out.push(`${esc(tsvY(kur.d))} yılında${sv.length?' '+esc(tsvMoney(sv[0]))+' sermaye ile':''} kurulmuş${sv.length>1?', sermayesi <mark>'+esc(tsvMoney(sv[sv.length-1]))+'</mark> olmuş':''}.`);
  else if(sv.length)out.push(`Sermayesi <mark>${esc(tsvMoney(sv[sv.length-1]))}</mark>.`);
  const seen=new Set();let np=0;
  for(const R of Rs||[]){if(!R)continue;for(const q of c.kisiler||[]){if(np>=2)break;const fp=tsgFoyP(R,q);if(!fp)continue;const k=tsgFold(q.ad);if(seen.has(k))continue;seen.add(k);np++;
    const g=(q.gorevler||[]).filter(r=>!/ortak/i.test(r));const ort=(q.gorevler||[]).some(r=>/ortak/i.test(r))||q.pay;
    out.push(`Föydeki <mark>${esc(q.ad)}</mark>${fp.lvl==='olasi'?' (adı aynı)':''} ${[g.length?g.join(', ').toLocaleLowerCase('tr-TR'):'',ort?'ortak'+(q.pay&&q.pay.tutar?' ('+esc(q.pay.tutar)+')':''):''].filter(Boolean).join(' ve ')||'ilanda geçiyor'}${q.guncel?'':' (geçmişte)'}.`)}}
  if(!np){const y=(c.kisiler||[]).find(q=>q.guncel&&(q.gorevler||[]).some(r=>/Müdür|Yönetim|Temsil/.test(r)));if(y)out.push(`Yetkili: ${esc(y.ad)} (${esc((y.gorevler||[]).filter(r=>!/ortak/i.test(r)).join(', ').toLocaleLowerCase('tr-TR'))}).`)}
  const tas=ev.filter(e=>e.t==='tasfiye'||e.t==='kapanis').pop();
  if(tas)out.push(`<span class="rd">${esc(tas.d||tsvY(tas.d))} tarihinde ${tas.t==='kapanis'?'terkin edilmiş / kapanmış':'tasfiyeye girmiş'}.</span>`);
  else{const l=ev[ev.length-1];if(l&&l!==kur)out.push(`Son ilan: ${esc(l.d||'')} · ${esc(TSV_SH[l.t]||(TSG_EVC[l.t]||['',''])[1]||'olay')}.`)}
  const nd=new Set((c.ilanlar||[]).map(i=>i.doc)).size;
  return `<div class="tsv-sen">${out.join(' ')} <span class="tsv-src">📄 ${nd} gazete · ${(c.ilanlar||[]).length} ilan</span></div>`}
function tsvBlock(c,Rs,opt){opt=opt||{};return `<div class="tsv">${tsvSentence(c,Rs)}<div class="tsv-g">${opt.noTl?'':tsvTimeline(c)}${tsvSpark(c)}</div></div>`}
/* ---------- Aşamalar: analiz edilmiş bütün gazetelerin birleşik görünümü ---------- */
TSG.hub.anaC=TSG.hub.anaC||new Map();
async function tsvAna(d){const id=d.src||d.id;const k=id+'#'+(d.an||1)+'#'+(d.analizAt||'');const H=TSG.hub;if(H.anaC.has(k))return H.anaC.get(k);let a=null;try{a=await TSGS.getAna(id,d.an)}catch(e){}H.anaC.set(k,a);return a}
async function tshVizLoad(){const H=TSG.hub;if(H.vizBusy)return;const docs=[...(H.all||[]),...(H.docs||[])].filter(d=>d.status==='tamam'&&!d.gizli&&!d.src);
  const sig=S.pid+'|'+docs.map(d=>d.id+':'+(d.an||1)+':'+(d.analizAt||'')).sort().join(',');if(H.viz&&H.viz.sig===sig)return;H.vizBusy=true;
  try{const L=[];for(const d of docs){const ana=await tsvAna(d);if(ana&&Array.isArray(ana.ilanlar))L.push(Object.assign({},d,{ana}))}
    const ag=tsgAggregate(L);const byKey=new Map(),bySic=new Map(),byUn=new Map();
    ag.sirketler.forEach(c=>{byKey.set(c.key,c);const s=String(c.sicil||'').replace(/\D/g,'');if(s)bySic.set(s+'|'+tshFold(c.unvan).split(' ')[0],c);[c.unvan,...(c.unvanlar||[]).map(u=>u.v)].forEach(u=>{const f=tshFold(u);if(f&&!byUn.has(f))byUn.set(f,c)})});
    H.viz={sig,byKey,bySic,byUn,n:L.length}}catch(e){console.warn('tsg görünüm',e)}H.vizBusy=false;try{if(document.getElementById('tsHub'))tshRefresh()}catch(e){}}
function tsvFind(g){const V=TSG.hub.viz;if(!V)return null;for(const f of g.foyL||[])for(const e of f.es||[])for(const k of e.tsgRef||[])if(V.byKey.has(k))return V.byKey.get(k);
  const s=String(g.sicil||'').replace(/\D/g,'');if(s){const c=V.bySic.get(s+'|'+tshFold(g.unvan).split(' ')[0]);if(c)return c}return V.byUn.get(tshFold(g.unvan))||null}
/* satırlar: A→Z, föyler tek tek A→Z, MERSİS'ten sicil müdürlüğü, durum analizden */
{const _r=tshRows;tshRows=function(){const L=_r();const cmp=(a,b)=>String(a||'').localeCompare(String(b||''),'tr',{sensitivity:'base'});
  L.forEach(g=>{g.foyL.sort((a,b)=>cmp(a.d.ad,b.d.ad));if(!g.mud){for(const f of g.foyL){for(const e of f.es){if(e&&e.mudurluk){g.mud=e.mudurluk;break}}if(g.mud)break}}
    g.tsv=tsvFind(g);if(g.tsv)g.st='var'});return L.sort((a,b)=>cmp(a.unvan,b.unvan))}}
function tsvCell(r){const H=TSG.hub;if(!H.viz){setTimeout(()=>tshVizLoad(),0);return '<span class="dim">Gazeteler yükleniyor…</span>'}
  if(r.tsv)return tsvBlock(r.tsv,r.foyL.map(f=>f.R));return r.st==='var'?'<span class="dim">Var olarak işaretli · analiz edilmiş gazete yok</span>':'<span class="dim">— gazete okunmadı</span>'}
/* föy: şirket kartının başında özet + çizelge + sermaye */
{const _co=tsgCoHTML;tsgCoHTML=function(c,R,linked){let h=_co(c,R,linked);try{if(!(c.ilanlar||[]).length)return h;const blk=tsvBlock(c,[R]);const a=h.indexOf('<div><h4 class="tsg-evh">');
  if(a>=0)return h.slice(0,a)+blk+h.slice(a);const b=h.indexOf('<div class="tsg-tw">');return b>=0?h.slice(0,b)+blk+h.slice(b):h+blk}catch(e){return h}}}
/* ---------- eşleştirme: bilgi yazılmaz, yalnızca ilgili BÜTÜN föylere bağlanır; aktarılacak bilgileri kullanıcı seçer ---------- */
{const _l=tshLink;tshLink=async function(mm,i){return _l(mm,i,null,null)}}
/* föyden yüklenen gazete de, şirketin geçtiği diğer föylere bağlanır */
{const _p=tsgProcess;tsgProcess=async function(m){await _p(m);if(m&&m.idx!=='havuz'&&!m.src&&m.status==='tamam'){try{await tshMatch(m)}catch(e){console.warn('tsg föyler arası',e)}}}}
/* eski föy gazeteleri: Aşamalar açılınca bir kez ilgili diğer föylere bağlanır (yalnızca bağlantı eklenir) */
{const _l=tshLoad;tshLoad=async function(force){await _l(force);const H=TSG.hub;try{if(!S.ro)for(const d of (H.all||[])){if(d.status==='tamam'&&!d.hub&&!d.gizli&&!d.src){try{await tshMatch(d)}catch(e){console.warn('tsg föyler arası',e)}}}}catch(e){}try{await tshVizLoad()}catch(e){}}}
/* ---------- Aşamalar OCR kartı: föye aktarılacak bilgiler (föydeki seçimle aynı) ---------- */
TSG.hub.agC=TSG.hub.agC||new Map();
function tshDocAg(m){const H=TSG.hub;const k=m.id+'#'+(m.an||1)+'#'+(m.analizAt||'');if(H.agC.has(k))return H.agC.get(k);H.agC.set(k,null);
  tsvAna(m).then(ana=>{if(ana){H.agC.set(k,tsgAggregate([Object.assign({},m,{ana})]));tshRefresh()}});return null}
function tshAkHTML(m){const h=m.hub;if(!h||S.ro)return '';const ids=[...new Set(h.links.map(x=>x.i))].sort((a,b)=>String(tshFoyLbl(a)).localeCompare(String(tshFoyLbl(b)),'tr'));if(!ids.length)return '';
  const ag=tshDocAg(m);if(!ag)return '<div class="tsh-res w">Föye aktarılacak bilgiler hazırlanıyor…</div>';let tot=0;
  const vI=TSG.view.ilgisiz;TSG.view.ilgisiz=false;const blocks=ids.map(i=>{const R=S.research.get(i);if(!R)return '';TSG._ilg=0;let pr;try{pr=tsgProposals(ag,R)}finally{TSG.view.ilgisiz=vI}TSG.view.ilgisiz=false;tot+=pr.n;
    return `<details class="tsh-ak" data-tshak="${esc(m.id)}|${i}"${pr.n?' open':''}><summary><b>${esc(tshFoyLbl(i))}</b> · ${pr.n?pr.n+' öneri':'aktarılacak yeni bilgi yok'}</summary>${pr.n?`<div class="tsh-akb"><div class="tsg-prop">${pr.html}</div><div class="tsh-tb"><button type="button" class="tsh-b p" data-tsh="ak" data-id="${esc(m.id)}" data-i="${i}">Seçilenleri bu föye aktar</button><button type="button" class="tsh-b" data-tsh="akgo" data-i="${i}">Föyü aç →</button></div></div>`:''}</details>`}).join('');TSG.view.ilgisiz=vI;
  return `<div class="tsh-akw"><div class="tsh-akh">📋 Föye aktarılacak bilgiler <small>· dolu alanlar ezilmez · kutuları siz seçersiniz</small>${tot&&ids.length>1?`<button type="button" class="tsh-b p" data-tsh="akall" data-id="${esc(m.id)}">Seçilenleri tüm föylere aktar</button>`:''}</div>${blocks}</div>`}

function tshAkRun(m,i){const R=S.research.get(i);const ag=tshDocAg(m);const box=document.querySelector(`#tsHub [data-tshak="${CSS.escape(m.id+'|'+i)}"]`);if(!R||!ag||!box)return 0;
  if(!box.querySelector('.tsg-prop .tsg-ck[data-key]:checked:not(:disabled)'))return 0;tshAktarFor(box,R,ag);TSG.cache.delete(S.pid+'--'+i);return 1}
document.addEventListener('click',e=>{const b=e.target.closest('#tsHub [data-tsh="ak"],#tsHub [data-tsh="akall"],#tsHub [data-tsh="akgo"],#tsHub [data-tshak] [data-tsg="karar"]');if(!b)return;e.preventDefault();e.stopPropagation();
  if(b.dataset.tsh==='akgo'){tshGo(+b.dataset.i);return}
  if(b.dataset.tsg==='karar'){const [id,i]=b.closest('[data-tshak]').dataset.tshak.split('|');const R=S.research.get(+i);if(!R||S.ro)return;R.tsg=R.tsg||{};R.tsg.karar=Object.assign({},R.tsg.karar||{},{[b.dataset.k]:b.dataset.v});logAct(R,'Ticaret Sicili Gazetesi (Aşamalar) eşleşme kararı: '+(b.dataset.v==='ayni'?'aynı':'farklı'));touch(R,true);tshRefresh();return}
  const m=(TSG.hub.docs||[]).find(x=>x.id===b.dataset.id);if(!m||S.ro)return;
  if(b.dataset.tsh==='ak'){if(!tshAkRun(m,+b.dataset.i))toast('Aktarılacak satır seçilmedi.');tshRefresh();return}
  let n=0;[...new Set(m.hub.links.map(x=>x.i))].forEach(i=>{n+=tshAkRun(m,i)});if(!n)toast('Aktarılacak satır seçilmedi.');tshRefresh()},true);
/* grup kutusu: şirketin bütün önerileri */
document.addEventListener('change',e=>{const g=e.target.closest('#tsHub .tsg-ck.grp');if(!g)return;const pc=g.closest('.tsg-pc');if(pc)pc.querySelectorAll('.tsg-ck[data-key]:not(:disabled)').forEach(x=>{x.checked=g.checked})});
/* yenilemede seçimler ve açık bölümler korunur */
{const _r=tshRefresh;tshRefresh=function(){const hub=document.getElementById('tsHub');const st=new Map(),op=new Map();
  if(hub){hub.querySelectorAll('[data-tshak]').forEach(w=>{op.set(w.dataset.tshak,w.open);w.querySelectorAll('.tsg-ck').forEach(x=>st.set(w.dataset.tshak+'§'+(x.dataset.key||x.dataset.grp),x.checked));w.querySelectorAll('details.tsg-pd').forEach((d,j)=>op.set(w.dataset.tshak+'§d'+j,d.open))})}
  _r();const h2=document.getElementById('tsHub');if(!h2||!st.size&&!op.size)return;
  h2.querySelectorAll('[data-tshak]').forEach(w=>{const k=w.dataset.tshak;if(op.has(k))w.open=op.get(k);w.querySelectorAll('.tsg-ck').forEach(x=>{const kk=k+'§'+(x.dataset.key||x.dataset.grp);if(st.has(kk))x.checked=st.get(kk)});w.querySelectorAll('details.tsg-pd').forEach((d,j)=>{if(op.has(k+'§d'+j))d.open=op.get(k+'§d'+j)})})}}
function tshAktarFor(box,R,ag){if(!R||!ag)return;if(S.ro){toast('Yalnızca görüntüleme yetkiniz var.');return}let nc=0,nf=0,np=0;R.tsg=R.tsg||{};const done={};
  if(!box.querySelector('.tsg-prop .tsg-ck[data-key]:checked:not(:disabled)')){toast('Aktarılacak satır seçilmedi.');return}
  ag.sirketler.forEach((c,ci)=>{const m=tsgFoyCo(R,c);let k=m?tsgKarar(R,'c|'+c.key+'|'+m.c.id):'';const ob=box.querySelector(`[data-tsgo="${ci}"]`);
    if(m&&m.lvl==='olasi'&&!k&&ob&&ob.checked){k='ayni';R.tsg.karar=Object.assign({},R.tsg.karar||{},{['c|'+c.key+'|'+m.c.id]:'ayni'});done[ob.dataset.key]=1;var nowOk=true}else var nowOk=false;
    if(m&&m.lvl==='olasi'&&!k)return;let target=m&&(m.lvl==='kesin'||k==='ayni')?m.c:null;const want=tsgWant(c,true);
    const nb=box.querySelector(`[data-tsgn="${ci}"]`);
    if(!target&&nb&&nb.checked){const foyKisi=c.kisiler.map(q=>tsgFoyP(R,q)).find(x=>x&&x.lvl==='kesin');const bor=foyKisi&&/Borçlu/.test(foyKisi.p.rol);
      target=newCompany(Object.assign({},want,{iliski:foyKisi?(bor?ILISKI[1]:foyKisi.p.rol==='Hane'?ILISKI[2]:ILISKI[4]):ILISKI[4],kaynakKisi:foyKisi?foyKisi.p.id:'',tsgRef:[c.key]}));ensureSrc({persons:[],companies:[target]});R.companies.push(target);nc++;done[nb.dataset.key]=1}
    else if(target&&nowOk){Object.entries(want).forEach(([f,v])=>{if(v&&!String(target[f]||'').trim()&&!(f==='durum'&&v==='Aktif'&&target.durum)){target[f]=v;nf++}});target.tsgRef=[...new Set([...(target.tsgRef||[]),c.key])]}
    else if(target){box.querySelectorAll(`[data-tsgf^="${ci}|"]:checked`).forEach(x=>{const f=x.dataset.tsgf.split('|')[1];if(want[f]&&!String(target[f]||'').trim()){target[f]=want[f];nf++}done[x.dataset.key]=1});target.tsgRef=[...new Set([...(target.tsgRef||[]),c.key])]}
    if(!target)return;target.src=target.src||{};const v=target.src.tsg=target.src.tsg||{s:'',n:''};const note='TSG: '+c.ilanlar.length+' ilan'+(c.ilanlar.length?' ('+[...new Set(c.ilanlar.map(i=>i.tescil||i.gTarih).filter(Boolean))].join(', ')+')':'')+' · '+c.durum;
    v.s='var';if(!String(v.n||'').includes('TSG:'))v.n=v.n&&v.n.trim()?v.n.trim()+' · '+note:note;
    const foyNote=[];box.querySelectorAll(`[data-tsgp^="${ci}|"]:checked:not(:disabled)`).forEach(x=>{const q=c.kisiler[+x.dataset.tsgp.split('|')[1]];if(!q)return;done[x.dataset.key]=1;if((R.persons||[]).some(p=>p.sirket===target.id&&((q.tc&&p.kimlik===q.tc)||tsgFold(p.ad)===tsgFold(q.ad))))return;
      const fp=tsgFoyP(R,q);if(fp&&fp.lvl==='kesin'){foyNote.push(q.ad+' (föyde '+fp.p.rol+'): '+[q.gorevler.join(', ')||'ortak',q.pay&&q.pay.tutar,q.guncel?'':'geçmiş'].filter(Boolean).join(', '));if(!target.kaynakKisi)target.kaynakKisi=fp.p.id;return}
      const role=tsgRole(q);R.persons.push(newPerson({rol:role,ad:q.ad,kimlik:q.tc&&q.tcOk?q.tc:'',sirket:target.id,ortakDurum:role==='Ortak'?(q.guncel?'Aktif':'Pasif'):'',pay:[q.pay&&q.pay.tutar,q.gorevler.filter(r=>!/ortak/i.test(r)).join(', '),q.guncel?'':'geçmiş'].filter(Boolean).join(' · '),tsgRef:[c.key]}));np++});
    if(foyNote.length){const t=' · Föydeki kişiler: '+foyNote.join('; ');if(!v.n.includes(t))v.n+=t}});
  R.tsg.aktarildi=Object.assign({},R.tsg.aktarildi||{},done);ensureSrc(R);R.tsg.aktarAt=new Date().toISOString();logAct(R,'Ticaret Sicili Gazetesi (Aşamalar) föye aktarıldı · '+nc+' şirket, '+nf+' alan, '+np+' kişi');touch(R,true);
  toast('Föye aktarıldı: '+nc+' şirket, '+nf+' alan, '+np+' kişi · aktarılanlar listeden kaldırıldı',3500,'ok')}
{const st=document.createElement('style');st.textContent=`
.tsv{display:flex;flex-direction:column;gap:7px;min-width:300px}.tsv-sen{font-size:12.5px;line-height:1.5;color:var(--ink)}.tsv-sen mark{background:none;color:#FBBF24;font-weight:800}.tsv-sen .rd{color:#ff7a7a;font-weight:800}.tsv-sen .tsv-src{color:#2DE2C4;font-size:11px;font-weight:700;white-space:nowrap}
.tsv-g{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}
.tsv-tl{display:flex;position:relative;min-width:230px;flex:1 1 260px;max-width:520px}.tsv-tl:before{content:"";position:absolute;left:8px;right:8px;top:5px;height:2px;background:var(--line)}
.tsv-tl i{position:relative;flex:1;font-style:normal;font-size:10.5px;color:var(--muted,#8fa7a0);text-align:center;line-height:1.25;min-width:0}.tsv-tl i:before{content:"";display:block;width:11px;height:11px;border-radius:50%;margin:0 auto 3px;background:var(--c);box-shadow:0 0 0 3px var(--surface,#0f1d19)}.tsv-tl i b{display:block;color:var(--ink);font-size:11px}
.tsv-sp{display:flex;gap:8px;align-items:center}.tsv-sp svg{flex:none}.tsv-sp .v b{display:block;font-size:12px;color:#10d9a0;white-space:nowrap}.tsv-sp .v small{display:block;color:var(--muted,#8fa7a0);font-size:10.5px}
.tsh-t td.tsv-td{min-width:330px}.tsh-fyl{display:flex;flex-direction:column;align-items:flex-start;gap:3px}.tsh-fyl .tsh-fy{margin:0;white-space:nowrap}.tsh-mud{display:block;color:#7dd3fc;font-size:11px}.tsh-t .dim{color:var(--muted,#8fa7a0);font-style:italic;font-size:12px}
.tsg-co .tsv{margin:8px 0 12px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2)}
.tsh-akw{margin-top:8px;border-top:1px dashed var(--line);padding-top:8px}.tsh-akh{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-weight:800;font-size:12.5px;margin-bottom:6px}.tsh-akh small{font-weight:500;color:var(--muted,#8fa7a0)}.tsh-akh .tsh-b{margin-left:auto}
.tsh-ak{border:1px solid var(--line);border-radius:9px;margin:0 0 6px;background:var(--surface-2)}.tsh-ak>summary{cursor:pointer;padding:6px 10px;font-size:12px}.tsh-akb{padding:4px 10px 10px}.tsh-akb .tsg-pc{margin-bottom:6px}.tsh-akb .tsg-pch{flex-wrap:nowrap!important;align-items:flex-start}.tsh-akb .tsg-pcl{flex:1 1 auto;min-width:0;white-space:normal!important;flex-wrap:wrap!important;overflow:visible!important}.tsh-akb .tsg-pcl b{white-space:normal}.tsh-akb .tsg-pcl .tsg-lv,.tsh-akb .tsg-pcl .tsg-to{max-width:100%!important;white-space:normal}.tsh-cards .tsh-card:has(.tsh-akw .tsg-prop){grid-column:span 2}.tsh-akb input[type=checkbox]{width:auto!important;min-width:0!important;flex:none!important;margin:3px 0 0!important;padding:0!important}`;document.head.appendChild(st)}
/* @@TSGVIZ bitir */
