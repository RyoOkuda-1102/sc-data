const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const bad=[];
for(const w of [390,1400]){const p=await b.newPage({viewport:{width:w,height:850}});p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file:///home/claude/scmemo/note_all.html#b');await p.waitForTimeout(300);
const ids=await p.$$eval('#btoc li',l=>l.map(x=>x.dataset.id));
for(const id of ids){await p.goto('file:///home/claude/scmemo/note_all.html#'+id);await p.waitForTimeout(120);
 const r=await p.evaluate((id)=>{const s=document.getElementById(id);if(!s||s.hidden)return 'hidden';
  const ov=document.documentElement.scrollWidth>innerWidth+1;
  const b=s.querySelector('.bgrade');b.click();const sc=s.querySelector('.bscore').textContent;
  return (ov?'OVERFLOW ':'')+sc},id);
 if(r==='hidden'||r.startsWith('OVER')||!/0/.test(r))bad.push(w+' '+id+' '+r);}
 console.log(w,ids.length);}
console.log('bad',bad,'errs',errs);await b.close()})();
