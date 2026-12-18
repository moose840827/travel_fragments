const fs=require('fs'),assert=require('assert'),vm=require('vm');
const v95=fs.readFileSync('styles/reader-v95.css','utf8');
// V100: titles on light representative tint use --deep, small text unchanged
assert(v95.includes('html:not([data-theme="dark"]) :is(.bk-row b,.bk-hotel h3,.bk-card h3'));
assert(v95.includes('.entry.locked .stop b'));
assert(!v95.includes('.bk-row span{color:var(--deep)}'));
// --deep contrast on each book's --mist tint (12% representative on paper)
const src=fs.readFileSync('core/companion.js','utf8');
const fn=src.match(/function contrastRatio[\s\S]*?function summarize/)[0].replace(/function summarize$/,'')+src.match(/function textColor[\s\S]*?\n/)[0];
const ctx={};vm.createContext(ctx);vm.runInContext(fn+';this.tc=textColor;this.cr=contrastRatio',ctx);
const mix=(h,p,bg)=>{const a=h.slice(1).match(/../g).map(x=>parseInt(x,16)),b=bg.slice(1).match(/../g).map(x=>parseInt(x,16));return '#'+a.map((v,i)=>Math.round(v*p+b[i]*(1-p)).toString(16).padStart(2,'0')).join('')};
for(const c of ['#E52B32','#E9A900','#004ff0','#206753']){
  const mist=mix(c,.12,'#faf9f6'),t=ctx.tc(c);
  assert(ctx.cr(t,mist)>=4.5,c+' deep '+t+' on mist '+mist+' = '+ctx.cr(t,mist));
}
assert((/const CACHE='tf-v(\d+)-core-\d+'/.exec(fs.readFileSync('sw.js','utf8'))||[])[1]>=109);
console.log('V100 tint-surface title colour PASS');
