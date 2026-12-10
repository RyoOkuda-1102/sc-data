const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.goto('file:///home/claude/scmemo/note_all.html#cards');await p.waitForTimeout(300);await p.click("#idx");await p.waitForTimeout(200);
const li=await p.$('li[data-n]:has-text("CRYPTREC")');console.log(!!li);if(li){await li.click();await p.waitForTimeout(200)}
console.log(await p.$eval('#card',e=>e.innerText.slice(0,120)));
await p.click('#card');await p.waitForTimeout(150);console.log(await p.$eval('#card',e=>e.innerText.slice(0,120)));await b.close()})();
