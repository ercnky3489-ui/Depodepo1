/* ===== ✅ FÖY KONTROL ŞERİDİ: her kişi/şirket kartının başında kaynak rozetleri =====
   Kural (ajanlarla aynı): GİB faal ya da SGK yetkili / MERSİS / TSG / UYAP hisse kaydı varsa e-vergi levhası GEREKLİ;
   kişinin bağlı şirketlerinin (MERSİS / UYAP / levhayla eklenen) ve SGK yetkili işyerlerinin levhası “Şirket levhası x/y” olarak sayılır.
   Rozete tıklayınca ilgili yapıştırma penceresi açılır. Yalnız gösterim: veri değiştirmez. */
const FS_GL={faal:'Faal',pot:'Potansiyel',terk:'Terk',yok:'Yok',var:'Var'};
const fsF=x=>(typeof meFold==='function'?meFold(x):String(x||'').toLocaleUpperCase('tr')).replace(/\s+/g,' ').trim();
function fsSt(e,k){const s=((e.src||{})[k]||{});return s.s==='var'?'var':s.s==='yok'?'yok':''}
function fsGib(e){const g=typeof gibInfo==='function'?gibInfo(e):null;const c=g&&g.durum?gibDurumClass(g.durum):'';return c||fsSt(e,'gib')}
function fsLevha(e){if(((e.src||{}).levha||{}).s==='terk')return 'terk';if((e.levhalar||[]).length)return 'var';const o=(e.src||{}).levha||{};if(o.s==='yok'&&o._re)return 're';return o.s==='var'?'var':o.s==='yok'?'yok':o.s==='terk'?'terk':''}
function fsCos(R,e){let L=[];try{L=typeof mmeCos==='function'?mmeCos(R,e):[]}catch(x){}(R.companies||[]).forEach(c=>{if(c.kaynakKisi===e.id&&!L.includes(c))L.push(c)});return L}
function fsPerson(R,e){const out=[];const has=!!String(e.kimlik||'').replace(/\D/g,'');
  const g=fsGib(e);out.push(g?{k:'gib',ok:true,t:'GİB · '+FS_GL[g]}:{k:'gib',ok:false,t:'GİB bakılmadı',need:has});
  const why=[];if(g==='faal')why.push('GİB faal');let pos={why:[]};try{pos=lvPosOf(R,e)}catch(x){}pos.why.forEach(w=>why.push(w));
  const cos=fsCos(R,e);if(cos.some(c=>(c.uyap||[]).length))why.push('UYAP hisse');
  const lv=fsLevha(e);
  if(lv==='var')out.push({k:'levha',ok:true,t:'Levha · Var'});
  else if(lv==='re')out.push({k:'levha',ok:false,need:true,t:'Levha yeniden sorgulanmalı',w:((e.src||{}).levha||{})._re});
  else if(lv==='terk')out.push({k:'levha',ok:true,t:'Levha · Terk'});
  else if(lv==='yok')out.push({k:'levha',ok:true,t:'Levha · Yok'+(/otomatik/i.test(String(((e.src||{}).levha||{}).n||''))?' (otomatik)':'')});
  else if(why.length)out.push({k:'levha',ok:false,need:true,t:'Levha gerekli',w:why.join(', ')});
  else out.push({k:'levha',ok:null,t:'Levha · gerekmiyor'});
  const sy=fsSt(e,'sgkyet');out.push(sy?{k:'sgk',ok:true,t:'SGK yetkili · '+FS_GL[sy]+((e.sgkYet||[]).length?' ('+e.sgkYet.length+')':'')}:{k:'sgk',ok:false,t:'SGK yetkili bakılmadı',need:has});
  const ms=fsSt(e,'mersis')||(cos.some(c=>c.mersis||c.mfAt)?'var':'');out.push(ms?{k:'mersis',ok:true,t:'MERSİS · '+FS_GL[ms]}:{k:'mersis',ok:false,t:'MERSİS bakılmadı',need:has});
  /* şirket levhaları: bağlı şirket kayıtları + SGK yetkili işyerleri (şirket kaydıyla eşleşmeyenler bekliyor sayılır) */
  const items=cos.map(c=>({ad:c.unvan||'',c,done:!!fsLevha(c)&&fsLevha(c)!=='re'}));const seen=new Set(items.map(x=>fsF(x.ad)));
  (e.sgkYet||[]).forEach(y=>{const n=fsF(y.unvan);if(!n||seen.has(n))return;seen.add(n);const c=(R.companies||[]).find(x=>fsF(x.unvan)===n);items.push({ad:y.unvan,c:c||null,done:!!(c&&fsLevha(c)&&fsLevha(c)!=='re')})});
  if(items.length){const d=items.filter(x=>x.done).length;out.push({k:'colevha',ok:d===items.length,need:d<items.length,t:'Şirket levhası '+d+'/'+items.length,w:items.filter(x=>!x.done).map(x=>x.ad).slice(0,4).join(', '),todo:items.find(x=>!x.done)})}
  return out}
function fsCompany(R,c){const out=[];const lv=fsLevha(c);out.push(lv==='var'||lv==='yok'||lv==='terk'?{k:'levha',ok:true,t:'Levha · '+FS_GL[lv]}:{k:'levha',ok:false,need:true,t:lv==='re'?'Levha yeniden sorgulanmalı':'Levha bakılmadı'});
  const ms=c.mersis||c.mfAt||fsSt(c,'mersis')==='var'?'var':fsSt(c,'mersis');out.push(ms?{k:'mersis',ok:true,t:'MERSİS · '+FS_GL[ms]}:{k:'mersis',ok:false,t:'MERSİS bakılmadı',need:true});
  const ts=fsSt(c,'tsg');out.push(ts?{k:'tsg',ok:true,t:'Tic. Sicil Gaz. · '+FS_GL[ts]}:{k:'tsg',ok:false,t:'Tic. Sicil Gaz. bakılmadı'});return out}
function fsHTML(L,id,kind){const n=L.filter(x=>x.ok===false&&x.need).length;
  return `<div class="fs-strip" data-fs="${kind}|${esc(id)}">${L.map((x,i)=>`<button type="button" class="fs-c ${x.ok===true?'ok':x.ok===false?(x.need?'need':'no'):'na'}" data-fsi="${i}" title="${esc((x.w?x.w+' · ':'')+(x.ok===false?'Tıklayın: yapıştırma penceresi açılır':''))}">${x.ok===true?'✓':x.ok===false?(x.need?'⏳':'○'):'–'} ${esc(x.t)}${x.w&&x.ok===false?` <small>(${esc(x.w)})</small>`:''}</button>`).join('')}${n?`<span class="fs-n">${n} eksik</span>`:'<span class="fs-ok">Gerekli sorgular tamam</span>'}</div>`}
function fsCss(){if(document.getElementById('fsCss'))return;const st=document.createElement('style');st.id='fsCss';st.textContent=`
.fs-strip{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 4px;padding:6px 8px;border:1px solid #1A3328;border-radius:11px;background:#0A1511}
.fs-c{border:1px solid #1A3328;background:#0D1914;color:#C9DAD1;border-radius:999px;padding:3px 10px;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap}
.fs-c small{font-weight:500;color:#8FA89C}.fs-c.ok{border-color:rgba(0,214,143,.45);color:#00D68F;background:rgba(0,214,143,.08)}
.fs-c.need{border-color:rgba(245,184,61,.55);color:#F5B83D;background:rgba(245,184,61,.08)}.fs-c.no{color:#8FA89C}.fs-c.na{color:#5E7268;cursor:default}
.fs-c:hover{filter:brightness(1.2)}.fs-n{margin-left:auto;font-size:11.5px;font-weight:800;color:#F5B83D}.fs-ok{margin-left:auto;font-size:11.5px;font-weight:800;color:#00D68F}`;document.head.appendChild(st)}
function fsDecorate(){try{const R=typeof cur==='function'?cur():null;if(!R)return;fsCss();
  document.querySelectorAll('article.ent.person[data-p],article.ent.company[data-c]').forEach(a=>{if(a.querySelector(':scope > .fs-strip'))a.querySelector(':scope > .fs-strip').remove();
    const isP=a.matches('.person');const id=isP?a.dataset.p:a.dataset.c;const e=(isP?R.persons:R.companies).find(x=>x.id===id);if(!e)return;
    if(isP&&(e.rol==='Ortak'||e.rol==='Yetkili'))return;const L=isP?fsPerson(R,e):fsCompany(R,e);const h=a.querySelector(':scope > .ent-head');
    const div=document.createElement('div');div.innerHTML=fsHTML(L,id,isP?'p':'c');const el=div.firstElementChild;if(h)h.after(el);else a.prepend(el)})}catch(x){console.warn('föy şeridi',x)}}
(function(){if(typeof renderCard!=='function')return;const _rc=renderCard;renderCard=function(){const r=_rc.apply(this,arguments);fsDecorate();return r}})();
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('.fs-strip [data-fsi]');if(!b)return;ev.preventDefault();ev.stopPropagation();
  const st=b.closest('.fs-strip');const [kind,id]=st.dataset.fs.split('|');const R=cur();if(!R)return;const e=(kind==='p'?R.persons:R.companies).find(x=>x.id===id);if(!e)return;
  const L=kind==='p'?fsPerson(R,e):fsCompany(R,e);const x=L[+b.dataset.fsi];if(!x||x.ok===null)return;
  try{if(x.k==='gib'&&kind==='p')openGqPaste(e);
    else if(x.k==='levha')openLevhaQuickPaste(e);
    else if(x.k==='mersis')openMersisQuickPaste(e);
    else if(x.k==='sgk')openSgkYetPaste(e,()=>renderCard(true));
    else if(x.k==='colevha'){const t=x.todo;if(t&&t.c)openLevhaQuickPaste(t.c);else{S._lvCo=String(e.id);toast((t&&t.ad?t.ad+': ':'')+'şirket kaydı föyde yok; şirketin levhasını yapıştırın, şirket olarak eklenir.',4000);lvPaste(S.sel,e.id)}}
    else if(x.k==='tsg'){S.tab='tsg';renderCard(true)}}catch(err){console.warn(err)}},true);
