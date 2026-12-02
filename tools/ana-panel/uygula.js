/* node uygula.js <girdi.html> <çıktı.html> — ana_panel.js bloğunu “try{agStart()}” satırından hemen önce ekler (varsa yeniler). */
const fs=require('fs'),path=require('path');const [i,o]=process.argv.slice(2);let h=fs.readFileSync(i,'utf8');
const B='/* @@PANO başla */',E='/* @@PANO bitir */';const blk=B+'\n'+fs.readFileSync(path.join(__dirname,'ana_panel.js'),'utf8').trim()+'\n'+E+'\n';
if(h.includes(B))h=h.slice(0,h.indexOf(B))+blk+h.slice(h.indexOf(E)+E.length+1);
else{const A='try{agStart()}catch(e){console.warn("ajan",e)}';if(h.split(A).length!==2)throw new Error('çapa bulunamadı');h=h.replace(A,blk+A)}
fs.writeFileSync(o,h);console.log('yazıldı',o);
