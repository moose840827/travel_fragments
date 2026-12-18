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
 const context=vm.createContext({document:doc,localStorage:local,location:loc,URL,URLSearchParams,Date,Intl,crypto:require('crypto').webcrypto,console,navigator:{onLine:false},matchMedia:()=>({matches:false}),setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},requestAnimationFrame:()=>1,cancelAnimationFrame(){},addEventListener(){},removeEventListener(){},scrollTo(){},scrollBy(){},innerWidth:390,alert:m=>errs.push(m),prompt:()=>null,performance:{now:()=>0},TFLoader:{root:new URL(root),map:()=>Promise.resolve(),script:()=>Promise.resolve(),exportReader:()=>Promise.resolve('snapshot')},fetch:async()=>{throw Error('offline')},Blob});
 context.window=context;context.globalThis=context;context.els=els;context.el=el;
 return context
}
function run(c,p){return vm.runInContext(code(p),c,{filename:p})}
const c=makeCtx();run(c,'trips/seed.js');run(c,'core/state.js');
// verify actual original app boot, source seed, and direct internal links
run(c,'core/app.js');const profile=JSON.parse(storage.get('travel_fragments_v86_atlas'));console.log('root',profile.trips.map(x=>[x.id,x.body.items.length]));
assert.deepStrictEqual(profile.trips.map(x=>x.body.items.length),[25,25,62,0]);
assert(c.el('root').innerHTML.includes('reader/kyushu.html?trip=first-kyushu'));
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
 let r=makeCtx(root+'reader/index.html?trip='+id);run(r,'core/state.js');run(r,'core/reader-bootstrap.js');run(r,'core/reader.js');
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
let k=makeCtx(root+'reader/kyushu.html?trip=first-kyushu');run(k,'core/state.js');run(k,'trips/kyushu.js');run(k,'core/kyushu-sync.js');run(k,'core/kyushu-reader.js');
assert(k.el('body').innerHTML.replaceAll('\u2060','').includes('已編輯航班'));assert(k.el('body').innerHTML.includes('更新測試'));assert(k.el('body').innerHTML.replaceAll('\u2060','').includes('新增景點'));assert(!k.el('body').innerHTML.includes('<script>安全</script>'));
assert.equal(vm.runInContext('rows.slice(0,6).flat().length',k),63);assert.equal(vm.runInContext('rows[6].length',k),9);assert.equal(vm.runInContext('rows[0][0][3].length',k),2);
for(let d=0;d<6;d++){vm.runInContext('go(0,'+d+')',k);assert.equal((k.el('body').innerHTML.match(/id="entry-/g)||[]).length,b.items.filter(v=>v.day===d).length)}
vm.runInContext('go(0,2);plan=1;render()',k);assert.equal((k.el('body').innerHTML.match(/id="entry-/g)||[]).length,9);
vm.runInContext('go(2)',k);assert(k.el('body').innerHTML.includes('書架同步預約及交通'));
vm.runInContext('go(3)',k);assert(k.el('body').innerHTML.includes('A6 旅行手冊'));assert(k.el('body').innerHTML.includes('../assets/pdf/九州冬旅_A6小冊子_閱讀版.pdf'));
vm.runInContext('saveExpCfg(0.23,2);TFState.saveExpenses(TF_KYUSHU_ID,[{id:"k",date:"12/28",item:"午餐",cur:"JPY",amt:2000,payer:"甲"}])',k);
let kb=JSON.parse(storage.get('travel_fragments_v86_atlas')).trips.find(t=>t.id==='first-kyushu').body;assert.equal(kb.expenses[0].day,'D3');assert.equal(kb.expCfg.rate,.23);
assert.equal(vm.runInContext("d=0;plan=0;buildStops().some(x=>x.title==='新增景點')",k),false);
console.log('Kyushu full rows, alternate plan, 2-place link preserved, booking, PDF, task/expense state and new unknown geocode passed');
console.log('PASS');
