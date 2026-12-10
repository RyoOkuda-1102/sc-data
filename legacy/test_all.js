const {JSDOM}=require("jsdom");const fs=require("fs");
const d=new JSDOM(fs.readFileSync("note_all.html","utf8"),{runScripts:"dangerously",pretendToBeVisual:true,url:"https://x.test/",beforeParse(w){w.scrollTo=()=>{};w.matchMedia=()=>({matches:true});w.HTMLElement.prototype.scrollIntoView=()=>{}}});const w=d.window,doc=w.document;
const ids=[...doc.querySelectorAll("[id]")].map(e=>e.id);const dup=ids.filter((x,i)=>ids.indexOf(x)!==i);
let bad=[];
for(const s of doc.querySelectorAll("section.ex")){w.location.hash=s.id;w.dispatchEvent(new w.HashChangeEvent("hashchange"));
const a=s.querySelector(".expanel").dataset.a;const pc=s.querySelectorAll(".pq [data-c]");
if(pc.length!==4)bad.push(s.id+" choices "+pc.length);
const el=s.querySelector(".pq [data-c=\""+a+"\"]");if(!el){bad.push(s.id+" noans");continue}el.click();
if(!s.querySelector(".res").textContent.startsWith("○"))bad.push(s.id+" res");
if(!s.querySelector("svg, table"))bad.push(s.id+" nofig");}
const toc=[...doc.querySelectorAll("#toc summary")].map(x=>x.textContent).join(" / ");
console.log("dup ids:",dup.length?dup.slice(0,5):"none","| sections:",doc.querySelectorAll("section.ex").length,"| problems:",bad.length?bad:"none","| toc:",toc,"| cards:",doc.getElementById("cnt").textContent);
setTimeout(()=>process.exit(0),50);
