const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1400,height:900}});p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file:///home/claude/scmemo/note_all.html#ex-r5s-1');await p.waitForTimeout(300);
await p.click('#ex-r5s-1 details.hint summary');await p.waitForTimeout(100);
const t=await p.$eval('#ex-r5s-1 .exmain',e=>{const l=[...e.querySelectorAll('li')].find(x=>x.textContent.startsWith('CRYPTREC'));return l?l.firstChild.textContent+l.children[0].textContent:'nf'});console.log(t);
await p.goto('file:///home/claude/scmemo/note_all.html#cards');await p.waitForTimeout(300);
await p.screenshot({path:'yc.png'});console.log(errs);await b.close()})();
