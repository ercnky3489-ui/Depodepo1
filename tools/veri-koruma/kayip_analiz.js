/* Dışa aktarılmış veritabanından kayıp izlerini çıkarır (yalnız okur; kişisel veri yazdırmaz, yalnız sayılar ve föy kimlikleri).
   node kayip_analiz.js <disari_aktarim_klasoru> [ayrinti.json]
   İz türleri:
   - günlükte (log) adı geçen kişi föyde yok
   - günlükte “GİB/MERSİS/levha/Google… var/FAAL” yazıyor ama ilgili kişinin o sorgusu boş
   - föy kartı olmayan dosyalar (araştırma başlanmamış ya da kart silinmiş)
   - çöp kutusundaki geri eklenmemiş kayıtlar */
const fs=require('fs'),path=require('path');const [dir,outF]=process.argv.slice(2);
const rd=p=>{try{return JSON.parse(fs.readFileSync(p,'utf8'))}catch(e){return null}};const body=d=>d&&d.data!==undefined&&d.version!==undefined?d.data:d;
const ls=p=>fs.existsSync(p)?fs.readdirSync(p).filter(f=>f.endsWith('.json')):[];
const fold=s=>String(s||'').toLocaleUpperCase('tr').replace(/\s+/g,' ').trim();
const pfs={};for(const f of ls(path.join(dir,'portfolios'))){const id=f.slice(0,-5);const m=body(rd(path.join(dir,'portfolios',f)));const rows=[];
  for(const c of ls(path.join(dir,'portfolios',id,'chunks'))){const ch=body(rd(path.join(dir,'portfolios',id,'chunks',c)));(ch&&ch.rows||[]).forEach(r=>rows.push(r))}
  pfs[id]={meta:m,rows}}
const R={};for(const f of ls(path.join(dir,'research'))){const d=body(rd(path.join(dir,'research',f)));if(d)R[f.slice(0,-5)]=d}
const SRCK=['gib','sgk','sgkyet','mersis','tsg','sosyal','getcontact','google','levha'];
const rep={portfoy:{},iz:[],ozet:{foy:0,kisi:0,sirket:0,dolu_sorgu:0,bos_kart:0,gunluk_kisi_yok:0,gunluk_sonuc_bos:0}};
const srcFull=v=>v&&(v.s||String(v.n||'').trim());
for(const [k,d] of Object.entries(R)){rep.ozet.foy++;const P=d.persons||[],C=d.companies||[];rep.ozet.kisi+=P.length;rep.ozet.sirket+=C.length;
  let dolu=0;[...P,...C].forEach(e=>SRCK.forEach(s=>{if(srcFull((e.src||{})[s]))dolu++}));rep.ozet.dolu_sorgu+=dolu;if(!dolu&&P.length<=2&&!C.length)rep.ozet.bos_kart++;
  const names=new Set([...P.map(p=>fold(p.ad)),...C.map(c=>fold(c.unvan))]);
  const iz={foy:k,kayip_kisi:0,bos_sonuc:0,ornek:[]};
  for(const L of d.log||[]){const m=String(L.m||'');const i=m.lastIndexOf(' · ');if(i<0)continue;const who=fold(m.slice(i+3));if(!who||who.length<5)continue;
    if(/silindi|kaldırıldı|çıkarıldı|birleştirildi|geri eklendi/i.test(m))continue;
    const hit=[...names].some(n=>n&&(n===who||n.includes(who)||who.includes(n)));
    if(!hit){iz.kayip_kisi++;iz.ornek.push({t:L.t,olay:m.slice(0,i).slice(0,80)})}
    else{const e=[...P,...C].find(x=>{const n=fold(x.ad||x.unvan);return n===who||n.includes(who)||who.includes(n)});
      const map=[[/^GİB/i,'gib'],[/^SGK işyeri/i,'sgk'],[/^SGK yetkili/i,'sgkyet'],[/MERSİS/i,'mersis'],[/Ticaret Sicil/i,'tsg'],[/^Google|Google:/i,'google'],[/^Telefon/i,'getcontact'],[/levha/i,'levha']];
      for(const [rx,s] of map)if(rx.test(m)&&/var|faal|kayıt|bulundu|yeni numara|potansiyel|terk/i.test(m)&&!/yok|bulunamadı/i.test(m)){if(e&&!srcFull((e.src||{})[s])&&!(s==='levha'&&(e.levhalar||[]).length)){iz.bos_sonuc++;iz.ornek.push({t:L.t,olay:m.slice(0,i).slice(0,80),sorgu:s})}break}}}
  rep.ozet.gunluk_kisi_yok+=iz.kayip_kisi;rep.ozet.gunluk_sonuc_bos+=iz.bos_sonuc;if(iz.kayip_kisi||iz.bos_sonuc)rep.iz.push(iz)}
for(const [id,p] of Object.entries(pfs)){const n=p.rows.length;const kart=Object.keys(R).filter(k=>k.startsWith(id+'--')).length;
  const yetim=Object.keys(R).filter(k=>k.startsWith(id+'--')&&+k.split('--')[1]>=n).length;rep.portfoy[id]={dosya:n,kart,karti_olmayan:n-kart+yetim,dosya_disi_kart:yetim,meta_count:p.meta&&p.meta.count,reidx:!!(p.meta&&p.meta.reidx)}}
const T={belge:0,kayit:0,geri_eklenmemis:0,kisi:0,sirket:0};for(const f of ls(path.join(dir,'research_trash'))){const d=body(rd(path.join(dir,'research_trash',f)));if(!d)continue;T.belge++;
  (d.items||[]).forEach(x=>{T.kayit++;if(!x.geri)T.geri_eklenmemis++;if(x.k==='c')T.sirket++;else T.kisi++})}
rep.cop=T;const bk=body(rd(path.join(dir,'ag','backups.json')));rep.yedekler=bk?{adet:(bk.items||[]).length,ilk:(bk.items||[])[0]&&(bk.items||[])[0].t,son:(bk.items||[]).slice(-1)[0]&&(bk.items||[]).slice(-1)[0].t,belge_sayilari:(bk.items||[]).map(x=>x.docs)}:null;
rep.iz.sort((a,b)=>(b.kayip_kisi+b.bos_sonuc)-(a.kayip_kisi+a.bos_sonuc));
if(outF)fs.writeFileSync(outF,JSON.stringify(rep,null,1));
console.log(JSON.stringify({portfoy:rep.portfoy,ozet:rep.ozet,cop:rep.cop,yedekler:rep.yedekler&&{adet:rep.yedekler.adet,ilk:rep.yedekler.ilk,son:rep.yedekler.son,belge_sayilari:rep.yedekler.belge_sayilari},iz_olan_foy:rep.iz.length,ilk10:rep.iz.slice(0,10).map(x=>({foy:x.foy,kayip_kisi:x.kayip_kisi,bos_sonuc:x.bos_sonuc}))},null,1))
