const fs=require('fs'),assert=require('assert'),vm=require('vm');
const ctx={window:{},console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync('core/companion.js','utf8'),ctx);
const C=ctx.window.TFCompanion;
const books=[['#E52B32','#c1232a','#a91d24','#f7e0de'],['#E9A900','#8a6400','#765400','#f8efd8'],['#0B44C9','#1641a6','#1641a6','#eaf0fc'],['#206753','#206753','#206753','#e0e7e2']];
for(const [brand,accent,text,soft] of books){
  const p=C.readerPalette(brand,false);
  assert.strictEqual(p.accent,accent);assert.strictEqual(p.text,text);assert.strictEqual(p.soft,soft);
  assert.strictEqual(p.selectedFg,'#ffffff');assert.strictEqual(p.time,text);
  assert(C.contrastRatio(accent,'#ffffff')>=4.5,brand+' accent AA');
  assert(C.contrastRatio(text,soft)>=4.5,brand+' soft AA');
  assert(C.contrastRatio(text,'#faf9f6')>=4.5,brand+' time AA');
  const d=C.readerPalette(brand,true);
  assert(C.contrastRatio(d.selectedBg,d.selectedFg)>=4.5,brand+' dark selected AA');
  assert(C.contrastRatio(d.text,d.soft)>=4.5,brand+' dark text AA');
}
const src=['core/app.js','core/reader.js','styles/reader.css','styles/bookshelf.css','reader/index.html','index.html'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
assert(!/#004ff0/i.test(src.replace(/'#004ff0':\{accent/g,'')),'no kyushu old blue in UI');
assert(!/\.entry time[^}]*#a84425/.test(src),'no orange time');
assert((/const CACHE='tf-v(\d+)-core-\d+'/.exec(fs.readFileSync('sw.js','utf8'))||[])[1]>=109);
console.log('V104 R2 palette/AA/no-old-color PASS');
