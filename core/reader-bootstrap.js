(() => {
const id=new URLSearchParams(location.search).get('trip'), origin=TFLoader.root.href;
const t=TFState.trip(id);
if(!t){location.replace(new URL('?reader='+encodeURIComponent(id||''),origin));document.getElementById('trip-data').textContent=JSON.stringify({id:'missing',body:{name:'旅行書架',start:'2026-01-01',days:1,items:[],zone:'Asia/Taipei'},shelf:origin,live:false});return}
const b=TFState.clone(t.body),centers={1:[22.3193,114.1694],2:[13.7563,100.5018],3:[32.8,130.71],4:[35.1796,129.0756]};
delete b.expenses;delete b.expCfg;
document.getElementById('trip-data').textContent=JSON.stringify({id:t.id,body:b,live:true,shelf:origin,center:centers[b.vol]||null});
})();
