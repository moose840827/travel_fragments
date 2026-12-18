
// 每日行程、當日指南、旅行手冊、地圖地名。行程最後一組是阿蘇 B 方案。
// 導覽、地圖搜尋與畫面顯示
const $=id=>document.getElementById(id);
const paths=['M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h3m2 0h3M8 17h3','M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15','M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM14 6v2m0 3v2m0 3v2','M4 5h16v16H4zM9 5V2h6v3M8 9v8m8-8v8','M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0','M3 18V5m0 10h18v4M4 9h6v6m1-6h7q3 0 3 3v3','M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20M12 7v6l4 2'];
const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[i]+'"/></svg>';
let now=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'}),d=now.startsWith('2026-12-')&&+now.slice(-2)>=26?Math.min(5,+now.slice(-2)-26):0,view=0,plan=0;
const map=(i,t)=>'<span class="placepair"><a target="_blank" rel="noopener noreferrer" aria-label="Google 地圖 '+tfEsc(places[i][0])+'" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(places[i][1])+'">'+icon(4)+tfEsc(t||places[i][0])+'</a></span>';
function tokyoNow(){let parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());let o={};for(let x of parts)o[x.type]=x.value;return{date:o.year+'-'+o.month+'-'+o.day,mins:(+o.hour%24)*60+(+o.minute)}}
function minsOf(t){let m=(t||'').match(/(\d{1,2}):(\d{2})/);return m?(+m[1])*60+(+m[2]):null}
function tfCodeKey(row,idx){const fallback=d+'-'+(d===2?plan:0)+'-'+idx;if(!row.itemId)return fallback;const key='item-'+String(row.itemId).replace(/[^a-zA-Z0-9_-]/g,'_');let old=TF_KYUSHU_ORIGINAL_ROWS.findIndex(day=>day.some(r=>r[1]===row[1]));let oi=old>=0?TF_KYUSHU_ORIGINAL_ROWS[old].findIndex(r=>r[1]===row[1]):-1;try{const legacy=old>=0&&oi>=0?localStorage.getItem('ky26code:'+old+'-0-'+oi):null;if(legacy&&!localStorage.getItem('ky26code:'+key)&&!localStorage.getItem('ky26migrated:'+key)){localStorage.setItem('ky26code:'+key,legacy)}localStorage.setItem('ky26migrated:'+key,'1')}catch{}return key}
function codeChip(key){let v='';try{v=localStorage.getItem('ky26code:'+key)||''}catch{}return v?'<button class="codechip" onclick="copyCode(\''+key+'\')" title="點一下複製">代號 '+tfEsc(v)+'</button><button class="codeedit" onclick="editCode(\''+key+'\')" aria-label="修改預約代號">✎</button>':'<button class="codechip" onclick="editCode(\''+key+'\')">＋ 預約代號（只存本機）</button>'}
let _activeCodeKey='';
function editCode(key){
  _activeCodeKey=key;
  let cur='';try{cur=localStorage.getItem('ky26code:'+key)||''}catch{}
  let dlg=$('codeDialog'),inp=$('codeDlgInput'),clr=$('codeDlgClear');
  if(!dlg||!dlg.showModal){let v=prompt('輸入預約代號（只存本機）',cur);if(v===null)return;try{v.trim()?localStorage.setItem('ky26code:'+key,v.trim()):localStorage.removeItem('ky26code:'+key)}catch{}render();return}
  inp.value=cur;
  clr.style.display=cur?'inline-flex':'none';
  clr.onclick=()=>{try{localStorage.removeItem('ky26code:'+_activeCodeKey)}catch{}dlg.close();render()};
  dlg.querySelector('form').onsubmit=e=>{e.preventDefault();let v=inp.value.trim();try{v?localStorage.setItem('ky26code:'+_activeCodeKey,v):localStorage.removeItem('ky26code:'+_activeCodeKey)}catch{}dlg.close();render()};
  dlg.showModal();setTimeout(()=>inp.focus(),50);
}
function jumpToMap(dayIdx,placeId){
  d=dayIdx;view=1;render();
  setTimeout(()=>{let stopIdx=routeStops.findIndex(st=>st.id===placeId);selectPlace(placeId,stopIdx);let el=$('routemap');if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'center'})},120);
}
function copyCode(key){let v='';try{v=localStorage.getItem('ky26code:'+key)||''}catch{}if(!v)return;if(navigator.clipboard)navigator.clipboard.writeText(v).then(()=>{let t=document.createElement('div');t.textContent='已複製預約代號';t.style.cssText='position:fixed;left:50%;bottom:84px;transform:translateX(-50%);background:#162238;color:#fff;padding:10px 16px;border-radius:999px;z-index:99;font-size:14px';document.body.append(t);setTimeout(()=>t.remove(),1800)},()=>prompt('複製預約代號',v));else prompt('複製預約代號',v)}
addEventListener('beforeprint',()=>document.querySelectorAll('details').forEach(x=>x.open=true));

const button=(t,fn,on)=>'<button class="'+(on?'on':'')+'" aria-pressed="'+!!on+'" onclick="'+fn+'">'+t+'</button>';

function info(s){
let out='',lines=s.split('\n'),i=0;
while(i<lines.length){
let line=lines[i].trim().replaceAll('**','').replace(/[✅🔴⚪]/gu,'').trim();i++;
if(!line)continue;
if(line.startsWith('|')){
let rows=[line.split('|').slice(1,-1).map(x=>x.trim())];
while(i<lines.length&&lines[i].trim().startsWith('|')){let r=lines[i].trim().split('|').slice(1,-1).map(x=>x.trim().replaceAll('**',''));i++;if(r[0]&&r[0].includes('---'))continue;rows.push(r)}
let heads=rows[0],body=rows.slice(1);
out+='<div class="tablewrap"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+heads.map((h,k)=>'<td>'+(r[k]||'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';continue}
if(line.startsWith('###'))out+='<h3>'+line.slice(4)+'</h3>';
else if(line.startsWith('- [')){let key='ky26:'+line.slice(5),checked=line.includes('[x]');try{checked=JSON.parse(localStorage.getItem(key))??checked}catch{}out+='<label><input type="checkbox" data-key="'+key+'" '+(checked?'checked':'')+'>'+line.slice(5)+'</label>'}
else if(line.includes('https://')){let [name,url]=line.split('https://');url=url.replace(/[)\s]+$/,'').replace(/\\_/g,'_');name=name.replace(/^\s*-\s*\[|\]\($/g,'');out+='<div class="links"><a target="_blank" rel="noopener noreferrer" href="https://'+url+'">'+(name.replace(/🔗|：|^- /gu,'').trim()||url.split('/')[0])+'</a></div>'}
else out+='<p>'+line.replace(/^- /,'')+'</p>'
}return '<div class="info">'+out+'</div>'}
document.onchange=e=>{if(e.target.dataset.key)try{localStorage.setItem(e.target.dataset.key,e.target.checked)}catch{}};

function section(i){return info(more[i].split('\n').slice(1).join('\n').split('### 實際花費')[0])}
const fold=(name,s)=>'<details><summary>'+name+'</summary>'+s+'</details>';

let quickMode=false;try{quickMode=localStorage.getItem('ky26quick')==='1'}catch{}
function setQuick(v){quickMode=!!v;try{localStorage.setItem('ky26quick',v?'1':'0')}catch{}render()}
function itinerary(){
let a=rows[d===2&&plan?6:d],h=hotel[d];
let tn=tokyoNow(),isToday=tn.date==='2026-12-'+(26+d),nowIdx=-1,nextIdx=-1;
if(isToday){a.forEach(([t],i)=>{let [st,en]=t.split('–'),sm=minsOf(st),em=minsOf(en);if(sm!==null&&sm<=tn.mins&&(em===null||tn.mins<em))nowIdx=i;else if(nextIdx<0&&sm!==null&&sm>tn.mins)nextIdx=i})}
let focusIdx=nowIdx>=0?nowIdx:nextIdx;
return '<div class="grid'+(quickMode?' quickmode':'')+'"><section class="card"><div class="day">DAY 0'+(d+1)+'　/　12.'+(26+d)+'　星期'+week[d]+'</div><h2>'+titles[d]+'</h2><p>'+tfEsc(themes[d])+'</p><div class="opts quickopts" role="group" aria-label="行程顯示模式">'+button('完整','setQuick(false)',!quickMode)+button('速覽','setQuick(true)',quickMode)+'</div>'+(isToday&&focusIdx>=0?'<button class="nowbtn" onclick="document.getElementById(\'entry-'+focusIdx+'\').scrollIntoView({behavior:\'smooth\',block:\'center\'})">跳至現在</button>':'')+(isToday&&nextIdx>=0?(()=>{let diff=minsOf(a[nextIdx][0].split('–')[0])-tn.mins;return '<p class="sub" style="font-weight:700;color:#1641a6">下一站「'+tfEsc(a[nextIdx][1])+'」'+a[nextIdx][0].split('–')[0]+' 開始，還有 '+(diff>=60?Math.floor(diff/60)+' 小時 '+(diff%60)+' 分':diff+' 分鐘')+(diff<=30?'，差不多該出發了':'')+'</p>'})():'')+(d===2?'<div class="opts">'+button('A 直升機','plan=0;render()',!plan)+button('B 大觀峰','plan=1;render()',plan)+'</div>':'')+'<div class="list">'+a.map(([t,n,c,ids],idx)=>{
let [start,end]=t.split('–'),tag=/已預約|已成功預約/.test(c)?'已預約':(/暫定|待確認|待搶票|待釋出/.test(c))?'待確認':c.includes('備用')?'備用':'';
let state=idx===nowIdx?'進行中':idx===nextIdx?'接下來':'';
return '<div class="entry'+(state?' now':'')+(tag==='已預約'?' locked':'')+'" id="entry-'+idx+'"><time>'+start.replace(/ (左右|以後)/,'<span>$1</span>')+'<span>'+(end||'')+'</span></time><div class="stop"><b>'+tfEsc(n).replace(/(.)(.)$/,'$1\u2060$2')+'</b> '+(state?'<span class="nowtag">'+state+'</span> ':'')+(tag?'<span class="tag '+(tag==='已預約'?'':'warn')+'">'+tag+'</span>':'')+'<p>'+tfEsc(c.replace(/^已(成功)?預約，?/,''))+'</p><div class="links">'+(tag==='已預約'?codeChip(tfCodeKey(a[idx],idx)):'')+ids.map(i=>map(i)).join('')+'</div></div></div>'}).join('')+'</div>'+(d<5?'<button class="solid" onclick="go(0,d+1)">下一天 ・ 12/'+(27+d)+'</button>':'')+'</section><aside><div class="card tip"><h3>'+icon(6)+'今日提醒</h3><p>'+tips[d]+'</p></div>'+(d<5?'<div class="card"><h3>'+icon(5)+'今晚住宿</h3><b>'+places[h][1].replace(' 南阿蘇','')+'</b><p class="sub">'+(h===4?'舒適雙人房・不含早餐':h===28?'摩登雙人大床房・不含早餐':'標準雙床房・含早晚餐')+'</p><div class="links">'+map(h,'Google 地圖')+'</div></div>':'')+'<div class="card"><h3>'+icon(1)+'當日指南</h3><p class="sub">點選行程中的地標即可開啟 Google 地圖。集合點、門市及活動入口請以憑證為準。</p>'+info(d===2?notes[d]:notes[d].replace(/### 🏨 住宿[\s\S]*?(?=###)/,''))+'</div></aside></div>'}


// 互動景點地圖：座標依 places 順序，圖釘落在實際位置，弧線表示行程先後順序
let routeMap=null,routeStops=[],routeMarkers={},segmentArcs=[],selectedPlace=null,selectedStopIdx=0,playState=null;
const dayRows=()=>rows[d===2&&plan?6:d];
function buildStops(){let out=[];dayRows().forEach((r,idx)=>{let id=r[3].find(i=>Array.isArray(coords[i]));if(id==null)return;if(out.length&&out[out.length-1].id===id)return;out.push({id,time:r[0],title:r[1],desc:r[2],idx})});return out}
function arcPoints(a,b){let dy=b[0]-a[0],dx=b[1]-a[1],dist=Math.hypot(dx,dy);if(dist<0.002)return[a,b];let off=Math.min(dist*0.16,0.45),c=[(a[0]+b[0])/2-dy/dist*off,(a[1]+b[1])/2+dx/dist*off],pts=[];for(let i=0;i<=28;i++){let t=i/28,u=1-t;pts.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]])}return pts}
function kmBetween(a,b){let R=6371,la=(b[0]-a[0])*Math.PI/180,lo=(b[1]-a[1])*Math.PI/180,x=Math.sin(la/2)**2+Math.cos(a[0]*Math.PI/180)*Math.cos(b[0]*Math.PI/180)*Math.sin(lo/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
function routeKm(){let km=0;for(let i=0;i<routeStops.length-1;i++)km+=kmBetween(coords[routeStops[i].id],coords[routeStops[i+1].id]);return km}
function modeIcon(stop){let t=stop.title;if(/星宇|台北 →|熊本 → 台北/.test(t)||(d===5&&stop.id===1))return'✈️';if(/划船|暖爐舟/.test(t))return'🛶';if(/新幹線|ASO BOY|KAWASEMI|博多 → 太宰府|太宰府 →|柳川 →|地下鐵|候車|熊本站 → 熊本城/.test(t))return'🚆';if(/巴士|Bus/.test(t))return'🚌';if(/飯店退房|道之驛阿蘇|Toyota 還車/.test(t))return'📍';if(d===2||d===3)return'🚗';return'📍'}
function mapView(){let stops=buildStops();return '<div class="card mapcard"><div class="maphead"><div><div class="day">DAY 0'+(d+1)+'　/　12.'+(26+d)+'　星期'+week[d]+'</div><h2>'+titles[d]+'</h2><p>'+tfEsc(themes[d])+'・共 '+stops.length+' 個主要停靠點，依行程順序串成動線。</p><div class="legend"><span><i class="main"></i>主要停靠點（編號）</span><span><i class="subdot"></i>周邊／備選地點</span></div></div><div class="maptools" id="maptools">'+(d===2?button('A 直升機','plan=0;render()',!plan)+button('B 大觀峰','plan=1;render()',plan):'')+'<button onclick="fitRoute(false)">看全段</button><button onclick="fitRoute(true)">聚焦景點</button><button onclick="prepareOffline()">離線地圖說明</button></div></div><div class="mapwrap"><div id="routemap" aria-label="第 '+(d+1)+' 天景點與行程動線地圖"></div><div class="playbar"><button class="playmain" id="playbtn" onclick="togglePlay()" aria-label="播放今日動線">▶</button><div class="playinfo"><b id="mapstatus">點編號圖釘或下方停靠點</b><div class="progress"><i id="mapprogress"></i></div></div><button class="stepbtn" onclick="stepStop(-1)" aria-label="上一站"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 8 12l6.5 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="stepbtn" onclick="stepStop(1)" aria-label="下一站"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5 16 12l-6.5 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div><div class="offlinenote" id="offlinenote">離線中：動線與停靠點仍可使用，連網後底圖自動出現。</div><div class="mapmeta"><span>© OpenStreetMap contributors</span></div><div class="stoprail" id="stoprail"></div><div class="mapdetail" id="mapdetail"></div><div class="searchwrap"><input aria-label="搜尋六天所有景點" type="search" placeholder="搜尋六天所有景點、車站、餐廳…" oninput="search(this.value)"><div id="results"></div></div></div>'}
function renderStopRail(){$('stoprail').innerHTML=routeStops.map((st,i)=>'<button class="stopchip" id="stopchip-'+i+'" onclick="selectPlace('+st.id+','+i+')"><small>STOP '+(i+1)+'・'+st.time+'</small><b>'+tfEsc(places[st.id][0])+'</b><span>'+tfEsc(st.title)+'</span></button>').join('')}
function updateDetail(id,stopIdx){let st=stopIdx>=0?routeStops[stopIdx]:null;$('mapdetail').innerHTML='<div><h3>'+(st?'第 '+(stopIdx+1)+' 站・':'')+places[id][0]+'</h3><p>'+tfEsc(places[id][1])+(st?'　'+st.time+'　'+tfEsc(st.title)+'（'+st.desc+'）':'　周邊／備選地點')+'</p></div><div class="links">'+map(id,'Google 地圖')+'</div>'}
function selectPlace(id,stopIdx=-1,zoom=true,keepPlay=false){if(!places[id]||!$('mapdetail'))return;if(!Array.isArray(coords[id])){updateDetail(id,-1);$('mapstatus').textContent='尚未提供此地點座標，請使用 Google 地圖。';return}if(!keepPlay&&playState){cancelPlay();let btn=$('playbtn');if(btn)btn.textContent='▶'}selectedPlace=id;if(stopIdx>=0)selectedStopIdx=stopIdx;Object.entries(routeMarkers).forEach(([k,m])=>{let el=m.getElement&&m.getElement();if(el)el.classList.toggle('active',+k===id)});document.querySelectorAll('.stopchip').forEach((el,i)=>el.classList.toggle('on',i===stopIdx));let chip=stopIdx>=0&&$('stopchip-'+stopIdx);if(chip&&chip.scrollIntoView)chip.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});updateDetail(id,stopIdx);$('mapstatus').textContent=stopIdx>=0?'第 '+(stopIdx+1)+' 站・'+places[id][0]:places[id][0];if(zoom&&routeMap){let target=id===0?10:Math.min(15,Math.max(routeMap.getZoom()+1,d===4?15:14));routeMap.flyTo(coords[id],target,{duration:0.9})}}
function focusPoints(){if(d===0)return routeStops.slice(3);if(d===5)return routeStops.slice(0,-1);return routeStops}
function fitRoute(focus){if(!routeMap)return;routeMap.invalidateSize();let pts=(focus?focusPoints():routeStops).map(st=>coords[st.id]);let b=L.latLngBounds(pts);if(b.isValid())routeMap.fitBounds(b,{padding:[42,42],maxZoom:d===4?15:(focus?14:12),animate:true})}

function declutterPins(){if(!routeMap||!window.L)return;let entries=Object.entries(routeMarkers);if(!entries.length)return;
let pts=entries.map(([id,m])=>{let p=routeMap.latLngToContainerPoint(m.getLatLng());let main=!!(m.getElement&&m.getElement()&&m.getElement().classList.contains('pin'));return{id,m,x:p.x,y:p.y,ox:p.x,oy:p.y,main}});
for(let iter=0;iter<60;iter++){let moved=false;
for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){let A=pts[a],B=pts[b];let min=(A.main&&B.main)?36:24;let dx=B.x-A.x,dy=B.y-A.y;let dist=Math.hypot(dx,dy);
if(dist<min){if(dist<0.01){dx=(b-a);dy=1;dist=Math.hypot(dx,dy)}let push=(min-dist)/2+0.5;let ux=dx/dist,uy=dy/dist;A.x-=ux*push;A.y-=uy*push;B.x+=ux*push;B.y+=uy*push;moved=true}}
if(!moved)break}
pts.forEach(x=>{let el=x.m.getElement&&x.m.getElement();if(el){el.style.marginLeft=(x.x-x.ox)+'px';el.style.marginTop=(x.y-x.oy)+'px'}})}
function initMap(){if(routeMap){routeMap.remove();routeMap=null}routeStops=buildStops();segmentArcs=[];for(let i=0;i<routeStops.length-1;i++)segmentArcs.push(arcPoints(coords[routeStops[i].id],coords[routeStops[i+1].id]));renderStopRail();if(!routeStops.length){$('routemap').innerHTML='<div class="mapfallback">這一天尚無已知座標的停靠點。</div>';return}updateDetail(routeStops[0].id,0);if(!window.L){$('routemap').innerHTML='<div class="mapfallback">地圖暫時載入不了（需要網路）。<br>下方停靠點、搜尋與 Google 地圖按鈕仍可使用。</div>';return}if(routeMap){routeMap.remove();routeMap=null}routeMarkers={};routeMap=L.map('routemap',{scrollWheelZoom:false,attributionControl:false});
let OfflineBase=L.GridLayer.extend({createTile:function(tc){let tile=document.createElement('canvas');tile.width=tile.height=256;let ctx=tile.getContext('2d');if(!ctx)return tile;let dark=document.documentElement.dataset.theme==='dark';ctx.fillStyle=dark?'#141d32':'#eaf0fc';ctx.fillRect(0,0,256,256);ctx.strokeStyle=dark?'rgba(127,216,200,.13)':'rgba(21,76,121,.13)';ctx.lineWidth=1.4;let seed=(tc.x*31+tc.y*17)%97;for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse((seed*37+i*61)%256,(seed*53+i*47)%256,42+i*26,26+i*17,(seed+i)*.4,0,Math.PI*2);ctx.stroke()}ctx.fillStyle=dark?'rgba(127,216,200,.16)':'rgba(21,76,121,.16)';for(let x=16;x<256;x+=32)for(let y=16;y<256;y+=32){ctx.beginPath();ctx.arc(x,y,1.6,0,Math.PI*2);ctx.fill()}try{let nw=L.CRS.EPSG3857.pointToLatLng(tc.scaleBy(256),tc.z),se=L.CRS.EPSG3857.pointToLatLng(L.point(tc.x+1,tc.y+1).scaleBy(256),tc.z);[['福岡',33.59,130.40],['太宰府',33.52,130.53],['柳川',33.16,130.41],['熊本',32.80,130.70],['阿蘇',32.93,131.05],['高千穗',32.70,131.30],['南阿蘇',32.87,130.99]].forEach(([name,lat,lon])=>{if(lat<=nw.lat&&lat>=se.lat&&lon>=nw.lng&&lon<=se.lng){let pt=L.CRS.EPSG3857.latLngToPoint(L.latLng(lat,lon),tc.z).subtract(tc.scaleBy(256));ctx.fillStyle=dark?'rgba(232,239,236,.55)':'rgba(16,49,82,.5)';ctx.font='700 16px sans-serif';ctx.textAlign='center';ctx.fillText(name,pt.x,pt.y)}})}catch(e){}return tile}});
new OfflineBase({zIndex:1}).addTo(routeMap);
let tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,zIndex:2,attribution:'© OpenStreetMap contributors'}).addTo(routeMap);
let tileErrors=0,showOfflineNote=()=>{let n=$('offlinenote');if(n)n.style.display='block'};
tiles.on('tileerror',()=>{if(++tileErrors>=4)showOfflineNote()});
if(!navigator.onLine)showOfflineNote();let syncPinSize=()=>{$('routemap').classList.toggle('pinsmall',routeMap.getZoom()<13);declutterPins()};routeMap.on('zoomend',syncPinSize);routeMap.on('moveend',declutterPins);routeMap.on('focus',()=>routeMap.scrollWheelZoom.enable());routeMap.on('blur',()=>routeMap.scrollWheelZoom.disable());
segmentArcs.forEach(pts=>{L.polyline(pts,{color:'#ffffff',weight:7,opacity:0.85,lineCap:'round'}).addTo(routeMap);L.polyline(pts,{color:'#53617d',weight:3.5,opacity:0.95,lineCap:'round',className:'route-flow'}).addTo(routeMap)});
let mainIds=new Set(routeStops.map(st=>st.id)),allIds=[...new Set(dayRows().flatMap(r=>r[3]))];
allIds.filter(id=>!mainIds.has(id)&&Array.isArray(coords[id])).forEach(id=>{let m=L.marker(coords[id],{icon:L.divIcon({className:'dotpin',html:'<span></span>',iconSize:[14,14],iconAnchor:[7,7]}),title:places[id][0]}).addTo(routeMap);m.bindTooltip(tfEsc(places[id][0]),{direction:'top',offset:[0,-8]});m.on('click',()=>selectPlace(id));routeMarkers[id]=m});
let seen=new Set();routeStops.forEach((st,i)=>{if(seen.has(st.id))return;seen.add(st.id);let m=L.marker(coords[st.id],{icon:L.divIcon({className:'pin',html:'<span><b>'+(i+1)+'</b></span>',iconSize:[31,31],iconAnchor:[15,29]}),title:places[st.id][0],zIndexOffset:100+i}).addTo(routeMap);m.bindTooltip((i+1)+'. '+tfEsc(places[st.id][0]),{direction:'top',offset:[0,-28]});m.on('click',()=>selectPlace(st.id,i));routeMarkers[st.id]=m});
let pts=(d===0?routeStops:focusPoints()).map(st=>coords[st.id]);if(!pts.length)pts=routeStops.map(st=>coords[st.id]);routeMap.fitBounds(L.latLngBounds(pts),{padding:[48,48],maxZoom:d===4?15:14});let initialIdx=0;selectPlace(routeStops[initialIdx].id,initialIdx,false,true);syncPinSize();setTimeout(declutterPins,120);setTimeout(()=>routeMap&&routeMap.invalidateSize(),60)}
let preparingOffline=false;
async function tileCount(){try{let cache=await caches.open('kyushu-tiles-v1');return (await cache.keys()).length}catch(e){return 0}}
async function prepareOffline(){try{await TFLoader.map();let n=$('mapstatus');if(n)n.textContent='地圖程式已載入；曾瀏覽的街道圖磚及座標可供離線使用。未瀏覽的街道需網路。'}catch{let n=$('mapstatus');if(n)n.textContent='請先連網載入地圖程式。'}}

function stepStop(dir){if(!routeStops.length)return;let idx=Math.max(0,Math.min(routeStops.length-1,selectedStopIdx+dir));selectPlace(routeStops[idx].id,idx)}
function vehicleIcon(stop,next){return L.divIcon({className:'vehicle',html:'<span>'+modeIcon(stop)+'</span><span class="vehiclelabel">'+(next?places[next.id][0]:places[stop.id][0])+'</span>',iconSize:[190,42],iconAnchor:[17,21]})}
function focusPlaceFromSearch(id){let inDay=dayRows().some(r=>r[3].includes(id));if(!inDay){for(let day=0;day<6;day++){let found=rows[day].some(r=>r[3].includes(id));if(found){d=day;if(day===2)plan=0;break}if(day===2&&rows[6].some(r=>r[3].includes(id))){d=2;plan=1;break}}render()}let stopIdx=routeStops.findIndex(st=>st.id===id);setTimeout(()=>{selectPlace(id,stopIdx);let el=$('routemap');if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'center'})},80)}
function cancelPlay(){if(!playState)return;if(playState.raf)cancelAnimationFrame(playState.raf);if(routeMap){if(playState.marker)routeMap.removeLayer(playState.marker);if(playState.done)routeMap.removeLayer(playState.done)}playState=null}
function togglePlay(){if(!routeMap||!routeStops.length)return;if(playState&&playState.playing){playState.playing=false;cancelAnimationFrame(playState.raf);$('playbtn').textContent='▶';return}if(playState&&!playState.finished){playState.playing=true;playState.last=performance.now();$('playbtn').textContent='⏸';playState.raf=requestAnimationFrame(playStep);return}startPlay()}
function startPlay(){cancelPlay();let marker=L.marker(coords[routeStops[0].id],{icon:vehicleIcon(routeStops[0],routeStops[1]),zIndexOffset:1000}).addTo(routeMap);let done=L.polyline([],{color:'#1641a6',weight:5,opacity:0.9,lineCap:'round'}).addTo(routeMap);playState={seg:0,t:0,playing:true,finished:false,last:performance.now(),pauseUntil:0,marker,done,raf:0,iconSeg:0};$('playbtn').textContent='⏸';let mt=$('maptools');if(mt&&mt.scrollIntoView)mt.scrollIntoView({behavior:'smooth',block:'start'});selectPlace(routeStops[0].id,0,false,true);fitRoute(false);playState.raf=requestAnimationFrame(playStep)}
function playStep(now){let ps=playState;if(!ps||!ps.playing)return;let dt=Math.min(80,now-ps.last);ps.last=now;if(now<ps.pauseUntil){ps.raf=requestAnimationFrame(playStep);return}let a=routeStops[ps.seg],b=routeStops[ps.seg+1];if(!b){finishPlay();return}let km=kmBetween(coords[a.id],coords[b.id]),dur=Math.max(1350,Math.min(3400,1150+Math.log10(km+1)*1100));ps.t+=dt/dur;let pts=segmentArcs[ps.seg],pos;if(ps.t>=1){pos=coords[b.id]}else{let f=ps.t*(pts.length-1),i=Math.floor(f),fr=f-i,p=pts[i],q=pts[Math.min(i+1,pts.length-1)];pos=[p[0]+(q[0]-p[0])*fr,p[1]+(q[1]-p[1])*fr]}ps.marker.setLatLng(pos);if(ps.iconSeg!==ps.seg){ps.iconSeg=ps.seg;ps.marker.setIcon(vehicleIcon(a,b))}let donePts=[];for(let i=0;i<ps.seg;i++)donePts.push(...segmentArcs[i]);let upto=Math.max(1,Math.round(Math.min(1,ps.t)*(pts.length-1)));donePts.push(...pts.slice(0,upto+1));ps.done.setLatLngs(donePts);$('mapprogress').style.width=((ps.seg+Math.min(1,ps.t))/(routeStops.length-1)*100)+'%';$('mapstatus').textContent=modeIcon(a)+' 前往第 '+(ps.seg+2)+' 站・'+places[b.id][0];if(ps.shownSeg!==ps.seg){ps.shownSeg=ps.seg;selectedStopIdx=ps.seg+1;document.querySelectorAll('.stopchip').forEach((el,i)=>el.classList.toggle('on',i===ps.seg+1));let chip=$('stopchip-'+(ps.seg+1));if(chip&&chip.scrollIntoView)chip.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});updateDetail(b.id,ps.seg+1)}if(!routeMap.getBounds().pad(-0.12).contains(pos))routeMap.panTo(pos,{animate:true,duration:0.5});
if(ps.t>=1){ps.seg++;ps.t=0;ps.pauseUntil=now+800;selectPlace(b.id,ps.seg,false,true);if(ps.seg>=routeStops.length-1){finishPlay();return}let next=routeStops[ps.seg+1];if(kmBetween(coords[b.id],coords[next.id])>70)routeMap.flyToBounds(L.latLngBounds([coords[b.id],coords[next.id]]),{padding:[50,50],duration:0.8});else if(routeMap.getZoom()<11)routeMap.flyTo(coords[b.id],11,{duration:0.8})}ps.raf=requestAnimationFrame(playStep)}
function finishPlay(){if(!playState)return;playState.playing=false;playState.finished=true;$('mapprogress').style.width='100%';$('mapstatus').textContent='✓ 今日動線播放完成';let btn=$('playbtn');if(btn)btn.textContent='↻'}

function search(q=''){
let ids=q?places.map((_,i)=>i):[...new Set([...rows[d],...(d===2?rows[6]:[])].flatMap(r=>r[3]))];
$('results').innerHTML=ids.filter(i=>places[i].join(' ').toLowerCase().includes(q.trim().toLowerCase())).map(i=>'<div class="flex place"><div><button class="placename" onclick="focusPlaceFromSearch('+i+')">'+tfEsc(places[i][0])+'</button><p class="sub">'+tfEsc(places[i][1])+'</p></div>'+map(i,'地圖')+'</div>').join('')||'<p>找不到地點，試試較短的名稱。</p>'}


const reservationInfo=`### ✈️ 機票
- 12/26 星宇 JX846 台北 → 熊本 07:30–10:35（已預約）
- 12/31 星宇 JX847 熊本 → 台北 11:45–13:25（已預約）
- 機票憑證圖片在 Notion「相關預約」頁，報到時請開啟原憑證
### 🚗 租車
- Toyota Rent-a-Car 阿蘇站前，12/28 12:00 取車、12/29 17:00 前還車
- C2 級距，冬季胎已確認完成
- 取車請帶駕照、日文譯本與預約憑證
### 🚂 鐵路指定席
- 12/28 特急あそぼーい！1号 熊本 09:57 → 阿蘇 11:22，4号車 10番 C・D（禁煙指定席）
- 12/29 特急かわせみ やませみ72号 阿蘇 17:02 → 熊本 18:27，2号車 1番 A・D（禁煙指定席）
### 🏨 飯店
- 12/26–27 EN HOTEL Hakata（舒適雙人房，¥23,279，12/23 扣款）
- 12/27–28 THE BLOSSOM KUMAMOTO（摩登雙人大床房，¥16,363，12/22 扣款）
- 12/28–29 THE ACONCAGUA RESORTS 南阿蘇（標準雙床房・早晚餐，¥58,811，12/19 扣款）
- 12/29–31 THE BLOSSOM KUMAMOTO（摩登雙人大床房，¥35,064，12/24 扣款）
### 🎟️ teamLab 福岡城跡 光之祭
- 12/26 19:00–20:00 入場，大人 2 枚，舞鶴公園 福岡城跡
- 這是「點按式」電子票，不是 QR code；入場前不要按「チケットを使用」，按了就視同已使用、無法入場
- 票券連結與查詢編號只放在 Notion，入場時請開啟 Notion 原頁
### 🔒 憑證與代號
- 訂單編號、票券連結、QR／憑證圖片不放在這個公開網站
- 需要隨身查的代號，請用每日行程卡片上的「預約代號」存進手機本機`;


const friendPicks=[['Menya ISHII','博多站前・拉麵','https://maps.app.goo.gl/L34Chd3ncVbPvAes5'],['The Full Full Hakata','祇園町・麵包','https://maps.app.goo.gl/otqH7ze1HsJnyrBa7'],['とりまぶしベルコルテ','住吉・水炊雞肉料理','https://maps.app.goo.gl/eUEumL7hwgY9196q7'],['Sukiyaki Yamasho','祇園町・壽喜燒','https://maps.app.goo.gl/uGp4y2nKiQCXVuMx9'],['博多華味鳥 博多站前店','博多站前・水炊料亭','https://maps.app.goo.gl/a9zb4EsULsfYNUHN9'],['西新初喜 博多店','JR AMU PLAZA 10F','https://maps.app.goo.gl/UPnDKUjGbUkMqgbT6']];
function friendCard(){return '<details class="guide-fold"><summary>朋友特別推薦 <span class="guide-count">'+friendPicks.length+' 個地點</span></summary><p class="sub">都在福岡博多一帶，排在第一天或第二天早上最順。Sukiyaki Yamasho 要先預約。</p><div class="bk-list">'+friendPicks.map((x,i)=>'<div class="bk-row'+(i===3?' warn':'')+'"><div class="bk-date" style="min-width:28px;text-align:center">★</div><div><b>'+x[0]+(i===3?' <span style="color:#c0392b">要先預約</span>':'')+'</b><span>'+x[1]+'</span></div><a class="mapbtn" target="_blank" rel="noopener" href="'+x[2]+'">地圖</a></div>').join('')+'</div></details>'}
function getExpData(){let b=TFState.trip(TF_KYUSHU_ID)?.body||TF_KYUSHU_BODY||{expenses:[]};const cfg=b.expCfg||{rate:0.215,people:2};return{list:TFState.expenseList(b),rate:Number(cfg.rate)||0,people:Math.max(1,Number(cfg.people)||2)}}
function saveExpCfg(rate,people){TFState.update(TF_KYUSHU_ID,b=>{b.expCfg={...b.expCfg,cur:'JPY',rate:Math.max(0,Number(rate)||0),people:Math.max(1,Number(people)||1)}});render()}
function addExpense(e){e.preventDefault();let f=e.target,amt=Number(f.amt.value);if(!f.item.value.trim()||!(amt>0))return;let {list}=getExpData();list.unshift({id:TFState.id(),date:f.date.value,item:f.item.value.trim(),cur:f.cur.value,amt,payer:f.payer.value.trim()||'共同'});TFState.saveExpenses(TF_KYUSHU_ID,list);render()}
function delExpense(i){let{list}=getExpData();list.splice(i,1);TFState.saveExpenses(TF_KYUSHU_ID,list);render()}

function copySettlement(btn){
  let {list,rate,people}=getExpData();
  if(!list.length){btn.textContent='尚無紀錄';setTimeout(()=>btn.textContent='複製結算明細',1600);return}
  let jpy=0,twd=0;const paid={};
  list.forEach(x=>{const v=x.cur==='JPY'?x.amt*rate:x.amt;if(x.cur==='JPY')jpy+=x.amt;twd+=v;const who=(x.payer||'共同').trim();if(who&&who!=='共同')paid[who]=(paid[who]||0)+v});
  const per=twd/people;
  const lines=['🧾 九州冬旅 結算明細','總花費 NT$'+Math.round(twd).toLocaleString()+(jpy?'（¥'+Math.round(jpy).toLocaleString()+'，匯率 '+rate+'）':''),'每人均攤（'+people+'人）NT$'+Math.round(per).toLocaleString()];
  const names=Object.keys(paid);
  if(names.length){
    lines.push('','— 墊付 —');
    names.forEach(n=>lines.push(n+' NT$'+Math.round(paid[n]).toLocaleString()));
    const bal=names.map(n=>({n,v:paid[n]-per}));
    const unnamed=people-names.length;
    for(let i=0;i<unnamed;i++)bal.push({n:unnamed===1?'另一位':'同行者'+(i+1),v:-per});
    const debt=bal.filter(x=>x.v<-0.5).map(x=>({n:x.n,v:-x.v})),cred=bal.filter(x=>x.v>0.5).map(x=>({n:x.n,v:x.v}));
    if(debt.length&&cred.length){
      lines.push('','— 結算 —');
      debt.forEach(d=>{while(d.v>0.5&&cred.length){const c=cred[0],pay=Math.min(d.v,c.v);lines.push(d.n+' → '+c.n+' NT$'+Math.round(pay).toLocaleString());d.v-=pay;c.v-=pay;if(c.v<=0.5)cred.shift()}});
    }
  }
  lines.push('','— 明細 —');
  [...list].reverse().forEach(x=>lines.push(x.date+' '+x.item+' '+(x.cur==='JPY'?'¥'+Math.round(x.amt).toLocaleString():'NT$'+Math.round(x.amt).toLocaleString())+'（'+(x.payer||'共同')+'）'));
  const text=lines.join('\n');
  const done=()=>{btn.textContent='已複製 ✓';setTimeout(()=>btn.textContent='複製結算明細',1800)};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done).catch(()=>fallbackCopy(text,done))}
  else fallbackCopy(text,done);
}
function fallbackCopy(text,done){
  const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
  document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy');done()}catch{prompt('複製結算明細：',text)}
  ta.remove();
}
function expenseCard(){
  let {list,rate,people}=getExpData();
  let jpySum=0,twdSum=0;
  list.forEach(x=>{if(x.cur==='JPY'){jpySum+=x.amt;twdSum+=x.amt*rate}else{twdSum+=x.amt}});
  let per=Math.round(twdSum/people);
  let daysOpts=['12/26','12/27','12/28','12/29','12/30','12/31','行前'].map(x=>'<option value="'+x+'">'+x+'</option>').join('');
  return '<div class="card"><div class="exp-head"><div><h2>旅途記帳與分攤</h2><p class="sub">本機即時紀錄，自動換算台幣與每人均攤。</p></div><div class="exp-cfg"><span>匯率 1 JPY =</span><input type="number" step="0.001" min="0.01" value="'+rate+'" onchange="saveExpCfg(this.value,'+people+')"><span>人數</span><input type="number" min="1" max="20" value="'+people+'" onchange="saveExpCfg('+rate+',this.value)"></div></div>'
  +'<div class="exp-sum"><div class="exp-stat"><small>日圓總計</small><b>¥'+Math.round(jpySum).toLocaleString()+'</b></div><div class="exp-stat"><small>折合台幣總計</small><b>NT$'+Math.round(twdSum).toLocaleString()+'</b></div><div class="exp-stat"><small>每人均攤（'+people+'人）</small><b>NT$'+per.toLocaleString()+'</b></div></div>'
  +'<div style="margin:10px 0"><button type="button" onclick="copySettlement(this)" style="padding:9px 16px;border-radius:10px;border:1px solid var(--line,#d8d2c4);background:transparent;font-weight:600;cursor:pointer">複製結算明細</button></div>'
  +'<form class="exp-form" onsubmit="addExpense(event)"><select name="date">'+daysOpts+'</select><input name="item" required placeholder="項目（如：鰻魚飯、油資）"><select name="cur"><option value="JPY">JPY ¥</option><option value="TWD">TWD $</option></select><input name="amt" type="number" step="any" min="1" required placeholder="金額"><input name="payer" placeholder="付款人"><button type="submit">＋ 記一筆</button></form>'
  +'<div class="exp-list">'+(list.length?list.map((x,i)=>{let twd=Math.round(x.cur==='JPY'?x.amt*rate:x.amt);return '<div class="exp-item"><div class="exp-main"><b>'+tfEsc(x.item)+'</b><span>'+tfEsc(x.date)+' ・ 付款人：'+tfEsc(x.payer)+'</span></div><div class="exp-amt">'+(x.cur==='JPY'?'¥'+Math.round(x.amt).toLocaleString():'NT$'+Math.round(x.amt).toLocaleString())+'<small>≈ NT$'+twd.toLocaleString()+'</small></div><button type="button" class="exp-rm" onclick="delExpense('+i+')">刪除</button></div>'}).join(''):'<p class="sub" style="margin:6px 0">尚未有花費紀錄，上方輸入金額即可開始記帳。</p>')+'</div></div>';
}
function weatherCard(){return '<div class="card"><h2>即時天氣</h2><p class="sub">福岡・熊本・阿蘇，連網時自動更新（Open-Meteo）。</p><div id="wx"><p class="sub">載入中…</p></div></div>'}
setInterval(()=>{let el=document.getElementById('wx');if(el&&el.dataset.done!=='1'){el.dataset.done='1';loadWeather()}},800);
async function loadWeather(){let el=document.getElementById('wx');if(!el)return;
let spots=[['福岡',33.59,130.40,'12/26–27'],['熊本',32.80,130.71,'12/27–31'],['阿蘇',32.88,131.10,'12/28–29']];
let icon=c=>c===0?'☀️':c<=2?'🌤️':c===3?'☁️':c===45||c===48?'🌫️':c>=71&&c<=77?'🌨️':c>=95?'⛈️':'🌧️';
try{let html='<div style="display:grid;gap:14px">',anyTrip=false;
for(let [n,la,lo,stay] of spots){
let r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+la+'&longitude='+lo+'&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo&forecast_days=7');
let j=await r.json();
html+='<div style="background:rgba(21,76,121,.06);border-radius:16px;padding:12px 14px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:17px">'+n+'</b><span class="sub">停留 '+stay+'</span></div>'
+'<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:10px;text-align:center">'
+j.daily.time.map((t,i)=>{let d=new Date(t+'T00:00:00+09:00');let trip=t>='2026-12-26'&&t<='2026-12-31';if(trip)anyTrip=true;
return '<div style="padding:7px 1px;border-radius:10px;'+(trip?'background:#1641a6;color:#fff':'')+'"><div style="font-size:11px;opacity:.75">'+'日一二三四五六'[d.getDay()]+'</div><div style="font-size:12px;font-weight:700">'+t.slice(5).replace('-','/')+'</div><div style="font-size:17px;margin:2px 0">'+icon(j.daily.weather_code[i])+'</div><div style="font-size:12px;font-weight:700">'+Math.round(j.daily.temperature_2m_max[i])+'°</div><div style="font-size:11.5px;opacity:.92;font-weight:600">'+Math.round(j.daily.temperature_2m_min[i])+'°</div><div style="font-size:10px;opacity:.8">💧'+(j.daily.precipitation_probability_max[i]??'-')+'%</div></div>'}).join('')
+'</div></div>'}
el.innerHTML=html+'</div><p class="sub" style="margin-top:8px">'+(anyTrip?'深藍色是旅程期間 12/26–12/31。':'旅程日期 12/26–12/31 的預報會在出發前一週開始出現，屆時會以深藍色標示。')+'出發前一週的預報最準，記得再看一次。</p>'}
catch{el.innerHTML='<p class="sub">目前離線，天氣載入失敗；連網後重新整理即可。</p>'}}
function tfCurrentBookings(){const a=(TFState.trip(TF_KYUSHU_ID)?.body.items||[]).filter(v=>v.lock||['預約','交通','住宿'].includes(v.type));return '<div class="card"><div class="day">BOOKINGS · LIVE</div><h2>書架同步預約及交通</h2><p class="sub">以下反映目前書架編輯內容；下方原始九州預約指南保留既有詳細紀錄。</p><div class="bk-list">'+a.map(v=>'<div class="bk-row"><div class="bk-date">D'+(+v.day+1)+' '+tfEsc(v.start||'')+'</div><div><b>'+tfEsc(v.title)+'</b><span>'+tfEsc(v.note||'')+'</span></div></div>').join('')+'</div></div>'}
function bookingView(){
let hotels=[['12/26–27','1 晚','EN HOTEL Hakata','舒適雙人房・不含早餐','¥23,279','約 NT$4,805','12/23 扣款',4],['12/27–28','1 晚','THE BLOSSOM KUMAMOTO','摩登雙人大床房・不含早餐','¥16,363','約 NT$3,377','12/22 扣款',28],['12/28–29','1 晚','THE ACONCAGUA RESORTS','標準雙床房・含早晚餐','¥58,811','約 NT$12,139','12/19 扣款',35],['12/29–31','2 晚','THE BLOSSOM KUMAMOTO','摩登雙人大床房・不含早餐','¥35,064','約 NT$7,238','12/24 扣款',28]];
let pending=[['12/28','ARIAir 直升機','約 13:00，時段與價格待確認'],['12/29','高千穗峽划船','優先 11:00、備選 11:30，待搶票'],['出發前','旅遊保險','平安險＋不便險待投保'],['出發前','日本網卡／eSIM','待購買'],['12/26 前','Visit Japan Web','入境資料待填寫'],['★ 朋友推薦','Sukiyaki Yamasho 壽喜燒','福岡祇園町，朋友特別推薦，要先預約']];
let done=[['12/26 07:30','星宇 JX846 台北 → 熊本'],['12/26–27','EN HOTEL Hakata'],['12/26 19:00','teamLab 光之祭'],['12/27–28','THE BLOSSOM KUMAMOTO'],['12/28 09:57','ASO BOY! 指定席'],['12/28–29','Toyota 租車＋冬季胎'],['12/28–29','THE ACONCAGUA RESORTS'],['12/29 17:02','KAWASEMI YAMASEMI 指定席'],['12/29–31','THE BLOSSOM KUMAMOTO'],['12/31 11:45','星宇 JX847 熊本 → 台北']];
let onsite=[['12/26','九州新幹線','彈性，當日購買'],['12/27','柳川暖爐舟','約 12:10，現場安排'],['12/31','機場巴士','優先 08:05，現場搭乘']];
return '<div class="card bk-head"><div class="day">BOOKINGS</div><h2>預約管理</h2><p class="sub">先看待處理，再看住宿與交通；憑證與代號在 Notion。</p><div class="bk-chips"><span class="bk-chip">✓ 已完成 '+done.length+' 項</span><span class="bk-chip warn">待處理 '+pending.length+' 項</span><span class="bk-chip grey">現場安排 '+onsite.length+' 項</span></div></div>'
+'<h3 class="bk-sec">待處理<small>打勾只存在這支手機；要同步到 Notion，請在 Notion 勾選後跟阿寶說一聲更新網站</small></h3><div class="links" style="margin:0 0 10px"><a target="_blank" rel="noopener noreferrer" href="https://app.notion.com/p/f1afcfcf23a08355947801fb3362833e">在 Notion 開啟相關預約頁</a></div><div class="bk-list">'+pending.map((x,i)=>{let done=false;try{done=JSON.parse(localStorage.getItem('ky26pend:'+i))===true}catch{}return '<div class="bk-row warn" style="'+(done?'opacity:.45':'')+'"><label style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" data-key="ky26pend:'+i+'" '+(done?'checked':'')+' onchange="setTimeout(render,50)"><span class="bk-date">'+x[0]+'</span></label><div><b>'+x[1]+'</b><span>'+x[2]+'</span></div></div>'}).join('')+'</div>'
+'<h3 class="bk-sec">住宿時間軸<small>共 5 晚・總價 ¥133,517（約 NT$27,559）・每人約 NT$13,780</small></h3><div class="bk-list">'+hotels.map(h=>'<div class="bk-hotel"><div class="bk-nights"><b>'+h[0]+'</b><span>'+h[1]+'</span></div><div><h3>'+h[2]+'</h3><div class="bk-meta">'+h[3]+'<br>'+h[4]+'（'+h[5]+'）・'+h[6]+'</div><div class="links">'+map(h[7])+'</div></div></div>').join('')+'</div>'
+'<h3 class="bk-sec">交通與票券<small>時間與座位一眼看完</small></h3><div class="bk-grid">'
+'<div class="bk-card"><h3>✈️ 機票</h3><div class="bk-kv"><span>去程 12/26</span><b>JX846 07:30–10:35</b></div><div class="bk-kv"><span>回程 12/31</span><b>JX847 11:45–13:25</b></div><div class="bk-kv"><span>憑證</span><b>Notion 原圖</b></div></div>'
+'<div class="bk-card"><h3>🚂 鐵路指定席</h3><div class="bk-kv"><span>12/28 ASO BOY!</span><b>09:57 熊本 → 阿蘇</b></div><div class="bk-kv"><span>座位</span><b>4号車 10番 C・D</b></div><div class="bk-kv"><span>12/29 KAWASEMI</span><b>17:02 阿蘇 → 熊本</b></div><div class="bk-kv"><span>座位</span><b>2号車 1番 A・D</b></div></div>'
+'<div class="bk-card"><h3>🚗 租車</h3><div class="bk-kv"><span>取車</span><b>12/28 12:00 阿蘇站前</b></div><div class="bk-kv"><span>還車</span><b>12/29 17:00 前</b></div><div class="bk-kv"><span>車型</span><b>C2 級距・冬季胎 ✓</b></div><div class="bk-kv"><span>攜帶</span><b>駕照＋日文譯本＋憑證</b></div></div>'
+'<div class="bk-card"><h3>🎟️ teamLab 光之祭</h3><div class="bk-kv"><span>入場</span><b>12/26 19:00–20:00</b></div><div class="bk-kv"><span>票券</span><b>大人 2 枚・舞鶴公園</b></div><div class="bk-alert">點按式電子票：入場前不要按「チケットを使用」，按了就無法入場。</div></div>'
+'</div>'
+'<h3 class="bk-sec">全部預約狀態<small>已完成與現場安排</small></h3><div class="bk-status">'+done.map(x=>'<div class="bk-st"><time>'+x[0]+'</time><b>'+x[1]+'</b><span class="bk-pill">✓ 完成</span></div>').join('')+onsite.map(x=>'<div class="bk-st"><time>'+x[0]+'</time><b>'+x[1]+'・'+x[2]+'</b><span class="bk-pill grey">現場</span></div>').join('')+'</div>'
+'<div class="card" style="margin-top:22px"><h3 style="margin-top:0">🔒 憑證與代號</h3><p class="sub">訂單編號、票券連結與憑證圖片不放在公開網站，需要時開 Notion 原頁；隨身代號可用每日行程卡片存進手機本機。</p><div class="links"><a target="_blank" rel="noopener noreferrer" href="https://app.notion.com/p/f1afcfcf23a08355947801fb3362833e">在 Notion 查看憑證與預約代號</a></div></div>'
+fold('住宿明細與房價（詳細）',section(2))+fold('租車與自駕路線（詳細）',section(3)+'<div class="links">'+map(31)+'</div>')}

function toggleTheme(){let cur=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=cur;try{localStorage.setItem('tf_theme',cur);localStorage.setItem('ky26theme',cur)}catch{}syncThemeBtn();if(view===1)render()}
function syncThemeBtn(){let isDark=document.documentElement.dataset.theme==='dark',b=$('themebtn');if(b)b.textContent=isDark?'☀️ 淺色':'🌙 深色';let shelf=document.querySelector('.shelfbtn');if(shelf)shelf.href='../?theme='+(isDark?'dark':'light')}
function go(v,i=d){view=v;d=i;render();scrollTo(0,0)}

function bookletLanding(){return `<div class="card book-intro"><div class="day">TRAVEL FRAGMENTS / 03</div><h2>九州冬旅 · A6 旅行手冊</h2><p>旅行前的攻略、旅途中的指南、旅行後的收藏。收錄六日行程、雙方案、票券、地圖及紀錄頁。</p><div class="book-spec"><span>A6 · 48 頁</span><span>2026.12.26–12.31</span></div><div class="book-actions"><button class="book-primary" onclick="bookletPrint('preview')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14"/></svg><span>線上翻閱</span><span aria-hidden="true" class="book-arrow">→</span></button></div><details class="book-tools"><summary><span>下載 PDF / 印刷</span><span class="book-summary-meta">2 種格式</span></summary><div class="book-tool-list"><a class="book-file" href="../assets/pdf/九州冬旅_A6小冊子_閱讀版.pdf" download><span><b>A6 閱讀版</b><small>48 頁 · 手機閱讀／交印刷店</small></span><span class="book-file-action">下載 ↓</span></a><a class="book-file" href="../assets/pdf/九州冬旅_A6小冊子_自己印拼版_A4含出血裁切線.pdf" download><span><b>A4 雙面拼版</b><small>24 面 · 12 張紙 · 自己印</small></span><span class="book-file-action">下載 ↓</span></a></div><p class="sub book-print-note">A4 橫式、雙面短邊翻頁、100% 列印比例，含 3mm 出血與裁切線。送印前請與印刷店確認規格。</p><details class="book-browser-tools"><summary>使用瀏覽器直接列印</summary><div class="book-inline-tools"><button onclick="bookletPrint('read')">A6 閱讀版</button><button onclick="bookletPrint('print')">A4 拼版</button></div></details></details><p class="sub book-privacy">憑證與預約代號請查看 Notion。</p></div>`}

function render(){cancelPlay();if(routeMap&&view!==1){routeMap.remove();routeMap=null}
$('nav').innerHTML=['每日行程','景點地圖','預約管理','旅行手冊'].map((t,i)=>button(icon(i)+t,'go('+i+')',view===i)).join('');
document.querySelector('.cover').style.display=view===0?'':'none';
let tn2=tokyoNow(),todayIdx=tn2.date.startsWith('2026-12-')?+tn2.date.slice(-2)-26:-1;
$('tabs').style.display=view<2?'':'none';$('tabs').innerHTML=view<2?titles.map((t,i)=>button('12/'+(26+i)+'<span>週'+week[i]+'</span>'+(i===todayIdx?'<i class="todaydot"></i>':''),'go(view,'+i+')',d===i)).join(''):'';
$('body').innerHTML=view===0?itinerary():'<div class="wide'+(view===1?' mapwide':'')+'">'+(view===1?mapView():view===2?tfCurrentBookings()+bookingView():bookletLanding()+expenseCard()+weatherCard()+tfKyushuTaskCard()+'<div class="card"><h2>六天五夜 ・ 旅行手冊</h2><p>星宇航空往返熊本，福岡 1 晚、熊本 3 晚、南阿蘇 1 晚。每人預估 NT$60,030。</p><p class="sub">航班採起降地當地時間。勾選紀錄只儲存在本機瀏覽器。</p></div>'+friendCard()+[0,5,6,4,7].map((i,k)=>fold(['出發前確認清單','氣溫、穿搭與行李清單','突發狀況與官方資訊','每人預算與費用明細','行李寄放與旅行策略'][k],section(i))).join(''))+'</div>';
syncThemeBtn();let bd=$('body');bd.classList.remove('pagein');void bd.offsetWidth;bd.classList.add('pagein');if(view===1){search();const key=d+':'+plan;TFLoader.map().then(()=>{if(view===1&&key===d+':'+plan)initMap()}).catch(()=>{if(view===1&&key===d+':'+plan)initMap()})}}

function bookletPrint(mode){const w=window.open('','_blank');if(!w){alert('請允許新視窗以開啟手冊');return}w.document.write('<p style="font-family:sans-serif">正在載入印刷手冊資源…</p>');TFLoader.script('core/kyushu-booklet.js').then(()=>TFPrintKyushu(mode,w)).catch(e=>{w.document.body.textContent='無法載入手冊，請連網再試。';console.error(e)})}
function save(){location.href='../?edit=first-kyushu&tab='+encodeURIComponent('手冊');}

window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('error',()=>{if(document.querySelector('.errtoast'))return;let t=document.createElement('button');t.className='errtoast';t.textContent='畫面好像出錯了，點這裡重新載入';t.onclick=()=>location.reload();document.body.appendChild(t)});

$('date').innerHTML=icon(0)+'2026.12.26 – 12.31　六天五夜';render()
