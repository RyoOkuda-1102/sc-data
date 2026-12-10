const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,n] of [[1400,900,'pc'],[390,844,'sp']]){
const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:n=='sp'?2:1});p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file:///home/claude/scmemo/note_all.html#b-r7a-1');await p.waitForTimeout(300);
await p.evaluate(()=>{const s=document.getElementById('b-r7a-1');s.querySelector('.bi[data-k="c"] .bin').value='タスク名';s.querySelector('.bpanel').classList.add('open');s.querySelector('.bgrade').click()});
await p.waitForTimeout(300);await p.screenshot({path:`bx_${n}1.png`});
await p.evaluate(()=>{const s=document.getElementById('b-r7a-1');s.querySelector('.bgo[data-k="q2_5"]').click()});await p.waitForTimeout(400);await p.screenshot({path:`bx_${n}2.png`});
const r=await p.evaluate(()=>({ov:document.documentElement.scrollWidth>innerWidth+1}));console.log(n,r);}
console.log(errs);await b.close()})();
