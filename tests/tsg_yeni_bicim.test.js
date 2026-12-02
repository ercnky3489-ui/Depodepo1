/* Ticaret Sicili Gazetesi · yeni biçim ilan başlığı (“T.C. KOCAELİ TİCARET SİCİLİ MÜDÜRLÜĞÜ”) ve maskeli TCKN'li kişiler — kurgusal metin.
   node tsg_yeni_bicim.test.js <app.html> */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const APP=path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m+(x!==undefined?' → '+JSON.stringify(x).slice(0,600):''))}};
const YENI=`T.C. KOCAELİ TİCARET SİCİLİ MÜDÜRLÜĞÜ
İlan Sıra No: 12345
Mersis No: 0123456789000015
Ticaret Sicil/Dosya No: 38785

Ticaret Unvanı:
KURGU BORU PROFİL SANAYİ TİCARET ANONİM ŞİRKETİ
Adres : Kurgu Mah. Deneme Cad. No: 1 Gebze / Kocaeli

Yukarıda bilgileri verilen şirket ile ilgili olarak aşağıda belirtilen hususlar müdürlüğümüze ibraz edilen belgelere istinaden ve Türk Ticaret Kanunu'na uygun olarak 05.10.2026
tarihinde tescil edildiği ilan olunur.

Tescil Edilen Hususlar:Yetki değişikliği

Türkiye Cumhuriyeti Uyruklu 100******16 Kimlik No'lu, KOCAELİ / GEBZE adresinde ikamet eden, AYŞE KURGUOĞLU 18.9.2029 tarihine kadar Yönetim Kurulu Başkanı olarak seçilmiştir.
Türkiye Cumhuriyeti Uyruklu 200******26 Kimlik No'lu, BURSA / MUDANYA adresinde ikamet eden, MEHMET DENEMECİ; 3 yıl için Yönetim Kurulu Üyesi olarak seçilmiştir.
(20747083)

T.C. ANKARA TİCARET SİCİLİ MÜDÜRLÜĞÜ'NDEN
İlan Sıra No: 83572
Mersis No: 0987654321000013
Ticaret Sicil/Dosya No: 509103
: . Ticaret Unvanı: | : .
; İ. TASFİYE HALİNDE KURGU SAĞLIK ANONİM ŞİRKETİ
Adres : Kurgu Mah. No: 214 Yenimahalle / Ankara

Tasfiye Memurluğuna, 190******90 Kimlik No'lu, ANKARA / YENİMAHALLE adresinde ikamet eden, CEMİL KURGUCU tescil tarihinden itibaren Tasfiye Memuru olarak atanmıştır.
(20747123)
`;
const ESKI=`İstanbul Ticaret Sicili Müdürlüğünden
Sicil No: 123456
Ticaret Unvanı: ESKİ BİÇİM KURGU LİMİTED ŞİRKETİ
Adres: Kurgu Mah. No 5 Şişli / İstanbul

Yukarıda adı geçen şirket 12.03.2011 tarihinde tescil edilmiştir.
(1234/A) (56/7890)
Ankara Ticaret Sicili Memurluğundan
Sicil No: 654321
Ticaret Unvanı: İKİNCİ ESKİ KURGU ANONİM ŞİRKETİ
Adres: Kurgu Cad. No 9 Çankaya / Ankara

Yukarıda adı geçen şirket 13.03.2011 tarihinde tescil edilmiştir.
(1235/A) (57/7891)`;
(async()=>{const html='<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync(APP,'utf8')+'</body></html>';
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)}).listen(0);await new Promise(r=>srv.once('listening',r));
  const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdn\.jsdelivr\.net|fonts\.|cdnjs/,r=>r.abort());await p.addInitScript({path:path.join(__dirname,'fakedb.js')});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
  const run=t=>p.evaluate(t=>{const a=tsgParse([{p:1,gp:2000,t}]);return {v:TSG_PV,L:a.ilanlar.map(i=>({sehir:i.sehir,un:i.unvan,sicil:i.sicil,tescil:i.tescil,k:(i.kisiler||[]).map(k=>({ad:k.ad,mask:k.tcMask||'',r:k.roller.map(r=>r.r)}))}))}},t);
  let r=await run(YENI);
  ok(r.L.length===2,'Yeni biçim: 2 ilan bulundu (önceden 0)',r.L);
  ok(r.L[0]&&r.L[0].un==='KURGU BORU PROFİL SANAYİ TİCARET ANONİM ŞİRKETİ'&&r.L[0].sicil==='38785'&&r.L[0].tescil==='05.10.2026','Yeni biçim: ünvan, “Ticaret Sicil/Dosya No” ve tescil tarihi okundu',r.L[0]);
  ok(r.L[1]&&r.L[1].un==='TASFİYE HALİNDE KURGU SAĞLIK ANONİM ŞİRKETİ','OCR artığı (“; İ.”) ünvanın başından temizlendi',r.L[1]&&r.L[1].un);
  const k0=(r.L[0]||{}).k||[];const ay=k0.find(x=>x.ad==='AYŞE KURGUOĞLU'),me=k0.find(x=>x.ad==='MEHMET DENEMECİ');
  ok(ay&&ay.mask==='100******16'&&ay.r.includes('Yönetim kurulu başkanı'),'Maskeli TCKN’li kişi ve görevi okundu (yönetim kurulu başkanı)',k0);
  ok(me&&me.r.includes('Yönetim kurulu üyesi'),'İkinci kişi ve görevi okundu (yönetim kurulu üyesi)',k0);
  const k1=(r.L[1]||{}).k||[];ok(k1.some(x=>x.ad==='CEMİL KURGUCU'&&x.r.includes('Tasfiye memuru')),'Tasfiye memuru okundu',k1);
  r=await run(ESKI);ok(r.L.length===2&&r.L[0].un==='ESKİ BİÇİM KURGU LİMİTED ŞİRKETİ'&&r.L[1].sehir==='Ankara','Eski biçim gazeteler eskisi gibi okunuyor',r.L);
  ok(r.v===3,'Ayrıştırıcı sürümü yükseldi: kayıtlı gazeteler föy açılınca OCR’sız yeniden ayrıştırılır',r.v);
  ok(!errs.length,'Sayfa hatası yok',errs);console.log(`\nSONUÇ: ${pass} geçti, ${fail} kaldı`);await b.close();srv.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
