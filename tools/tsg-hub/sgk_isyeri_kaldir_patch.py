import sys
a=open('app38.html').read()
P=[
("['sgk','SGK işyeri',cnt.sgk,'sg'],",""),
('<span><i class="h-sg"></i>SGK işyeri</span>',""),
("add('SGK işyeri kayıtları',sgkR.length,","(()=>{})('SGK işyeri kayıtları',sgkR.length,"),
("['sgk','SGK<br>İşyeri'],",""),
(", devam eden SGK işyeri ya da yetkili olduğu işyeri var."," ya da yetkili olduğu işyeri var."),
('<div><span>SGK işyeri satırı</span><b>${sgkRows}</b></div>',""),
("<b>SGK İşyeri · SGK Yetkili · Telefon · Google</b>","<b>SGK Yetkili · Telefon · Google</b>"),
("const sg=e.sgkIs||[];if(sg.length)sg.forEach(r=>push('sg',","const sg=[];if(sg.length)sg.forEach(r=>push('sg',"),
("else if((src.sgk||{}).s==='var')push('sg',","else if(0)push('sg',"),
("const isy=x.isy.length?","const isy=0?"),
("title=\"GİB, SGK İşyeri, SGK Yetkili ve Telefon sonuçlarını","title=\"GİB, SGK Yetkili ve Telefon sonuçlarını"),
("İşyeri/faaliyet araştır: GİB (faal/levha) ve SGK işyeri sorgusu yap.","İşyeri/faaliyet araştır: GİB (faal/levha) ve SGK yetkili sorgusu yap."),
("GİB (faal/levha) ve SGK işyeri sorgusu önceliklidir","GİB (faal/levha) ve SGK yetkili sorgusu önceliklidir"),
("SGK işyeri, ticaret sicil ya da adres metnini","Ticaret sicil ya da adres metnini"),
(",o.sgk&&'SGK işyeri kaydı'].filter(Boolean)","].filter(Boolean)"),
("why='SGK işyeri: '+","why='İşyeri: '+"),
(",['SGK işyeri',cnt(r=>st(r.e,'sgk')==='var'),'bv']].filter(x=>x[1]);","].filter(x=>x[1]);"),
("<th>MERSİS</th><th>SGK işyeri</th>${anyTel","<th>MERSİS</th>${anyTel"),
("${cell(st(e,'mersis'),1)}${cell(st(e,'sgk'))}","${cell(st(e,'mersis'),1)}"),
]
for o,n in P:
  c=a.count(o)
  if c!=1:print('SAY',c,o[:70]);continue
  a=a.replace(o,n)
open('base53.html','w').write(a)
