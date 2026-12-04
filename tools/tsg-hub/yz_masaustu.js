/* @@YZMASA — masaüstü sol menü düzeni.
   1) "Yapay Zeka" ekranı: Aşamalar ile İçe Aktarma arasında (İstanbul ve Birikim menülerinde). Telefondaki YZ ile aynı analizler.
   2) "İşlem Geçmişi" menü tuşu kaldırıldı (yalnız tuş gizlenir; kayıtlar ve geçmiş olduğu gibi durur).
   3) "Excel Portföy Yükleme" İçe Aktarma'nın alt sekmesi oldu. */
(function(){
  const ly=document.getElementById('hizliScreen');
  if(ly&&!document.getElementById('yzScreen')){const s=document.createElement('section');s.className='hscreen';s.id='yzScreen';s.hidden=true;ly.insertAdjacentElement('afterend',s)}
  const nav=document.getElementById('bottomNav');if(!nav)return;
  const mk=(cls,attrs)=>{const b=document.createElement('button');b.type='button';b.className=cls;Object.entries(attrs).forEach(([k,v])=>b.setAttribute(k,v));b.setAttribute('aria-pressed','false');b.title='Yapay Zeka · anomali, çapraz teyit, levha gelir, hisse haczi, sermaye, MERSİS+levha analizleri';b.innerHTML='<span class="bn-ic">✦</span>Yapay Zeka';return b};
  const hA=nav.querySelector('.bn.hxn[data-hxb="asama"]');if(hA&&!nav.querySelector('.bn.hxn[data-hxb="yz"]'))hA.insertAdjacentElement('afterend',mk('bn hxn desk-only yz-bn',{'data-scr':'hx','data-hxb':'yz'}));
  const bA=nav.querySelector('.bn.bn-as[data-scr="asama"]');if(bA&&!nav.querySelector('.bn[data-scr="yz"]'))bA.insertAdjacentElement('afterend',mk('bn desk-only yz-bn',{'data-scr':'yz'}));
})();
if(typeof showScreen0==='function'){const _s0=showScreen0;showScreen0=function(name){const r=_s0.apply(this,arguments);const el=document.getElementById('yzScreen');
  if(name==='yz'){const ly=document.getElementById('layout');if(ly)ly.hidden=true;if(el){el.hidden=false;el.classList.add('on');try{yzDeskRender()}catch(e){console.warn('yz',e)}}}
  else if(el){el.hidden=true;el.classList.remove('on')}return r}}
/* İçe Aktarma › Excel Portföy Yükleme alt sekmesi */
const yzmHx=()=>document.body.classList.contains('hx-on');
if(typeof aktTabsHTML==='function'){const _t=aktTabsHTML;aktTabsHTML=function(){const h=_t.apply(this,arguments);if(!yzmHx())return h;
  const k=h.lastIndexOf('</div>');return h.slice(0,k)+'<button type="button" class="hz-tab" data-yzm-yukle>⇪ Excel Portföy Yükleme</button>'+h.slice(k)}}
function yzmYukleTabs(){const t=S.aktTab||'imp';return `<div class="hz-tabwrap yzm-tabs"><div class="hz-tabs"><button type="button" class="hz-tab" data-yzm-akt="imp">⇪ İçe Aktarma</button><button type="button" class="hz-tab" data-yzm-akt="auto">⚙ Otomasyon</button><button type="button" class="hz-tab on" aria-current="page">⇪ Excel Portföy Yükleme</button></div></div>`}
if(typeof hxRender==='function'){const _r=hxRender;hxRender=function(){const r=_r.apply(this,arguments);try{if(HX.view==='yukle'){const el=document.getElementById('hxScreen');
    if(el&&!el.querySelector('.yzm-tabs'))el.insertAdjacentHTML('afterbegin',yzmYukleTabs());
    document.querySelectorAll('#bottomNav .bn').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hxb==='aktar')))}}catch(e){console.warn('yzm',e)}return r}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-yzm-yukle],[data-yzm-akt],#bottomNav .bn.hxn[data-hxb="aktar"]');if(!t)return;
  if(t.hasAttribute('data-yzm-yukle')){e.preventDefault();e.stopPropagation();hxShow('yukle');return}
  if(t.hasAttribute('data-yzm-akt')){e.preventDefault();e.stopPropagation();if(!HX.data.hx_debtors.length){toast('Önce Excel Portföy Yükleme ile İstanbul dosyalarını aktarın.');return}S.aktTab=t.dataset.yzmAkt;hxOpenEmbed('aktar');return}
  /* İstanbul menüsünde İçe Aktarma: dosya yoksa doğrudan Excel Portföy Yükleme açılır */
  if(!HX.data.hx_debtors.length){e.preventDefault();e.stopPropagation();hxShow('yukle')}},true);
(function(){const st=document.createElement('style');st.id='yzmCss';st.textContent=`
#bottomNav .bn.hxn[data-hx="gecmis"]{display:none!important}
#hxScreen .yzm-tabs{padding:14px 18px 0}`;document.head.appendChild(st)})();
/* @@YZMASA bitir */
