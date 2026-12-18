const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
// governance: single sources exist
for(const p of ['styles/tokens.css','assets/brand/travel-fragments-logo-adaptive.svg','core/companion.js'])assert(fs.existsSync(path.join(root,p)),p);
const logo=read('assets/brand/travel-fragments-logo-adaptive.svg');
assert(/currentColor/.test(logo)&&!/<image/.test(logo),'logo adaptive');
// no destination-specific selectors in styles
for(const f of fs.readdirSync(path.join(root,'styles'))){const css=read('styles/'+f).replace(/\/\*[\s\S]*?\*\//g,'');
 assert(!/\.(hongkong|bangkok|kyushu|busan)[\s{.:]/.test(css),f+' destination selector');}
// theme preserved through init redirect (P1 regression)
assert(/theme/.test(read('core/reader-bootstrap.js')),'bootstrap theme passthrough');
assert(/params\.get\('theme'\)/.test(read('core/app.js')),'app redirect theme priority');
// SW version present
assert((/const CACHE='tf-v(\d+)-core-\d+'/.exec(read('sw.js'))||[])[1]>=110,'sw v110');
console.log('v110 governance PASS');
