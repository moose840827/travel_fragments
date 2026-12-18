const fs=require('fs'),assert=require('assert'),vm=require('vm');
const src=fs.readFileSync('core/reader.js','utf8');
const block=src.slice(src.indexOf('function scrollKey('),src.indexOf('function codeChip('));
const calls=[];let pos=120;const ctx={view:0,d:0,N:4,iso:i=>'day'+i,scrollPos:{},window:{get scrollY(){return pos},scrollTo:(x,y)=>{pos=y;calls.push(y)}},render(){},saveUI(){}};vm.createContext(ctx);vm.runInContext(block,ctx);
vm.runInContext('go(2)',ctx);assert.equal(pos,0);pos=240;vm.runInContext('go(1,2)',ctx);pos=50;vm.runInContext('go(2)',ctx);assert.equal(pos,240);assert.equal(ctx.d,2);vm.runInContext('go(0,0)',ctx);assert.equal(pos,120);assert.ok(src.includes('jumpItinerary('+"'+v._i+'"+')'));assert.ok(src.includes('render();restoreScroll();'));console.log('v112.5 PASS');
