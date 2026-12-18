const fs=require('fs'),assert=require('assert');
const generic=fs.readFileSync('styles/reader-generic.css','utf8');
const v95=fs.readFileSync('styles/reader-v95.css','utf8');
const reader=fs.readFileSync('styles/reader.css','utf8');
// V92/V95 global design overrides must not return
for(const bad of ['--tf-surface','--tf-text','--tf-radius:','.entry{padding-block','.card h2{font-size:clamp','.cover.tf-illustrated','nav button{min-height:52px;font-size:12px'])assert(!v95.includes(bad),bad);
for(const bad of ['.cover{height:265px','coverart:before{content:"";position:absolute;width:47%'])assert(!generic.includes(bad),bad);
// Kyushu original baseline present
assert(reader.includes('.stop:before'));assert(reader.includes('border-left:2px solid'));
// V113.3 historical Kyushu baseline supersedes V98 body-font preference.
assert(reader.includes('body{font-family:var(--tf-font-heading,'));
assert(fs.readFileSync('styles/tokens.css','utf8').includes('--tf-font-heading:-apple-system,BlinkMacSystemFont'));
// Shared V97 cover at shelf + editor booklet + reader booklet
const app=fs.readFileSync('core/app.js','utf8');
assert(app.includes('function sharedCover'));assert(app.includes('sharedCover(b)'));
assert(fs.readFileSync('index.html','utf8').includes('core/booklet.js'));
assert(fs.readFileSync('core/reader.js','utf8').includes('TFBookCover.markup'));
assert(fs.readFileSync('core/reader-start.js','utf8').includes("'booklet'"));
assert((/const CACHE='tf-v(\d+)-core-\d+'/.exec(fs.readFileSync('sw.js','utf8'))||[])[1]>=109);
console.log('V98 Kyushu-baseline CSS / no V92-V95 overrides / shared cover entry PASS');
