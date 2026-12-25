/* Shared local state. Retain original storage key; do not reset existing shelf. */
(() => {
const KEY='travel_fragments_v86_atlas', parse=(key,fallback=null)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
const raw=(k)=>{try{return localStorage.getItem(k)}catch{return null}};
const clone=x=>JSON.parse(JSON.stringify(x)), id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const currency=b=>({香港:'HKD',泰國:'THB',日本:'JPY',韓國:'KRW',台灣:'TWD',法國:'EUR',英國:'GBP',美國:'USD'}[b.country]||({1:'HKD',2:'THB',3:'JPY',4:'KRW'}[Number(b.vol)])||'TWD');
const defaultCfg=b=>({rate:currency(b)==='JPY'?0.215:currency(b)==='TWD'?1:0,people:currency(b)==='JPY'?2:1,cur:currency(b)});
function load(){return parse(KEY)}
function save(me){try{localStorage.setItem(KEY,JSON.stringify(me));return true}catch(e){console.warn('Travel Fragments could not save',e);return false}}
function trip(tripId){return load()?.trips?.find(t=>t.id===tripId)}
function update(tripId,fn){const me=load(),t=me?.trips?.find(t=>t.id===tripId);if(!t)return null;fn(t.body,t);if(!save(me)){alert('無法儲存，請檢查瀏覽器的儲存空間。');return null}return t.body}
function iso(b,i){return new Date(Date.parse(b.start)+i*86400000).toISOString().slice(0,10)}
function short(b,i){let a=iso(b,i).slice(5).split('-');return +a[0]+'/'+ +a[1]}
function fromDay(b,d){if(/^D\d+$/.test(d||''))return short(b,+d.slice(1)-1);return String(d||'行前')}
function toDay(b,date){if(/^D\d+$/.test(date||''))return date;for(let i=0;i<b.days;i++)if(date===short(b,i)||date===iso(b,i))return 'D'+(i+1);return date==='行前'||!date?'行前':String(date)}
function migrate(me){
 for(const t of me.trips||[]){
  const b=t.body;if(!b)continue;
  if(Number(b.vol)===3&&String(b.ink||'').toLowerCase()==='#004ff0')b.ink='#0B44C9';
  b.items=Array.isArray(b.items)?b.items:[];b.tasks=Array.isArray(b.tasks)?b.tasks:[];
  if(t.id==='first-kyushu'){
   const canonical=globalThis.TFSeeds?.KYUSHU_ITEMS||[];
   // stable association retains original multi-place metadata when editing or moving a row
   for(const v of b.items){if(v.kyushuRef!=null)continue;const j=canonical.findIndex(x=>x.day===v.day&&x.title===v.title);if(j>=0){v.kyushuRef=j;v.kyushuOriginalPlace=canonical[j].place}}
   if(!b.kyushuPlanB&&globalThis.TFSeeds?.KYUSHU_PLAN_B){b.kyushuPlanB=clone(TFSeeds.KYUSHU_PLAN_B);if(!b.alt?.length||b.alt.length===1&&String(b.alt[0].title).includes('阿蘇火山博物館'))b.alt=clone(b.kyushuPlanB)}
  }
  if(b.v90StorageMigrated)continue;
  let legacy=Array.isArray(b.expenses)?b.expenses.map(x=>({...x,id:String(x.id??id())})):[], cfg=b.expCfg;
  const pre='tf_reader:'+t.id+':';
  const local=parse(pre+'expenses',[]);
  const oldKy=t.id==='first-kyushu'?parse('ky26exp_list',[]):[];
  const records=[...(Array.isArray(local)?local.map(x=>({...x,source:'reader'})):[]),...(Array.isArray(oldKy)?oldKy.map(x=>({...x,source:'kyushu'})):[])];
  // Merge without duplicating a record; retain old storage keys for rollback.
  records.forEach((x,i)=>{
    const amt=Number(x.amt??x.amount), day=toDay(b,x.day??x.date);
    if(!Number.isFinite(amt)||amt<=0)return;
    const a={id:'v90-'+x.source+'-'+String(x.id??i),day,item:String(x.item||''),cur:x.cur||currency(b),amt,payer:x.payer||'共同'};
    if(!legacy.some(z=>String(z.id)===a.id || z.day===a.day&&z.item===a.item&&Number(z.amt)===a.amt&&z.cur===a.cur&&String(z.payer||'共同')===a.payer))legacy.push(a)
  });
  b.expenses=legacy;
  if(!cfg){cfg=defaultCfg(b);const rate=parse(pre+'rate',null),people=parse(pre+'people',null);if(rate!==null&&Number(rate)>0)cfg.rate=Number(rate);if(people!==null&&Number(people)>0)cfg.people=Number(people);if(t.id==='first-kyushu'){const r=Number(raw('ky26exp_rate')),n=Number(raw('ky26exp_people'));if(r>0)cfg.rate=r;if(n>0)cfg.people=n}}
  const expected=currency(b);if(cfg.cur&&cfg.cur!==expected&&!legacy.some(x=>x.cur===cfg.cur)){const priorRate=parse(pre+'rate',null);cfg={...cfg,cur:expected,rate:Number(priorRate)>0?Number(priorRate):(cfg.rate===0.215?defaultCfg(b).rate:cfg.rate)}}
  b.expCfg={...defaultCfg(b),...cfg};
  b.tasks.forEach((x,i)=>{const old=parse(pre+'task:'+i,null);if(typeof old==='boolean')x.done=old});
  b.v90StorageMigrated=true;
 }
 return me
}
function expenseList(b){return (b.expenses||[]).map(x=>({id:String(x.id),date:fromDay(b,x.day),item:x.item,cur:x.cur,amount:+x.amt,amt:+x.amt,payer:x.payer||'共同'}))}
function saveExpenses(tripId,list){return update(tripId,b=>{b.expenses=list.map(x=>({id:String(x.id||id()),day:toDay(b,x.day??x.date),item:String(x.item||''),cur:String(x.cur||currency(b)),amt:Number(x.amount??x.amt),payer:String(x.payer||'共同')}))})}
/* Per-book favicon: representative colour field + white volume number.
   New books get one automatically from their vol/ink; no asset files needed. */
function favicon(body){
 const ink=/^#[0-9a-f]{6}$/i.test(body?.ink)?body.ink:'#374151';
 const vol=String(Math.max(1,Number(body?.vol)||1)).padStart(2,'0');
 const size=vol.length<=2?34:vol.length===3?26:20;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${ink}"/><text x="32" y="33" font-family="Arial,Helvetica,sans-serif" font-size="${size}" font-weight="800" fill="#ffffff" stroke="rgba(0,0,0,0.18)" stroke-width="1" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${vol}</text></svg>`;
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
/* iOS home-screen icon: Safari/Chrome on iOS ignore SVG favicons for
   Add to Home Screen and fall back to the title's first character (旅).
   They need an opaque 180x180 PNG apple-touch-icon. The snapshot push is
   UTF-8 only, so the PNG is drawn on canvas at runtime and set as a data
   URI; every book (incl. new ones) gets its colour+vol automatically. */
function touchIcon(body){
 try{
  const ink=/^#[0-9a-f]{6}$/i.test(body?.ink)?body.ink:'#374151';
  const vol=String(Math.max(1,Number(body?.vol)||1)).padStart(2,'0');
  const c=document.createElement('canvas');c.width=c.height=180;
  const x=c.getContext('2d');x.fillStyle=ink;x.fillRect(0,0,180,180);
  const lum=parseInt(ink.slice(1,3),16)*0.299+parseInt(ink.slice(3,5),16)*0.587+parseInt(ink.slice(5,7),16)*0.114;
  x.fillStyle=lum>156?'#162239':'#ffffff';
  x.font='800 '+(vol.length<=2?96:vol.length===3?72:56)+'px Arial,Helvetica,sans-serif';
  x.textAlign='center';x.textBaseline='middle';x.fillText(vol,90,94);
  return c.toDataURL('image/png');
 }catch{return null}
}
function brandTouchIcon(){
 try{
  const c=document.createElement('canvas');c.width=c.height=180;
  const x=c.getContext('2d');x.fillStyle='#faf9f6';x.fillRect(0,0,180,180);
  const pts=[[2,24],[27,12],[40,2],[53,11],[78,24],[56,19],[42,12],[31,19]],sc=140/80,ox=20,oy=(180-28*sc)/2;
  x.fillStyle='#111111';x.beginPath();pts.forEach((pt,i)=>i?x.lineTo(ox+pt[0]*sc,oy+pt[1]*sc):x.moveTo(ox+pt[0]*sc,oy+pt[1]*sc));x.closePath();x.fill();
  return c.toDataURL('image/png');
 }catch{return null}
}
function setTouchIcon(href){
 if(!href||typeof document==='undefined')return;
 let link=document.querySelector('link[rel="apple-touch-icon"]');
 if(!link){link=document.createElement('link');link.rel='apple-touch-icon';link.sizes='180x180';document.head.appendChild(link)}
 if(link.getAttribute('href')!==href)link.setAttribute('href',href);
}
function applyFavicon(body){
 if(!body||typeof document==='undefined')return;
 let link=document.querySelector('link[rel~="icon"]');
 if(!link){link=document.createElement('link');link.rel='icon';document.head.appendChild(link)}
 const href=favicon(body);
 if(link.getAttribute('href')!==href)link.setAttribute('href',href);
 setTouchIcon(touchIcon(body));
 const meta=document.querySelector('meta[name="theme-color"]');
 const ink=/^#[0-9a-f]{6}$/i.test(body.ink)?body.ink:null;
 if(meta&&ink&&meta.getAttribute('content')!==ink)meta.setAttribute('content',ink);
}
/* Bookshelf home favicon: brand mountain logo, black on transparent, no field.
   Entering a book switches to that book's colour+vol favicon; returning home
   switches back to the brand mark. */
function brandFavicon(){
 /* Original mark is 80x28; a square viewBox centred on it keeps the true
    aspect ratio (no non-uniform scale) and fills the width. */
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -27 80 80"><polygon points="2,24 27,12 40,2 53,11 78,24 56,19 42,12 31,19" fill="#111111"/></svg>`;
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
function applyBrandFavicon(){
 if(typeof document==='undefined')return;
 let link=document.querySelector('link[rel~="icon"]');
 if(!link){link=document.createElement('link');link.rel='icon';document.head.appendChild(link)}
 const href=brandFavicon();
 if(link.getAttribute('href')!==href)link.setAttribute('href',href);
 setTouchIcon(brandTouchIcon());
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta&&meta.getAttribute('content')!=='#faf9f6')meta.setAttribute('content','#faf9f6');
}
window.TFState={KEY,load,save,trip,update,migrate,currency,defaultCfg,expenseList,saveExpenses,id,iso,short,fromDay,toDay,clone,favicon,applyFavicon,brandFavicon,applyBrandFavicon,touchIcon,brandTouchIcon,setTouchIcon};
})();
