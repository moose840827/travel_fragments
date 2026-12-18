(async()=>{
 const id=new URLSearchParams(location.search).get('trip');
 const el=document.getElementById('body');el.textContent='正在開啟旅行手冊…';
 try{
  await TFLoader.script('trips/catalog.js');
  await TFTripCatalog.load(id);
  await TFLoader.script('core/reader-bootstrap.js');
  for(const p of ['companion','reader-base','reader-extras','booklet','reader'])await TFLoader.script('core/'+p+'.js');
 }catch(e){console.error(e);el.textContent='旅行手冊尚未載入成功。請重新整理、檢查網路或回旅行書架。';const a=document.createElement('a');a.href=TFLoader.root.href;a.textContent='回旅行書架';el.appendChild(a)}
})();
