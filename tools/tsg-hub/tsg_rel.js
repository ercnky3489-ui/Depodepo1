/* @@TSGREL başla */
/* Gazetede onlarca ilgisiz şirket olur: yalnızca föyle bağlantılı olanlar önerilir.
   Bağlantı: föydeki şirketle sicil no / ünvan eşleşmesi ya da ortak/yetkililer arasında föydeki bir kişi (TCKN = kesin, ad = olası). */
function tsgRel(R,c){const m=tsgFoyCo(R,c);if(m)return {lvl:m.lvl,via:'sirket',co:m.c};let best=null;
  for(const q of c.kisiler||[]){if(!q.ad&&!q.tc)continue;const fp=tsgFoyP(R,q);if(!fp)continue;if(!['Borçlu','Kefil','Hane'].includes(fp.p.rol)&&!fp.p.self)continue;
    if(fp.lvl==='kesin')return {lvl:'kesin',via:'kisi',p:fp.p};if(!best)best={lvl:'olasi',via:'kisi',p:fp.p}}return best}
{const _pr=tsgProposals;tsgProposals=function(ag,R){const out=_pr(ag,R);try{const show=!!TSG.view.ilgisiz;let ilg=0;
  const parts=out.html.split('<div class="tsg-pc" data-tsgc="');const keep=[parts[0]];
  for(let j=1;j<parts.length;j++){const ci=+parts[j].slice(0,parts[j].indexOf('"'));const c=ag.sirketler[ci];const r=c?tsgRel(R,c):null;
    if(r){let blk=parts[j];if(r.lvl==='olasi'&&r.via==='kisi')blk=blk.replace(/ checked aria-label="Şirketi föye ekle"/,' aria-label="Şirketi föye ekle"');
      if(r.via==='kisi')blk=blk.replace('<span class="tsg-lv yeni">föyde yok · yeni şirket</span>',`<span class="tsg-lv ${r.lvl==='kesin'?'kesin':'olasi'}">föyde yok · ${esc(r.p.ad||'')} (${esc(r.p.rol||'')}) ${r.lvl==='kesin'?'TCKN ile':'adı aynı · olası'} ortak/yetkili</span>`);keep.push(blk);continue}
    ilg++;if(show)keep.push(parts[j].replace(/ checked/g,'').replace('<span class="tsg-lv yeni">föyde yok · yeni şirket</span>','<span class="tsg-lv yeni">föyle bağlantısı yok</span>'))}
  TSG._ilg=ilg;const html=keep.join('<div class="tsg-pc" data-tsgc="');const n=(html.match(/class="tsg-ck"[^>]*data-key=/g)||[]).length;return {n,html}}catch(e){console.warn('tsg ilgili',e);return out}}}
{const _rh=tsgResultsHTML;tsgResultsHTML=function(ag,R){TSG._ilg=0;let h=_rh(ag,R);const n=TSG._ilg||0;if(!n)return h;
  const note=`<div class="tsg-gz tsg-ilg">📰 Gazetede föyle bağlantısı olmayan <b>${n}</b> şirket ${TSG.view.ilgisiz?'aşağıda işaretsiz gösteriliyor':'önerilere alınmadı'}. <button type="button" class="tsg-b" data-tsgilg="1">${TSG.view.ilgisiz?'Gizle':'Göster'}</button></div>`;
  const a=h.indexOf('<div class="tsg-sum">');const b=a<0?-1:h.indexOf('</div>',a);return b<0?note+h:h.slice(0,b+6)+note+h.slice(b+6)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tsgilg]');if(!b||!b.closest('#tsgBox'))return;TSG.view.ilgisiz=!TSG.view.ilgisiz;tsgRender()});
/* Aşamalar eşleştirmesi de aynı kuralla: şirket ya da föy kişisi üzerinden */
tshMatch=async function(m){if(m.pid!==S.pid||S.ro)return;const ana=await TSGS.getAna(m.id,m.an);if(!ana)return;const ag=tsgAggregate([Object.assign({},m,{ana})]);
  const hub={at:new Date().toISOString(),total:ag.sirketler.length,cos:[],links:[],olasi:[],red:[]};const relK=new Set();
  for(const d of S.debtors){const R=S.research.get(d.i);for(const c of ag.sirketler){
      const r=R?tsgRel(R,c):null;
      if(r&&r.lvl==='kesin'){relK.add(c.key);if(r.via==='sirket'){const nf=await tshLink(m,d.i,c,r.co);hub.links.push({i:d.i,co:r.co.id,k:c.key,unvan:c.unvan,lvl:'kesin',nf})}
        else{await tshLink(m,d.i,null,null);hub.links.push({i:d.i,co:'',k:c.key,unvan:c.unvan,lvl:'kisi',who:(r.p.ad||'')+' · '+(r.p.rol||''),nf:0})}continue}
      if(r){relK.add(c.key);hub.olasi.push({i:d.i,co:r.via==='sirket'?r.co.id:'',k:c.key,unvan:c.unvan,foyUnvan:r.via==='sirket'?r.co.unvan:'',who:r.via==='kisi'?(r.p.ad||'')+' · '+(r.p.rol||''):''});continue}
      const f=tshFold(c.unvan);if(!f)continue;
      const nameHit=(d.sirket&&tshFold(d.ad)===f)||(R&&((R.persons||[]).some(p=>p.rol==='Kefil'&&tshFold(p.ad)===f)||(R.persons||[]).some(p=>(p.sgkYet||[]).some(r=>tshFold(r.unvan)===f))));
      if(nameHit){relK.add(c.key);hub.olasi.push({i:d.i,co:'',k:c.key,unvan:c.unvan,foyUnvan:d.sirket&&tshFold(d.ad)===f?d.ad:c.unvan})}}}
  hub.cos=ag.sirketler.filter(c=>relK.has(c.key)).slice(0,8).map(c=>({k:c.key,unvan:c.unvan,sicil:c.sicil,durum:c.durum,ilan:c.ilanlar.length}));
  m.hub=hub;await tsgSaveMeta(m);tshRefresh()};
/* @@TSGREL bitir */
