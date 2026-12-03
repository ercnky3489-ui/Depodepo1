/* @@TSGTOPLU başla */
/* Seçilenler, aynı şirketin geçtiği BÜTÜN föylere toplu aktarılır (yalnızca kesin eşleşen föyler: sicil no / TCKN).
   Her föyde yalnızca boş alanlar dolar; dolu alan ezilmez; hiçbir veri silinmez. */
function tsgCkMap(box){const m=new Map(),on=new Set();box.querySelectorAll('.tsg-prop .tsg-ck[data-key]').forEach(x=>{const pc=x.closest('.tsg-pc');const ci=pc?pc.dataset.tsgc:'';m.set(x.dataset.key,{v:x.checked,ci});if(x.checked&&!x.disabled)on.add(ci)});return {m,on}}
/* bir föye, ana listedeki seçimle aynı aktarımı uygular (görünmez kopya üzerinde) */
function tsgApplyTo(R,ag,ck){const vI=TSG.view.ilgisiz;TSG.view.ilgisiz=false;let pr;try{pr=tsgProposals(ag,R)}finally{TSG.view.ilgisiz=vI}if(!pr||!pr.n)return 0;
  const box=document.createElement('div');box.innerHTML=`<div class="tsg-prop">${pr.html}</div>`;
  box.querySelectorAll('.tsg-ck[data-key]').forEach(x=>{const pc=x.closest('.tsg-pc');const ci=pc?pc.dataset.tsgc:'';const c=ag.sirketler[+ci];const r=c?tsgRel(R,c):null;
    if(!r||r.lvl!=='kesin'||!ck.on.has(ci)){x.checked=false;return}const k=ck.m.get(x.dataset.key);if(k)x.checked=k.v});
  if(!box.querySelector('.tsg-ck[data-key]:checked'))return 0;const t=toast;toast=function(){};try{tshAktarFor(box,R,ag)}finally{toast=t}return 1}
/* föydeki gazeteyi hedef föye bağla (kaynak gösterilsin) */
async function tsgLinkDocsTo(i,keys){const fc=TSG.cache.get(tsgFoy());if(!fc)return;for(const d of fc.docs){if(d.status!=='tamam'||d.gizli)continue;const a=fc.ana[d.id];if(!a)continue;
  try{const ag=tsgAggregate([Object.assign({},d,{ana:a})]);if(!ag.sirketler.some(c=>keys.has(c.key)))continue;const src=d.src?Object.assign({},d,{id:d.src}):d;await tshLink(src,i)}catch(e){console.warn('tsg bağla',e)}}}
/* föyün içinden “Seçilenleri föye aktar”: aynı şirketin geçtiği diğer föylere de */
{const _a=tsgAktar;tsgAktar=function(box){const R0=cur();const ag=TSG.ag;const ck=box?tsgCkMap(box):null;const sel=S.sel;_a(box);
  if(!R0||!ag||!ck||!ck.on.size||S.ro)return;const keys=new Set([...ck.on].map(ci=>(ag.sirketler[+ci]||{}).key).filter(Boolean));const names=[];
  for(const d of S.debtors){if(d.i===sel)continue;const R=S.research.get(d.i);if(!R)continue;
    if(!ag.sirketler.some((c,ci)=>ck.on.has(String(ci))&&(r=>r&&r.lvl==='kesin')(tsgRel(R,c))))continue;
    if(tsgApplyTo(R,ag,ck)){names.push(d.ad||'föy');TSG.cache.delete(S.pid+'--'+d.i);tsgLinkDocsTo(d.i,keys)}}
  if(names.length)setTimeout(()=>toast('Aynı şirketin geçtiği '+names.length+' föye daha aktarıldı: '+names.slice(0,4).join(', ')+(names.length>4?'…':''),4500,'ok'),400)}}
/* Aşamalar OCR kartı: tek liste, “Seçilenleri ilgili tüm föylere aktar” */
tshAkHTML=function(m){const h=m.hub;if(!h||S.ro)return '';const ids=[...new Set(h.links.map(x=>x.i))].sort((a,b)=>String(tshFoyLbl(a)).localeCompare(String(tshFoyLbl(b)),'tr'));if(!ids.length)return '';
  const ag=tshDocAg(m);if(!ag)return '<div class="tsh-res w">Föye aktarılacak bilgiler hazırlanıyor…</div>';
  const vI=TSG.view.ilgisiz;TSG.view.ilgisiz=false;const by=new Map();
  try{ids.forEach(i=>{const R=S.research.get(i);if(!R)return;const pr=tsgProposals(ag,R);if(!pr.n)return;const parts=pr.html.split('<div class="tsg-pc" data-tsgc="');
    for(let j=1;j<parts.length;j++){const ci=parts[j].slice(0,parts[j].indexOf('"'));const c=ag.sirketler[+ci];const r=c?tsgRel(R,c):null;const e=by.get(ci)||{blk:'',foys:[],olasi:[]};
      if(r&&r.lvl==='kesin'){e.foys.push(i);if(!e.blk)e.blk='<div class="tsg-pc" data-tsgc="'+parts[j]}else e.olasi.push(i);by.set(ci,e)}})}finally{TSG.view.ilgisiz=vI}
  const L=[...by.values()].filter(e=>e.blk);if(!L.length)return `<div class="tsh-akw"><div class="tsh-akh">📋 Föye aktarılacak bilgiler <small>· ${ids.length} föyde aktarılacak yeni bilgi yok</small></div></div>`;
  const all=new Set(L.flatMap(e=>e.foys));
  const blocks=L.map(e=>{const f=`<div class="tsh-akf">📁 ${e.foys.length} föye aktarılır: ${e.foys.map(i=>`<b>${esc(tshFoyLbl(i))}</b>`).join(', ')}${e.olasi.length?` <span>· olası (sorulacak): ${e.olasi.map(i=>esc(tshFoyLbl(i))).join(', ')}</span>`:''}</div>`;const k=e.blk.lastIndexOf('</div>');return e.blk.slice(0,k)+f+e.blk.slice(k)}).join('');
  return `<div class="tsh-akw"><div class="tsh-akh">📋 Föye aktarılacak bilgiler <small>· aynı şirketin geçtiği bütün föylere toplu · dolu alanlar ezilmez</small></div>
    <div class="tsh-ak" data-tshak="${esc(m.id)}|all"><div class="tsh-akb"><div class="tsg-prop">${blocks}</div><div class="tsh-tb"><button type="button" class="tsh-b p" data-tsh="ak" data-id="${esc(m.id)}">Seçilenleri ilgili tüm föylere aktar (${all.size} föy)</button></div></div></div></div>`};
tshAkRun=function(m){const ag=tshDocAg(m);const box=document.querySelector(`#tsHub [data-tshak="${CSS.escape(m.id+'|all')}"]`);if(!ag||!box)return 0;
  const ck=tsgCkMap(box);if(!ck.on.size)return 0;const names=[];[...new Set(m.hub.links.map(x=>x.i))].forEach(i=>{const R=S.research.get(i);if(!R)return;if(tsgApplyTo(R,ag,ck)){names.push(tshFoyLbl(i));TSG.cache.delete(S.pid+'--'+i)}});
  toast(names.length?'Aktarıldı · '+names.length+' föy: '+names.slice(0,4).join(', ')+(names.length>4?'…':''):'Aktarılacak yeni bilgi yok',4000,names.length?'ok':undefined);return names.length||-1};
/* Aşamalar şirket listesi: şirket adına tıklayınca föyün Ticaret Sicil Gazetesi sekmesinde o şirketin detayına git */
{const _s=tshSirketHTML;tshSirketHTML=function(){let h=_s();return h.replace(/<tr class="go" data-tshgo="(\d+)"><td><b>([^<]*)<\/b>/g,(x,i,u)=>`<tr class="go" data-tshgo="${i}"><td class="tsh-cog"><b class="tsh-cn">${u}</b><button type="button" class="tsh-cgo" title="Föyde bu şirketin Ticaret Sicil Gazetesi detayını aç">Şirkete git →</button>`)}}
{const _co=tsgCoHTML;tsgCoHTML=function(c,R,linked){const h=_co(c,R,linked);return h.replace('<article class="tsg-co-card',`<article data-tsgun="${esc(tsgFold(c.unvan||''))}" data-tsgsic="${esc(String(c.sicil||'').replace(/\D/g,''))}" class="tsg-co-card`)}}
function tsgGoCo(i,un,sic){tshGo(i);let n=0;const f=tsgFold(un||''),s=String(sic||'').replace(/\D/g,'');
  const t=setInterval(()=>{const box=document.getElementById('tsgBox');const cs=box?[...box.querySelectorAll('article.tsg-co-card[data-tsgun]')]:[];
    const el=cs.find(a=>s&&a.dataset.tsgsic===s)||cs.find(a=>a.dataset.tsgun===f)||cs.find(a=>f&&(a.dataset.tsgun.includes(f)||f.includes(a.dataset.tsgun)));
    if(el){clearInterval(t);const d=el.closest('details');if(d)d.open=true;el.scrollIntoView({behavior:fxRM()?'auto':'smooth',block:'start'});el.classList.add('tsg-flash');setTimeout(()=>el.classList.remove('tsg-flash'),2200);return}
    if(++n>40){clearInterval(t);if(box&&cs.length===0)toast('Bu föyde bu şirket için okunmuş gazete yok · Ticaret Sicil Gazetesi sekmesi açıldı',3500)}},250)}
window.addEventListener('click',e=>{const td=e.target.closest&&e.target.closest('#tsHub td.tsh-cog');if(!td)return;const tr=td.closest('tr[data-tshgo]');if(!tr)return;e.stopImmediatePropagation();if(!e.target.closest('.tsh-cgo'))return;e.preventDefault();
  const un=(td.querySelector('b')||{}).textContent||'';const sm=(td.querySelector('small')||{}).textContent||'';const sic=(sm.match(/sicil\s+([\d\-]+)/)||[])[1]||'';tsgGoCo(+tr.dataset.tshgo,un,sic)},true);
/* aynı ada sahip farklı föyler: dosya numarasıyla ayrılır */
{const _r=tshRows;tshRows=function(){const L=_r();L.forEach(g=>{const c=new Map();g.foyL.forEach(f=>{const k=tshFold(f.d.ad);c.set(k,(c.get(k)||0)+1)});g.foyL.forEach(f=>{f.dup=c.get(tshFold(f.d.ad))>1})});return L}}
{const st=document.createElement('style');st.textContent=`.tsh-t tr.go td.tsh-cog{cursor:auto}.tsh-t td.tsh-cog,.tsh-t td.tsh-cog b,.tsh-t td.tsh-cog small{user-select:text;-webkit-user-select:text;cursor:text}.tsh-cn{display:inline}.tsh-cgo{display:inline-flex;align-items:center;margin:0 0 0 6px;padding:1px 7px;border:1px solid rgba(255,159,67,.45);border-radius:999px;background:transparent;color:#FF9F43;font:inherit;font-size:10.5px;font-weight:700;cursor:pointer;vertical-align:1px;white-space:nowrap;user-select:none;-webkit-user-select:none}.tsh-cgo:hover{background:rgba(255,159,67,.14)}.tsg-co-card.tsg-flash{outline:3px solid #FF9F43;outline-offset:3px;transition:outline-color .4s}
.tsh-akf{font-size:11.5px;color:var(--muted,#8fa7a0);padding:4px 2px 0}.tsh-akf b{color:var(--ink)}.tsh-akf span{color:#FBBF24}#tsHub .tsh-t tbody td{border-bottom:2px solid color-mix(in srgb,var(--ink) 28%,transparent);padding-top:12px;padding-bottom:12px}#tsHub .tsh-t tbody tr:nth-child(even) td{background:color-mix(in srgb,var(--ink) 4%,transparent)}#tsHub .tsh-t tbody tr:last-child td{border-bottom:0}.tsg-co-card .tsv{margin:8px 0 12px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2)}`;document.head.appendChild(st)}
/* @@TSGTOPLU bitir */
