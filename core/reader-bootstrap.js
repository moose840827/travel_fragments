(()=>{
 const params=new URLSearchParams(location.search),origin=TFLoader.root.href;
 const volKey=[...params.keys()].find(k=>/^\d+$/.test(k));
 const trips=TFState.load()?.trips||[];
 let t=volKey?trips.find(x=>Number(x.body?.vol)===Number(volKey)):null;
 if(!t){const id=params.get('trip')||params.get('reader');t=trips.find(x=>x.id===id)||(/\d+/.test(id||'')?trips.find(x=>Number(x.body?.vol)===Number(id)):null)}
 if(!t){location.replace(new URL('?reader='+encodeURIComponent(params.get('trip')||volKey||''),origin));throw Error('Trip not initialized')}
 const id=t.id;
 // Canonicalise legacy ?trip=/theme URLs to reader/?NN without reload loop
 const canon='?'+String(Math.max(1,Number(t.body?.vol)||1)).padStart(2,'0');
 try{if(location.search!==canon&&!params.has('view'))history.replaceState(null,'',location.pathname+canon+location.hash)}catch{} //(null,'',location.pathname+canon+location.hash);
 let b=TFState.clone(t.body);
 const before=JSON.stringify(b.readerDetails);TFTripCatalog.apply(b,id);
 if(JSON.stringify(b.readerDetails)!==before)TFState.update(id,x=>{x.readerDetails=TFState.clone(b.readerDetails)});
 TFTripCatalog.migrateLocal(b,id);
 delete b.expenses;delete b.expCfg;
 document.getElementById('trip-data').textContent=JSON.stringify({id,body:b,live:true,shelf:origin,center:b.readerDetails?.center||null});
})();
