/* One catalog contract for built-in trip packs and future data-driven readers. */
(() => {
 const copy=v=>JSON.parse(JSON.stringify(v)), own=(o,k)=>Object.hasOwn(o,k);
 const known=['hongkong-01','bangkok-02','first-kyushu','busan-spring'];
 function get(id){return window.TFTripPacks?.[id]||null}
 async function load(id){if(known.includes(id)&&!get(id))await TFLoader.script('trips/packs/'+id+'.js');return get(id)}
 function apply(b,id){
  const p=get(id);if(!p)return b;
  const r=b.readerDetails||={};const dates=!p.start||(p.start===b.start&&Number(p.days)===Number(b.days));
  if(!own(r,'cover'))r.cover=p.cover;
  if(!own(r,'weather'))r.weather=copy(p.weather||[]);
  if(!own(r,'center'))r.center=p.center;
  if(dates&&p.bookingDefaults&&!own(r,'bookingDefaults'))r.bookingDefaults=copy(p.bookingDefaults);
  if(r.packVersion===p.version)return b;
  const put=(k,v)=>{if(v!==undefined&&!own(r,k))r[k]=copy(v)};
  const locs=r.locations||={};
  const index=new Map((p.places||[]).map(x=>[x.name,x]));
  for(const v of b.items||[]){
   const k=String(v.id);if(!v.id||own(locs,k))continue;
   const key=v.place||v.title, source=p.rows?.[v.kyushuRef]||p.rows?.find(z=>z.day===v.day&&z.title===v.title);
   if(source&&source.place===key&&source.locations?.length)locs[k]=copy(source.locations);
   else if(index.has(key)){
    const sub=p.sub?.[v.day+':'+v.title]||[];
    locs[k]=copy([index.get(key),...sub]);
   }
  }
  put('placeIndex',p.placeIndex);
  if(dates){
   const guides=r.guides||={};for(const [k,v] of Object.entries(p.guides||{}))if(!own(guides,k))guides[k]=v;
   const plans=r.plans||={};for(const [k,v] of Object.entries(p.plans||{}))if(!own(plans,k))plans[k]=copy(v);
   for(const k of ['stays','tips','titles','themes','reference','pending','done','onsite'])put(k,p[k]);
   if(p.start)r.referenceDates={start:p.start,days:p.days};
  }
  put('originalPDF',p.originalPDF);r.packVersion=p.version;
  return b;
 }
 function migrateLocal(b,id){
  if(id!=='first-kyushu')return;
  const pre='tf_reader:'+id+':';try{
   if(localStorage.getItem(pre+'v95Migrated'))return;
   const p=get(id);if(!p)return;
   for(const v of [...(b.items||[]),...Object.values(b.readerDetails?.plans||{}).flatMap(x=>x.rows||[])]){
    const key=pre+'code:'+v.id,old=p.rows?.[v.kyushuRef]||p.rows?.find(z=>z.day===v.day&&z.title===v.title);
    const legacy=v.legacyCode||old?.legacyCode;
    let code=localStorage.getItem('ky26code:item-'+String(v.id).replace(/[^a-zA-Z0-9_-]/g,'_'))||legacy&&localStorage.getItem('ky26code:'+legacy);
    if(code&&localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(code));
   }
   if(localStorage.getItem(pre+'quick')===null&&localStorage.getItem('ky26quick')!==null)localStorage.setItem(pre+'quick',JSON.stringify(localStorage.getItem('ky26quick')==='1'));
   if(localStorage.getItem(pre+'plans')===null&&localStorage.getItem('tf_kyushu_plan')==='1')localStorage.setItem(pre+'plans','{"2":1}');
   for(let i=0;i<(p.pending||[]).length;i++){const k=pre+'reference-task:'+i;const old=localStorage.getItem('ky26pend:'+i);if(old!==null&&localStorage.getItem(k)===null)localStorage.setItem(k,JSON.stringify(old==='true'))}localStorage.setItem(pre+'v95Migrated','1');
  }catch{}
 }
 window.TFTripCatalog={known,load,get,apply,migrateLocal};
})();
