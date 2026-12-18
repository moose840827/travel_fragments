const fs=require('fs'),assert=require('assert'),vm=require('vm');
const ctx={window:{},console};vm.createContext(ctx);vm.runInContext(fs.readFileSync('core/companion.js','utf8'),ctx);const C=ctx.window.TFCompanion;
for(const brand of ['#E52B32','#E9A900','#004FF0','#206753','#0B44C9','#008F87','#792CAE']){
 const d=C.darkPalette(brand);for(const [k,v] of Object.entries({paper:'#151517',surface:'#202023',mist:'#2b2b2f',line:'#404044',ink:'#f6f3f1',muted:'#bcbcc3',hero:'#1b1b1e',timeline:'#77777e'}))assert.equal(d[k],v,brand+' '+k);
 for(const bg of [d.paper,d.surface,d.mist,d.hero])for(const fg of [d.ink,d.muted])assert(C.contrastRatio(fg,bg)>=4.5);
 assert(C.contrastRatio(d.dot,d.surface)>=4.5);assert(C.contrastRatio(d.deep,d.mist)>=4.5);
 const p=C.readerPalette(brand,true);assert(C.contrastRatio(p.selectedFg,p.selectedBg)>=4.5);
}
const sw=fs.readFileSync('sw.js','utf8');assert(sw.includes("tf-v114-core-1"));const re=eval(sw.match(/ks\.filter\(k=>(\/.*?\/)\.test/)[1]);for(const v of ['1134','1135','114'])assert(re.test('tf-v'+v+'-core-1'));assert(!re.test('tf-v90-viewed-tiles-1'));console.log('V114 neutral palette, contrast and cache namespace PASS');
