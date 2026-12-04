# Matrix kayan yazı (kenar süsü) kaldırma yaması: uygulama dosyasında KS.on her zaman false, menüdeki aç/kapat tuşu ve dinleyicisi çıkarılır.
import sys
p=sys.argv[1];a=open(p).read()
o="try{KS.on=localStorage.getItem('ia-kenar')!=='0'}catch(e){}"
assert a.count(o)==1;a=a.replace(o,"KS.on=false; /* Matrix kayan yazı (kenar süsü) tamamen kaldırıldı */")
L=a.split('\n')
for i,l in enumerate(L):
  if l.startswith("(function(){const _m=mnItemsHTML;mnItemsHTML=function(){return _m.apply(this,arguments)+`<div class=\"mn-g\"><button type=\"button\" class=\"mn-b\" data-ks=\"tg\">"):L[i]='/* kenar süsü menü tuşu kaldırıldı */'
  elif l.startswith("document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ks]');"):L[i]=''
open(p,'w').write('\n'.join(L))
