const {chromium}=require('playwright');const id=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
await p.goto('file:///home/claude/scmemo/note_all.html#'+id);await p.waitForTimeout(300);
const svgs=await p.$$('#'+id+' .bbody svg');let i=0;for(const s of svgs){await s.scrollIntoViewIfNeeded();await s.screenshot({path:`svg_${id}_${i++}.png`})}
console.log(i);await b.close()})();
