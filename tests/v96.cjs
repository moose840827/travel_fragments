const fs=require('fs'),vm=require('vm'),assert=require('assert');
let c={};c.window=c;vm.runInNewContext(fs.readFileSync('core/companion.js','utf8'),c);
const t=c.TFCompanion;
assert.equal(t.bookingKind({type:'交通',title:'入境通關、領取行李',lock:true}),null);
assert.equal(t.bookingKind({type:'住宿',title:'早餐、退房',note:'早餐時間須先與飯店確認'}),null);
assert.equal(t.bookingKind({type:'預約',title:'停車、步行、划船報到',note:'不等待最近停車場空位'}),null);
assert.equal(t.bookingKind({type:'景點',title:'一般公園散步',note:'預留排隊時間',lock:true}),null);
assert.equal(t.bookingKind({type:'交通',title:'回飯店取行李',lock:true}),null);
assert.equal(t.bookingKind({type:'交通',title:'CI832 曼谷 → 桃園',lock:true}),'transport');
assert.equal(t.bookingKind({type:'交通',title:'Toyota 取車（預約 12:00）'}),'transport');
assert.equal(t.bookingKind({type:'景點',title:'特色餐廳',note:'已預約晚餐'}),'ticket');
assert.equal(t.status({title:'航班',lock:true}),'record');
assert.equal(t.status({title:'高千穗峽划船',note:'暫定預約時段'}),'pending');
assert.equal(t.status({title:'景點',note:'不等待最近停車場空位'}),'record');
for(const color of ['#E9A900','#004ff0','#E52B32','#206753','#ffffff','#000000','#777777']){
 for(const dark of [false,true]){
  const x=t.selectionColors(color,dark);assert(t.contrastRatio(x.bg,x.fg)>=4.5);
  if(color==='#E9A900'&&!dark)assert.equal(x.fg,'#ffffff');
  if(color==='#004ff0'&&!dark)assert.equal(x.fg,'#ffffff');
  console.log(color,dark?'dark':'light',x.bg,x.fg,t.contrastRatio(x.bg,x.fg).toFixed(2)+':1');
 }
}
const css=fs.readFileSync('styles/reader-v95.css','utf8');
assert(css.includes('#tabs button[aria-pressed="true"]'));assert(css.includes('#nav button[aria-pressed="true"]'));assert(css.includes('.opts button[aria-pressed="true"]'));assert(!css.includes('--tf-surface'));assert(!css.includes('.entry{padding-block'));
const sw=fs.readFileSync('sw.js','utf8');assert(/tf-v(?:96|97|98|99|100|101|102|103|104|105|106|107|108|109)-core-1/.test(sw));
console.log('V96 classifier, explicit statuses, contrast and final selected-state CSS PASS');
