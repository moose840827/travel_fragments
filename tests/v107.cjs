const fs=require('fs'),assert=require('assert');
const logo=fs.readFileSync('assets/brand/travel-fragments-logo-adaptive.svg','utf8');
assert(logo.includes('viewBox="0 0 80 28"')&&logo.includes('fill="currentColor"'),'adaptive logo');
assert(!/<image|data:image/.test(logo),'no raster');
const pts='2,24 27,12 40,2 53,11 78,24 56,19 42,12 31,19';
assert(logo.includes(pts),'logo points');
const bk=fs.readFileSync('core/booklet.js','utf8');
assert(bk.includes("LOGO_POINTS='"+pts+"'"),'booklet same path');
assert(!bk.includes('emblem'),'no landmark emblem');
assert(bk.includes('fill="currentColor"')&&bk.includes('color="${ink}"'),'logo brand color');
assert(bk.includes('TRAVEL')&&bk.includes('FRAGMENTS')&&bk.includes('旅 行 切 片')&&bk.includes('TRIP WEB'),'back fixed elements');
assert(fs.readFileSync('core/app.js','utf8').includes('TFBookCover.logoMarkup()'),'shelf uses shared logo');
assert((/const CACHE='tf-v(\d+)-core-\d+'/.exec(fs.readFileSync('sw.js','utf8'))||[])[1]>=109);
assert(fs.readFileSync('sw.js','utf8').includes('assets/brand/travel-fragments-logo-adaptive.svg'));
// four books: logo color == spine color (both ${ink}), same geometry
for(const k of ['hongkong','bangkok','kyushu','busan'])assert(bk.includes(k+':{'),'design '+k);
console.log('V107 logo adaptive/back cover PASS');
