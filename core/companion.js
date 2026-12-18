/* V91: shared, destination-agnostic companion functions. No destination content is invented. */
(() => {
const E=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const num=x=>Number(x), fmt=x=>Math.round(x).toLocaleString('zh-TW');
const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180;
function parsePoint(s){const m=String(s||'').trim().match(/^(-?\d+(?:\.\d+)?)\s*[,，]\s*(-?\d+(?:\.\d+)?)$/);const p=m?[+m[1],+m[2]]:null;return validPoint(p)?p:null}
// V96: reservation relevance is independent of itinerary type, time lock and status.
const statusLabels={confirmed:'已確認',pending:'待預約',cancelled:'已取消',onsite:'現場安排',record:'狀態未確認'};
const bookingKinds={transport:'交通票券／租車',stay:'住宿預訂',dining:'餐飲預訂',ticket:'門票',activity:'活動與體驗',other:'其他預約'};
const booked=/已(?:成功)?(?:預約|訂位|訂房|訂票|訂妥|購票|付款|出票|確認預訂|確認預約)|預約完成|訂位成功|確認訂單|confirmed booking|booking confirmed/i;
const pending=/待(?:預約|訂位|訂房|購票|訂票|確認(?:預約|訂單|時段|座位|票券|價格))|(?:暫定|未完成|未|尚未|需|需要|須|要|建議|提前|另行|事先)(?:[，、 ]*依實際)?[，、 ]*(?:預約|訂位|訂房|購票|訂票)|預約(?:待確認|中|尚未確認|時段待定)|依實際預約時段|候補(?:座位|名單|票券)?|reservation pending/i;
const onsite=/現場(?:購票|買票|購買|安排|預約|抽號碼牌|付費)|當[日天](?:現場)?(?:購票|買票|購買)|先抽號碼牌|walk[ -]?in/i;
function status(v){
 const text=String(v.title||'')+'｜'+String(v.note||'');
 if(pending.test(text)||/^(?:待確認|暫定|未確認|尚未確認)(?:[，、；。\s]|$)/.test(String(v.note||'')))return 'pending';
 if(booked.test(text)||/^(?:已確認|已完成)(?:[，、；。\s]|$)/.test(String(v.note||'')))return 'confirmed';
 if(onsite.test(text))return 'onsite';
 return 'record';
}
function bookingKind(v){
 const title=String(v.title||'').trim(),note=String(v.note||''),type=String(v.type||''),text=title+'｜'+note;
 if(Object.hasOwn(bookingKinds,v.bookingKind))return v.bookingKind;
 if(v.bookingKind==='none')return null;
 // Administrative and transit steps are not reservations, even when time-locked or marked 預約.
 if(/^(?:入境|通關|托運|出境|報到|辦理登機|領(?:取)?行李|取行李|行李寄放|回飯店取行李|飯店退房|早餐[、，／/\s]*(?:退房|泳池)|退房|返回台灣|阿蘇市區加油|停車[、，／/\s]*步行|抵達.{0,10}候車)|還車|接駁返回|(?:划船|活動)報到$/.test(title))return null;
 const flight=/\b[A-Z]{2}\s?\d{2,4}\b|航班|班機|機票|飛往|飛行|航空|星宇|^.*機場\s*[→➜]\s*.*機場$|^香港\s*[→➜]\s*(?:台北|臺北)$/i.test(title);
 const rental=/租車|取車|rent.?a.?car/i.test(title);
 const transportService=/ASO BOY|KAWASEMI YAMASEMI|觀光列車|指定席|預約.{0,8}(?:車票|列車|船票|接送)|搭船前往沙美島|離開沙美島返回曼谷|渡輪|船票/i.test(title);
 if(flight||rental||transportService)return 'transport';
 if(type==='住宿')return 'stay';
 const reservationEvidence=booked.test(text)||pending.test(text)||/(?:^|[（(、，；\s])預約\s*\d{1,2}:\d{2}/.test(title);
 if(type==='預約')return 'activity';
 // A ticketed main attraction, not related transit, shopping or its evening show.
 if(/^(?:全天)?(?:香港)?迪士尼樂園$|^山頂纜車\s*[→➜]/.test(title))return 'ticket';
 if(/精油按摩|按摩與參觀|^柳川冬季暖爐舟$/.test(title)&&!onsite.test(text))return 'activity';
 if(reservationEvidence)return type==='交通'?'transport':type==='餐飲'?'dining':type==='景點'?'ticket':'other';
 return null;
}
const isBooking=v=>bookingKind(v)!==null;
function contrastRatio(a,b){const lum=h=>{const rgb=h.match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
const APPROVED={'#e52b32':{accent:'#c1232a',text:'#a91d24',soft:'#f7e0de'},'#e9a900':{accent:'#8a6400',text:'#765400',soft:'#f8efd8'},'#0b44c9':{accent:'#1641a6',text:'#1641a6',soft:'#eaf0fc'},'#004ff0':{accent:'#1641a6',text:'#1641a6',soft:'#eaf0fc'},'#206753':{accent:'#206753',text:'#206753',soft:'#e0e7e2'}};
function approved(palette){const base=/^#[0-9a-f]{6}$/i.test(palette)?palette.toLowerCase():'#0b44c9';return APPROVED[base]||null}
function accentOf(palette){const a=approved(palette);if(a)return a.accent;let c=palette;for(let i=0;i<40&&contrastRatio(c,'#ffffff')<4.5;i++)c='#'+c.slice(1).match(/../g).map(x=>Math.floor(parseInt(x,16)*.92).toString(16).padStart(2,'0')).join('');return c}
function selectionColors(palette,dark=false){
 const accent=accentOf(palette);
 const bg=dark?tint(accent,'#ffffff',.65):accent;
 const fg=dark?(contrastRatio(bg,'#172030')>=4.5?'#172030':contrastRatio(bg,'#ffffff')>=4.5?'#ffffff':'#000000'):'#ffffff';
 return {bg,fg,ring:dark?'#edf2f7':fg};
}
function readerPalette(palette,dark=false){
 const brand=/^#[0-9a-f]{6}$/i.test(palette)?palette.toLowerCase():'#0b44c9';
 const a=approved(brand),accent=a?a.accent:accentOf(brand);
 if(!dark)return{brand,accent,accentFg:'#ffffff',text:a?a.text:textColor(brand,'#faf9f6'),soft:a?a.soft:tint(brand,'#faf9f6',.12),selectedBg:accent,selectedFg:'#ffffff',time:a?a.text:textColor(brand,'#faf9f6'),dot:accent,timeline:brand==='#0b44c9'?'#91a9dc':tint(brand,'#faf9f6',.35)};
 const dp=darkPalette(brand),sel=selectionColors(brand,true);
 return{brand,accent:sel.bg,accentFg:sel.fg,text:dp.deep,soft:dp.mist,selectedBg:sel.bg,selectedFg:sel.fg,time:dp.deep,dot:dp.dot,timeline:dp.timeline,...dp};
}
function editorPalette(palette,dark=false){
 const p=readerPalette(palette,dark);
 if(!dark)p.soft=approved(p.brand)?p.soft:tint(p.brand,'#faf8f4',.12);
 else p.soft=tint(p.brand,'#292524',.22);
 return p;
}
function summarize(list,cur,rate,people){
 rate=num(rate);people=Math.max(1,Math.min(100,Math.floor(num(people)||1)));let total=0,foreign=0,unassigned=0,paid=new Map(),missing=false;
 for(const x of list){const amt=num(x.amount??x.amt);if(!Number.isFinite(amt)||amt<=0){missing=true;continue}
 if(x.cur===cur)foreign+=amt;
 if(x.cur!=='TWD'&&(x.cur!==cur||!(rate>0))){missing=true;continue}
 const twd=x.cur==='TWD'?amt:amt*rate;total+=twd;const who=String(x.payer||'共同').trim();
 if(!who||who==='共同')unassigned+=twd;else paid.set(who,(paid.get(who)||0)+twd);
 }
 // Integer NTD settlements conserve the rounded total; never claim payment for an unnamed payer.
 const transfers=[];let reason=missing?'尚有未設定匯率或無法換算的幣別':unassigned>0?'含「共同／未指定」付款，請先補齊付款人再計算轉帳':paid.size>people?'付款人數超過分攤人數，請確認設定':'';
 if(!reason&&list.length){
  const names=[...paid.keys()];while(names.length<people)names.push('未具名同行者 '+(names.length+1));
  const rounded=Math.round(total),base=Math.floor(rounded/people),remainder=rounded%people;
  const roundedPaid=names.map(n=>Math.floor(paid.get(n)||0));let delta=rounded-roundedPaid.reduce((a,b)=>a+b,0);
  const order=names.map((n,i)=>[i,(paid.get(n)||0)-roundedPaid[i]]).sort((a,b)=>b[1]-a[1]);for(let i=0;i<delta;i++)roundedPaid[order[i%order.length][0]]++;
  const balances=names.map((n,i)=>({n,v:roundedPaid[i]-base-(i<remainder?1:0)})),debt=balances.filter(x=>x.v<0),cred=balances.filter(x=>x.v>0);
  for(const d of debt)while(d.v<0&&cred.length){const c=cred[0],amount=Math.min(-d.v,c.v);transfers.push({from:d.n,to:c.n,amount});d.v+=amount;c.v-=amount;if(!c.v)cred.shift()}
 }
 return {total,foreign,people,paid,missing,reason,transfers,per:total/people};
}
function settlementText(name,list,cur,rate,people){
 const s=summarize(list,cur,rate,people),lines=[name+'｜結算明細'];
 if(!list.length)return lines.concat('尚無紀錄').join('\n');
 if(s.missing)lines.push('尚無完整台幣總額：'+s.reason);
 else lines.push('合計 NT$'+fmt(s.total),'每人均攤（'+s.people+' 人）NT$'+fmt(s.per));
 if(s.paid.size){lines.push('','— 已知墊付 —');s.paid.forEach((v,k)=>lines.push(k+' NT$'+fmt(v)))}
 if(s.reason)lines.push('',s.reason);
 else {lines.push('','— 建議結算 —');lines.push(...(s.transfers.length?s.transfers.map(x=>x.from+' → '+x.to+' NT$'+fmt(x.amount)):['無須轉帳']));if(s.paid.size<s.people)lines.push('未具名同行者為人數設定與已知付款人之差，請自行核對。')}
 lines.push('','— 支出明細 —');list.slice().reverse().forEach(x=>lines.push(x.date+' '+x.item+' '+x.cur+' '+num(x.amount??x.amt).toLocaleString('zh-TW')+'（'+(x.payer||'共同')+'）'));return lines.join('\n');
}
async function copy(text,btn){
 try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text);else throw Error();
 if(btn){let old=btn.textContent;btn.textContent='已複製 ✓';setTimeout(()=>btn.textContent=old,1500)}return true
 }catch{if(btn){let old=btn.textContent;btn.textContent='請手動複製';setTimeout(()=>btn.textContent=old,1800)}prompt('自動複製失敗，請手動複製以下內容',text);return false}
}
function ledger({list,cur,rate,people,dates,handlers}){
 const s=summarize(list,cur,rate,people),h=handlers;
 const stats=[[''+cur+' 總計',s.foreign.toLocaleString('zh-TW')],['折合台幣',s.missing?'待確認':'NT$'+fmt(s.total)],['每人均攤（'+s.people+' 人）',s.missing?'—':'NT$'+fmt(s.per)]];
 return '<div class="card"><div class="exp-head"><div><h2>旅途記帳與分攤</h2><p class="sub">本機紀錄・匯率由你輸入。</p></div><div class="exp-cfg">'+(cur!=='TWD'?'<span>1 '+E(cur)+' = NT$</span><input aria-label="匯率" type="number" min="0" step="any" value="'+E(rate||'')+'" placeholder="匯率" onchange="'+h.rate+'">':'')+'<span>人數</span><input aria-label="分攤人數" type="number" min="1" max="100" value="'+s.people+'" onchange="'+h.people+'"></div></div><div class="exp-sum">'+stats.map(x=>'<div class="exp-stat"><small>'+E(x[0])+'</small><b>'+E(x[1])+'</b></div>').join('')+'</div><details class="tf-settle"><summary>付款人與結算明細</summary>'+(list.length?'<div class="tf-settle-rows">'+[...s.paid].map(([n,v])=>'<div><span>'+E(n)+'</span><b>NT$'+fmt(v)+'</b></div>').join('')+'</div>'+(s.reason?'<p class="sub">'+E(s.reason)+'</p>':s.transfers.length?'<div class="tf-settle-rows">'+s.transfers.map(x=>'<div><span>'+E(x.from)+' → '+E(x.to)+'</span><b>NT$'+fmt(x.amount)+'</b></div>').join('')+'</div>'+(s.paid.size<s.people?'<p class="sub">未具名同行者請自行核對。</p>':''):'<p class="sub">無須轉帳。</p>')+'<button type="button" class="mapjump" onclick="'+h.copy+'">複製結算明細</button>':'<p class="sub">新增支出後可查看結算。</p>')+'</details><form class="exp-form" onsubmit="'+h.add+'"><select name="date" aria-label="日期">'+[...new Set([...dates,'行前'])].map(x=>'<option>'+E(x)+'</option>').join('')+'</select><input name="item" aria-label="項目" required placeholder="項目"><select name="cur" aria-label="幣別">'+[...new Set([cur,'TWD'])].map(x=>'<option>'+E(x)+'</option>').join('')+'</select><input name="amt" aria-label="金額" type="number" required step="any" min="0.01" placeholder="金額"><input name="payer" aria-label="付款人" placeholder="付款人"><button type="submit">＋ 記一筆</button></form><div class="exp-list">'+(list.length?list.map((x,i)=>{const a=num(x.amount??x.amt),v=x.cur==='TWD'?a:x.cur===cur&&rate>0?a*rate:null;return '<div class="exp-item"><div class="exp-main"><b>'+E(x.item)+'</b><span>'+E(x.date)+' ・ 付款人：'+E(x.payer||'共同')+'</span></div><div class="exp-amt">'+E(x.cur)+' '+a.toLocaleString('zh-TW')+'<small>'+(v===null?'待確認匯率':'≈ NT$'+fmt(v))+'</small></div><button class="exp-rm" type="button" onclick="'+h.del+'('+i+')">刪除</button></div>'}).join(''):'<p class="sub">尚未有花費紀錄。</p>')+'</div></div>';
}
function arcPoints(a,b){let dy=b[0]-a[0],dx=b[1]-a[1],dist=Math.hypot(dx,dy);if(dist<0.002)return[a,b];let off=Math.min(dist*.16,.45),c=[(a[0]+b[0])/2-dy/dist*off,(a[1]+b[1])/2+dx/dist*off];return Array.from({length:29},(_,i)=>{let t=i/28,u=1-t;return[u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]]})}
function kmBetween(a,b){let r=Math.PI/180,dx=(b[0]-a[0])*r,dy=(b[1]-a[1])*r,v=Math.sin(dx/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dy/2)**2;return 12742*Math.asin(Math.sqrt(Math.min(1,v)))}
function mode(v){let t=v.title||'';return /航班|機場|飛機|\b(?:CI|JX|CX|BR|UO)\d+/.test(t)?'✈️':/渡輪|搭船|船|碼頭/.test(t)?'⛴️':/鐵路|列車|地鐵|捷運|BTS|MRT|港鐵|新幹線/.test(t)?'🚆':/開車|租車|計程車|的士|巴士|車程/.test(t)?'🚗':v.type==='交通'?'🚐':'🚶'}
function declutter(map,markers){const pts=markers.filter(Boolean).map(m=>{let p=map.latLngToContainerPoint(m.getLatLng());return{m,x:p.x,y:p.y,ox:p.x,oy:p.y}});for(let k=0;k<28;k++){let moved=false;for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){let a=pts[i],b=pts[j],x=b.x-a.x,y=b.y-a.y,dist=Math.hypot(x,y);if(dist<.01){x=1;y=j-i;dist=Math.hypot(x,y)}if(dist<30){let s=(30-dist)/2+.2;a.x-=x/dist*s;a.y-=y/dist*s;b.x+=x/dist*s;b.y+=y/dist*s;moved=true}}if(!moved)break}pts.forEach(p=>{let el=p.m.getElement();if(el){el.style.marginLeft=(p.x-p.ox)+'px';el.style.marginTop=(p.y-p.oy)+'px'}})}
const wxIcon=c=>c===0?'☀️':c<=2?'🌤️':c===3?'☁️':c===45||c===48?'🌫️':c>=71&&c<=77?'🌨️':c>=95?'⛈️':'🌧️';
async function weather(el,spots,zone,first,last){
 if(!el)return;if(!spots.length){el.textContent='尚未設定天氣地點。';return}const results=await Promise.all(spots.map(async x=>{try{const url='https://api.open-meteo.com/v1/forecast?latitude='+x.coords[0]+'&longitude='+x.coords[1]+'&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone='+encodeURIComponent(zone)+'&forecast_days=7',res=await fetch(url,{signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(8000):undefined});if(!res.ok)throw Error();let j=(await res.json()).daily;if(!j?.time)throw Error();return '<section class="tf-wx"><h3>'+E(x.name)+'</h3><div class="tf-wx-grid">'+j.time.map((t,i)=>'<div class="'+(t>=first&&t<=last?'on':'')+'"><small>'+E(t.slice(5).replace('-','/'))+'</small><b>'+wxIcon(j.weather_code[i])+'</b><span>'+E(j.temperature_2m_max[i]??'—')+'° / '+E(j.temperature_2m_min[i]??'—')+'°</span><small>💧 '+E(j.precipitation_probability_max[i]??'—')+'%</small></div>').join('')+'</div></section>'}catch{return '<p class="sub">'+E(x.name)+'：目前無法取得預報。</p>'}}));el.innerHTML=results.join('')+'<p class="sub">Open-Meteo 未來 7 天預報；旅行日期落在預報範圍內才會以底色標示。</p>';
}
function textColor(palette,bg='#F7F0DC'){let c=/^#[0-9a-f]{6}$/i.test(palette)?palette:'#1641a6';for(let i=0;i<40&&contrastRatio(c,bg)<4.6;i++){c='#'+c.slice(1).match(/../g).map(x=>Math.floor(parseInt(x,16)*.92).toString(16).padStart(2,'0')).join('')}return c}
function darkTextColor(palette,bg='#141d32'){let c=/^#[0-9a-f]{6}$/i.test(palette)?palette:'#91a9dc';for(let i=0;i<40&&contrastRatio(c,bg)<4.6;i++){c='#'+c.slice(1).match(/../g).map(x=>{const v=parseInt(x,16);return Math.round(v+(255-v)*.14).toString(16).padStart(2,'0')}).join('')}return c}
function tint(palette,base,p){const a=palette.slice(1).match(/../g).map(x=>parseInt(x,16)),b=base.slice(1).match(/../g).map(x=>parseInt(x,16));return '#'+a.map((v,i)=>Math.round(v*p+b[i]*(1-p)).toString(16).padStart(2,'0')).join('')}
function darkPalette(palette){const base=/^#[0-9a-f]{6}$/i.test(palette)?palette:'#1641a6';
 const paper=tint(base,'#101013',.20),surface=tint(base,'#1b1b1f',.24),mist=tint(base,'#232328',.30),
 line=tint(base,'#3a3a40',.38),ink='#f6f3f1',muted=tint(base,'#c9c9cf',.18),hero=tint(base,'#141416',.26);
 const dot=darkTextColor(base,paper);
 let timeline=tint(base,'#8a8a92',.55); if(contrastRatio(timeline,paper)<3)timeline=dot;
 return {paper,surface,mist,line,ink,muted,hero,dot,timeline,deep:darkTextColor(base,mist)}}
window.TFCompanion={APPROVED,approved,accentOf,readerPalette,editorPalette,E,validPoint,parsePoint,status,statusLabels,bookingKinds,bookingKind,isBooking,contrastRatio,selectionColors,textColor,darkTextColor,darkPalette,tint,summarize,settlementText,copy,ledger,arcPoints,kmBetween,mode,declutter,weather};
})();
