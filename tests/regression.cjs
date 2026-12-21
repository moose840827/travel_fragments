const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const base='.',code=p=>fs.readFileSync(path.join(base,p),'utf8');
const storage=new Map(), root='https://example.test/travel_fragments/';
const events=[],errs=[];
function makeCtx(href=root,store=storage){
 const els=new Map();
 function el(key){if(!els.has(key)){let v={innerHTML:'',textContent:'',style:{setProperty(){},removeProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},scrollIntoView(){},focus(){},blur(){},querySelector:q=>el(key+q),querySelectorAll:()=>[],getAttribute(){return null},setAttribute(){},hasAttribute(){return false},addEventListener(){},appendChild(){},remove(){},click(){},close(){},showModal(){},offsetWidth:100,offsetHeight:100,clientWidth:390,clientHeight:800, getBoundingClientRect:()=>({left:0,width:390,top:0,height:800}),value:'',open:false};els.set(key,v)}return els.get(key)}
 const doc={title:'',getElementById:el,querySelector:q=>el(q==='#root'?'root':q),querySelectorAll:()=>[],documentElement:{dataset:{theme:'light'},style:{setProperty(){}},outerHTML:''},head:el('head'),body:el('bodyelem'),currentScript:{src:root+'core/loader.js'},createElement:el,addEventListener(){},removeEventListener(){}};
 const loc=new URL(href);loc.replace=url=>events.push(['navigate',String(url)]);loc.reload=()=>events.push(['reload']);
 const local={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
 const context=vm.createContext({document:doc,localStorage:local,location:loc,URL,URLSearchParams,Date,Intl,crypto:require('crypto').webcrypto,console,navigator:{onLine:false},matchMedia:()=>({matches:false}),setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},requestAnimationFrame:()=>1,cancelAnimationFrame(){},addEventListener(){},removeEventListener(){},scrollTo(){},scrollBy(){},innerWidth:390,alert:m=>errs.push(m),prompt:()=>null,confirm:()=>true,performance:{now:()=>0},TFLoader:{root:new URL(root),url:p=>new URL(p,root).href,map:()=>Promise.resolve(),script:()=>Promise.resolve(),exportReader:()=>Promise.resolve('snapshot')},fetch:async()=>{throw Error('offline')},Blob});
 context.window=context;context.globalThis=context;context.els=els;context.el=el;
 return context
}
function run(c,p){return vm.runInContext(code(p),c,{filename:p})}
const c=makeCtx();run(c,'trips/seed.js');run(c,'core/state.js');
// verify actual original app boot, source seed, and direct internal links
run(c,'core/booklet.js');run(c,'core/app.js');const profile=JSON.parse(storage.get('travel_fragments_v86_atlas'));console.log('root',profile.trips.map(x=>[x.id,x.body.items.length]));
assert.deepStrictEqual(profile.trips.map(x=>x.body.items.length),[25,25,62,0]);
assert(c.el('root').innerHTML.includes('reader/?03'));
assert(!c.el('root').innerHTML.includes('href="https://moose840827.github.io/kyushu_winter/'));
assert.equal(profile.trips[2].body.kyushuPlanB.length,9);
assert(profile.trips[2].body.items.every(x=>x.kyushuRef!==undefined));
console.log('root seeded, internal link, all Kyushu refs and Plan B passed');
// Test legacy data migration independently, preserving existing records.
const legacy=makeCtx(root,new Map());run(legacy,'trips/seed.js');run(legacy,'core/state.js');
let old=JSON.parse(JSON.stringify(profile));old.trips.forEach(t=>{delete t.body.v90StorageMigrated;delete t.body.expCfg;t.body.expenses=[]});legacy.localStorage.setItem('ky26exp_list',JSON.stringify([{id:123,date:'12/26',item:'早餐',cur:'JPY',amt:1000,payer:'甲'}]));legacy.localStorage.setItem('tf_reader:hongkong-01:expenses',JSON.stringify([{date:'10/4',item:'餐飲',cur:'HKD',amount:100,payer:'乙'}]));legacy.localStorage.setItem('ky26exp_rate','0.22');
legacy.old=old;vm.runInContext('TFState.migrate(old);TFState.save(old);TFState.migrate(old);TFState.save(old)',legacy);
let migrated=JSON.parse(legacy.localStorage.getItem('travel_fragments_v86_atlas'));assert.equal(migrated.trips[2].body.expenses.length,1);assert.equal(migrated.trips[2].body.expenses[0].day,'D1');assert.equal(migrated.trips[2].body.expCfg.rate,.22);assert.equal(migrated.trips[0].body.expenses.length,1);console.log('legacy migration idempotent');
for(const id of ['hongkong-01','bangkok-02','busan-spring']){
 let r=makeCtx(root+'reader/index.html?trip='+id);run(r,'core/state.js');run(r,'trips/catalog.js');run(r,'trips/packs/'+id+'.js');run(r,'core/reader-bootstrap.js');run(r,'core/companion.js');run(r,'core/reader-base.js');run(r,'core/reader-extras.js');run(r,'core/reader.js');
 const t=profile.trips.find(x=>x.id===id);assert.equal((r.el('tabs').innerHTML.match(/<button /g)||[]).length,t.body.days);
 for(let d=0;d<t.body.days;d++){vm.runInContext('go(0,'+d+')',r);assert.equal((r.el('body').innerHTML.match(/id="entry-/g)||[]).length,t.body.items.filter(v=>v.day===d).length)}
 vm.runInContext('go(2)',r);assert(r.el('body').innerHTML.includes('預約管理'));
 vm.runInContext('go(3)',r);assert(r.el('body').innerHTML.includes('A6 旅行手冊'));
 vm.runInContext('write("expenses",[{id:"test-"+payload.id,date:short(0),item:"測試",cur:currency,amount:100,payer:"甲"}]);write("rate",0.3);write("people",2)',r);
 let t2=JSON.parse(storage.get('travel_fragments_v86_atlas')).trips.find(t=>t.id===id);assert.equal(t2.body.expenses[0].amt,100);assert.equal(t2.body.expenses[0].day,'D1');assert.equal(t2.body.expCfg.rate,.3);
 vm.runInContext('go(0,0);setQuick(true);toggleTheme()',r);assert(r.el('body').innerHTML.includes('quickmode'));
 vm.runInContext('go(1,0)',r);assert(r.el('body').innerHTML.includes('景點'));
 console.log(id,'all days / all tabs / shared ledger passed');
}
// edit actual persisted Kyushu row title/note and add unknown place: original refs must still be retained.
let edited=JSON.parse(storage.get('travel_fragments_v86_atlas'));let b=edited.trips[2].body;b.items[0].title='已編輯航班';b.items[0].note='更新測試';b.items.push({id:'new',day:0,title:'新增景點',place:'未定位地點',note:'<script>安全</script>',start:'22:30',end:'',type:'景點'});storage.set('travel_fragments_v86_atlas',JSON.stringify(edited));
let k=makeCtx(root+'reader/?03');for(const f of ['core/state.js','trips/catalog.js','trips/packs/first-kyushu.js','core/reader-bootstrap.js','core/companion.js','core/reader-base.js','core/reader-extras.js','core/reader.js'])run(k,f);
assert(k.el('body').innerHTML.includes('已編輯航班'));assert(k.el('body').innerHTML.includes('更新測試'));assert(k.el('body').innerHTML.includes('新增景點'));assert(!k.el('body').innerHTML.includes('<script>安全</script>'));
assert.equal(vm.runInContext('baseAll.length',k),63);assert.equal(vm.runInContext('planFor(2).rows.length',k),9);assert.equal(vm.runInContext('locations(baseAll[0]).length',k),2);
for(let d=0;d<6;d++){vm.runInContext('go(0,'+d+')',k);assert.equal((k.el('body').innerHTML.match(/id="entry-/g)||[]).length,b.items.filter(v=>v.day===d).length)}
vm.runInContext('go(0,2);setPlan(2,1)',k);assert.equal((k.el('body').innerHTML.match(/id="entry-/g)||[]).length,9);
vm.runInContext('go(2)',k);assert(k.el('body').innerHTML.includes('原始預約詳細紀錄'));
vm.runInContext('go(3)',k);assert(k.el('body').innerHTML.includes('A6 旅行手冊'));assert(!k.el('body').innerHTML.includes('原版 A6 閱讀 PDF')); // V131 original PDFs archived in settings, single booklet entrance
vm.runInContext('write("rate",0.23);TFState.saveExpenses(payload.id,[{id:"k",date:"12/28",item:"午餐",cur:"JPY",amt:2000,payer:"甲"}])',k);
let kb=JSON.parse(storage.get('travel_fragments_v86_atlas')).trips.find(t=>t.id==='first-kyushu').body;assert.equal(kb.expenses[0].day,'D3');assert.equal(kb.expCfg.rate,.23);
assert.equal(vm.runInContext("pointFor(baseAll.find(x=>x.title==='新增景點'))",k),null);
assert.equal(vm.runInContext('RD.placeIndex.length',k),62);assert(vm.runInContext('RD.guides["day:2"].includes("直升機")',k));
console.log('Kyushu universal reader: rows, Plan B, saved edits, multi-location, bookings, original PDFs, expense migration, unknown location passed');
console.log('PASS');

// V91: enhanced workflows, persistence and per-trip isolation.
const h=makeCtx(root+'reader/index.html?trip=hongkong-01');
for(const f of ['core/state.js','trips/catalog.js','trips/packs/hongkong-01.js','core/reader-bootstrap.js','core/companion.js','core/reader-base.js','core/reader-extras.js','core/reader.js'])run(h,f);
const R=expr=>vm.runInContext(expr,h);
const originalCount=R('baseAll.length'),base0=R('baseAll.filter(v=>v.day===0).length');
h.prompt=()=> '雨天室內備案';
R('createPlan(0);setPlan(0,1)');
assert.equal(R('byDay(0).length'),base0);
assert.equal(R('baseAll.length'),originalCount);
R('savePlanForm({preventDefault(){},target:{name:{value:"雨天備案"},rows:{value:"09:30 | 10:30 | 景點 | 室內測試 | 測試地點 | 備案備註"}}},0)');
assert.equal(R('byDay(0).length'),1);
assert.equal(R('byDay(0)[0].title'),'室內測試');
assert.equal(R('baseAll.length'),originalCount);
R('setPlan(0,0)');
assert.equal(R('byDay(0).length'),base0);
R('changeDetails(r=>{r.locations={[rowKey(baseAll[0])]:[{name:baseAll[0].place||baseAll[0].title,coords:[22.3,114.1]},{name:"周邊測試",coords:[22.31,114.12]}]}})');
assert.equal(R('locations(baseAll[0]).length'),2);
assert.equal(R('pointFor(baseAll[0])[0]'),22.3);
R('setBooking(0,"pending")');
assert.equal(R('bookingStatus(baseAll[0])'),'pending');
R('saveGuide({preventDefault(){},target:{content:{value:"<script>驗證</script>\\nhttps://example.org"}}},"day:0")');
assert(!h.el('body').innerHTML.includes('<script>驗證</script>'));
R('addTask({preventDefault(){},target:{title:{value:"確認護照"}}});checkTask(taskList().length-1,true)');
assert.equal(R('taskList().at(-1).done'),true);
const stored=JSON.parse(storage.get('travel_fragments_v86_atlas'));
const hk=stored.trips.find(x=>x.id==='hongkong-01'),bkk=stored.trips.find(x=>x.id==='bangkok-02');
assert.equal(hk.body.readerDetails.plans[0].rows.length,1);
assert.equal(hk.body.readerDetails.guides['day:0'].includes('驗證'),true);
assert(bkk.body.readerDetails.guides['day:0'].includes('Shama'));assert(!bkk.body.readerDetails.plans[0]);
assert.equal(hk.body.items.length,25);
const sum=R('TFCompanion.summarize([{cur:"HKD",amount:100,payer:"甲"},{cur:"TWD",amount:100,payer:"乙"}],"HKD",4,2)');
assert.equal(sum.total,500);
assert.deepStrictEqual(JSON.parse(JSON.stringify(sum.transfers)),[{from:'乙',to:'甲',amount:150}]);
assert(R('TFCompanion.summarize([{cur:"HKD",amount:10,payer:"共同"}],"HKD",4,2).reason.includes("共同")'));
assert(R('TFCompanion.summarize([{cur:"KRW",amount:100,payer:"甲"}],"HKD",4,2).missing'));
assert(R('TFCompanion.summarize([{cur:"HKD",amount:10,payer:"甲"}],"HKD",0,2).missing'));
run(h,'core/booklet.js');
assert.deepStrictEqual(JSON.parse(R('JSON.stringify(TFBooklet.spreads(8))')),[[8,1],[2,7],[6,3],[4,5]]);
assert.equal(R('TFCompanion.arcPoints([22.3,114.1],[22.31,114.12]).length'),29);
assert(R('TFCompanion.kmBetween([22,114],[22.1,114])')>10);
assert.equal(R('TFCompanion.parsePoint("95,114")'),null);
assert.equal(R('TFCompanion.parsePoint("22.3，114.1")[0]'),22.3);
const sect=R('TFBooklet.sections({body:b,days:N,base:baseAll,alternatives:all.filter(x=>x._alt),guides:RD.guides,plans:RD.plans,date:iso,dayTitle,locations,palette})');
assert(sect.some(x=>(x.kicker||'').includes('備案 B')||x.title.includes('備案')));assert(sect.filter(x=>/^DAY \d+$/.test(x.key)).length>=6);assert(!sect.some(x=>x.blocks.join('').includes('day-art')));
assert(!sect.some(x=>x.key==='PLACES'));assert(!sect.some(x=>/旅行策略|美食與朋友推薦|出發前準備/.test(x.title)));assert(sect.filter(x=>x.key==='STAMPS').length>=3);assert(!sect.some(x=>x.blocks.join('').includes('class="tick"')&&/^DAY/.test(x.key)));
assert(sect.some(x=>x.title.includes('路線')));
{const bk=sect.find(x=>x.title==='交通與預約速查');assert(bk&&bk.blocks.join('').includes('class="daygroup"')&&bk.blocks.join('').includes('DAY 01')&&bk.blocks.join('').includes('class="bkcard"'),'bookings grouped by DAY cards')}
{const dg=sect.filter(x=>x.blocks.join('').includes('class="daygroup"'));assert(dg.length===1&&dg[0].title==='交通與預約速查','V153 daygroup only in bookings (outline label removed from daily/route)')}
{const dp=sect.filter(x=>/^DAY \d+$/.test(x.key));assert(dp.length>=6&&dp.every(x=>/^DAY \d+ · \d{2}-\d{2}（.）/.test(x.kicker||'')&&!/^DAY \d+/.test(x.title)&&!x.title.includes('12-')),'V153 kicker=DAY+date/weekday, h1=theme/route without DAY/date repeat')}
{const routes=sect.filter(x=>x.title.includes('路線'));assert(routes.length&&routes.every(x=>x.blocks.join('').includes('class="pl-name"')&&x.blocks.join('').includes('class="map-note"')&&x.blocks.join('').includes('編號：主停靠點')&&x.blocks.join('').includes('起點')),'every route map keeps unified caption + complete station info')}
assert(sect.some(x=>x.key==='STAMPS'));
{const notes=sect.find(x=>x.key==='NOTES');assert(notes&&notes.blocks.join('').includes('class="lines"'),'notes ruled lines');assert(!sect.some(x=>/（續）/.test(x.title)),'no （續） in section titles; fraction added after pagination');assert(!sect.some(x=>/class="(memory|stamps)"/.test(x.blocks.join(''))),'stamps pages have no frame boxes')}
const h2=makeCtx(root+'reader/index.html?trip=hongkong-01');for(const f of ['core/state.js','trips/catalog.js','trips/packs/hongkong-01.js','core/reader-bootstrap.js','core/companion.js','core/reader-base.js','core/reader-extras.js','core/reader.js'])run(h2,f);
assert.equal(vm.runInContext('planFor(0).rows[0].title',h2),'室內測試');
assert.equal(vm.runInContext('bookingStatus(baseAll[0])',h2),'pending');
assert.equal(vm.runInContext('taskList().at(-1).title',h2),'確認護照');
console.log('V91 plans, data persistence, isolation, multi-location, booking status, guide escaping, task synchronization, safe settlement, route geometry and booklet section/imposition tests passed');

// V96: initial booking lists and selected state consistency against original V95 seeds.
for(const [id,expected] of [['hongkong-01',6],['bangkok-02',10],['first-kyushu',14],['busan-spring',0]]){
 const fresh=new Map([['travel_fragments_v86_atlas',JSON.stringify(profile)]]);
 const r=makeCtx(root+'reader/index.html?trip='+id,fresh);
 for(const f of ['core/state.js','trips/catalog.js','trips/packs/'+id+'.js','core/reader-bootstrap.js','core/companion.js','core/reader-base.js','core/reader-extras.js','core/reader.js'])run(r,f);
 const evalR=x=>vm.runInContext(x,r);
 const entries=JSON.parse(evalR('JSON.stringify(bookingEntries().map(v=>({title:v._stay?.name||v.title,kind:v._stay?"stay":managedKind(v),status:bookingStatus(v),day:v.day,alt:v._alt})))'));
 assert.equal(entries.length,expected,id+': '+JSON.stringify(entries));
 assert(entries.every(x=>!x.alt),id+' A/B duplicate');
 assert.equal(entries.filter(x=>x.kind==='stay').length,id==='hongkong-01'?1:id==='bangkok-02'?3:id==='first-kyushu'?4:0);
 assert(!entries.some(x=>/入境|領取行李|回飯店取行李|退房|加油|划船報到|地下鐵返回|出發前往 BKK 機場/.test(x.title)));
 evalR('go(2)');assert(r.el('body').innerHTML.includes('全部 '+expected));
 const cardCount=(r.el('body').innerHTML.match(/class="bk-row |class="bk-stay-wrap"/g)||[]).length;
 assert.equal(cardCount,expected,'exactly one card per reservation');
 if(id==='first-kyushu'){
   assert.equal(entries.filter(x=>x.status==='confirmed').length,10);
   assert.equal(entries.filter(x=>x.status==='pending').length,2);
   assert.equal(entries.filter(x=>x.status==='onsite').length,2);
   evalR('setBookingFilter("pending")');assert.equal((r.el('body').innerHTML.match(/class="bk-row /g)||[]).length,2);
   assert(r.el('body').innerHTML.includes('ARIAir 直升機'));assert(r.el('body').innerHTML.includes('高千穗峽划船'));
 }
 if(id==='hongkong-01'){
   const initial=evalR('baseAll.length');
   evalR('setBookingKind(1,"other")');assert.equal(evalR('bookingEntries().length'),expected+1);
   evalR('setBooking(1,"confirmed");write("code:"+rowKey(all[1]),"local-test");setBookingKind(1,"none")');assert.equal(evalR('bookingEntries().length'),expected);
   assert.equal(evalR('read("code:"+rowKey(all[1]),"")'),'local-test');assert.equal(evalR('baseAll.length'),initial);
   evalR('setBookingKind(1,"other")');assert.equal(evalR('bookingStatus(all[1])'),'confirmed');
   evalR('setBookingKind(1,"none")');
   const stay=evalR('bookingStayEntries()[0]._i');evalR('setBooking('+stay+',"confirmed")');
   assert.equal(evalR('bookingStatus(bookingStayEntries()[0])'),'confirmed');
 }
 evalR('go(1,0)');assert(r.el('tabs').innerHTML.includes('aria-pressed="true"'));
 if(id==='first-kyushu')assert(r.el('tabs').innerHTML.includes('12/26'));
 console.log('V96',id,expected,'unique managed entries; filter/date selection/preservation passed');
}
// V112.4: identical A/B service collapses; distinct time/place or explicit local evidence survives.
{
 const r=makeCtx(root+'reader/index.html?trip=hongkong-01',new Map([['travel_fragments_v86_atlas',JSON.stringify(profile)]]));
 for(const f of ['core/state.js','trips/catalog.js','trips/packs/hongkong-01.js','core/reader-bootstrap.js','core/companion.js','core/reader-base.js','core/reader-extras.js','core/reader.js'])run(r,f);
 const R=x=>vm.runInContext(x,r);
 R(`var sample=baseAll.find(v=>managedKind(v)==='transport'); var initialCount=bookingEntries().length; var clones=[{...sample,id:'test-copy',_alt:true,_i:all.length},{...sample,id:'test-time',start:'23:59',_alt:true,_i:all.length+1},{...sample,id:'test-place',place:'different terminal',_alt:true,_i:all.length+2}]; all.push(...clones)`);
 assert.equal(R('bookingEntries().length'),R('initialCount')+2);
 R(`write('code:test-copy','test-only')`);assert.equal(R('bookingEntries().length'),R('initialCount')+3);
 R(`write('code:test-copy','');write('booking-kind:test-copy','transport')`);assert.equal(R('bookingEntries().length'),R('initialCount')+3);
 R(`write('booking-kind:test-copy','none')`);assert.equal(R('bookingEntries().length'),R('initialCount')+2);
 console.log('V112.4 distinct A/B services and explicit evidence PASS');
}
