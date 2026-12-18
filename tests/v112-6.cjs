const fs=require('fs'),assert=require('assert');
const obsolete=['kyushu-reader','kyushu-booklet','kyushu-sync'];
for(const name of obsolete)assert(!fs.existsSync('core/'+name+'.js'));
for(const dir of ['core','reader','styles','trips'])for(const f of fs.readdirSync(dir,{recursive:true})) {const p=dir+'/'+f;if(fs.statSync(p).isFile()&&/\.(js|html|css)$/.test(p))for(const name of obsolete)assert(!fs.readFileSync(p,'utf8').includes(name+'.js'),p);}
assert(fs.readFileSync('reader/kyushu.html','utf8').includes("new URL('index.html'"));
const sw=fs.readFileSync('sw.js','utf8');for(const p of sw.match(/const CORE=\[(.*?)\]/)[1].matchAll(/'([^']+)'/g))assert(fs.existsSync(p[1]),p[1]);
console.log('V112.6 legacy cleanup checks passed');
