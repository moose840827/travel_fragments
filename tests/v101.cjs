const fs=require('fs'),assert=require('assert');
const css=fs.readFileSync('styles/bookshelf.css','utf8');
for(const v of ['#374151','#1f2937','#5b6675','#f8f9fb','#eef1f5','#171a1f','#22262d','#2b3038'])
  assert(css.toLowerCase().includes(v),'cool gray '+v);
for(const v of ['#44403a','#faf9f6','#f1ece2','#1c1917'])
  assert(!css.toLowerCase().includes(v),'warm gray removed '+v);
assert(fs.readFileSync('sw.js','utf8').includes('tf-v105-core-1'));
console.log('V101 bookshelf cool gray PASS');
