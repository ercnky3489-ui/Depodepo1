/* ===== ✅ İÇE AKTARMA ONAYI: portföyde değiştirilecekler önce liste olarak gösterilir =====
   Gruplar: (1) taraf olduğumuz dosyalar — varsayılan işaretli, satır satır seçilir;
            (2) açık / kapalı dosyalarda değişecekler — varsayılan işaretsiz (alan: eski → yeni);
            (3) yeni dosyalar — varsayılan işaretsiz.
   İşaretlenmeyen satırlar bu içe aktarmada atlanır (karar “skip”); hiçbir kayıt silinmez. Onaydan sonra mevcut içe aktarma aynen çalışır. */
const IO={};
const ioF={dosyaDurumu:'Dosya durumu',asama:'Dosya aşaması',kesinlesme:'Kesinleşme',ad:'Borçlu adı',tckn:'TCKN',vkn:'VKN',kapanmaNedeni:'Kapanma nedeni',kapanmaTarihi:'Kapanma tarihi'};
function ioPlan(){const D=new Map((HX.data.hx_debtors||[]).map(d=>[d.id,d]));const P={taraf:[],diger:[],yeni:[],tarafIds:new Set(),ilk:!(HX.data.hx_debtors||[]).length};
  /* önce ana satırlar: taraf geçişlerini bul */
  HXI.files.forEach((f,fi)=>{if(!f.type||!HX_MASTER.includes(f.type))return;f.res.forEach((r,ri)=>{if(r.dec==='skip')return;const ex=D.get(r.id);const m=r.m||{};
    if(!ex){P.yeni.push({fi,ri,ad:m.ad||'',dosya:[m.daire,m.esasNo].filter(Boolean).join(' · '),f:f.name});return}
    const ch=r.dec==='update'?Object.keys(m).filter(k=>m[k]!==''&&m[k]!=null&&String(m[k])!==String(ex[k]??'')):[];
    const newDur=ch.includes('dosyaDurumu')?m.dosyaDurumu:null;
    if(hxGroupOfDebtor(ex)==='taraf'&&newDur!=null&&hxGroupOfDebtor({dosyaDurumu:newDur})!=='taraf'){P.taraf.push({fi,ri,id:r.id,ad:ex.ad||m.ad||'',dosya:[ex.daire||m.daire,ex.esasNo||m.esasNo].filter(Boolean).join(' · '),eski:ex.dosyaDurumu||'',yeni:newDur,ch});P.tarafIds.add(r.id);return}
    const add=f.type==='tebligat'||f.type==='fiili';
    if(ch.length||add)P.diger.push({fi,ri,ad:ex.ad||'',dosya:[ex.daire,ex.esasNo].filter(Boolean).join(' · '),grp:hxGroupOfDebtor(ex),ch:ch.map(k=>(ioF[k]||k)+': '+String(ex[k]??'—').slice(0,40)+' → '+String(m[k]).slice(0,40)),add:add?(f.type==='tebligat'?'tebligat kaydı':'haciz aşaması kaydı'):''})})});
  /* araştırma satırları: taraf olunan dosyaya aitse onunla gelir; değilse “diğer” */
  HXI.files.forEach((f,fi)=>{if(!f.type||HX_MASTER.includes(f.type))return;f.res.forEach((r,ri)=>{if(r.dec==='skip'||r.dec==='match')return;
    if(P.tarafIds.has(r.did)){const t=P.taraf.find(x=>x.id===r.did);(t.ek=t.ek||[]).push({fi,ri});return}
    const ex=D.get(r.did);P.diger.push({fi,ri,ad:(ex&&ex.ad)||'',dosya:ex?[ex.daire,ex.esasNo].filter(Boolean).join(' · '):'',grp:ex?hxGroupOfDebtor(ex):'yeni',ch:[],add:'araştırma kaydı ('+(f.type||'')+')'})})});
  return P}
function ioModal(P){return new Promise(res=>{const G={acik:'Açık',kapali:'Kapalı',taraf:'Taraf değiliz',yeni:'Yeni'};
  const r=modal(`<h3>Portföyde değiştirilecekler</h3><p class="hint">Yalnız işaretlediğiniz satırlar aktarılır; işaretsizler bu içe aktarmada atlanır. Hiçbir kayıt silinmez. Aktarma tek paket olarak kaydedilir ve İçe aktarma geçmişinden geri alınabilir; Birikim verisine dokunulmaz.</p>
   <div style="max-height:62vh;overflow:auto;display:grid;gap:12px">
    <section><label style="display:flex;gap:8px;align-items:center;font-weight:800"><input type="checkbox" data-io-g="taraf"${P.taraf.length?' checked':' disabled'}> ↗ Taraf olduğumuz dosyalar · ${P.taraf.length}</label>
      <div class="an-mlist">${P.taraf.map((x,j)=>`<label class="an-row" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-io-t="${j}" checked><span><b>${esc(x.ad)}</b> <span class="an-m">${esc(x.dosya)} · “${esc(String(x.eski).slice(0,40))}” → “${esc(String(x.yeni).slice(0,30))}”${x.ek?' · '+x.ek.length+' araştırma kaydıyla':''}</span></span></label>`).join('')||'<div class="hint">Bu Excel’de taraf olduğumuz yeni dosya yok.</div>'}</div></section>
    <section><label style="display:flex;gap:8px;align-items:center;font-weight:800"><input type="checkbox" data-io-g="diger"${P.diger.length?'':' disabled'}> Açık / kapalı dosyalarda değişecekler · ${P.diger.length} <small style="font-weight:500;color:#8FA89C">(varsayılan: aktarılmaz)</small></label>
      <details><summary class="hint" style="cursor:pointer">Listeyi göster</summary><div class="an-mlist">${P.diger.slice(0,400).map(x=>`<div class="an-row"><b>${esc(x.ad||'—')}</b><span class="an-m">${esc(G[x.grp]||x.grp)} · ${esc(x.dosya)}${x.ch.length?' · '+esc(x.ch.join(' · ')):''}${x.add?' · + '+esc(x.add):''}</span></div>`).join('')}${P.diger.length>400?'<div class="hint">+'+(P.diger.length-400)+' satır daha</div>':''}</div></details></section>
    <section><label style="display:flex;gap:8px;align-items:center;font-weight:800"><input type="checkbox" data-io-g="yeni"${P.yeni.length?(P.ilk?' checked':''):' disabled'}> Yeni dosyalar · ${P.yeni.length} <small style="font-weight:500;color:#8FA89C">${P.ilk?'(ilk yükleme: aktarılır)':'(varsayılan: aktarılmaz)'}</small></label>
      <details><summary class="hint" style="cursor:pointer">Listeyi göster</summary><div class="an-mlist">${P.yeni.slice(0,400).map(x=>`<div class="an-row"><b>${esc(x.ad||'—')}</b><span class="an-m">${esc(x.dosya)}</span></div>`).join('')}</div></details></section>
   </div><div class="acts"><button class="btn" data-m="no">Vazgeç</button><button class="btn primary" data-m="ok">Seçilenleri aktar</button></div>`,
   (m,bg,close)=>{if(m==='no'){close();res(null);return}const on=g=>!!(bg.querySelector(`[data-io-g="${g}"]`)||{}).checked;
     const tsel=on('taraf')?new Set([...bg.querySelectorAll('[data-io-t]')].filter(c=>c.checked).map(c=>+c.dataset.ioT)):new Set();close();res({tsel,diger:on('diger'),yeni:on('yeni')})});
  r.bg.addEventListener('change',e=>{const g=e.target.closest('[data-io-g="taraf"]');if(g)r.bg.querySelectorAll('[data-io-t]').forEach(c=>{c.checked=g.checked})})})}
(function(){if(typeof hxCommit!=='function')return;const _c=hxCommit;hxCommit=async function(){if(HXI.busy||IO.on||!HXI.files.length)return _c.apply(this,arguments);
  const P=ioPlan();/* yalnız testler: window.__ioAuto ile pencere atlanır */const A=window.__ioAuto;const ch=A?{tsel:new Set(P.taraf.map((_,j)=>j)),diger:!!A.diger,yeni:!!A.yeni}:await ioModal(P);if(!ch)return;
  const skip=(fi,ri)=>{const r=HXI.files[fi]&&HXI.files[fi].res[ri];if(r)r.dec='skip'};
  P.taraf.forEach((x,j)=>{if(!ch.tsel.has(j)){skip(x.fi,x.ri);(x.ek||[]).forEach(e=>skip(e.fi,e.ri))}});
  if(!ch.diger)P.diger.forEach(x=>skip(x.fi,x.ri));if(!ch.yeni)P.yeni.forEach(x=>skip(x.fi,x.ri));
  try{if(typeof hxAudit==='function')await hxAudit({kind:'import',action:'onay',note:`İçe aktarma onayı: ${ch.tsel.size}/${P.taraf.length} taraf olduğumuz dosya, açık/kapalı değişiklikler ${ch.diger?'aktarıldı ('+P.diger.length+')':'atlandı ('+P.diger.length+')'}, yeni dosyalar ${ch.yeni?'aktarıldı ('+P.yeni.length+')':'atlandı ('+P.yeni.length+')'}.`})}catch(e){}
  IO.on=true;try{return await _c.apply(this,arguments)}finally{IO.on=false}}})();
