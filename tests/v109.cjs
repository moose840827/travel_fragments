const assert=require('assert'),fs=require('fs');
const reader=fs.readFileSync('core/reader.js','utf8'),css=fs.readFileSync('styles/reader-v95.css','utf8'),comp=fs.readFileSync('core/companion.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
// date sync: single d shared by itinerary/map tabs; go() keeps day unless explicit
assert.ok(reader.includes("button(short(i)"),'date tabs');
assert.ok(!/go\(view===|d=0;?\s*render/.test(reader),'no date reset on tab switch');
// per-book state isolation + restore
assert.ok(reader.includes("read('ui'"),'ui state persisted per book (localId namespace)');
assert.ok(reader.includes('initialDay'),'initial day rule');
assert.ok(reader.includes('uiState.date'),'date saved by ISO id');
assert.ok(reader.includes('scrollPos'),'scroll positions saved');
assert.ok(!reader.includes('tf-enter'),'no enter/fade replay on date switch');
assert.ok(!reader.includes('window.scrollTo(0,0)'),'tab switch does not force top');
// booking filter persisted, quick persisted
assert.ok(reader.includes("uiState.bookingFilter"),'booking filter restored');
assert.ok(reader.includes("write('quick'"),'quick mode persisted');
// copy failure not claimed success
assert.ok(comp.includes('請手動複製')&&comp.includes('自動複製失敗'),'copy failure feedback');
// external links labelled
assert.ok(reader.includes('外部連結，Google 地圖'),'external link aria label');
// touch targets + focus + reduced motion
assert.ok(css.includes('min-height:44px'),'44px targets');
assert.ok(css.includes(':focus-visible'),'focus visible');
assert.ok(css.includes('prefers-reduced-motion'),'reduced motion');
assert.ok((/const CACHE='tf-v(\d+)-core-\d+'/.exec(sw)||[])[1]>=109,'sw v109');
console.log('v109 PASS');
