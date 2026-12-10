const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [id,w,ans] of [["r1a-21",390,null],["r1a-22",1400,"エ"]]){
 const p=await b.newPage({viewport:{width:w,height:1000}});
 await p.goto('file:///home/claude/scmemo/note_all.html#ex-'+id);await p.waitForTimeout(300);
 if(ans){await p.click(`#ex-${id} .pc [data-c="${ans}"]`);await p.waitForTimeout(200);}
 await p.screenshot({path:`v_${id}.png`,fullPage:w>1000});await p.close();}
await b.close();})();
