/* Shared lazy loader. All relative resources resolve against the project root. */
(() => {
const root=new URL('../',document.currentScript.src), cache=new Map();
function url(p){return new URL(p,root).href}
function script(p){let k='s:'+p;if(cache.has(k))return cache.get(k);let promise=new Promise((res,rej)=>{const el=document.createElement('script');el.src=url(p);el.onload=()=>res(el);el.onerror=()=>{cache.delete(k);el.remove();rej(Error('Unable to load '+p))};document.head.appendChild(el)});cache.set(k,promise);return promise}
function css(p){let k='c:'+p;if(cache.has(k))return cache.get(k);let promise=new Promise((res,rej)=>{let el=document.createElement('link');el.rel='stylesheet';el.href=url(p);el.onload=()=>res(el);el.onerror=()=>{cache.delete(k);el.remove();rej(Error('Unable to load '+p))};document.head.appendChild(el)});cache.set(k,promise);return promise}
function map(){return window.L?Promise.resolve():Promise.all([css('assets/vendor/leaflet.css'),script('assets/vendor/leaflet.js')])}
async function text(p){const r=await fetch(url(p));if(!r.ok)throw Error('Unable to load '+p);return r.text()}
async function exportReader(data){
const [shell,base,extra,mapCss,mapJs,reader]=await Promise.all(['reader/index.html','styles/reader.css','styles/reader-generic.css','assets/vendor/leaflet.css','assets/vendor/leaflet.js','core/reader.js'].map(text));
return shell
.replace('<link rel="stylesheet" href="../styles/reader.css">',()=>'<style>'+mapCss+base+extra+'</style>')
.replace('<link rel="stylesheet" href="../styles/reader-generic.css">','')
.replace('<link rel="manifest" href="../manifest.webmanifest">','')
.replace(/<script src="\.\.\/core\/(state|loader|reader-bootstrap)\.js"><\/script>/g,'')
.replace('<script type="application/json" id="trip-data"></script>',()=>'<script type="application/json" id="trip-data">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>')
.replace('<script src="../core/reader.js"></script>',()=>'<script>'+mapJs+'</script><script>'+reader+'</script>');
}
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))navigator.serviceWorker.register(url('sw.js'),{scope:root.href}).catch(e=>console.warn('Offline setup unavailable',e));
window.TFLoader={root,url,script,css,map,text,exportReader};
})();
