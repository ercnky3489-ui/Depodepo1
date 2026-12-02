/* Değişiklik ajanının günlük geçmişi (ag/hist_*) ile bugünkü föyleri karşılaştırır: geçmişte bir sonucu olan (Var/Yok/Faal/Terk/Potansiyel/Olumsuz)
   ama bugün “sorgulanmadı” görünen ya da föyden tamamen çıkmış kayıtları bulur. Yalnız okur.
   node gecmis_karsilastir.js <hist_klasoru(ag)> <research_klasoru> <cikti.json> [pid öneki]
   Ekrana yalnız sayılar yazılır; ayrıntı (föy, kişi, kaynak, son değer, zaman) çıktı dosyasına gider. */
const fs=require('fs'),path=require('path');const [HD,RD,OUT,PFX='pistanbul']=process.argv.slice(2);
const rd=p=>{const d=JSON.parse(fs.readFileSync(p,'utf8'));return d&&d.data!==undefined&&d.version!==undefined?d.data:d};
const F=s=>String(s||'').toLocaleUpperCase('tr').replace(/\s+/g,' ').trim();
const SRC={'GİB':'gib','MERSİS':'mersis','E-Vergi levhası':'levha','Ticaret Sicili Gaz.':'tsg','SGK yetkili':'sgk'};
const ST={'Var':'var','Yok':'yok','Olumsuz':'neg','Sorgulanmadı':'?','SORGULANAMADI':'err','Faal':'faal','Potansiyel':'pot','Terk':'terk'};
const items=[];for(const f of fs.readdirSync(HD).filter(f=>/^hist_.*\.json$/.test(f))){(rd(path.join(HD,f)).items||[]).forEach(x=>{if(String(x.pid).startsWith(PFX))items.push(x)})}
items.sort((a,b)=>a.t-b.t);
const last=new Map(),gone=new Map();
for(const x of items){const w=String(x.w||'');const i=w.indexOf(' · ');const lab=i>0?w.slice(0,i):w;const ad=i>0?w.slice(i+3):'';
  if(lab==='Kayıt föyden çıkarıldı'){gone.set(x.pid+'|'+x.i+'|'+F(ad),{t:x.t,ad});continue}
  if(/^Yeni (kişi|şirket)$/.test(lab)){gone.delete(x.pid+'|'+x.i+'|'+F(ad));continue}
  const s=SRC[lab];if(!s)continue;const k=x.pid+'|'+x.i+'|'+F(ad)+'|'+s;const to=ST[x.to],fr=ST[x.from];
  const o=last.get(k)||{pid:x.pid,i:x.i,ad,src:s,real:null,realT:0,cur:null,silinme:[]};
  if(to&&to!=='?'&&to!=='err'){o.real=to;o.realT=x.t}else if(fr&&fr!=='?'&&fr!=='err'){o.real=o.real||fr;if(to==='?')o.silinme.push({t:x.t,eski:fr})}
  o.cur=to;last.set(k,o)}
/* bugünkü değer (uygulamanın okuyucularına yakın) */
const gibCls=d=>{const s=String(d||'').toLocaleLowerCase('tr');return /terk|sona er|kapan/.test(s)?'terk':/potansiyel/.test(s)?'pot':/faal|aktif/.test(s)?'faal':''};
const nowOf=(R,ad,s)=>{const E=[...(R.persons||[]).map(e=>['p',e]),...(R.companies||[]).map(e=>['c',e])];const ms=E.filter(([,e])=>F(e.ad||e.unvan)===F(ad));if(!ms.length)return {ent:false};
  /* aynı isim föyde birden çok kez geçebilir: en dolu sonucu esas al */
  const vs=ms.map(m=>nowOne(R,m,s));return {ent:true,v:vs.find(v=>v!=='?')||'?'}};
const nowOne=(R,m,s)=>{const [kind,e]=m;const src=e.src||{};
  const ss=k=>{const v=src[k]||{};return v.s==='var'?'var':v.s==='yok'?'yok':'?'};let v;
  if(s==='gib'){const c=gibCls(e.gibData&&e.gibData.durum);v=c||ss('gib')}
  else if(s==='levha')v=(e.levhalar||[]).length?'var':ss('levha');
  else if(s==='mersis'){v=ss('mersis');if(kind==='c'&&(String(e.mersis||'').replace(/\D/g,'').length>=10||e.mfAt))v='var';if(kind==='p'&&(R.companies||[]).some(c=>c.kaynakKisi===e.id&&(String(c.mersis||'').replace(/\D/g,'').length>=10||c.mfAt||(c.src&&c.src.mersis&&c.src.mersis.s==='var'))))v='var'}
  else if(s==='sgk')v=((e.sgkYet||[]).length)?'var':ss('sgkyet');else v=ss(s);return v};
const res={kayip_sonuc:[],kayip_kisi:[]};const cache=new Map();const getR=(pid,i)=>{const k=pid+'--'+i;if(!cache.has(k)){const p=path.join(RD,k+'.json');cache.set(k,fs.existsSync(p)?rd(p):null)}return cache.get(k)};
for(const o of last.values()){if(!o.real)continue;const R=getR(o.pid,o.i);if(!R){res.kayip_sonuc.push(Object.assign({neden:'föy kartı yok'},o));continue}
  const n=nowOf(R,o.ad,o.src);if(!n.ent)continue;/* kişi föyde yoksa aşağıda ayrıca sayılır */
  if(n.v==='?')res.kayip_sonuc.push(Object.assign({neden:'sonuç boş'},o))}
for(const [k,g] of gone){const [pid,i]=k.split('|');const R=getR(pid,+i);if(!R)continue;if(nowOf(R,g.ad,'gib').ent)continue;res.kayip_kisi.push({pid,i:+i,ad:g.ad,t:g.t})}
const by=(L,f)=>L.reduce((m,x)=>{const k=f(x);m[k]=(m[k]||0)+1;return m},{});
const sum={gecmis_kaydi:items.length,izlenen_sonuc:last.size,
  kayip_sonuc:res.kayip_sonuc.length,kayip_sonuc_kaynak:by(res.kayip_sonuc,x=>x.src),kayip_sonuc_son_deger:by(res.kayip_sonuc,x=>x.src+':'+x.real),kayip_sonuc_foy:new Set(res.kayip_sonuc.map(x=>x.pid+'--'+x.i)).size,
  kayip_sonuc_gun:by(res.kayip_sonuc,x=>new Date((x.silinme.slice(-1)[0]||{}).t||x.realT).toISOString().slice(0,10)),
  kayip_kisi:res.kayip_kisi.length,kayip_kisi_foy:new Set(res.kayip_kisi.map(x=>x.pid+'--'+x.i)).size,kayip_kisi_gun:by(res.kayip_kisi,x=>new Date(x.t).toISOString().slice(0,10))};
fs.writeFileSync(OUT,JSON.stringify({ozet:sum,ayrinti:res},null,1));console.log(JSON.stringify(sum,null,1));
