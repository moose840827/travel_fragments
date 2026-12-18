const fs=require('fs'),assert=require('assert'),vm=require('vm');
const v95=fs.readFileSync('styles/reader-v95.css','utf8');
// booking card mobile grid, no squeezed title column
assert(v95.includes('.bk-row{display:grid;grid-template-columns:58px minmax(0,1fr)'));
assert(v95.includes('.tag{background:var(--mist);color:var(--deep)}'));
// textColor contrast for every representative colour
const src=fs.readFileSync('core/companion.js','utf8');
const fn=src.match(/function contrastRatio[\s\S]*?function summarize/)[0].replace(/function summarize$/,'')+src.match(/function textColor[\s\S]*?\n/)[0];
const ctx={};vm.createContext(ctx);vm.runInContext(fn+';this.tc=textColor;this.cr=contrastRatio',ctx);
for(const c of ['#E52B32','#E9A900','#0B44C9','#008F87','#004ff0','#206753']){
  const t=ctx.tc(c);assert(ctx.cr(t,'#F7F0DC')>=4.5,c+' -> '+t+' '+ctx.cr(t,'#F7F0DC'));
}
assert(fs.readFileSync('core/reader.js','utf8').includes('TFCompanion.textColor(palette)'));
assert((/const CACHE='tf-v(\d+)-core-\d+'/.exec(fs.readFileSync('sw.js','utf8'))||[])[1]>=109);
console.log('V99 contrast text colour / booking grid PASS');
