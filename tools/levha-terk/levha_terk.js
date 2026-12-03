/* ===== ⛔ E-VERGİ LEVHASI · RE’SEN TERK =====
   GİB “re’sen terk bilgileri” sorgu sonucu levha yapıştırma pencerelerine yapıştırılınca tanınır:
   - Tablodaki son satırda “Yeniden İşe Başlama Tarihi” boşsa (---) levha durumu “Terk” olur ve föyde terk kutusu görünür.
   - Yeniden işe başlama tarihi varsa durum değiştirilmez; terk bilgisi kutuda gösterilir.
   - Hiçbir kayıt silinmez: önceki terk sorguları e.levhaTerkGecmis’te, levhalar (e.levhalar) olduğu gibi durur. */
function ltIs(t){return /re\s*['’`´]?\s*sen\s+terk/i.test(String(t||''))}
function ltParse(t){const x=String(t||'');const o={sorgu:'',kimlik:'',rows:[],none:false};
  const m=x.match(/(\d{2}\.\d{2}\.\d{4})\s+(\d{1,2}:\d{2})\s+sorgu\s+zaman/i);if(m)o.sorgu=m[1]+' '+m[2];
  const k=x.match(/olduğunuz\s+(\d{10,11})/i)||x.match(/\b(\d{10,11})\s*T\.?\s*C\.?\s*\/\s*Vergi/i);if(k)o.kimlik=k[1];
  const hi=x.search(/yeniden\s+i[şs]e\s+ba[şs]lama\s+tarihi/i);const body=hi>=0?x.slice(hi).replace(/^.*?tarihi/i,''):x;
  const re=/(?:^|\s)(\d{1,3})\s+(\d{2}\.\d{2}\.\d{4})\s+(\d{2}\.\d{2}\.\d{4}|-{1,}|—)/g;let r;
  while((r=re.exec(body)))o.rows.push({sira:+r[1],terk:r[2],basla:/\d/.test(r[3])?r[3]:''});
  if(!o.rows.length){const re2=/(\d{2}\.\d{2}\.\d{4})\s+(\d{2}\.\d{2}\.\d{4}|-{1,}|—)/g;while((r=re2.exec(body)))o.rows.push({sira:o.rows.length+1,terk:r[1],basla:/\d/.test(r[2])?r[2]:''})}
  if(!o.rows.length&&/bulunma(makta|ma)/i.test(x))o.none=true;return o}
function ltTarget(R,e,o){const dg=v=>String(v||'').replace(/\D/g,'');const k=dg(o.kimlik);if(!k)return e;
  const ids=x=>{let g=null;try{g=gibInfo(x)}catch(_){}return [x.kimlik,x.vkn,x.tckn,g&&g.vkn].map(dg).filter(Boolean)};
  if(e&&ids(e).includes(k))return e;const f=[...(R.persons||[]),...(R.companies||[])].find(x=>ids(x).includes(k));return f||e}
function ltApply(R,e,txt){const o=ltParse(txt);if(!o.rows.length&&!o.none)return {ok:false};const t=ltTarget(R,e,o);if(!t)return {ok:false};
  if(t.levhaTerk)(t.levhaTerkGecmis=t.levhaTerkGecmis||[]).push(t.levhaTerk);
  const last=o.rows[o.rows.length-1]||null;const aktif=!!(last&&!last.basla);
  t.levhaTerk={sorgu:o.sorgu,kimlik:o.kimlik,rows:o.rows,none:o.none,aktif,t:Date.now()};t.src=t.src||{};const old=t.src.levha||{s:'',n:''};
  let note;if(o.none)note='re’sen terk kaydı yok';else if(aktif)note='re’sen terk '+last.terk;else note='re’sen terk '+last.terk+', yeniden işe başlama '+last.basla;
  if(aktif){const nv=Object.assign({},old,{s:'terk',t:Date.now()});delete nv._re;delete nv._reT;if(!String(nv.n||'').trim())nv.n='Re’sen terk: '+last.terk;t.src.levha=nv}
  logAct(R,'E-Vergi levhası: '+(t.ad||t.unvan||'')+' · '+note+(o.sorgu?' (sorgu '+o.sorgu+')':''));touch(R);return {ok:true,who:t.ad||t.unvan||'',aktif,none:o.none,note,e:t}}
function ltBox(e){const L=e&&e.levhaTerk;if(!L)return '';if(L.none)return `<div class="lt-box no"><b>Re’sen terk kaydı yok</b>${L.sorgu?`<small>Sorgu ${esc(L.sorgu)}</small>`:''}</div>`;
  return `<div class="lt-box${L.aktif?'':' no'}"><b>⛔ ${L.aktif?'Terk':'Terk (yeniden işe başlamış)'}</b>${L.rows.map(r=>`<span>Re’sen terk tarihi <b>${esc(r.terk)}</b> · Yeniden işe başlama <b>${esc(r.basla||'—')}</b></span>`).join('')}${L.sorgu?`<small>Sorgu ${esc(L.sorgu)}${L.kimlik?' · '+esc(L.kimlik):''}</small>`:''}</div>`}
(function(){const st=document.createElement('style');st.textContent=`
.src.s-terk{background:rgba(255,77,94,.10);border-color:#FF4D5E}
.lt-box{grid-column:1/-1;flex-basis:100%;display:grid;gap:3px;margin-top:6px;padding:8px 10px;border:1.5px solid #FF4D5E;border-radius:10px;background:rgba(255,77,94,.10);color:#FFB3BC;font-size:12.5px}
.lt-box>b{color:#FF7A88;font-size:13px}.lt-box small{opacity:.8;font-size:11px}.lt-box.no{border-color:#8FA89C;background:rgba(143,168,156,.08);color:#C9DAD1}.lt-box.no>b{color:#C9DAD1}
.lv-st.terk{background:#3a1218;color:#FF8A96}.lv-b.t{border-color:rgba(255,77,94,.55);color:#FF8A96}`;document.head.appendChild(st)})();
/* Föy levha hızlı yapıştırma (importLevha) terk metnini tanısın */
(function(){if(typeof importLevha!=='function')return;const _i=importLevha;importLevha=function(text,forceEntId){if(!ltIs(text))return _i.apply(this,arguments);
  const R=cur();if(!R)return {ok:false};const e=[...(R.persons||[]),...(R.companies||[])].find(x=>x.id===forceEntId)||null;const r=ltApply(R,e||(R.persons||[])[0],text);if(r.ok){try{renderCard(true)}catch(x){}}return r.ok?{ok:true,who:r.who+' · '+r.note,terk:true}:{ok:false,reason:'parse'}}})();
