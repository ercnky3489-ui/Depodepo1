/* @@MOBSIRKET — yalnız telefonda Ana Sayfa şirket seçimi (K1 · neon ikiz kapı): İstanbul Varlık / Birikim Varlık.
   Excel dosya adları gösterilmez. İstanbul Varlık = İstanbul (UYAP & Haciz) portföyü; Birikim Varlık = diğer bütün yüklenen listeler.
   Seçim mevcut mbPickPf ile yapılır; veri yazılmaz. */
const MK_CO={iv:{n:'İstanbul Varlık',i:'İV',c:'#FF5C9A'},bv:{n:'Birikim Varlık',i:'BV',c:'#2DD4D4'}};
function mkPickerHTML(pfs,st){const act=mbActivePid();const ist=pfs.filter(p=>mbIsIst(p.pid)),bir=pfs.filter(p=>!mbIsIst(p.pid));
  const cnt=p=>{const s2=(st||{})[p.pid]||{};return +(s2.rows||p.count||0)||0};
  /* Birikim kartı: açık Birikim listesi; yoksa en son kullanılan / en yeni yüklenen liste */
  const bPid=(bir.find(p=>p.pid===act)||bir.find(p=>p.pid===MB.mkBir)||bir.slice().sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))[0]||{}).pid;
  const C=[];if(ist.length)C.push({k:'iv',pid:ist[0].pid,n:ist.reduce((a,p)=>a+cnt(p),0),l:0,on:mbIsIst(act)});
  if(bir.length)C.push({k:'bv',pid:bPid,n:bir.reduce((a,p)=>a+cnt(p),0),l:bir.length,on:!mbIsIst(act)&&bir.some(p=>p.pid===act)});
  if(!C.length)return '';
  return `<section class="mb-pick mk-pick" aria-label="Şirket seçimi"><div class="mb-sec-h"><h2>Şirket</h2><button type="button" class="mb-lnk" data-mb-x="acilis">Tüm portföyler</button></div>
  <div class="mb-pick-r mk-r" role="radiogroup">${C.map(x=>{const o=MK_CO[x.k];return `<button type="button" role="radio" aria-checked="${x.on}" class="mb-pk mk-k${x.on?' on':''}${x.k==='iv'?' ist':''}" data-mb-pf="${esc(x.pid)}" style="--c:${o.c}">
    <span class="mk-ring" aria-hidden="true"><svg viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="44"/><circle class="f" cx="50" cy="50" r="44"/></svg><b>✓</b></span>
    <b class="mk-i">${o.i}</b><b class="mk-n">${o.n}</b><small class="mk-d">${x.n?x.n.toLocaleString('tr-TR')+' dosya':''}${x.l>1?' · '+x.l+' liste':''}</small>${x.on?'<span class="mb-pk-on mk-on">SEÇİLİ</span>':''}</button>`}).join('')}</div></section>`}
if(typeof mbPickerHTML==='function'){const _p=mbPickerHTML;mbPickerHTML=function(pfs,st){try{if(mbIsMob()){const h=mkPickerHTML(pfs||[],st);if(h)return h}}catch(e){console.warn('mk',e)}return _p.apply(this,arguments)}}
if(typeof mbPickPf==='function'){const _k=mbPickPf;mbPickPf=function(pid){try{if(!mbIsIst(pid))MB.mkBir=pid}catch(e){}return _k.apply(this,arguments)}}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#mbOv .mk-k');if(b)b.classList.add('go')},true);
(function(){const st=document.createElement('style');st.id='mkCss';st.textContent=`
#mbOv .mk-r{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:12px;overflow:visible!important;margin:0!important;padding:4px 16px 6px!important}
#mbOv .mk-k{--c:#2DD4D4;position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:2px;min-height:210px;width:auto!important;min-width:0!important;padding:16px!important;border-radius:24px!important;border:1.5px solid color-mix(in srgb,var(--c) 40%,transparent)!important;background:linear-gradient(170deg,color-mix(in srgb,var(--c) 16%,#0A0D0C),#0A0D0C 65%)!important;color:#EAF2EE!important;text-align:left;cursor:pointer;overflow:hidden;opacity:.8;animation:none!important;transition:opacity .35s,box-shadow .35s,border-color .35s,transform .15s}
#mbOv .mk-k:active{transform:scale(.97)}
#mbOv .mk-k.on{opacity:1;border-color:var(--c)!important;box-shadow:0 0 0 1.5px var(--c) inset,0 0 26px color-mix(in srgb,var(--c) 55%,transparent)}
#mbOv .mk-ring{position:absolute;top:14px;right:14px;width:42px;height:42px}
#mbOv .mk-ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
#mbOv .mk-ring circle{fill:none;stroke-width:6}#mbOv .mk-ring .t{stroke:color-mix(in srgb,var(--c) 22%,transparent)}
#mbOv .mk-ring .f{stroke:var(--c);stroke-linecap:round;stroke-dasharray:277;stroke-dashoffset:277;filter:drop-shadow(0 0 4px var(--c));transition:stroke-dashoffset .8s ease-out}
#mbOv .mk-k.on .mk-ring .f{animation:mkFill .8s ease-out both;stroke-dashoffset:0}#mbOv .mk-k.go .mk-ring .f{stroke-dashoffset:0}
#mbOv .mk-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:15px;color:var(--c);opacity:0;transition:opacity .3s}#mbOv .mk-k.on .mk-ring b{opacity:1}
#mbOv .mk-i{font:700 46px/1 Fraunces,Georgia,serif;color:var(--c);text-shadow:0 0 16px var(--c)}
#mbOv .mk-n{font:700 19px/1.15 Fraunces,Georgia,serif;margin-top:8px}
#mbOv .mk-d{color:#8FA39A;font-size:13px}
#mbOv .mk-on{position:static!important;margin-top:6px;font:800 11px Inter,sans-serif!important;letter-spacing:.12em;color:var(--c)!important;background:none!important;padding:0!important}
@keyframes mkFill{from{stroke-dashoffset:277}to{stroke-dashoffset:0}}
@media(prefers-reduced-motion:reduce){#mbOv .mk-k,#mbOv .mk-k *{animation:none!important;transition:none!important}}`;document.head.appendChild(st)})();
/* @@MOBSIRKET bitir */
