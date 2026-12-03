/* @@SADE başla */
/* Sadeleştirme (yalnızca ekran; hiçbir kayıt silinmez):
   · Haciz Operasyon Planı sekmesi ve alt sekmeleri kaldırıldı · Sorgulamalar › Sonuç listesi kaldırıldı
   · Ticaret Sicil Gazetesi animasyonları kapalı (madalyon ve sayılar kalır)
   · Aşamalar açılışı: görseller sırayla (en çok 4 eşzamanlı) okunur; okunamayan görsel “yok” sayılmaz, sonra yeniden denenir
   · TSG şirket listesi: gazeteler okunmadan durum gösterilmez (önce görünüp sonra kaybolmaz) */
{const st=document.createElement('style');st.textContent=`
.bn[data-hx="ops"]{display:none!important}
#foyTabs .tab-tsg,#foyTabs .tab-tsg *,#foyTabs .tab-tsg::before,#foyTabs .tab-tsg::after,.tsg-medal,.tsg-medal *,[class*="tsg-"],[class*="tsg-"]::before,[class*="tsg-"]::after,#tsgBox,#tsgBox *,#tsHub,#tsHub *,[class*="tsh-"],[class*="tsh-"] *,#tsHub *::before,#tsHub *::after,[class*="tsv"],[class*="tsv"] *{animation:none!important;transition:none!important}
.tsg-medal::after{display:none!important}.tsg-medal.wait{transform:none!important;opacity:1!important}.tsg-fxc{display:none!important}
#foyTabs .tab-tsg .tm-n.off{transform:none!important;opacity:1!important}
.mts-row4{grid-template-columns:minmax(0,1fr)!important}
.tsh-qbar{display:flex;align-items:center;gap:10px;margin:2px 0 2px}
.tsh-qf{position:relative;flex:1 1 320px;max-width:560px;display:flex;align-items:center}
.tsh-qf>span{position:absolute;left:12px;font-size:13px;opacity:.65;pointer-events:none}
.tsh-qf input{width:100%;height:38px;border:1px solid var(--line);background:var(--surface-2);color:var(--ink);border-radius:10px;padding:0 34px 0 34px;font:inherit;font-size:13px;outline:none}
.tsh-qf input:focus{border-color:#FF9F43;box-shadow:0 0 0 3px rgba(255,159,67,.18)}
.tsh-qf input::-webkit-search-cancel-button{display:none}
.tsh-qf button{position:absolute;right:6px;width:26px;height:26px;border:0;border-radius:7px;background:transparent;color:var(--muted);font:inherit;cursor:pointer}
.tsh-qf button:hover{background:rgba(255,159,67,.14);color:#FF9F43}
.tsh-qn{font-size:12px;color:var(--muted);white-space:nowrap}.tsh-qn b{color:var(--ink)}
.tsh-ld{padding:26px 14px;text-align:center;color:var(--muted);border:1px dashed var(--line);border-radius:12px}.tsh-ld b{color:var(--ink)}`;document.head.appendChild(st)}
/* 1 · Haciz Operasyon Planı ve alt sekmeleri: açılmaz, Genel bakış'a döner */
const HX_OPSK=new Set((typeof HX_SUB!=='undefined'&&HX_SUB.ops||[]).map(x=>x[0]));
{const _h=hxShow;hxShow=function(v){if(HX_OPSK.has(v))v='genel';return _h.call(this,v)}}
try{if(typeof HX_SUB!=='undefined')delete HX_SUB.ops}catch(e){}
document.querySelectorAll('.bn[data-hx="ops"]').forEach(b=>b.remove());
/* 2 · Sorgulamalar › Sonuç listesi kaldırıldı */
{const _r=renderHizli;renderHizli=function(){if(S.hzTab==='pano')S.hzTab='hizli';return _r.apply(this,arguments)}}
{const _t=hzTabsHTML;hzTabsHTML=function(){return _t.apply(this,arguments).replace(/<button type="button" class="hz-tab[^"]*" data-hz-tab="pano">[^<]*<\/button>/,'')}}
/* 3 · TSG animasyonları: sayı doğrudan yazılır */
tsgRun=function(){try{TSG.played.add(tsgFoy());const n=tsgMedalN(cur()).n;const {tab,el}=tsgQ();if(!tab||!el)return;delete tab.dataset.anim;tab.classList.remove('hit');el.classList.remove('off','land','tick');if(n)el.textContent=String(n)}catch(e){console.warn('tsg sayı',e)}};
tsgCelebrate=function(){try{TSG.played.add(tsgFoy());if(!tsgMedalN(cur()).n)return;const {tab,el}=tsgQ();if(!tab||!tab.offsetParent){tsgMedalSync();return}
  if(!el)tab.insertAdjacentHTML('beforeend','<span class="tm-n" data-tsgn></span>');tsgRun()}catch(e){console.warn('tsg sayı',e)}};
/* 7 · görseller: sırayla, en çok 4 eşzamanlı; okunamayanlar boş sayılıp unutulmaz */
const MQ={run:0,q:[],fail:new Map(),warned:0};
function mqPump(){while(MQ.run<4&&MQ.q.length){const job=MQ.q.shift();MQ.run++;job().finally(()=>{MQ.run--;mqPump()})}}
loadMedia=function(idx){if(S.media.has(idx))return Promise.resolve();S.media.set(idx,[]);const pid=S.pid;
  return new Promise(res=>{MQ.q.push(async()=>{try{const arr=await Store.loadMedia(pid,idx)||[];if(S.pid===pid){S.media.set(idx,arr);MQ.fail.delete(idx);if(S.sel===idx&&arr.length)renderCard(true)}}
    catch(e){if(S.pid===pid){const k=(MQ.fail.get(idx)||0)+1;MQ.fail.set(idx,k);
      if(!MQ.warned){MQ.warned=1;toast('Bazı dosyaların görselleri şu an okunamadı (yoğunluk). Veri silinmedi; birazdan yeniden denenecek.',5000)}
      if(k<=4)setTimeout(()=>{const cm=S.media.get(idx);if(S.pid!==pid||(cm&&cm.length))return;S.media.delete(idx);MQ.warned=0;loadMedia(idx).then(()=>{if(!(S.media.get(idx)||[]).length)return;const x=document.getElementById('asamaScreen');if(x&&x.offsetParent!==null){clearTimeout(MQ.rt);MQ.rt=setTimeout(()=>{try{renderAsama()}catch(_){}},400)}})},1500*k)}}
    res()});mqPump()})};
/* tshRows: aynı veriyle tekrar tekrar hesaplanmaz */
TSG.rv=0;{const _tc=touch;touch=function(){TSG.rv++;return _tc.apply(this,arguments)}}
{const _r=tshRows;let memo=null;tshRows=function(){let mx='';try{S.research.forEach(R=>{const u=R&&R.updatedAt||'';if(u>mx)mx=u})}catch(e){}const V=TSG.hub.viz;
  const key=[S.pid,S.debtors.length,S.research.size,mx,TSG.rv,V?V.sig.length+':'+V.n:'-'].join('|');if(memo&&memo.key===key)return memo.L;const L=_r.apply(this,arguments);memo={key,L};return L}}
/* TSG gazete görünümü: belgeler gelmeden hesaplanmaz; en çok 6 eşzamanlı okuma */
const tshVizOk=()=>{const H=TSG.hub,V=H.viz;return !!(V&&V.pid===S.pid)};
tshVizLoad=async function(){const H=TSG.hub;if(H.vizBusy)return;if(H.pid!==S.pid||!H.docs||!H.all){if(!H.loading)setTimeout(()=>tshLoad(),0);return}
  const pid=S.pid;const docs=[...(H.all||[]),...(H.docs||[])].filter(d=>d.status==='tamam'&&!d.gizli&&!d.src);
  const sig=pid+'|'+docs.map(d=>d.id+':'+(d.an||1)+':'+(d.analizAt||'')).sort().join(',');if(H.viz&&H.viz.sig===sig)return;H.vizBusy=true;H.vizP={n:0,t:docs.length};
  try{const L=[];let k=0;const work=async()=>{while(k<docs.length){const d=docs[k++];const ana=await tsvAna(d);H.vizP.n++;if(ana&&Array.isArray(ana.ilanlar))L.push(Object.assign({},d,{ana}))}};
    await Promise.all([0,1,2,3,4,5].map(work));if(S.pid!==pid){H.vizBusy=false;return}
    const ag=tsgAggregate(L);const byKey=new Map(),bySic=new Map(),byUn=new Map();
    ag.sirketler.forEach(c=>{byKey.set(c.key,c);const s=String(c.sicil||'').replace(/\D/g,'');if(s)bySic.set(s+'|'+tshFold(c.unvan).split(' ')[0],c);[c.unvan,...(c.unvanlar||[]).map(u=>u.v)].forEach(u=>{const f=tshFold(u);if(f&&!byUn.has(f))byUn.set(f,c)})});
    H.viz={sig,pid,byKey,bySic,byUn,n:L.length}}catch(e){console.warn('tsg görünüm',e)}H.vizBusy=false;try{if(document.getElementById('tsHub'))tshRefresh()}catch(e){}try{renderAsamaTsMed()}catch(e){}};
function renderAsamaTsMed(){const b=document.querySelector('#asamaScreen .as-med[data-as="ts"]');if(!b)return;const x=tshBakilan();if(!x)return;const mc=b.querySelector('.as-mc'),sm=b.querySelector('small');if(mc)mc.textContent=x.n;if(sm)sm.textContent=x.n+' / '+x.t+' şirket bakıldı';b.classList.toggle('z',!x.n)}
{const _v=tsvFind;tsvFind=function(g){return tshVizOk()?_v(g):null}}
/* eski föy belgelerini föyler arası bağlama: tek tek yeniden çizmeden, sonda bir kez */
{const _rf=tshRefresh;tshRefresh=function(){if(TSG.hub._quiet)return;return _rf.apply(this,arguments)}}
tshLoad=(function(base){return async function(force){await base(force);const H=TSG.hub;
  try{if(!S.ro){const L=(H.all||[]).filter(d=>d.status==='tamam'&&!d.hub&&!d.gizli&&!d.src);if(L.length){H._quiet=true;try{for(const d of L){try{await tshMatch(d)}catch(e){console.warn('tsg föyler arası',e)}}}finally{H._quiet=false}}}}catch(e){}
  try{await tshVizLoad()}catch(e){}try{tshRefresh()}catch(e){}}})(TSHLOAD0);
/* şirket listesi: gazeteler okunana kadar “yükleniyor” (durum önce görünüp sonra değişmesin) · kaynak çipleri yok, arama kutusu */
{const _s=tshSirketHTML;tshSirketHTML=function(){const H=TSG.hub;H.src='';
  if(!tshVizOk()){setTimeout(()=>tshVizLoad(),0);const p=H.vizP;return `<div class="tsh-ld">⏳ Ticaret sicil gazeteleri okunuyor${p&&p.t?` · <b>${p.n}</b> / ${p.t}`:''}… Liste, durumlar netleşince gösterilir.</div>`}
  return _s.apply(this,arguments)}}
function tshBakilan(){if(!tshVizOk())return null;try{const L=tshRows();return {n:L.filter(r=>r.st==='var'||r.st==='yok').length,t:L.length}}catch(e){return null}}
document.addEventListener('click',e=>{const b=e.target.closest('#tsHub [data-tsh="qx"]');if(!b)return;TSG.hub.q='';tshRefresh();const i=document.getElementById('tshQ');if(i)i.focus()});
/* @@SADE bitir */
