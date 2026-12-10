const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const w of [390,1400]){
 const p=await b.newPage({viewport:{width:w,height:900}});
 p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('file:///home/claude/scmemo/note_all.html#notes');await p.waitForTimeout(300);
 const ids=await p.$$eval('section.ex',s=>s.map(x=>[x.id,x.querySelector('.expanel').dataset.a]));
 const bad=[];
 for(const [id,a] of ids){
  await p.evaluate(h=>location.hash=h,'#'+id);await p.waitForTimeout(30);
  await p.click(`#${id} .pc [data-c="${a}"]`);await p.waitForTimeout(20);
  const r=await p.evaluate(id=>{const s=document.getElementById(id);const res=s.querySelector('.res').textContent;
    const ov=document.documentElement.scrollWidth>window.innerWidth+1;
    const wide=[...s.querySelectorAll('.pframe,.q')].some(e=>e.scrollWidth>e.clientWidth+2);
    return {res,ov,wide};},id);
  if(!r.res.includes('正解')||r.ov) bad.push([id,r]);
  if(r.wide) bad.push([id,'inner-scroll']);
 }
 console.log(w,ids.length,'bad:',JSON.stringify(bad));
 await p.close();}
console.log('errors',errs.slice(0,5));await b.close();})();
