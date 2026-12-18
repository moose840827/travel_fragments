(()=>{
 const id=new URLSearchParams(location.search).get('trip'),origin=TFLoader.root.href,t=TFState.trip(id);
 if(!t){const th=new URLSearchParams(location.search).get('theme');location.replace(new URL('?reader='+encodeURIComponent(id||'')+(th==='dark'||th==='light'?'&theme='+th:''),origin));throw Error('Trip not initialized')}
 let b=TFState.clone(t.body);
 const before=JSON.stringify(b.readerDetails);TFTripCatalog.apply(b,id);
 if(JSON.stringify(b.readerDetails)!==before)TFState.update(id,x=>{x.readerDetails=TFState.clone(b.readerDetails)});
 TFTripCatalog.migrateLocal(b,id);
 delete b.expenses;delete b.expCfg;
 document.getElementById('trip-data').textContent=JSON.stringify({id,body:b,live:true,shelf:origin,center:b.readerDetails?.center||null});
})();
