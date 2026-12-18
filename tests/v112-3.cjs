const assert=require('assert'),fs=require('fs');global.window=global;require('../core/booklet.js');
const api=TFBookCover, asset=fs.readFileSync('assets/brand/travel-fragments-logo-adaptive.svg','utf8');
assert(asset.includes(`points="${api.logoPoints}"`));assert(api.logoMarkup().includes(`points="${api.logoPoints}"`));
for(const [month,cut,name] of [['03',12.5,'春'],['06',37.5,'夏'],['09',62.5,'秋'],['12',87.5,'冬']]){
 const start=`2027-${month}-01`;assert.deepEqual(api.seasonOf(start),{name,cut});
 for(const [key,palette] of [['hongkong','#E52B32'],['bangkok','#E9A900'],['kyushu','#004ff0'],['busan','#206753']]){
 const d={body:{name:key},coverKey:key,palette,vol:'01',days:1,date:()=>start,readerURL:api.urlFor('https://example.com/','test')};const f=api.markup(d),b=api.markup(d,true),y=Math.round(592*cut/100-8.5);
 assert(f.includes(`H13V${y}H0`));assert(b.includes(`H420V${y}H407`));assert(b.includes(`color="${palette}"`));assert(b.includes(`points="${api.logoPoints}"`));assert(b.includes('shape-rendering="crispEdges"'));
 }
}
const app=fs.readFileSync('core/app.js','utf8');assert(app.includes('TFBookCover.seasonOf(x?.start)'));assert(!app.includes(api.logoPoints));assert(app.includes('x?.readerDetails?.cover'));console.log('V112.3 shared logo, season alignment, 16 cover pairs PASS');
