const fs=require('fs'),vm=require('vm'),assert=require('assert');
global.window=global;require('../core/booklet.js');
const variants=[
 ['hongkong','hongkong-01','香港秋旅','2025-10-04',4,'#E52B32',1],
 ['bangkok','bangkok-02','曼谷沙美島','2026-02-26',6,'#E9A900',2],
 ['kyushu','first-kyushu','九州冬旅','2026-12-26',6,'#004ff0',3],
 ['busan','busan-spring','釜山春旅','2027-05-14',6,'#206753',4]
];
const base='https://moose840827.github.io/travel_fragments/';
for(const [key,id,name,start,days,palette,v] of variants){
 const d={body:{name},coverKey:key,vol:String(v).padStart(2,'0'),days,palette,date:i=>new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10),readerURL:TFBookCover.urlFor(base,id)};
 const f=TFBookCover.markup(d),b=TFBookCover.markup(d,true);
 assert(f.includes('viewBox="0 0 420 592"'));assert(f.includes(palette));assert(f.includes(d.vol));assert(f.includes(d.date(0).replaceAll('-','.')));assert(f.includes(TFBookCover.designs[key].english));assert(f.includes(TFBookCover.designs[key].polygon));assert(b.includes('FRAGMENTS')&&b.includes('TRIP WEB')&&b.includes('shape-rendering="crispEdges"'));
 assert(TFBookCover.qrMatrix(d.readerURL).length>=21);
 if(key==='bangkok')assert(f.includes('fill="#000000" letter-spacing=".5"'));
 if(process.env.TF_PREVIEW_DIR){for(const [suffix,svg] of [['front',f],['back',b]])fs.writeFileSync(process.env.TF_PREVIEW_DIR+'/'+key+'-'+suffix+'.svg',svg.replace('width="100%" height="100%"','width="420" height="592"'));}
}
assert.equal(new Set(variants.map(v=>TFBookCover.designs[v[0]].art)).size,4);
assert.equal(TFBookCover.urlFor('file:///tmp/index.html','x'),'');assert.equal(TFBookCover.urlFor('https://localhost/a/','x'),'');
assert.equal(TFBookCover.urlFor('https://example.com/shelf/?token=PRIVATE#secret','a'),'https://example.com/shelf/reader/index.html?trip=a');
let f={body:{name:'新旅程',country:'台灣'},vol:'09',days:2,palette:'#123456',date:i=>'2027-01-0'+(i+1)};
assert(TFBookCover.markup(f).includes('新旅程'));assert(TFBookCover.markup(f,true).includes('網頁部署後產生 QR'));
f.body.customCover='data:image/png;base64,AAAA';assert(TFBookCover.markup(f).includes('clip-path="url(#tf-custom-cover)"'));
assert.deepEqual(TFBooklet.spreads(48)[0],[48,1]);
let src=fs.readFileSync('core/booklet.js','utf8');
assert(src.includes('.spread .pg.cover.front:after{left:0}'));assert(src.includes('.spread .pg.cover.back:after{right:0}'));
assert((/const CACHE='tf-v(\d+)-core-\d+'/.exec(fs.readFileSync('sw.js','utf8'))||[])[1]>=109);
assert(fs.readFileSync('core/loader.js','utf8').includes('core/booklet.js'));
console.log('V97 vector covers / all city graphics / date & volume / QR privacy and local fallback / A4 wrap bands / offline bundling PASS');
