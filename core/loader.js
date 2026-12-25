/* Shared lazy loader. All relative resources resolve against the project root. */
(() => {
const root=new URL('../',document.currentScript.src), cache=new Map();
function url(p){return new URL(p,root).href}
function script(p){let k='s:'+p;if(cache.has(k))return cache.get(k);let promise=new Promise((res,rej)=>{const el=document.createElement('script');el.src=url(p);el.onload=()=>res(el);el.onerror=()=>{cache.delete(k);el.remove();rej(Error('Unable to load '+p))};document.head.appendChild(el)});cache.set(k,promise);return promise}
function css(p){let k='c:'+p;if(cache.has(k))return cache.get(k);let promise=new Promise((res,rej)=>{let el=document.createElement('link');el.rel='stylesheet';el.href=url(p);el.onload=()=>res(el);el.onerror=()=>{cache.delete(k);el.remove();rej(Error('Unable to load '+p))};document.head.appendChild(el)});cache.set(k,promise);return promise}
function map(){return window.L?Promise.resolve():Promise.all([css('assets/vendor/leaflet.css'),script('assets/vendor/leaflet.js')])}
async function text(p){const r=await fetch(url(p));if(!r.ok)throw Error('Unable to load '+p);return r.text()}
async function exportReader(data){
if(window.TFLoader){if(!window.TFTripCatalog)await script('trips/catalog.js');await TFTripCatalog.load(data.id);TFTripCatalog.apply(data.body,data.id);data.center=data.body.readerDetails?.center||data.center;if(!data.coverData&&!data.body.customCover){const key=data.body.readerDetails?.cover||'generic';try{const r=await fetch(url('assets/covers/'+(['hongkong','bangkok','kyushu','busan'].includes(key)?key:'generic')+'.svg'));if(r.ok){const blob=await r.blob();data.coverData=await new Promise((resolve,reject)=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.onerror=reject;f.readAsDataURL(blob)})}}catch{}}}
const [shell,tokens,base,extra,v95,mapCss,mapJs,companion,readerBase,readerExtras,booklet,reader]=await Promise.all(['reader/index.html','styles/tokens.css','styles/reader.css','styles/reader-generic.css','styles/reader-v95.css','assets/vendor/leaflet.css','assets/vendor/leaflet.js','core/companion.js','core/reader-base.js','core/reader-extras.js','core/booklet.js','core/reader.js'].map(text));
const safeScript=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>';
const _ink=/^#[0-9a-f]{6}$/i.test(data.body?.ink)?data.body.ink:'#374151',_vol=String(Math.max(1,Number(data.body?.vol)||1)).padStart(2,'0'),_fav='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="'+_ink+'"/><text x="32" y="33" font-family="Arial,Helvetica,sans-serif" font-size="'+(_vol.length<=2?34:_vol.length===3?26:20)+'" font-weight="800" fill="#ffffff" stroke="rgba(0,0,0,0.18)" stroke-width="1" paint-order="stroke" text-anchor="middle" dominant-baseline="central">'+_vol+'</text></svg>');
const _touch=window.TFState?.touchIcon?TFState.touchIcon(data.body):null;
return shell.replace(/<link rel="apple-touch-icon"[^>]*>/,'').replace('<meta name="theme-color" content="#1641a6">','<meta name="theme-color" content="'+_ink+'"><link rel="icon" href="'+_fav+'">'+(_touch?'<link rel="apple-touch-icon" sizes="180x180" href="'+_touch+'">':''))
.replace('<link rel="stylesheet" href="../styles/tokens.css">',()=>'<style>'+tokens+'</style>')
.replace('<link rel="stylesheet" href="../styles/reader.css">',()=>'<style>'+mapCss+base+extra+v95+'</style>')
.replace('<link rel="stylesheet" href="../styles/reader-generic.css">','')
.replace('<link rel="stylesheet" href="../styles/reader-v95.css">','')
.replace('<link rel="manifest" href="../manifest.webmanifest">','')
.replace(/<script src="\.\.\/core\/(state|loader)\.js"><\/script>/g,'')
.replace('<script type="application/json" id="trip-data"></script>',()=>'<script type="application/json" id="trip-data">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>')
.replace('<script src="../core/reader-start.js"></script>',()=>[mapJs,companion,readerBase,readerExtras,booklet,reader].map(safeScript).join(''));

}
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){const hadController=!!navigator.serviceWorker.controller;let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!reloaded){reloaded=true;location.reload()}});navigator.serviceWorker.register(url('sw.js'),{scope:root.href,updateViaCache:'none'}).then(reg=>{reg.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{})})}).catch(e=>console.warn('Offline setup unavailable',e))}
window.TFLoader={root,url,script,css,map,text,exportReader};
})();
