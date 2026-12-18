/* Original Kyushu guide retains rich reference data. Primary itinerary is overlaid from shelf edits. */
const TF_KYUSHU_ID='first-kyushu';
const TF_KYUSHU_TRIP=TFState.trip(TF_KYUSHU_ID);
const TF_KYUSHU_BODY=TF_KYUSHU_TRIP?.body;
const TF_KYUSHU_ORIGINAL_ROWS=rows.slice(0,6).map(a=>a.map(r=>[...r.slice(0,3),[...r[3]]]));
const TF_KYUSHU_ORIGINAL_FLAT=TF_KYUSHU_ORIGINAL_ROWS.flat();
const tfEsc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
if(!TF_KYUSHU_TRIP){location.replace(new URL('?reader=first-kyushu',TFLoader.root.href))}
else if(TF_KYUSHU_BODY.start!=='2026-12-26'||Number(TF_KYUSHU_BODY.days)!==6){location.replace('index.html?trip=first-kyushu')}
else {
  function lookupPlace(v){
    const q=String(v.place||v.title||'').trim();
    if(!q)return [];
    let i=places.findIndex(p=>p[0]===q||p[1]===q);
    if(i<0){i=places.length;places.push([q,q]);const c=Array.isArray(v.coords)?v.coords:v.lat!=null&&v.lng!=null?[Number(v.lat),Number(v.lng)]:null;coords.push(c&&c.length===2&&c.every(Number.isFinite)?c:null)}
    return [i]
  }
  const groups=Array.from({length:6},()=>[]);
  (TF_KYUSHU_BODY.items||[]).forEach(v=>{
    if(!Number.isInteger(+v.day)||v.day<0||v.day>5)return;
    let old=v.kyushuRef!=null?TF_KYUSHU_ORIGINAL_FLAT[v.kyushuRef]:TF_KYUSHU_ORIGINAL_ROWS[v.day].find(r=>r[1]===v.title);
    const known=old&&(v.kyushuOriginalPlace===undefined||v.place===v.kyushuOriginalPlace);
    let note=String(v.note||''), time=v.start||'待定';
    if(v.end)time+='–'+v.end;
    else if(old&&old[0].startsWith(v.start||'')&&(/左右|以後/.test(old[0]))&&/^(左右|以後|下午以後)；/.test(note)){time=old[0];note=note.replace(/^(左右|以後|下午以後)；/,'')}
    let ids=known?[...old[3]]:lookupPlace(v);
    const r=[time,String(v.title||''),note,ids];
    r.itemId=v.id;r.originalIndex=old?TF_KYUSHU_ORIGINAL_ROWS.find(a=>a.includes(old))?.indexOf(old):-1;
    r.start=v.start||'';
    groups[v.day].push(r);
  });
  for(let i=0;i<6;i++){rows[i]=groups[i].sort((a,b)=>(a.start||'99:99').localeCompare(b.start||'99:99'));if(TF_KYUSHU_BODY.dayThemes?.[i])themes[i]=TF_KYUSHU_BODY.dayThemes[i]}
}
function tfKyushuTasks(){return TFState.trip(TF_KYUSHU_ID)?.body.tasks||[]}
function tfKyushuSetTask(i,checked){TFState.update(TF_KYUSHU_ID,b=>{if(b.tasks?.[i])b.tasks[i].done=checked})}
function tfKyushuTaskCard(){let a=tfKyushuTasks();return '<details><summary>書架共用行前清單</summary>'+(a.length?a.map((x,i)=>'<label><input type="checkbox" '+(x.done?'checked':'')+' onchange="tfKyushuSetTask('+i+',this.checked)"> '+tfEsc(x.title)+'</label>').join(''):'<p>尚無待辦事項。</p>')+'</details>'}
