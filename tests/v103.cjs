const fs=require('fs'),assert=require('assert');
const shelf=fs.readFileSync('styles/bookshelf.css','utf8');
assert(!shelf.includes('rgba(11, 68, 201')&&!shelf.includes('rgba(0, 79, 240'),'no blue glow shadow on shelf');
assert(shelf.includes('button.primary span{display:none}'),'FAB label hidden on mobile');
assert(shelf.includes('align-items:center;justify-content:center;line-height:0'),'FAB centred');
const v95=fs.readFileSync('styles/reader-v95.css','utf8');
assert(v95.includes('color-mix(in srgb,var(--blue) 55%'),'solid shadow theme-derived');
assert((/const CACHE='tf-v(\d+)-core-\d+'/.exec(fs.readFileSync('sw.js','utf8'))||[])[1]>=109);
console.log('V103 FAB centre/no blue glow PASS');
