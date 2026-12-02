/* ===== ▦ PANO (Genel bakış › Özet’in yanında alt sekme): eksik haritası + günlük ilerleme ve devir özeti =====
   - Eksik haritası: açık portföyde kaynak başına “gereken / bakılan / eksik” (föy kontrol şeridiyle aynı kural, fsPerson/fsCompany).
     Eksik sayısına tıklayınca o eksiklerin listesi açılır, satırdan föye gidilir.
   - Günlük ilerleme: seçilen günde föy işlem kayıtlarından sayılan GİB / levha / MERSİS / SGK yetkili girişleri (otomatik ve ajan kayıtları sayılmaz).
   - Devir: gerekli sorguları tamamlanmış dosyalar (haciz listesine hazırlık için); Excel’e (yoksa CSV) aktarılır. Yalnız okur, veri değiştirmez. */
const APN={day:0};
const APN_K=[['gib','GİB'],['levha','Kişi levhası'],['colevha','Şirket levhası'],['sgk','SGK yetkili'],['mersis','MERSİS']];
function apnScan(){const out={rows:{},miss:{},done:[],tot:0};APN_K.forEach(([k])=>{out.rows[k]={need:0,ok:0};out.miss[k]=[]});
  if(typeof fsPerson!=='function')return out;
  S.debtors.forEach(d=>{const R=S.research.get(d.i);if(!R||R._fresh)return;out.tot++;let open=0,pos=0;
    (R.persons||[]).forEach(e=>{if(e.rol==='Ortak'||e.rol==='Yetkili')return;let L=[];try{L=fsPerson(R,e)}catch(x){}
      L.forEach(x=>{const r=out.rows[x.k];if(!r)return;if(x.ok===true){r.need++;r.ok++}else if(x.ok===false&&x.need){r.need++;open++;out.miss[x.k].push({i:d.i,borclu:d.ad,ad:e.ad||'',rol:e.rol||'',t:x.t,w:x.w||''})}
        if(x.ok===true&&/Faal|Var/.test(x.t)&&x.k!=='mersis')pos++})});
    if(!open)out.done.push({i:d.i,d,R,pos})});
  return out}
function apnDayKey(off){const d=new Date();d.setDate(d.getDate()-off);return d.toISOString().slice(0,10)}
function apnDayCounts(off){const k=apnDayKey(off);const C={gib:0,levha:0,mersis:0,sgk:0};const files=new Set();
  const skip=/otomatik|ajan|geçmişten|veri koruma|yeniden sorgulanmalı|bakılacaklara/i;
  S.debtors.forEach(d=>{const R=S.research.get(d.i);if(!R||R._fresh)return;(R.log||[]).forEach(l=>{if(!l||!l.t)return;const lk=new Date(l.t);lk.setMinutes(lk.getMinutes()-lk.getTimezoneOffset());if(lk.toISOString().slice(0,10)!==k)return;
    const m=String(l.m||'');if(skip.test(m)||skip.test(String(l.who||'')))return;let hit=0;
    if(/^GİB sonucu/i.test(m)){C.gib++;hit=1}else if(/levha/i.test(m)){C.levha++;hit=1}else if(/MERSİS|Esnaf sicil/i.test(m)){C.mersis++;hit=1}else if(/SGK yetkili/i.test(m)){C.sgk++;hit=1}
    if(hit)files.add(d.i)})});return {C,files:files.size,k}}
function apnHTML(){if(!S.debtors.length)return '';const sc=apnScan();const dc=apnDayCounts(APN.day);
  const bar=(ok,need)=>{const p=need?Math.round(ok/need*100):100;return `<div class="apn-bar"><i style="width:${p}%"></i></div><b>%${p}</b>`};
  const lbl=APN.day===0?'Bugün':APN.day===1?'Dün':new Date(dc.k).toLocaleDateString('tr-TR');
  return `<section class="aw wide apn"><h3>🗺 Eksik haritası <span class="an-m">· gerekli sorgular (GİB faal ya da SGK yetkili / MERSİS / UYAP kaydı varsa levha gerekir)</span></h3>
   <div class="apn-t"><div class="apn-h"><span>Kaynak</span><span>Gereken</span><span>Bakılan</span><span>Eksik</span><span>İlerleme</span></div>
   ${APN_K.map(([k,l])=>{const r=sc.rows[k];const m=sc.miss[k].length;return `<div class="apn-r"><span>${l}</span><span>${r.need}</span><span>${r.ok}</span><span>${m?`<button type="button" class="apn-m" data-apn-miss="${k}">${m} eksik ›</button>`:'<span class="apn-z">—</span>'}</span><span class="apn-p">${bar(r.ok,r.need)}</span></div>`}).join('')}</div></section>
  <section class="aw wide apn"><h3>📈 Günlük ilerleme ve devir <span class="an-m">· ${esc(lbl)}</span>
    <span class="apn-days">${[0,1,2,3,4,5,6].map(o=>`<button type="button" class="apn-d${APN.day===o?' on':''}" data-apn-day="${o}">${o===0?'Bugün':o===1?'Dün':new Date(apnDayKey(o)).toLocaleDateString('tr-TR',{weekday:'short'})}</button>`).join('')}</span></h3>
   <div class="apn-k">${[['gib','GİB'],['levha','Levha'],['mersis','MERSİS'],['sgk','SGK yetkili']].map(([k,l])=>`<div class="apn-kc"><b>${dc.C[k]}</b><span>${l}</span></div>`).join('')}<div class="apn-kc"><b>${dc.files}</b><span>dosyada işlem</span></div></div>
   <div class="apn-dv"><div><b>Sorguları tamamlanan dosyalar · ${sc.done.length}</b> <span class="an-m">/ ${sc.tot} araştırılan dosya · haciz listesi için</span></div>
     <div class="apn-row"><button type="button" class="btn" data-apn="list">Listeyi aç</button><button type="button" class="btn primary" data-apn="xls">⬇ Excel’e aktar</button></div></div></section>`}
function apnCss(){if(document.getElementById('apnCss'))return;const st=document.createElement('style');st.id='apnCss';st.textContent=`
.apn{margin-bottom:14px}.apn-t{display:grid;gap:4px}.apn-h,.apn-r{display:grid;grid-template-columns:1.4fr .7fr .7fr .9fr 2fr;gap:10px;align-items:center;font-size:12.5px;padding:6px 8px}
.apn-h{color:#8FA89C;font-weight:700;font-size:11.5px;border-bottom:1px solid #1A3328}.apn-r{border-radius:9px}.apn-r:hover{background:rgba(0,214,143,.05)}
.apn-m{border:1px solid rgba(245,184,61,.55);background:rgba(245,184,61,.08);color:#F5B83D;border-radius:999px;padding:2px 10px;font:inherit;font-size:12px;font-weight:800;cursor:pointer}
.apn-z{color:#5E7268}.apn-p{display:flex;gap:8px;align-items:center}.apn-p b{font-size:12px;color:#C9DAD1;min-width:38px}
.apn-bar{flex:1;height:8px;border-radius:99px;background:#13261E;overflow:hidden}.apn-bar i{display:block;height:100%;background:linear-gradient(90deg,#00B377,#39FF9F);border-radius:99px}
.apn-days{margin-left:auto;display:flex;gap:4px;flex-wrap:wrap}.apn-d{border:1px solid #1A3328;background:#0A1511;color:#8FA89C;border-radius:8px;padding:3px 9px;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer}
.apn-d.on{border-color:#00D68F;color:#E6F2EC;background:rgba(0,214,143,.12)}.apn-k{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}
.apn-kc{background:#0A1511;border:1px solid #1A3328;border-radius:12px;padding:10px 12px}.apn-kc b{display:block;font-size:22px;color:#39FF9F}.apn-kc span{color:#8FA89C;font-size:12px}
.apn-dv{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid #1A3328}.apn-row{display:flex;gap:8px}
@media(max-width:700px){.apn-h,.apn-r{grid-template-columns:1.2fr .6fr .6fr .9fr;}.apn-h span:last-child,.apn-p{display:none}}`;document.head.appendChild(st)}
function apnPanoHTML(sub){return `<div class="hx-wrap hx-wide">${typeof hxHead==='function'?hxHead('Pano'):'<h2>Pano</h2>'}${sub||''}${S.debtors.length?apnHTML():'<div class="hx-empty">Önce bir portföy açın; pano açık portföyün föylerinden hesaplanır.</div>'}</div>`}
function apnRender(){try{const el=document.getElementById('hxScreen');if(!el||HX.view!=='pano')return;apnCss();const nav=el.querySelector('.hx-subnav');el.innerHTML=apnPanoHTML(nav?nav.outerHTML:'')}catch(x){console.warn('pano',x)}}
(function(){if(typeof hxRender!=='function')return;const _r=hxRender;hxRender=function(){const r=_r.apply(this,arguments);if(typeof HX!=='undefined'&&HX.view==='pano')apnRender();return r}})();
function apnList(title,rows,cols){const r=modal(`<h3>${esc(title)} · ${rows.length}</h3><div class="an-mlist" style="max-height:60vh;overflow:auto">${rows.slice(0,800).map(x=>`<button type="button" class="an-row" data-ana-open="${x.i}"><b>${esc(x.a)}</b><span class="an-m">${esc(x.b)}</span></button>`).join('')||'<div class="hint">Kayıt yok.</div>'}</div><div class="acts"><button class="btn primary" data-m="no">Kapat</button></div>`,(m,bg,close)=>close());
  r.bg.addEventListener('click',e=>{const o=e.target.closest('[data-ana-open]');if(o){r.close();anaOpen(o.dataset.anaOpen)}})}
function apnDoneRows(){const sc=apnScan();return sc.done.map(x=>{const R=x.R;const ents=[...(R.persons||[]),...(R.companies||[])];
  const bul=[];ents.forEach(e=>{const g=typeof gibInfo==='function'?gibInfo(e):null;if(g&&gibDurumClass(g.durum)==='faal')bul.push((e.ad||e.unvan)+': GİB faal');if((e.levhalar||[]).length)bul.push((e.ad||e.unvan)+': levha');if((e.sgkYet||[]).length)bul.push((e.ad||e.unvan)+': SGK yetkili')});
  return {i:x.d.i,no:x.d.i+1,borclu:x.d.ad,durum:(typeof DURUM_TXT!=='undefined'&&DURUM_TXT[R.durum])||R.durum||'',son:R.updatedAt?new Date(R.updatedAt).toLocaleString('tr-TR'):'',bulgu:bul.slice(0,8).join(' | ')}})}
async function apnExport(){const L=apnDoneRows();if(!L.length){toast('Sorguları tamamlanan dosya yok.');return}const H=['Dosya no','Borçlu','Durum','Son güncelleme','Olumlu bulgular'];const A=L.map(x=>[x.no,x.borclu,x.durum,x.son,x.bulgu]);
  const nm=(typeof safeName==='function'?safeName(S.meta&&S.meta.name):'portfoy')+'_sorgusu_tamam_'+(typeof today==='function'?today():apnDayKey(0));
  try{if(typeof XLSX!=='undefined'){const ws=XLSX.utils.aoa_to_sheet([H,...A]);ws['!cols']=[{wch:9},{wch:34},{wch:22},{wch:20},{wch:80}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Sorgusu tamam');
      const out=XLSX.write(wb,{bookType:'xlsx',type:'array',compression:true});if(await saveFile(nm+'.xlsx',new Uint8Array(out),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'))toast('Excel hazır ('+L.length+' dosya).');return}}catch(e){console.warn(e)}
  const q=v=>{v=String(v==null?'':v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};if(await saveFile(nm+'.csv','﻿'+[H,...A].map(r=>r.map(q).join(';')).join('\r\n'),'text/csv'))toast('Liste hazır ('+L.length+' dosya, CSV).')}
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('[data-apn-miss],[data-apn-day],[data-apn]');if(!t||!t.closest('#hxScreen'))return;ev.stopPropagation();
  if(t.dataset.apnDay!=null){APN.day=+t.dataset.apnDay;apnRender();return}
  if(t.dataset.apnMiss){const k=t.dataset.apnMiss;const sc=apnScan();const lb=(APN_K.find(x=>x[0]===k)||[])[1]||k;apnList('Eksik · '+lb,sc.miss[k].map(x=>({i:x.i,a:x.borclu+' · '+x.ad,b:x.rol+' · '+x.t+(x.w?' ('+x.w+')':'')})));return}
  if(t.dataset.apn==='list'){apnList('Sorguları tamamlanan dosyalar',apnDoneRows().map(x=>({i:x.i,a:'Dosya '+x.no+' · '+x.borclu,b:(x.durum?x.durum+' · ':'')+(x.bulgu||'olumlu bulgu yok')})));return}
  if(t.dataset.apn==='xls')apnExport()},true);
