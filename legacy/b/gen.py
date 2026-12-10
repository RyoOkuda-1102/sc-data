import sys,json,re,importlib
sys.path.insert(0,'/home/claude/scmemo/b')
from html import escape as E
N='/home/claude/scmemo/note_all.html'
M=importlib.import_module('r7a1')

def li(xs): return '<ul>'+''.join(f'<li>{E(x)}</li>' for x in xs)+'</ul>'
def section(M):
    total=sum(it[3] for g in M.Q for it in g[2])
    h=[f'<section class="bq" id="{M.ID}" hidden><div class="bhd"><button class="bback">← 一覧</button><div class="bht">',
       f'<div class="src">{E(M.SRC)}</div><h1 class="bh1">{E(M.TITLE)}</h1></div></div>',
       '<div class="bgrid"><div class="bbody">',M.body(),'</div>',
       f'<aside class="bpanel" data-total="{total}"><div class="bhead" role="button" tabindex="0"><b>設問と解答欄</b><span class="bprog"></span><span class="barrow" aria-hidden="true"></span></div><div class="bcont">',
       f'<div class="bsum" hidden><div class="bscore"></div><div class="bnote">配点は資格学校が公開した目安。IPAは設問ごとの配点を公表していない</div>'
       f'<h3>出題趣旨（要約）</h3>{li(M.SHUSHI)}<div class="bcm">{E(M.OVERALL)}</div><button class="bretry">もう一度解く</button></div>']
    for gh,prompt,items in M.Q:
        top=gh.startswith('設問')
        h.append(f'<div class="bg{" btop" if top else ""}"><div class="bgh"><b>{gh}</b>　{prompt}</div>')
        for k,lab,typ,pts,acc,model,expl,cm in items:
            if typ=='sel':
                inp=f'<select class="bin"><option value="">-</option><option>できる</option><option>できない</option></select>'
            elif typ=='short':
                inp='<input class="bin" type="text" autocomplete="off" spellcheck="false">'
            else:
                inp='<textarea class="bin" rows="3" spellcheck="false"></textarea>'
            h.append(f'<div class="bi" data-k="{k}" data-pts="{pts}" data-acc="{E(json.dumps(acc,ensure_ascii=False))}">'
                     f'<label class="blab"><span class="bkey">{E(lab)}</span>{inp}</label>'
                     f'<div class="bres" hidden><div class="brow"><span class="btag">あなた</span><span class="byou"></span></div>'
                     f'<div class="brow"><span class="btag ok">解答例</span><span class="bmodel">{E(model)}</span></div>'
                     f'<label class="bchk"><input type="checkbox" class="bok"> 要点を満たした（{pts}点）</label>'
                     f'<div class="bex"><b>解説</b>{li(expl)}</div>'+(f'<div class="bcm">{E(cm)}</div>' if cm else '')+'</div></div>')
        h.append('</div>')
    h.append('<button class="bgrade">採点＋解説を見る</button></div></aside></div></section>\n')
    return ''.join(h)

CSS='''<style>
#bView .bbar{margin:8px 0}
.bh1{font-size:clamp(20px,3.4vw,28px);line-height:1.3;margin:4px 0 12px}
.bbody{font-size:16px;line-height:1.9}
.bbody p{margin:0 0 10px;text-indent:1em}
.bbody p.lead{text-indent:0;font-weight:600}
.bbody h3{font-size:16px;margin:22px 0 6px}
.bk{display:inline-block;min-width:3.2em;padding:0 .6em;margin:0 .2em;border:1.5px solid var(--ink);border-radius:3px;text-align:center;line-height:1.5;font-size:.9em;text-indent:0}
.bbody .ind{margin:2px 0 2px 1em}.bbody .ind2{margin:4px 0 2px 1.5em}
.pl{margin:6px 0 10px;padding-left:2.2em;text-indent:-2.2em}
.cap{text-align:center;font-size:14px;margin:4px 0 18px}
.note{font-size:13px;margin-top:2px}
.tw{overflow-x:auto}
.bt{border-collapse:collapse;width:100%;font-size:14px;line-height:1.6}
.bt th,.bt td{border:1px solid var(--ink);padding:6px 8px;vertical-align:top;text-align:left}
.bt th{text-align:center;font-weight:500}
.bt td.nm{width:6.5em}
.bt .tl{margin:2px 0;padding-left:1.4em}
pre.fig{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:13px;line-height:1.6;border:1px solid var(--ink);padding:10px 12px;overflow-x:auto;white-space:pre;margin:12px 0 2px}
.fbox{border:1px solid var(--ink);padding:8px 12px;margin-top:12px}
.f4{margin:0;padding-left:1.6em}.f4 li{margin:4px 0}.f4 li.nonum{list-style:none}
.bpanel{background:var(--bg)}
.bhead{display:flex;align-items:center;gap:10px;cursor:pointer;padding:6px 2px}
.bhead b{font-size:16px;color:var(--ac)}
.bprog{color:var(--mu);font-size:13px}
.bg{margin:0 0 10px}
.bg.btop{border-top:1px solid var(--bd);padding-top:10px;margin-top:6px}
.bgh{font-size:14px;line-height:1.7;margin-bottom:6px}
.bgh .bk{font-size:.85em}
.bi{background:var(--qbg);border:1px solid var(--qbd);border-left:5px solid var(--ac);border-radius:8px;padding:8px 10px;margin:6px 0}
.blab{display:flex;gap:8px;align-items:flex-start}
.bkey{flex:0 0 auto;min-width:2.4em;font-weight:600;padding-top:6px}
.bin{flex:1;width:100%;font:inherit;font-size:16px;padding:6px 8px;border:1px solid var(--bd);border-radius:6px;background:var(--bg);color:var(--ink)}
textarea.bin{resize:vertical}
.bres{margin-top:8px;font-size:14px}
.brow{display:flex;gap:8px;margin:3px 0;word-break:break-all}
.btag{flex:0 0 auto;font-size:12px;border:1px solid var(--bd);border-radius:4px;padding:0 6px;height:1.7em;line-height:1.6;color:var(--mu)}
.btag.ok{color:var(--grn);border-color:var(--grn)}
.bchk{display:flex;align-items:center;gap:6px;margin:6px 0;font-weight:600}
.bchk input{width:20px;height:20px}
.bi.got{border-left-color:var(--grn)}.bi.miss{border-left-color:var(--red)}
.bex ul{margin:2px 0;padding-left:1.3em}
.bcm{font-size:13px;color:var(--mu);border-left:3px solid var(--bd);padding-left:8px;margin:6px 0}
.bgrade{width:100%;margin:8px 0 4px;background:var(--ac);color:#fff;border:0;font-weight:600}
.bsum{border:1px solid var(--bd);border-radius:8px;padding:10px 12px;margin:6px 0 12px}
.bsum h3{font-size:14px;margin:10px 0 2px}.bsum ul{margin:2px 0;padding-left:1.3em;font-size:14px}
.bscore{font-size:22px;font-weight:600;color:var(--ac)}
.bnote{font-size:12px;color:var(--mu)}
.bretry{margin-top:8px}
.bpanel.graded .bgrade{display:none}
@media (min-width:1100px){
.bgrid{display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:32px;align-items:start}
.bpanel{position:sticky;top:64px;max-height:calc(100vh - 76px);overflow:auto;padding:0 4px 16px}
.bhead{cursor:default}.barrow{display:none}
}
@media (max-width:1099px){
.bpanel{position:fixed;left:0;right:0;bottom:0;z-index:5;border-top:1px solid var(--bd);border-radius:14px 14px 0 0;box-shadow:0 -8px 24px rgba(0,0,0,.25);padding:6px 14px 10px}
.bpanel:not(.open) .bcont{display:none}
.bpanel.open .bcont{max-height:72vh;overflow:auto}
.barrow::before{content:"▲ 開く";font-size:13px;color:var(--mu)}.bpanel.open .barrow::before{content:"▼ 閉じる"}
.barrow{margin-left:auto}
}
.bhd{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--bd);background:var(--bg)}
.bht{min-width:0}.bht .src{font-size:12px;line-height:1.4}
.bhd .bh1{font-size:18px;line-height:1.35;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bback{flex:0 0 auto;min-height:36px;padding:4px 10px}
body.bopen main{padding-top:0;padding-bottom:0}
body.bopen section.bq{display:flex;flex-direction:column;height:calc(100dvh - var(--tabh,57px))}
body.bopen .bgrid{flex:1;min-height:0}
body.bopen .bbody{overflow:auto;padding:12px 4px 24px}
@media (min-width:1100px){
body.bopen .bgrid{display:grid;grid-template-rows:100%}
body.bopen .bbody{height:100%}
body.bopen .bpanel{position:static;height:100%;max-height:none;overflow:auto;padding-top:12px}
}
@media (max-width:1099px){
body.bopen .bbody{height:100%}
}
</style>'''

JS=r'''
const bqs=[...document.querySelectorAll('section.bq')];let lastB='b';
const BKEY='sc-b-ans';let bStore={};try{bStore=JSON.parse(localStorage.getItem(BKEY)||'{}')}catch(e){}
function bSave(){try{localStorage.setItem(BKEY,JSON.stringify(bStore))}catch(e){}}
function bNorm(s){return String(s||'').normalize('NFKC').replace(/[“”″]/g,'"').replace(/[‘’]/g,"'").replace(/[\s。．.、，,]/g,'').toLowerCase()}
function bProg(sec){const its=[...sec.querySelectorAll('.bi')],n=its.filter(i=>i.querySelector('.bin').value.trim()).length;sec.querySelector('.bprog').textContent=n+'／'+its.length+'問 記入'}
function bScore(sec){const p=sec.querySelector('.bpanel');let s=0;sec.querySelectorAll('.bi').forEach(i=>{const c=i.querySelector('.bok').checked;i.classList.toggle('got',c);i.classList.toggle('miss',!c);if(c)s+= +i.dataset.pts});sec.querySelector('.bscore').textContent='自己採点　'+s+'／'+p.dataset.total+'点'}
function bLoad(sec){const st=bStore[sec.id]||{};sec.querySelectorAll('.bi').forEach(i=>{i.querySelector('.bin').value=st[i.dataset.k]||''});bProg(sec)}
function bReset(sec){const p=sec.querySelector('.bpanel');p.classList.remove('graded','open');sec.querySelector('.bsum').hidden=true;sec.querySelectorAll('.bi').forEach(i=>{i.classList.remove('got','miss');i.querySelector('.bres').hidden=true;i.querySelector('.bok').checked=false;i.querySelector('.bin').disabled=false})}
function bGrade(sec){const p=sec.querySelector('.bpanel');sec.querySelectorAll('.bi').forEach(i=>{const v=i.querySelector('.bin').value,acc=JSON.parse(i.dataset.acc);i.querySelector('.byou').textContent=v.trim()||'（未記入）';i.querySelector('.bok').checked=!!v.trim()&&acc.some(a=>bNorm(a)===bNorm(v));i.querySelector('.bres').hidden=false;i.querySelector('.bin').disabled=true});sec.querySelector('.bsum').hidden=false;p.classList.add('graded','open');bScore(sec);(narrow()?p.querySelector('.bcont'):p).scrollTop=0;bPad()}
function bPad(){document.documentElement.style.setProperty('--tabh',document.querySelector('.tabs').offsetHeight+'px');const s=bqs.find(e=>!e.hidden);if(view!=='b')return;document.body.style.paddingBottom='';if(s){s.querySelector('.bbody').style.paddingBottom=narrow()?(s.querySelector('.bpanel').offsetHeight+16)+'px':''}}
$('bView').addEventListener('input',e=>{const sec=e.target.closest('section.bq'),i=e.target.closest('.bi');if(!sec||!i||!e.target.classList.contains('bin'))return;(bStore[sec.id]=bStore[sec.id]||{})[i.dataset.k]=e.target.value;bSave();bProg(sec)});
$('bView').addEventListener('change',e=>{const sec=e.target.closest('section.bq');if(sec&&e.target.classList.contains('bok'))bScore(sec)});
$('bView').addEventListener('click',e=>{const sec=e.target.closest('section.bq');const t=e.target;
if(t.closest('#btoc li')){location.hash=t.closest('li').dataset.id;return}
if(!sec)return;
if(t.closest('.bback')){location.hash='b';return}
if(t.closest('.bgrade')){bGrade(sec);return}
if(t.closest('.bretry')){bStore[sec.id]={};bSave();bReset(sec);bLoad(sec);bPad();sec.querySelector('.bpanel').scrollTop=0;return}
if(t.closest('.bhead')&&narrow()){sec.querySelector('.bpanel').classList.toggle('open');bPad()}});
$('bView').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('.bhead,#btoc li'))e.target.click()});
addEventListener('resize',()=>{if(view==='b')bPad()});
function bRoute(h){const open=view==='b'&&bqs.some(e=>e.id===h)?h:null;bqs.forEach(e=>{const was=!e.hidden;e.hidden=e.id!==open;if(e.id===open&&!was){bReset(e);bLoad(e)}});$('btoc').hidden=!!open;document.body.classList.toggle('bopen',!!open);if(open)open&&document.getElementById(open).querySelector('.bbody').scrollTo(0,0);if(view==='b')bPad()}
'''
def toc(ms):
    return '<div id="btoc" class="toc"><details data-k="bR7秋" open><summary>R7秋（'+str(len(ms))+'問）</summary><ul>'+''.join(f'<li tabindex="0" data-id="{m.ID}"><span>問1　{E(m.TITLE)}</span><span class="sub" style="margin:0">→</span></li>' for m in ms)+'</ul></details></div>'

s=open(N,encoding='utf-8').read()
assert 'id="bView"' not in s
s=s.replace('<nav class="tabs"><button id="tabEx">問題</button><button id="tabCards">暗記カード</button></nav>',
 '<nav class="tabs"><button id="tabEx">A-Ⅱ</button><button id="tabB">B</button><button id="tabCards">フラッシュカード</button></nav>',1)
s=s.replace('<div id="cardView" hidden>',CSS+'<div id="bView" hidden>'+toc([M])+section(M)+'</div>\n<div id="cardView" hidden>',1)
old_route=re.search(r"function route\(\)\{.*?window.addEventListener\('hashchange',route\);",s,re.S).group(0)
new_route=old_route.replace("view=h==='cards'?'cards':'notes';if(view==='notes')lastNotes=h||'notes';",
 "view=h==='cards'?'cards':(h==='b'||h.startsWith('b-'))?'b':'notes';if(view==='notes')lastNotes=h||'notes';if(view==='b')lastB=h;")
new_route=new_route.replace("$('cardView').hidden=view!=='cards';$('exView').hidden=view==='cards';",
 "$('cardView').hidden=view!=='cards';$('exView').hidden=view!=='notes';$('bView').hidden=view!=='b';")
new_route=new_route.replace("$('tabCards').setAttribute('aria-current',view==='cards');",
 "$('tabCards').setAttribute('aria-current',view==='cards');$('tabB').setAttribute('aria-current',view==='b');")
new_route=new_route.replace("syncReopen();syncNav()}","syncReopen();syncNav();bRoute(h)}")
assert new_route.count('bRoute(h)')==1 and "lastB=h" in new_route and "$('bView').hidden" in new_route and "tabB" in new_route
s=s.replace(old_route,JS+new_route,1)
a="$('tabEx').onclick=()=>{if(view==='cards')location.hash=lastNotes};"
assert a in s
s=s.replace(a,"$('tabEx').onclick=()=>{if(view!=='notes')location.hash=lastNotes};$('tabB').onclick=()=>{if(view!=='b')location.hash=lastB;else location.hash='b'};")
open(N,'w',encoding='utf-8').write(s)
print('ok',len(s))
