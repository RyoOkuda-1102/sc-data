{
const CARDS=[
// __CARDS_END__
];
let view='notes';
const exs=[...document.querySelectorAll('section.ex')];
function srcLink(s){const e=exs.find(e=>e.dataset.k+' 問'+e.dataset.q===s);return e?'<a href="#'+e.id+'">解説：'+esc(s)+'</a>':esc(s||'')}
let known={};try{known=JSON.parse(localStorage.getItem('sc-known')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('sc-known',JSON.stringify(known))}catch(e){}};
const $=id=>document.getElementById(id);
let list=[],i=0,flip=false;
const cats=['すべて',...new Set(CARDS.map(c=>c.c))];
$('cat').innerHTML=cats.map(c=>'<option>'+esc(c)+'</option>').join('');
function esc(s){return String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]))}
function ul(a){return a&&a.length?'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}
function build(){const c=$('cat').value,m=$('mode').value;list=CARDS.filter(x=>(c==='すべて'||x.c===c)&&(m==='all'||!known[x.t]));i=0;flip=false;show()}
function show(){const n=list.length,k=CARDS.filter(x=>known[x.t]).length;
$('cnt').textContent=(n?(i+1)+' / '+n:'0枚')+'（習得 '+k+' / '+CARDS.length+'）';
if(!n){$('card').innerHTML='<div class="sub">該当するカードなし</div>';return}
const x=list[i];
$('card').innerHTML=flip
?'<div class="back"><div class="term" style="font-size:20px">'+esc(x.t)+'</div>'+(x.r?'<div class="sub">'+esc(x.r)+'</div>':'')+'<h3>意味</h3>'+ul(x.m)+'<h3>試験のポイント</h3>'+ul(x.p)+(x.rel&&x.rel.length?'<h3>関連</h3>'+ul(x.rel):'')+'<div class="sub">'+srcLink(x.s)+'</div></div>'
:'<div class="term">'+esc(x.t)+'</div><div class="sub">'+esc(x.r||'')+'　'+esc(x.c)+(known[x.t]?'　✓習得':'')+'</div><div class="sub">タップで裏返す</div>'}
function go(d){if(!list.length)return;i=(i+d+list.length)%list.length;flip=false;show()}
$('card').onclick=e=>{if(e.target.closest('a'))return;flip=!flip;show()};
$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);
$('ok').onclick=()=>{if(list[i]){known[list[i].t]=1;save();go(1)}};
$('ng').onclick=()=>{if(list[i]){delete known[list[i].t];save();go(1)}};
$('shuf').onclick=()=>{for(let a=list.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[list[a],list[b]]=[list[b],list[a]]}i=0;flip=false;show()};
$('cat').onchange=build;$('mode').onchange=build;
document.onkeydown=e=>{if(ixOn||view!=='cards')return;if(e.key===' '){e.preventDefault();flip=!flip;show()}else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)};
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s・\-\/_]/g,'');
const dupc={};CARDS.forEach(x=>{const k=norm(x.t);dupc[k]=(dupc[k]||0)+1});
let ixOn=false;
function renderIndex(){const g={};CARDS.forEach((x,n)=>{(g[x.c]=g[x.c]||[]).push(n)});
$('index').innerHTML='<div class="ix">'+Object.keys(g).map(c=>'<h2>'+esc(c)+'（'+g[c].length+'語）</h2><ul>'+g[c].sort((a,b)=>CARDS[a].t.localeCompare(CARDS[b].t,'ja')).map(n=>{const x=CARDS[n];return '<li data-n="'+n+'"><span>'+(known[x.t]?'✓ ':'')+esc(x.t)+(dupc[norm(x.t)]>1?' <span class="dup">重複</span>':'')+'</span><span class="sub" style="margin:0">'+esc(x.s||'')+'</span></li>'}).join('')+'</ul>').join('')+'</div>'}
function toggleIx(on){ixOn=on;$('index').hidden=!on;$('card').hidden=on;document.querySelector('.nav').hidden=on;$('idx').textContent=on?'カードへ':'一覧';if(on)renderIndex()}
$('idx').onclick=()=>toggleIx(!ixOn);
$('index').onclick=e=>{const li=e.target.closest('li');if(!li)return;const x=CARDS[+li.dataset.n];$('cat').value='すべて';$('mode').value='all';list=CARDS.slice();i=list.indexOf(x);flip=false;toggleIx(false);show()};
function ykey(k){const m=String(k).match(/^([RH])(\d+)(春|秋)/);return m?((m[1]==='R'?2018:1988)+ +m[2])*2+(m[3]==='秋'?1:0):0}
function renderToc(){const g={};exs.forEach(e=>{(g[e.dataset.k]=g[e.dataset.k]||[]).push(e)});
const ks=Object.keys(g).sort((a,b)=>ykey(b)-ykey(a));
$('toc').innerHTML=ks.length?ks.map(k=>'<h2>'+esc(k)+'（'+g[k].length+'問）</h2><ul>'+g[k].sort((a,b)=>a.dataset.q-b.dataset.q).map(e=>'<li tabindex="0" data-id="'+esc(e.id)+'"><span>問'+esc(e.dataset.q)+'　'+esc(e.dataset.t)+'</span><span class="sub" style="margin:0">→</span></li>').join('')+'</ul>').join(''):'<p class="sub">まだ解説なし</p>'}
$('toc').onclick=e=>{const li=e.target.closest('li');if(li)location.hash=li.dataset.id};
$('toc').onkeydown=e=>{const li=e.target.closest('li');if(li&&e.key==='Enter')location.hash=li.dataset.id};
$('back').onclick=()=>{location.hash='notes'};
let lastNotes='notes';
$('tabEx').onclick=()=>{if(view==='cards')location.hash=lastNotes};
$('tabCards').onclick=()=>{location.hash='cards'};
function curSec(){return exs.find(e=>!e.hidden)}
function narrow(){return !(window.matchMedia&&matchMedia('(min-width:1100px)').matches)}
function syncReopen(){const s=curSec(),p=s&&s.querySelector('.expanel');$('reopen').hidden=!(view==='notes'&&s&&s.dataset.done&&narrow()&&!p.classList.contains('open'))}
function answer(sec,c){sec.dataset.sel=c;const p=sec.querySelector('.expanel'),a=p.dataset.a;
sec.querySelectorAll('[data-c]').forEach(el=>{el.classList.remove('ok','ng');if(el.dataset.c===a)el.classList.add('ok');else if(el.dataset.c===c)el.classList.add('ng')});
const r=p.querySelector('.res');r.textContent=c===a?'○ 正解（'+a+'）':'× 不正解（あなた：'+c+'／正解：'+a+'）';r.className='res '+(c===a?'okc':'ngc');
p.querySelector('.ph').hidden=true;p.querySelector('.pbody').hidden=false;sec.dataset.done=1;p.classList.add('open');if(narrow())p.scrollTop=0;syncReopen()}
$('exView').addEventListener('click',e=>{const sec=e.target.closest('section.ex');if(!sec)return;
const ch=e.target.closest('.q [data-c],.pq [data-c]');if(ch){if(sec.dataset.sel===ch.dataset.c){resetSec(sec);syncReopen()}else answer(sec,ch.dataset.c);return}
if(e.target.closest('.pclose')){sec.querySelector('.expanel').classList.remove('open');syncReopen();return}
if(e.target.closest('.retry')){const p=sec.querySelector('.expanel');sec.querySelectorAll('[data-c]').forEach(el=>el.classList.remove('ok','ng'));p.querySelector('.ph').hidden=false;p.querySelector('.pbody').hidden=true;p.classList.remove('open');delete sec.dataset.done;syncReopen();sec.querySelector('.q').scrollIntoView({block:'center'})}});
$('reopen').onclick=()=>{const s=curSec();if(s){s.querySelector('.expanel').classList.add('open');syncReopen()}};
addEventListener('resize',syncReopen);
function order(){return exs.slice().sort((a,b)=>ykey(b.dataset.k)-ykey(a.dataset.k)||a.dataset.q-b.dataset.q)}
function syncNav(){const s=curSec(),o=order(),i=s?o.indexOf(s):-1;
document.querySelectorAll('.prevQ').forEach(b=>{b.hidden=!(s&&i>0);if(i>0)b.dataset.to=o[i-1].id});
document.querySelectorAll('.nextQ').forEach(b=>{b.hidden=!(s&&i<o.length-1);if(i>=0&&i<o.length-1)b.dataset.to=o[i+1].id});
document.querySelector('.exbot').hidden=!s}
document.querySelectorAll('.prevQ,.nextQ').forEach(b=>b.onclick=()=>{if(b.dataset.to)location.hash=b.dataset.to});
function resetSec(sec){sec.querySelectorAll('[data-c]').forEach(el=>el.classList.remove('ok','ng'));const p=sec.querySelector('.expanel');if(p){const ph=p.querySelector('.ph'),pb=p.querySelector('.pbody');if(ph)ph.hidden=false;if(pb)pb.hidden=true;p.classList.remove('open')}delete sec.dataset.done;delete sec.dataset.sel}
function route(){const h=location.hash.slice(1);view=h==='cards'?'cards':'notes';if(view==='notes')lastNotes=h||'notes';
$('cardView').hidden=view!=='cards';$('exView').hidden=view==='cards';
$('tabEx').setAttribute('aria-current',view==='notes');$('tabCards').setAttribute('aria-current',view==='cards');
const open=view==='notes'&&exs.some(e=>e.id===h)?h:null;
exs.forEach(e=>{e.hidden=e.id!==open;const p=e.querySelector('.expanel');if(p)p.classList.remove('open');if(e.id!==open)resetSec(e)});$('toc').hidden=!!open;$('back').hidden=!open;window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0));syncReopen();syncNav()}
window.addEventListener('hashchange',route);
renderToc();build();route();
}
