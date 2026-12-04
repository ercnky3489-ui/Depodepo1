/* @@SGKKALDIR — "SGK İşyeri" seçeneği her yerden kaldırıldı (masaüstü ve mobil): föy istihbaratı, sorgu ekranları, kuyruklar,
   toplu sonuçlar/detay, sonuç listesi, raporlar, içe aktarma. Yalnız görünüm: kayıtlı SGK işyeri verisi silinmez, olduğu gibi saklanır.
   "SGK Yetkili" sorgusu yerinde kalır. */
(function(){
  const cut=(A,f)=>{try{if(!Array.isArray(A))return;for(let i=A.length-1;i>=0;i--)if(f(A[i]))A.splice(i,1)}catch(e){}};
  const isK=x=>Array.isArray(x)?x[0]==='sgk':x==='sgk';
  [typeof SRC!=='undefined'&&SRC,typeof TS_SRC!=='undefined'&&TS_SRC,typeof FREE_SRC!=='undefined'&&FREE_SRC,typeof PROG_SRC!=='undefined'&&PROG_SRC,
   typeof PANO_XCOLS!=='undefined'&&PANO_XCOLS,typeof ANA_Q!=='undefined'&&ANA_Q,typeof IXT_COLS!=='undefined'&&IXT_COLS,typeof PF_TABS!=='undefined'&&PF_TABS,
   typeof BQ_SRC!=='undefined'&&BQ_SRC,typeof ANL_SRC!=='undefined'&&ANL_SRC,typeof TD_COLS!=='undefined'&&TD_COLS,typeof IX_SRC!=='undefined'&&IX_SRC].forEach(A=>cut(A,isK));
  if(typeof AS_SRC!=='undefined')cut(AS_SRC,x=>Array.isArray(x)&&x[0]==='sg');
  try{if(typeof ANA_IMP!=='undefined')delete ANA_IMP.sgk}catch(e){}
  try{if(S.hqSub==='sgk')S.hqSub='gib';if(S.anaQ==='sgk')S.anaQ='gib'}catch(e){}
  try{S.rpOff=S.rpOff||{};S.rpOff[6]=true}catch(e){}
})();
/* veri biçimi aynı kalsın: kaydın src.sgk alanı yine oluşturulur (yalnız gösterilmez) */
if(typeof ensureSrc==='function'){const _e=ensureSrc;ensureSrc=function(R){const r=_e.apply(this,arguments);try{[...(R.persons||[]),...(R.companies||[])].forEach(e=>{e.src=e.src||{};if(!e.src.sgk)e.src.sgk={s:'',n:''}})}catch(x){}return r}}
if(typeof rpPos==='function'){const _p=rpPos;rpPos=function(){const o=_p.apply(this,arguments);if(o&&o.sgk){const c=Object.assign({},o);delete c.sgk;return c}return o}}
if(typeof pfRecords==='function'){const _f=pfRecords;pfRecords=function(){const r=_f.apply(this,arguments);return Array.isArray(r)?r.filter(x=>!(x&&(x.k==='sgk'||x.tab==='sgk'))):r}}
if(typeof pfNodes==='function'){const _n=pfNodes;pfNodes=function(){const r=_n.apply(this,arguments);return Array.isArray(r)?r.filter(x=>!(x&&/^sgk:/.test(String(x.id||'')))):r}}
if(typeof openSgkBulk==='function')openSgkBulk=function(){};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mSgkBulk,[data-act="hq-sub"][data-v="sgk"],[data-m="sgkp"],[data-ana-imp="sgk"],[data-rpsec="6"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation()},true);
(function(){const st=document.createElement('style');st.id='sgkKaldirCss';st.textContent=`#mSgkBulk,[data-act="hq-sub"][data-v="sgk"],[data-m="sgkp"],[data-ana-imp="sgk"],.rp-sec:has(input[data-rpsec="6"]),[data-rpsec="6"]{display:none!important}`;document.head.appendChild(st)})();
/* @@SGKKALDIR bitir */
