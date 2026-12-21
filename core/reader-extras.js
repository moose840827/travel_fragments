/* Generic reader enhancements: editable day alternatives, multi-location details, booking status,
   travel guides and participant checklist. The editable content lives in the same shelf body. */
const RD=b.readerDetails||(b.readerDetails={});
const planChoices=read('plans',{}), planFor=i=>RD.plans?.[i], useB=i=>!!planFor(i)&&planChoices[i]===1;
let all=[],baseAll=[];
function refreshRows(){
 baseAll=(b.items||[]).map((x,i)=>({...x,_i:i,_alt:false}));all=baseAll.slice();
 for(const [day,p] of Object.entries(RD.plans||{}).filter(([n])=>Number.isInteger(+n)&&+n>=0&&+n<N))for(const x of p.rows||[])all.push({...x,day:Number(day),_i:all.length,_alt:true});
}
refreshRows();
const byDay=i=>all.filter(x=>Number(x.day)===i&&!!x._alt===useB(i)).sort((a,z)=>(a.start||'99:99').localeCompare(z.start||'99:99')||a._i-z._i);
function changeDetails(fn){
 if(live&&window.TFState){const result=TFState.update(payload.id,body=>{body.readerDetails=body.readerDetails||{};fn(body.readerDetails)});if(!result)return false;Object.keys(RD).forEach(k=>delete RD[k]);Object.assign(RD,TFState.clone(result.readerDetails))}
 else {fn(RD);write('readerDetails',RD)}
 refreshRows();render();return true;
}
if(!live){Object.assign(RD,read('readerDetails',{}));refreshRows()}
const makeId=()=>window.TFState?.id?.()||globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
function setPlan(i,choice){planChoices[i]=choice;write('plans',planChoices);render()}
function createPlan(i){if(planFor(i))return;const title=prompt('B 備案名稱，例如：雨天室內行程','B 備案');if(title===null||!title.trim())return;const source=baseAll.filter(x=>Number(x.day)===i).sort((a,b)=>String(a.start||'99').localeCompare(String(b.start||'99'))).map(({_i,_alt,...x})=>({...x,id:makeId()}));changeDetails(r=>{(r.plans||={})[i]={name:title.trim(),rows:source}})}
function removePlan(i){if(!confirm('刪除這一天的 B 備案？A 主行程不受影響。'))return;planChoices[i]=0;write('plans',planChoices);changeDetails(r=>{delete r.plans[i]})}
function planOptions(i){const p=planFor(i);return '<div class="opts tf-plans">'+(p?button('A 主行程','setPlan('+i+',0)',!useB(i))+button(esc(p.name),'setPlan('+i+',1)',useB(i))+'<button class="tf-edit-only" onclick="planEditor('+i+')">編輯 B 備案</button>':'<button class="tf-edit-only" onclick="createPlan('+i+')">＋ 建立 B 備案</button>')+'</div>'}
function planRow(x={}){return '<section class="tf-plan-row" data-id="'+esc(x.id||'')+'"><div class="tf-plan-time"><label>開始<input data-field="start" type="time" value="'+esc(x.start||'')+'"></label><label>結束<input data-field="end" type="time" value="'+esc(x.end||'')+'"></label><label>類別<select data-field="type">'+['景點','住宿','交通','預約'].map(t=>'<option '+(t===x.type?'selected':'')+'>'+t+'</option>').join('')+'</select></label><button type="button" class="exp-rm" onclick="this.closest(\'.tf-plan-row\').remove()">移除</button></div><label>活動<input data-field="title" required value="'+esc(x.title||'')+'"></label><label>主要地點<input data-field="place" value="'+esc(x.place||'')+'"></label><label>備註<textarea data-field="note" rows="2">'+esc(x.note||'')+'</textarea></label></section>'}
function planEditor(i){const p=planFor(i);if(!p)return;openExtra('編輯 B 備案','<p class="sub">獨立編輯 B 方案，不會改動 A 主行程。</p><form class="tf-editor" onsubmit="savePlanForm(event,'+i+')"><label>方案名稱<input name="name" required value="'+esc(p.name)+'"></label><div id="tfPlanRows">'+(p.rows||[]).map(planRow).join('')+'</div><button type="button" class="mapjump" onclick="addPlanRow()">＋ 新增活動</button><div class="dlg-acts"><button type="button" onclick="closeExtra()">取消</button><button type="button" class="dlg-del" onclick="closeExtra();removePlan('+i+')">刪除 B</button><button type="submit" class="dlg-save">儲存</button></div></form>')}
function addPlanRow(){$('tfPlanRows').insertAdjacentHTML('beforeend',planRow());$('tfPlanRows').lastElementChild?.querySelector('[data-field="title"]')?.focus()}
function savePlanForm(e,i){e.preventDefault();let p=planFor(i),f=e.target,rows=[],used=new Set(),inputs=f.querySelectorAll?[...f.querySelectorAll('.tf-plan-row')].map(el=>{let x={id:el.dataset.id};for(const k of ['start','end','type','title','place','note'])x[k]=el.querySelector('[data-field="'+k+'"]').value.trim();return x}):f.rows.value.split(/\r?\n/).filter(s=>s.trim()).map(l=>{const [start='',end='',type='景點',title='',place='',note='']=l.split('|').map(s=>s.trim());return{start,end,type,title,place,note}});for(const x of inputs){const {start,end,type,title,place,note}=x;if(!title||[start,end].some(t=>t&&!/^([01]?\d|2[0-3]):[0-5]\d$/.test(t))){alert('請輸入活動名稱，時間需使用 HH:MM；未知可留空。');return}let old=p.rows.find(v=>v.id===x.id&&!used.has(v.id))||p.rows.find(v=>!used.has(v.id)&&v.title===title&&v.place===place);if(old)used.add(old.id);if(old&&old.place!==place){old={...old};delete old.coords;delete old.lat;delete old.lng;delete old.locations}rows.push({...old,id:old?.id||makeId(),day:i,start:start?start.padStart(5,'0'):'',end:end?end.padStart(5,'0'):'',type:['景點','住宿','交通','預約'].includes(type)?type:'景點',title,place,note,lock:old?.lock||false})}closeExtra();changeDetails(r=>{r.plans[i]={name:f.name.value.trim(),rows}})}
function openExtra(title,html){let el=$('extraDialog');$('extraTitle').textContent=title;$('extraBody').innerHTML=html;el.showModal()}
function closeExtra(){$('extraDialog').close()}
const rowKey=v=>String(v.id??'row-'+v._i);
const validURL=s=>/^https:\/\/[^\s<>"']+$/i.test(String(s||''));
const referenceCurrent=()=>!RD.referenceDates||(RD.referenceDates.start===b.start&&Number(RD.referenceDates.days)===N);
const stayList=()=>referenceCurrent()?(RD.stays||[]):[];
const referenceGuide=k=>RD.guides?.[k];
function locationSource(l){if(TFCompanion.validPoint(RD.coordinates?.[l.name])&&JSON.stringify(RD.coordinates[l.name])!==JSON.stringify(l.coords))return '<div class="tf-source">使用者設定座標；原來源為初始位置參考。</div>';return '<div class="tf-source">'+(l.address?'<span>'+esc(l.address)+'</span>':'')+(l.precision?'<span>'+esc(l.precision)+'</span>':'')+(l.sourceNote?'<span>'+esc(l.sourceNote)+'</span>':'')+(validURL(l.source)?'<a href="'+esc(l.source)+'" target="_blank" rel="noopener noreferrer">資料來源 ↗</a>':'')+'</div>'}
function stayCard(h){return '<div class="bk-hotel"><div class="bk-nights"><b>'+short(h.startDay)+'–'+short(h.endDay)+'</b><span>'+(h.endDay-h.startDay)+' 晚</span></div><div><h3>'+esc(h.name)+'</h3><p class="bk-meta">'+esc(h.detail||'')+'</p>'+locationSource(h)+'<div class="links">'+placeLink({place:h.query||h.name},'Google 地圖')+'</div></div></div>'}
function locations(v){const q=v.place||v.title||'', custom=RD.locations?.[rowKey(v)];if(custom?.length&&custom[0].name===q)return custom;return [{name:q,coords:v.lat!=null&&v.lng!=null?[+v.lat,+v.lng]:v.coords||TFCompanion.parsePoint(q)},...(v.locations||[]).map(x=>typeof x==='string'?{name:x}:x)].filter(x=>x.name)}
function locationEditor(i){let v=all[i];if(!v)return;let data=locations(v);openExtra('地點與周邊景點','<p class="sub">第一列為主要停靠點；其餘是周邊或備選地點。座標可從 Google Maps 複製，未確認的座標請留空。</p><form class="tf-editor" onsubmit="saveLocations(event,'+i+')"><label>地點名稱 | 緯度,經度<textarea name="places" rows="7">'+esc(data.map(x=>x.name+(pointForLoc(x)?' | '+pointForLoc(x).join(','):'')).join('\n'))+'</textarea></label><div class="dlg-acts"><button type="button" onclick="closeExtra()">取消</button><button class="dlg-save">儲存</button></div></form>')}
function saveLocations(e,i){e.preventDefault();let v=all[i],lines=e.target.places.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean),out=[];for(const l of lines){let [name,raw='']=l.split('|').map(s=>s.trim()),p=TFCompanion.parsePoint(raw);if(!name||raw&&!p){alert('請輸入有效緯度、經度（或將座標留空）。');return}const old=locations(v).find(x=>x.name===name);out.push(old&&JSON.stringify(pointForLoc(old))===JSON.stringify(p)?{...old,coords:p}:{name,coords:p,precision:p?'使用者設定':undefined})}
 const expected=v.place||v.title; if(!out.length||out[0].name!==expected){alert('第一列請保留原主要地點名稱；如需改名請回書架修改行程。');return}
 closeExtra();changeDetails(r=>{(r.locations||={})[rowKey(v)]=out});
}
// Explicit inclusions/exclusions are local preferences. Never infer a reservation from a time lock.
const originalBooking=v=>referenceCurrent()?RD.bookingDefaults?.[v._stay?'stay:'+v._stay.startDay+':'+v._stay.name:v.day+':'+v.title]:null;
const bookingChoice=v=>read('booking-kind:'+rowKey(v),null);
function managedKind(v){
 const choice=bookingChoice(v);
 if(choice==='none')return null;
 if(Object.hasOwn(TFCompanion.bookingKinds,choice))return choice;
 return originalBooking(v)?.kind||TFCompanion.bookingKind(v)||(read('code:'+rowKey(v),'')?'other':null);
}
const bookingStatus=v=>{if(!managedKind(v)&&!v._stay)return 'record';const x=read('booking:'+rowKey(v),null);if(Object.hasOwn(TFCompanion.statusLabels,x))return x;const inferred=TFCompanion.status(v);return inferred!=='record'?inferred:(originalBooking(v)?.status||'record')};
// Each known lodging period is one booking entry. Preserve any original check-in row ID and local code.
function bookingStayEntries(){
 const used=new Set();
 return stayList().map((h,n)=>{
  const row=baseAll.find(v=>!used.has(v._i)&&Number(v.day)===Number(h.startDay)&&TFCompanion.bookingKind(v)==='stay');
  if(row)used.add(row._i);
  return {...(row||{id:'stay:'+h.startDay+':'+h.name,_i:all.length+n,day:h.startDay,type:'住宿',title:h.name,place:h.query||h.name,note:''}),_stay:h};
 });
}
function bookingTarget(i){return all[i]||bookingStayEntries().find(v=>v._i===i)}
function bookingEntries(){
 const stays=bookingStayEntries().filter(v=>bookingChoice(v)!=='none');
 const represented=new Set(bookingStayEntries().filter(v=>v._i<all.length).map(v=>v._i));
 // A/B alternatives often copy the same prepaid service; show identical services once.
 const main=baseAll.filter(v=>!represented.has(v._i)&&managedKind(v));
 const signature=(v,kind)=>JSON.stringify([Number(v.day),kind,String(v.title||'').trim().toLowerCase(),String(v.start||''),String(v.place||'').trim().toLowerCase()]);
 const existing=new Set([...baseAll,...stays].flatMap(v=>[originalBooking(v)?.kind,TFCompanion.bookingKind(v),managedKind(v)].filter(Boolean).map(k=>signature(v,k))));
 const alt=all.filter(v=>{
  if(!v._alt||!managedKind(v))return false;
  // Explicitly included alternatives are separate unless the user removes them.
  if(Object.hasOwn(TFCompanion.bookingKinds,bookingChoice(v)))return true;
  const key=signature(v,managedKind(v));
  // Never hide an alternative carrying its own locally stored credential or status.
  if(read('code:'+rowKey(v),'')||read('booking:'+rowKey(v),null))return true;
  if(existing.has(key))return false;
  existing.add(key);return true;
 });
 return [...main,...stays,...alt].sort((x,y)=>x.day-y.day||String(x.start||'').localeCompare(String(y.start||''))||x._i-y._i);
}
function setBooking(i,s){const v=bookingTarget(i);if(!Object.hasOwn(TFCompanion.statusLabels,s)||!v)return;write('booking:'+rowKey(v),s);render()}
function setBookingKind(i,k){const v=bookingTarget(i);if(!v||!(k==='auto'||k==='none'||Object.hasOwn(TFCompanion.bookingKinds,k)))return;write('booking-kind:'+rowKey(v),k==='auto'?null:k);render()}
function statusSelect(v){return '<select class="tf-status" aria-label="預約狀態" onchange="setBooking('+v._i+',this.value)">'+Object.entries(TFCompanion.statusLabels).map(([k,n])=>'<option value="'+k+'" '+(bookingStatus(v)===k?'selected':'')+'>'+n+'</option>').join('')+'</select>'}
function bookingEditor(){
 const entries=bookingEntries(),shown=new Set(entries.map(v=>v._i)),stays=bookingStayEntries();
 const excluded=all.filter(v=>!shown.has(v._i)&&!managedKind(v)).concat(stays.filter(v=>bookingChoice(v)==='none'&&v._i>=all.length));
 // Show an opt-in editor only when requested; normal travel stops never clutter the main list.
 return '<details class="guide-fold tf-booking-editor tf-edit-only"><summary>調整預約項目</summary><p class="sub">自動辨識不一定涵蓋所有訂單。可手動納入／移出；原始行程、已存代號與狀態不會刪除。</p><label>新增／重新納入<select id="bkAdd" aria-label="選擇行程"><option value="">選擇行程</option>'+excluded.map(v=>'<option value="'+v._i+'">'+esc(short(v.day)+' '+v.title+(v._alt?'（B）':''))+'</option>').join('')+'</select></label><label>分類<select id="bkKind" aria-label="選擇預約分類">'+Object.entries(TFCompanion.bookingKinds).map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('')+'</select></label><button class="mapjump" onclick="if($(\'bkAdd\').value!==\'\')setBookingKind(+$(\'bkAdd\').value,$(\'bkKind\').value)">納入管理</button><p class="sub">如要移出預約，使用該卡片上的「移出管理」。</p></details>';
}
const guideFields=[['packing','天氣、穿搭與行李'],['risk','緊急聯絡與突發備援'],['budget','預算規劃'],['phrase','當地語言小抄'],['links','官方資訊與實用連結']];
function editGuide(key){let dayKey=key.startsWith('day:'),name=dayKey?'當日指南':guideFields.find(x=>x[0]===key)?.[1]||'旅行指南';let v=RD.guides?.[key]||'';openExtra(name,'<form class="tf-editor" onsubmit="saveGuide(event,\''+key+'\')"><label>內容<textarea name="content" rows="8" placeholder="輸入可分享的資料、提醒或網址（匯出手冊會包含這些內容）">'+esc(v)+'</textarea></label><div class="dlg-acts"><button type="button" onclick="closeExtra()">取消</button><button class="dlg-save">儲存</button></div></form>')}
function saveGuide(e,key){e.preventDefault();let value=e.target.content.value.trim();closeExtra();changeDetails(r=>{(r.guides||={})[key]=value})}
function guideCheck(line){const legacy=line.slice(5),key='guide-check:'+legacy;let old=null;if(live&&payload.id==='first-kyushu')try{old=JSON.parse(localStorage.getItem('ky26:'+legacy)||'null')}catch{}const checked=read(key,old??/^[-] \[x\]/i.test(line));return '<label class="tf-guide-check"><input type="checkbox" data-key="'+esc(key)+'" '+(checked?'checked':'')+' onchange="write(this.dataset.key,this.checked)"> '+esc(line.replace(/^- \[[ xX]\]\s*/,''))+'</label>'}
function guideText(value){const src=String(value||'').split(/\n#{1,6}\s*實際花費/)[0];const lines=src.split('\n');let out='',i=0;const cells=l=>l.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(c=>c.trim().replace(/\*\*/g,''));const num=c=>/^[\d,.$%]+$/.test(c.replace(/\s/g,''));
while(i<lines.length){const x=lines[i];i++;if(!x.trim())continue;
 if(/^\s*\|/.test(x)){const rows=[cells(x)];while(i<lines.length&&/^\s*\|/.test(lines[i])){const c=cells(lines[i]);i++;if(!c.every(v=>/^:?-{2,}:?$/.test(v)))rows.push(c)}
  out+='<table class="tf-guide-table">'+rows.map((r,ri)=>'<tr>'+r.map(c=>'<'+(ri?'td':'th')+(num(c)?' class="num"':'')+'>'+esc(c)+'</'+(ri?'td':'th')+'>').join('')+'</tr>').join('')+'</table>';continue}
 if(/^- \[[ xX]\]/.test(x)){out+=guideCheck(x);continue}
 if(/^https?:\/\/\S+$/.test(x.trim())){out+='<div class="links"><a target="_blank" rel="noopener noreferrer" href="'+esc(x.trim())+'">'+esc(x.trim())+'</a></div>';continue}
 if(/^#{1,6}\s/.test(x)){out+='<h4 class="tf-guide-heading">'+esc(x.replace(/^#+\s*/,''))+'</h4>';continue}
 out+='<p class="tf-guide-line">'+esc(x.replace(/\*\*/g,''))+'</p>'}
return out}
function guideSections(){return (!referenceCurrent()?'<p class="sub">旅行日期已修改；下方指南包含原日期參考，請重新核對並編輯。</p>':'')+guideFields.map(([k,title])=>'<details class="guide-fold"><summary>'+title+'<span class="guide-count">'+(RD.guides?.[k]?'已填寫':'尚未填寫')+'</span></summary>'+(guideText(referenceGuide(k))||'<p class="sub">尚無資料，請新增已確認的內容。</p>')+'<button class="mapjump tf-edit-only" onclick="editGuide(\''+k+'\')">編輯</button></details>').join('')}
function taskList(){const current=live&&window.TFState?TFState.trip(payload.id)?.body.tasks:read('tasks',b.tasks||[]);return current||[]}
function taskUpdate(fn){if(live&&window.TFState){let next=TFState.update(payload.id,x=>{x.tasks||=[];fn(x.tasks)});if(!next)return;b.tasks=next.tasks}else{let a=taskList();fn(a);write('tasks',a)}render()}
function checkTask(i,on){taskUpdate(a=>{if(a[i])a[i].done=on})}
function addTask(e){e.preventDefault();let value=e.target.title.value.trim();if(value)taskUpdate(a=>a.push({title:value,done:false,id:makeId()}))}
function deleteTask(i){if(confirm('刪除這項待辦？'))taskUpdate(a=>a.splice(i,1))}
function checklist(){let a=taskList();return '<details class="guide-fold"><summary>出發前確認清單 <span class="guide-count">'+a.filter(x=>x.done).length+' / '+a.length+'</span></summary><div class="tf-task-list">'+a.map((x,i)=>'<div><label><input type="checkbox" '+(x.done?'checked':'')+' onchange="checkTask('+i+',this.checked)"> '+esc(x.title)+'</label><button class="exp-rm tf-edit-only" onclick="deleteTask('+i+')">刪除</button></div>').join('')+'</div><form class="tf-inline-form tf-edit-only" onsubmit="addTask(event)"><input name="title" required placeholder="新增待辦（如：確認護照）" aria-label="待辦內容"><button type="submit">加入</button></form></details>'}
