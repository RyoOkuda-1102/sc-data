const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
const id=process.argv[2];
await p.goto('file:///home/claude/scmemo/note_all.html#'+id);await p.waitForTimeout(300);
await p.click(`#${id} details.hint summary`);await p.waitForTimeout(100);
const el=await p.$(`#${id} details.hint svg`);await el.scrollIntoViewIfNeeded();await el.screenshot({path:'fig_'+id+'.png'});await b.close()})();
