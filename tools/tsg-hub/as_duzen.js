/* @@ASDUZ başla */
/* Aşamalar: sol “Kaynaklar” listesi kaldırıldı (üstteki yuvarlaklar aynı işi görür), içerik sola yaslanır.
   Tic. Sicil Gaz. yuvarlağında bakılan şirket sayısı (gazete var + gazete yok) gösterilir. */
{const st=document.createElement('style');st.textContent='#asamaScreen .as-menu{display:none!important}#asamaScreen .as-body{grid-template-columns:minmax(0,1fr)!important}.tsh-stats.tsh-st3{grid-template-columns:repeat(3,minmax(0,1fr))}';document.head.appendChild(st)}
function tshBakilan(){try{const L=tshRows();return {n:L.filter(r=>r.st==='var'||r.st==='yok').length,t:L.length}}catch(e){return null}}
{const _as=asHTML;asHTML=function(){const h=_as.apply(this,arguments);if(typeof h!=='string'||h.indexOf('data-as="ts"')<0)return h;const b=tshBakilan()||{n:'…',t:'…',ld:1};if(b.ld){clearTimeout(TSG._vzT);TSG._vzT=setTimeout(()=>{try{tshVizLoad()}catch(e){}},1500)}
  return h.replace(/<button type="button" class="as-med([^"]*)" data-as="ts"([^>]*)><span class="as-mc">\d+<\/span>(<span class="as-ml">[^<]*<\/span>)<small>[^<]*<\/small>/,(m,cl,rest,ml)=>`<button type="button" class="as-med${b.n?cl.replace(/ z\b/,''):cl}" data-as="ts"${rest} title="Ticaret sicil gazetesine bakılan şirket sayısı (gazete var + gazete yok) · toplam ${b.t} şirket"><span class="as-mc">${b.n}</span>${ml}<small>${b.n} / ${b.t} şirket bakıldı</small>`)}}
/* @@ASDUZ bitir */
