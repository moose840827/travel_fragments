const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
let c={};c.window=c;
const run=p=>vm.runInNewContext(fs.readFileSync(p,'utf8'),c);
run('trips/seed.js');run('trips/catalog.js');
const data=[['hongkong-01','HK_ITEMS','2025-10-04',4,25,49,33],['bangkok-02','BKK_ITEMS','2026-02-26',6,20,36,24],['first-kyushu','KYUSHU_ITEMS','2026-12-26',6,62,96,96],['busan-spring','', '2027-05-14',6,0,0,0]];
for(const [id,seed,start,days,main,count,known] of data){
 run('trips/packs/'+id+'.js');
 let b={start,days,items:(c.TFSeeds[seed]||[]).map((v,i)=>({...v,id:String(i),...(id==='first-kyushu'?{kyushuRef:i}:{})}))};let original=JSON.stringify(b.items);
 c.TFTripCatalog.apply(b,id);
 assert.equal(JSON.stringify(b.items),original);
 let loc=Object.values(b.readerDetails.locations);
 assert.equal(loc.filter(v=>v[0].coords).length,main);
 assert.equal(loc.flat().length,count);
 assert.equal(loc.flat().filter(l=>l.coords).length,known);
 loc.flat().filter(l=>l.coords).forEach(l=>{assert(l.coords[0]>=-90&&l.coords[0]<=90&&l.coords[1]>=-180&&l.coords[1]<=180);assert(l.source||l.sourceNote)});
 // A seeded guide deletion / edit and per-row edits must survive subsequent open.
 b.readerDetails.guides={prep:'user edited'};b.readerDetails.locations={};b.readerDetails.plans={};
 c.TFTripCatalog.apply(b,id);assert.equal(b.readerDetails.guides.prep,'user edited');assert.equal(Object.keys(b.readerDetails.locations).length,0);assert.equal(Object.keys(b.readerDetails.plans).length,0);
 console.log(id,main+'/'+b.items.length+' main points, '+known+'/'+count+' total entries geolocated; idempotent');
}
let changed={start:'2027-01-01',days:6,items:[]};c.TFTripCatalog.apply(changed,'first-kyushu');assert(!changed.readerDetails.stays);assert(!changed.readerDetails.plans);
let future={items:[],days:2,start:'2027-01-01',name:'New trip'};assert.strictEqual(c.TFTripCatalog.apply(future,'future-123'),future);
for(const f of fs.readdirSync('assets/covers'))assert(fs.statSync('assets/covers/'+f).size<40000);
const book=fs.readFileSync('core/booklet.js','utf8');assert(book.includes('left:43.5mm;top:31mm;width:210mm;height:148mm'));assert(book.includes('top:-3mm;bottom:-3mm;left:-3mm'));assert(book.includes('M43.5 23v5'));assert(book.includes('A4 landscape'));assert(book.includes('105mm 148mm'));
const pdfs=[['九州冬旅_A6小冊子_閱讀版.pdf','8fc440203798872e76933cc4cd62528d1805043999d1a958bb06bfb5cc2fe42e'],['九州冬旅_A6小冊子_自己印拼版_A4含出血裁切線.pdf','06976f0c4887764a24bb5bd2b6d0ca3b19b0c3f14aef0a5e234526031331b6cf']];
for(const [f,h] of pdfs)assert.equal(crypto.createHash('sha256').update(fs.readFileSync('assets/pdf/'+f)).digest('hex'),h);
assert(!fs.readFileSync('reader/index.html','utf8').includes('kyushu-reader'));assert(fs.readFileSync('reader/kyushu.html','utf8').includes("new URL('index.html'"));
console.log('V95: four city datasets / unchanged source rows / coordinate provenance / original PDF checksums / trim dimensions / legacy route / future trip contract PASS');
