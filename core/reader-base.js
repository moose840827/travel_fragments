const payload=JSON.parse(document.getElementById('trip-data').textContent), b=payload.body, live=payload.live, localId='tf_reader:'+payload.id+':', N=Math.max(1,Number(b.days)||1);
const $=id=>document.getElementById(id), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,def)=>{
 if(live&&window.TFState){
  const current=TFState.trip(payload.id)?.body;if(current){if(k==='expenses')return TFState.expenseList(current);if(k==='rate')return current.expCfg?.rate||'';if(k==='people')return current.expCfg?.people||1;if(k.startsWith('task:'))return current.tasks?.[+k.slice(5)]?.done??def}
 }
 try{return JSON.parse(localStorage.getItem(localId+k)||'null')??def}catch{return def}
},write=(k,v)=>{
 if(live&&window.TFState){
  if(k==='expenses'){TFState.saveExpenses(payload.id,v);return}
  if(k==='rate'||k==='people'){TFState.update(payload.id,b=>{b.expCfg=b.expCfg||TFState.defaultCfg(b);b.expCfg[k]=k==='people'?Math.max(1,Math.min(100,Math.floor(Number(v)||1))):Math.max(0,Number(v)||0)});return}
  if(k.startsWith('task:')){TFState.update(payload.id,b=>{if(b.tasks?.[+k.slice(5)])b.tasks[+k.slice(5)].done=!!v});return}
 }
 try{localStorage.setItem(localId+k,JSON.stringify(v))}catch{}
};

const palette=/^#[0-9a-f]{6}$/i.test(b.ink)?b.ink:'#1641a6';
const zone=b.zone||'Asia/Taipei', dest=b.country||'', vols=String(b.vol||1).padStart(2,'0');
const yearDate=i=>new Date(Date.parse(b.start)+i*86400000), iso=i=>yearDate(i).toISOString().slice(0,10), short=i=>{let x=yearDate(i);return (x.getUTCMonth()+1)+'/'+x.getUTCDate()}, weekday=i=>'日一二三四五六'[yearDate(i).getUTCDay()];
const dateNow=()=>{try{return new Intl.DateTimeFormat('sv-SE',{timeZone:zone}).format(new Date())}catch{return new Date().toISOString().slice(0,10)}};
const minNow=()=>{let p=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()).split(':');return +p[0]*60 + +p[1]};
const mins=t=>/^\d{1,2}:\d{2}$/.test(t||'')?+t.split(':')[0]*60 + +t.split(':')[1]:null;
