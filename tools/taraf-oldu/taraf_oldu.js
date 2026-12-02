/* ===== ↗ TARAF OLDUK: yeni HANSOFT/UYAP Excel’inde “vekil kaydı yok”tan çıkan dosyalar =====
   - İçe aktarmadan önce hangi borçlu kaydı “Taraf değiliz” grubundaydı kaydedilir; aktarma bitince Açık gruba geçenler bulunur.
   - Bu dosyaların föyü “Başlanmadı” ise “Devam ediyor” yapılır (Devam / Hacze çıkılabilir / Aciz / Haciz talimatı alınan föylere dokunulmaz),
     föy günlüğüne not düşülür. Hiçbir kayıt silinmez.
   - Sonuç penceresi gösterilir; liste hx_meta/tarafOldu’da saklanır ve Özet’te “Taraf olmadığımız dosyalar” kartının altından açılır. */
const TO={last:null};
function toSnap(){const m=new Map();(HX.data.hx_debtors||[]).forEach(d=>m.set(d.id,hxGroupOfDebtor(d)));return m}
async function toAfter(before,batch){const ds=HX.data.hx_debtors||[];const ch=ds.filter(d=>before.get(d.id)==='taraf'&&hxGroupOfDebtor(d)==='acik');if(!ch.length)return null;
  let bm=null;try{bm=(await HXStore.getMeta()).bmap||null}catch(e){}HX.bmap=bm||HX.bmap;
  const cases=new Map((HX.data.hx_cases||[]).map(c=>[c.id,c]));const byIdx=new Map();
  ch.forEach(d=>{const k=d.caseId||('d'+d.id);const i=bm&&bm.cmap?bm.cmap[k]:null;const c=cases.get(d.caseId)||{};const key=i!=null?i:'d'+d.id;
    if(!byIdx.has(key))byIdx.set(key,{i,ad:d.ad||'',daire:c.daire||d.daire||'',esas:c.esasNo||d.esasNo||'',dosyaId:String(d.dosyaId||''),borclular:[]});byIdx.get(key).borclular.push(d.ad||'')});
  const items=[...byIdx.values()];let started=0;
  for(const it of items){if(it.i==null)continue;try{
      const note='UYAP: dosyaya vekil olarak eklendik (yeni Excel) · Taraf değiliz → Açık dosyalar';
      if(S.pid===HX_BPID){const R=getR(it.i);if(!R)continue;if(!R.durum||R._fresh){R.durum='devam';it.yeni=true;started++}logAct(R,note+(it.yeni?' · föy Devam ediyor yapıldı':''));touch(R,true);try{syncDurumUI(R)}catch(x){}}
      else{let R=null;if(db){const s=await db.doc('research/'+HX_BPID+'--'+it.i).get();R=s.exists?dcl(s):null}
        if(!R){const d=(await Store.loadDebtors(HX_BPID).catch(()=>[]))[it.i];if(d){R=initResearch(d);R.pid=HX_BPID;R.idx=it.i;delete R._fresh}}
        if(!R)continue;if(!R.durum){R.durum='devam';it.yeni=true;started++}logAct(R,note+(it.yeni?' · föy Devam ediyor yapıldı':''));R.updatedAt=new Date().toISOString();await withRetry(()=>Store.saveResearch(R))}
    }catch(e){console.warn('taraf oldu',e)}}
  const rec={t:new Date().toISOString(),batch:batch||'',n:items.length,started,items};
  try{const old=((await HXStore.getMeta()).tarafOldu||{}).list||[];await HXStore.setMeta('tarafOldu',{list:[rec,...old].slice(0,20)})}catch(e){console.warn(e)}
  try{if(typeof hxAudit==='function')await hxAudit({kind:'taraf',action:'taraf oldu',batch:batch||'',note:items.length+' dosyada vekil kaydımız eklendi; açık dosyalara geçti, '+started+' föy Devam ediyor yapıldı.'})}catch(e){}
  TO.last=rec;return rec}
function toModal(rec){if(!rec||!rec.items.length)return;const L=rec.items;
  const r=modal(`<h3>↗ ${L.length} dosyada artık tarafız</h3><p class="hint">Yeni Excel’de bu dosyalarda “vekil kaydı yok” yazmıyor; <b>Açık dosyalar</b>’a geçtiler. ${rec.started?`<b>${rec.started}</b> föy “Başlanmadı”dan <b>Devam ediyor</b>’a alındı; `:''}diğer föylerin durumu değiştirilmedi. Hiçbir kayıt silinmedi.</p>
    <div class="an-mlist" style="max-height:55vh;overflow:auto">${L.map(x=>`<button type="button" class="an-row" ${x.i!=null?`data-to-open="${x.i}"`:''}><b>${x.i!=null?'Dosya '+(x.i+1)+' · ':''}${esc(x.ad)}</b><span class="an-m">${esc([x.daire,x.esas].filter(Boolean).join(' · '))}${x.borclular.length>1?' · '+x.borclular.length+' borçlu':''}${x.yeni?' · föy Devam ediyor yapıldı':''}</span></button>`).join('')}</div>
    <div class="acts"><button class="btn primary" data-m="no">Kapat</button></div>`,(m,bg,close)=>close());
  r.bg.addEventListener('click',e=>{const o=e.target.closest('[data-to-open]');if(!o)return;r.close();const i=+o.dataset.toOpen;try{if(S.pid===HX_BPID&&typeof hxOpenEmbed==='function'){hxOpenEmbed('dosyalar').then(()=>{try{select(i)}catch(x){}})}else{showScreen('dosyalar');select(i)}}catch(x){}})}
(function(){if(typeof hxCommit!=='function')return;const _c=hxCommit;hxCommit=async function(){if(HXI.busy)return _c.apply(this,arguments);const before=toSnap();const n0=(HX.data.hx_imports||[]).length;
  const r=await _c.apply(this,arguments);try{const imps=HX.data.hx_imports||[];if(imps.length>n0){const rec=await toAfter(before,(imps[imps.length-1]||{}).batch);if(rec)toModal(rec)}}catch(e){console.warn('taraf oldu',e)}return r}})();
/* Özet: “Taraf olmadığımız dosyalar” kartının altına son değişiklik bağlantısı */
async function toLoadLast(){if(TO.last)return TO.last;try{const l=((await HXStore.getMeta()).tarafOldu||{}).list||[];TO.last=l[0]||null}catch(e){}return TO.last}
(function(){if(typeof hxRender!=='function')return;const _r=hxRender;hxRender=function(){const r=_r.apply(this,arguments);try{if(HX.view==='genel'){toLoadLast().then(rec=>{if(!rec)return;const c=document.querySelector('#hxScreen .hx-grp[data-g="taraf"]');if(!c||c.querySelector('.to-link'))return;
      c.insertAdjacentHTML('beforeend',`<button type="button" class="to-link" style="margin-top:8px;border:1px solid rgba(0,214,143,.45);background:rgba(0,214,143,.08);color:#00D68F;border-radius:999px;padding:3px 10px;font:inherit;font-size:12px;font-weight:800;cursor:pointer">↗ ${new Date(rec.t).toLocaleDateString('tr-TR')} içe aktarmasında ${rec.n} dosyada taraf olduk</button>`)})}}catch(e){}return r}})();
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.to-link');if(!b)return;e.preventDefault();e.stopPropagation();toLoadLast().then(toModal)},true);
