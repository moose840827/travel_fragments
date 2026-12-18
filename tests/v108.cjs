const assert=require('assert');global.window=global;
require('../core/companion.js');const C=TFCompanion;
// ch15 exclusions
for(const t of ['入境通關','領取行李','回飯店取行李','早餐、退房','地下鐵返回博多站','宵夜','自由散策'])
 assert.equal(C.bookingKind({type:'交通',title:t,note:'',lock:true}),null,t);
assert.equal(C.bookingKind({type:'景點',title:'臥佛寺',note:'現場購票'}),null,'onsite excluded');
assert.equal(C.bookingKind({type:'餐飲',title:'晚餐',note:'附近找'}),null);
assert.equal(C.bookingKind({type:'景點',title:'公園',note:'',lock:true}),null,'lock alone no');
// inclusions
assert.equal(C.bookingKind({type:'交通',title:'星宇 JX846 台北 → 熊本',note:'已預約'}),'transport');
assert.equal(C.bookingKind({type:'餐飲',title:'餐廳',note:'已預約晚餐'}),'dining');
assert.equal(C.bookingKind({type:'景點',title:'全天迪士尼樂園',note:''}),'ticket');
assert.equal(C.bookingKind({type:'預約',title:'高千穗峽划船',note:'待預約'}),'activity');
assert.equal(C.status({title:'x',note:'待預約'}),'pending');
assert.equal(C.statusLabels.pending,'待預約');assert.equal(C.statusLabels.record,'狀態未確認');
assert.ok(C.bookingKinds.dining&&C.bookingKinds.ticket);
console.log('v108 PASS');
