const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h] of [[390,844],[1400,900]]){const p=await b.newPage({viewport:{width:w,height:h}});
await p.goto('file:///home/claude/scmemo/note_all.html#ex-hin1-17');await p.waitForTimeout(300);await p.screenshot({path:`h1_${w}.png`});await p.close()}
await b.close()})();
