/* Veri koruma katmanını uygulama HTML'ine ekler (tasarıma ve diğer modüllere dokunmaz).
   node uygula.js <girdi.html> <cikti.html>
   Katman, en sondaki ajan başlatma satırından hemen önce eklenir; zaten varsa yenisiyle değiştirilir. */
const fs=require('fs'),path=require('path');
const [inp,out]=process.argv.slice(2);if(!inp||!out){console.error('kullanım: node uygula.js <girdi.html> <cikti.html>');process.exit(2)}
let h=fs.readFileSync(inp,'utf8');const blk=fs.readFileSync(path.join(__dirname,'guvenli_birlestirme.js'),'utf8').trim();
const B='/* @@VERI-KORUMA-3 başla */',E='/* @@VERI-KORUMA-3 bitir */';
const ANCHOR='try{agStart()}catch(e){console.warn("ajan",e)}';
const i0=h.indexOf(B);if(i0>=0){const i1=h.indexOf(E,i0);if(i1<0)throw new Error('bitiş işareti yok');h=h.slice(0,i0)+h.slice(i1+E.length)}
const n=h.split(ANCHOR).length-1;if(n!==1)throw new Error('ajan başlatma satırı '+n+' kez bulundu (1 olmalı)');
if(blk.includes('</script'))throw new Error('katmanda </script> geçemez');
h=h.replace(ANCHOR,B+'\n'+blk+'\n'+E+'\n'+ANCHOR);fs.writeFileSync(out,h);console.log('eklendi: '+out+' ('+h.length+' bayt)');
