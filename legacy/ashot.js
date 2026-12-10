const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1400,900],[390,844]]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file:///home/claude/scmemo/note_all.html#ex-r4a-21');await p.waitForTimeout(300);
await p.click('#ex-r4a-21 details.hint summary');await p.waitForTimeout(100);
await p.$eval('#ex-r4a-21 .exmain',e=>e.scrollTop=600);await p.waitForTimeout(100);
await p.screenshot({path:`va_${w}.png`});
console.log(w,'doc',await p.evaluate(()=>[document.documentElement.scrollHeight,innerHeight]),'open',await p.$eval('#ex-r4a-21 details.hint',d=>d.open));
await p.evaluate(()=>location.hash='#ex-r4a-22');await p.waitForTimeout(200);
await p.evaluate(()=>location.hash='#ex-r4a-21');await p.waitForTimeout(200);
console.log('after nav open?',await p.$eval('#ex-r4a-21 details.hint',d=>d.open));
await p.click('#ex-r4a-21 .pc [data-c="ウ"]');await p.waitForTimeout(200);await p.screenshot({path:`va2_${w}.png`});
await p.close();}
console.log(errs);await b.close();})();
