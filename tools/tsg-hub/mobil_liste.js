/* @@MOBLISTE — yalnız telefonda Föyler ekranı görünümü: P1 (neon dönen durum halkası + büyük yuvarlak durum tuşları) ve S1 (neon şeritli borçlu satırları).
   Yalnız görünüm: tuşlar mevcut süzgeç/Excel/sıralama işlevlerini aynen çağırır; veri yazılmaz. */
const MP={last:null,rot:0};
const MP_COL={all:'#EAF2EE','':'#8FA39A',devam:'#F5B84B',hacze:'#2DD4D4',aciz:'#FF5C7A',tamam:'#00E5A0'};
function mpLH(h){const w=document.createElement('div');w.innerHTML=h;const el=w.firstElementChild;if(!el)return h;el.classList.add('mp-on');
  const svg=el.querySelector('.mb-ld');if(svg){svg.classList.add('mp-d');svg.setAttribute('data-mpr','');svg.setAttribute('aria-label','Durum halkası');const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','mp-rg');g.setAttribute('style',`transform-origin:21px 21px;transform:rotate(${MP.rot}deg)`);[...svg.querySelectorAll('circle')].forEach(c=>g.appendChild(c));svg.insertBefore(g,svg.firstChild)}
  const fD=S.fDurum||'all';const box=el.querySelector('.mb-lc2');
  if(box){box.classList.add('mp-g');box.querySelectorAll('.mb-lch').forEach(b=>{const v=b.dataset.v;const nb=b.querySelector('b');const n=nb?nb.textContent:'';if(nb)nb.remove();const l=b.textContent.trim();const on=fD===v;
      b.className='mb-lch mp-nb'+(on?' on':'')+(on&&MP.last!==null&&MP.last!==fD?' anim':'');b.style.setProperty('--c',MP_COL[v]||'#00E5A0');
      b.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="t" cx="50" cy="50" r="45"/><circle class="f" cx="50" cy="50" r="45"/></svg><span><b>${esc(n)}</b><small>${esc(l)}</small></span>`})}
  MP.last=fD;return el.outerHTML}
if(typeof mbLHHTML==='function'){const _l=mbLHHTML;mbLHHTML=function(){const h=_l.apply(this,arguments);try{return mpLH(h)}catch(e){console.warn('mp',e);return h}}}
/* dokunma geri bildirimi: tuş halkası hemen dolmaya başlar, halka döner, satır halkası döner */
document.addEventListener('pointerdown',e=>{if(!e.target.closest)return;const b=e.target.closest('#mbLH .mp-nb');if(b)b.classList.add('go');
  const li=e.target.closest('.list-pane .li');if(li&&document.body.classList.contains('mb-on')){li.classList.remove('mp-tap');void li.offsetWidth;li.classList.add('mp-tap')}},true);
document.addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('#mbLH [data-mpr]');if(!d)return;MP.rot+=360;const g=d.querySelector('.mp-rg');if(g)g.style.transform=`rotate(${MP.rot}deg)`},true);
(function(){const st=document.createElement('style');st.id='mpCss';const M=':root[data-ui="mob"] body.mb-on';st.textContent=`
${M} #mbLH.mp-on .mb-lwc{box-shadow:0 0 16px rgba(45,212,212,.22),inset 0 0 18px rgba(45,212,212,.06);border-color:rgba(45,212,212,.55)}
${M} #mbLH.mp-on .mb-lwc.w{box-shadow:0 0 16px rgba(245,184,75,.25),inset 0 0 18px rgba(245,184,75,.07);border-color:rgba(245,184,75,.6)}
${M} #mbLH.mp-on .mb-lwc b{text-shadow:0 0 14px currentColor}
${M} #mbLH.mp-on .mb-ld.mp-d{width:118px;height:118px;flex:none;cursor:pointer;filter:drop-shadow(0 0 6px rgba(0,229,160,.45)) drop-shadow(0 0 14px rgba(45,212,212,.25))}
${M} #mbLH .mp-rg{transition:transform 1.2s cubic-bezier(.3,1.4,.4,1)}
${M} #mbLH.mp-on .mb-lx{box-shadow:0 0 0 1.5px #00E5A0 inset,0 0 16px rgba(0,229,160,.45);text-shadow:0 0 8px rgba(0,229,160,.6)}
${M} #mbLH.mp-on .mb-lc2.mp-g{display:grid!important;grid-template-columns:repeat(3,1fr);gap:10px 8px;overflow:visible;padding:6px 4px 4px;justify-items:center}
${M} #mbLH .mp-nb{--c:#00E5A0;position:relative;width:76px;height:76px;min-width:0;padding:0;border-radius:50%!important;border:0!important;background:#0B1110!important;color:#CFE3DA!important;display:grid;place-items:center;box-shadow:0 0 0 1px rgba(255,255,255,.07) inset;transition:background .35s,color .35s,box-shadow .35s,transform .15s;cursor:pointer}
${M} #mbLH .mp-nb:active{transform:scale(.94)}
${M} #mbLH .mp-nb svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);pointer-events:none}
${M} #mbLH .mp-nb circle{fill:none;stroke-width:5}
${M} #mbLH .mp-nb circle.t{stroke:color-mix(in srgb,var(--c) 22%,#141C1A)}
${M} #mbLH .mp-nb circle.f{stroke:var(--c);stroke-linecap:round;stroke-dasharray:283;stroke-dashoffset:283;filter:drop-shadow(0 0 4px var(--c));transition:stroke-dashoffset .8s ease-out}
${M} #mbLH .mp-nb.go circle.f,${M} #mbLH .mp-nb.on circle.f{stroke-dashoffset:0}
${M} #mbLH .mp-nb.anim circle.f{animation:mpFill .8s ease-out both}
${M} #mbLH .mp-nb span{position:relative;display:flex;flex-direction:column;align-items:center;line-height:1.05;pointer-events:none}
${M} #mbLH .mp-nb b{font-size:19px;font-weight:800;color:var(--c);text-shadow:0 0 10px color-mix(in srgb,var(--c) 70%,transparent)}
${M} #mbLH .mp-nb small{font-size:10.5px;font-weight:700;margin-top:2px;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${M} #mbLH .mp-nb.on{background:var(--c)!important;color:#031009!important;box-shadow:0 0 18px var(--c),0 0 40px color-mix(in srgb,var(--c) 40%,transparent)}
${M} #mbLH .mp-nb.on b{color:#031009;text-shadow:none}
${M} #mbLH .mp-nb.anim{animation:mpOn .9s ease-out both}
@keyframes mpFill{from{stroke-dashoffset:283}to{stroke-dashoffset:0}}
@keyframes mpOn{0%,55%{background:#0B1110;color:#CFE3DA;box-shadow:none}100%{}}
/* Föyler: üst panel ile liste tek parça kayar (liste ayrı küçük kutuda sıkışmaz) */
${M} #listPane{overflow-y:auto!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
${M} #listPane>.list{flex:none!important;overflow:visible!important;height:auto!important;max-height:none!important;min-height:0}
${M} #listPane>.list-ctl{flex:none!important}
/* S1 · neon şeritli satırlar */
${M} .list-pane .list .li{--c:#55645E;border-left:4px solid var(--c)!important;border-radius:16px;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 11%,#0E1413),#0E1413 45%)!important;box-shadow:-8px 0 18px -8px var(--c),0 0 0 1px rgba(255,255,255,.04) inset;transition:box-shadow .3s}
${M} .list-pane .list .li.st-devam{--c:#F5B84B}${M} .list-pane .list .li.st-hacze{--c:#2DD4D4}${M} .list-pane .list .li.st-aciz{--c:#FF5C7A}${M} .list-pane .list .li.st-tamam{--c:#00E5A0}
${M} .list-pane .list .li.on{box-shadow:-8px 0 22px -6px var(--c),0 0 0 1.5px var(--c) inset,0 0 18px color-mix(in srgb,var(--c) 35%,transparent)}
${M} .list-pane .li .ring{background:conic-gradient(#00E5A0 calc(var(--p,0)*1%),#1A2321 0)!important;box-shadow:0 0 10px rgba(0,229,160,.35);transition:transform .9s cubic-bezier(.3,1.4,.4,1)}
${M} .list-pane .li .ring.full{background:#00E5A0!important;box-shadow:0 0 14px #00E5A0}
${M} .list-pane .li.mp-tap .ring{transform:rotate(360deg)}
${M} .list-pane .li .amt{font-family:"JetBrains Mono",ui-monospace,monospace;color:#fff!important;text-shadow:0 0 10px color-mix(in srgb,var(--c) 60%,transparent)}
${M} .list-pane .li .fb{color:#00E5A0!important;text-shadow:0 0 8px rgba(0,229,160,.55)}
${M} .list-pane .li .scoretag,${M} .list-pane .li .gtag{background:transparent!important;border:1px solid currentColor;box-shadow:0 0 6px -1px currentColor}
${M} .list-pane .li .scoretag.s-hi{color:#00E5A0}${M} .list-pane .li .scoretag.s-md{color:#F5B84B}${M} .list-pane .li .scoretag.s-lo{color:#FF5C7A}
@media(prefers-reduced-motion:reduce){${M} #mbLH *,${M} .list-pane .li *{animation:none!important;transition:none!important}}`;document.head.appendChild(st)})();
/* @@MOBLISTE bitir */
