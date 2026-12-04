/* @@KULLANICI — açılışta kullanıcı seçimi (K2 kimlik kartları, basılı tutarak seçim). Telefon ve masaüstü.
   Yazı yazılmaz; yalnız iki araştırmacıdan biri seçilir. Kart sonuna kadar basılı tutulunca halka dolar ve seçilir;
   erken bırakılırsa halka boşalır (yanlış kişi seçimi azalır). Seçim yapılmadan ekran kapanmaz.
   Her açılışta (oturumda bir kez) sorulur. Yalnız kullanıcı adı ayarı yazılır; föy kayıtlarına dokunulmaz,
   eski işlem geçmişindeki adlar olduğu gibi kalır. */
const KU_N=['Ercan Kaya','Yakup Çoruh'];
const KU_C={'Ercan Kaya':'#00E5A0','Yakup Çoruh':'#A78BFA'};
const KU_HOLD=1000;
const kuE=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kuIni=n=>String(n).split(/\s+/).map(w=>w[0]||'').join('').slice(0,2).toLocaleUpperCase('tr-TR');
function kuNeed(){try{return sessionStorage.getItem('ia-ku')!=='1'}catch(e){return true}}
function kuHTML(force){const cur=getArastiran();
  return `<div class="ku-box" role="dialog" aria-modal="true" aria-labelledby="kuT">
    <h2 id="kuT">Kim çalışıyor?</h2><p class="ku-q">Kartınıza <b>sonuna kadar basılı tutun</b>; halka dolunca seçilir.</p>
    <div class="ku-r">${KU_N.map(n=>`<button type="button" class="ku-k" data-ku="${kuE(n)}" style="--c:${KU_C[n]}" aria-label="${kuE(n)} olarak gir (basılı tutun)">
      <small class="ku-rol">ARAŞTIRMACI</small>
      <span class="ku-rg"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="t" cx="50" cy="50" r="45"/><circle class="f" cx="50" cy="50" r="45"/></svg><b>${kuE(kuIni(n))}</b></span>
      <span class="ku-nm">${kuE(n)}</span><span class="ku-tip">basılı tut</span>${cur===n?'<span class="ku-last">son seçilen</span>':''}</button>`).join('')}</div>
    <p class="ku-msg" aria-live="polite"></p>
    ${force&&KU_N.includes(cur)?'<button type="button" class="ku-x" data-kux>Vazgeç</button>':''}</div>`}
function kuShow(force){if(document.getElementById('kuOv'))return;const ov=document.createElement('div');ov.id='kuOv';ov.innerHTML=kuHTML(force);document.body.appendChild(ov);document.body.classList.add('ku-on');
  const msg=ov.querySelector('.ku-msg');let tm=null,cur=null,done=false;
  const start=b=>{if(done||cur)return;cur=b;b.classList.add('hold');b.classList.remove('rel');msg.textContent='';tm=setTimeout(()=>pick(b),KU_HOLD)};
  const stop=()=>{if(!cur||done)return;clearTimeout(tm);cur.classList.remove('hold');cur.classList.add('rel');cur=null;msg.textContent='Sonuna kadar basılı tutun — halka dolunca seçilir.'};
  const pick=b=>{done=true;cur=null;const n=b.dataset.ku;b.classList.remove('hold');b.classList.add('on');ov.classList.add('done');
    msg.textContent='Hoş geldiniz, '+n.split(' ')[0]+' · işlemler bu adla kaydedilecek';msg.style.color=KU_C[n];
    try{const o=getArastiran();if(o!==n){pref('arastiran',n);uAudit('Kullanıcı '+(o?'“'+o+'” → ':'')+'“'+n+'”','Sistem')}}catch(e){}
    try{sessionStorage.setItem('ia-ku','1');sessionStorage.setItem('ia-askedname','1')}catch(e){}
    setTimeout(()=>{kuClose();try{if(S.screen==='gecmis')renderGecmis();if(S.screen==='ana')renderAna()}catch(e){}},850)};
  ov.querySelectorAll('.ku-k').forEach(b=>{
    b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}start(b)});
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,stop));
    b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();start(b)}});
    b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')stop()});
    b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('click',e=>e.preventDefault())});
  const x=ov.querySelector('[data-kux]');if(x)x.addEventListener('click',()=>{try{sessionStorage.setItem('ia-ku','1')}catch(e){}kuClose()});
  ov.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault()}},true);
  setTimeout(()=>{const f=ov.querySelector('.ku-k');f&&f.focus({preventScroll:true})},50)}
function kuClose(){const ov=document.getElementById('kuOv');if(ov)ov.remove();document.body.classList.remove('ku-on')}
askUserName=function(force){if(!force&&!kuNeed())return;kuShow(!!force)};
/* Ana panel › profil düğmesi de aynı seçimi açar (serbest yazı yok) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ana-act="prof"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();askUserName(true)},true);
/* portföy açılmadan da sor: uygulama açılır açılmaz */
setTimeout(()=>{try{if(kuNeed())kuShow(false)}catch(e){}},600);
(function(){const st=document.createElement('style');st.id='kuCss';st.textContent=`
#kuOv{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px 16px;background:radial-gradient(circle at 50% 35%,#0E1916,#050707 70%);color:#EAF2EE;font-family:Inter,system-ui,sans-serif;overflow:auto;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
body.ku-on{overflow:hidden}
#kuOv .ku-box{width:min(620px,100%);display:flex;flex-direction:column;align-items:center;gap:14px}
#kuOv h2{margin:0;font:700 clamp(26px,6vw,34px)/1.1 Fraunces,Georgia,serif;text-align:center}
#kuOv .ku-q{margin:0;color:#8FA39A;font-size:15px;text-align:center}#kuOv .ku-q b{color:#EAF2EE}
#kuOv .ku-r{display:grid;grid-template-columns:1fr 1fr;gap:clamp(12px,3vw,22px);width:100%;margin-top:6px}
#kuOv .ku-k{--c:#00E5A0;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:clamp(270px,44vh,340px);padding:18px 10px;border-radius:26px;border:1.5px solid color-mix(in srgb,var(--c) 40%,transparent);background:linear-gradient(170deg,color-mix(in srgb,var(--c) 14%,#0A0D0C),#0A0D0C 70%);color:#EAF2EE;font:inherit;cursor:pointer;overflow:hidden;touch-action:none;-webkit-tap-highlight-color:transparent;transition:transform .2s,opacity .35s,box-shadow .35s,border-color .35s}
#kuOv .ku-k::after{content:"";position:absolute;left:0;right:0;height:44px;top:-44px;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--c) 30%,transparent),transparent);animation:kuScan 2.6s linear infinite;pointer-events:none}
#kuOv .ku-k:focus-visible{outline:3px solid var(--c);outline-offset:3px}
#kuOv .ku-k.hold{transform:scale(.97);border-color:var(--c);box-shadow:0 0 30px color-mix(in srgb,var(--c) 45%,transparent)}
#kuOv .ku-k.on{border-color:var(--c);box-shadow:0 0 0 2px var(--c) inset,0 0 40px color-mix(in srgb,var(--c) 60%,transparent)}
#kuOv.done .ku-k:not(.on){opacity:.3}
#kuOv .ku-rol{font-size:12px;font-weight:800;letter-spacing:.16em;color:#8FA39A}
#kuOv .ku-rg{position:relative;width:clamp(104px,26vw,128px);height:clamp(104px,26vw,128px);border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,color-mix(in srgb,var(--c) 16%,#0A0D0C),#0A0D0C 70%)}
#kuOv .ku-rg svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
#kuOv .ku-rg circle{fill:none;stroke-width:6}#kuOv .ku-rg .t{stroke:color-mix(in srgb,var(--c) 22%,#141C1A)}
#kuOv .ku-rg .f{stroke:var(--c);stroke-linecap:round;stroke-dasharray:283;stroke-dashoffset:283;filter:drop-shadow(0 0 5px var(--c));transition:stroke-dashoffset .3s ease-out}
#kuOv .ku-k.hold .ku-rg .f{stroke-dashoffset:0;transition:stroke-dashoffset ${KU_HOLD}ms linear}
#kuOv .ku-k.on .ku-rg .f{stroke-dashoffset:0;transition:none}
#kuOv .ku-rg b{font:800 clamp(30px,8vw,38px) Fraunces,Georgia,serif;color:var(--c);text-shadow:0 0 16px var(--c)}
#kuOv .ku-nm{font-size:clamp(16px,4.4vw,19px);font-weight:800;text-align:center}#kuOv .ku-k.on .ku-nm{color:var(--c);text-shadow:0 0 10px var(--c)}
#kuOv .ku-tip{font-size:12px;color:#8FA39A}#kuOv .ku-k.hold .ku-tip{color:var(--c)}
#kuOv .ku-last{position:absolute;top:12px;right:12px;font-size:10px;font-weight:800;color:var(--c);border:1px solid var(--c);border-radius:999px;padding:1px 7px}
#kuOv .ku-msg{min-height:22px;margin:4px 0 0;font-size:14px;font-weight:700;text-align:center;color:#F5B84B}
#kuOv .ku-x{min-height:42px;padding:0 18px;border-radius:999px;border:1px solid #2A3238;background:#0D1013;color:#C4D2CB;font:700 14px Inter,sans-serif;cursor:pointer}
@keyframes kuScan{to{top:120%}}
@media(prefers-reduced-motion:reduce){#kuOv .ku-k::after{animation:none}}`;document.head.appendChild(st)})();
/* @@KULLANICI bitir */
