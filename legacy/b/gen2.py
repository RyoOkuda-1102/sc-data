import sys,json,re,importlib
sys.path.insert(0,'.')
from html import escape as E
N='/home/claude/scmemo/note_all.html'
MODS=[m for m in sys.argv[1:]]
def li(xs): return '<ul>'+''.join(f'<li>{E(x)}</li>' for x in xs)+'</ul>'
DEFNOTE='配点はIPA非公表のため推定（合計50点）'
def section(M):
    total=sum(it[3] for g in M.Q for it in g[2])
    note=getattr(M,'PTNOTE',DEFNOTE)
    h=[f'<section class="bq" id="{M.ID}" hidden><div class="bhd"><button class="bback">← 一覧</button><div class="bht">',
       f'<h1 class="bh1">{E(M.SRC.replace("情報処理安全確保支援士","").strip())}</h1></div><span class="bnav"><button class="bprev" disabled>← 前<span class="lg">の問題</span></button><button class="bnext" disabled>次<span class="lg">の問題</span> →</button></span></div>',
       '<div class="bgrid"><div class="bbody">',(exphtml(M) if hasattr(M,'EXP') else M.body()),'</div>',
       f'<aside class="bpanel" data-total="{total}"><div class="bhead" role="button" tabindex="0"><b>設問と解答欄</b><span class="bprog"></span><span class="barrow" aria-hidden="true"></span></div><div class="bcont">',
       f'<div class="bsum" hidden><div class="bscore"></div><div class="bnote">{E(note)}</div>'
       f'<h3>出題趣旨（要約）</h3>{li(M.SHUSHI)}<div class="bcm">{E(M.OVERALL)}</div><button class="bretry">もう一度解く</button></div>']
    for gh,prompt,items in M.Q:
        top=gh.startswith('設問')
        h.append(f'<div class="bg{" btop" if top else ""}"><div class="bgh"><b>{gh}</b>　{prompt}</div>')
        for k,lab,typ,pts,acc,model,expl,cm in items:
            if typ.startswith('sel'):
                opts=typ.split(':',1)[1].split(',') if ':' in typ else ['できる','できない']
                inp='<select class="bin"><option value="">-</option>'+''.join(f'<option>{E(o)}</option>' for o in opts)+'</select>'
            elif typ=='short':
                inp='<input class="bin" type="text" autocomplete="off" spellcheck="false">'
            else:
                inp='<textarea class="bin" rows="3" spellcheck="false"></textarea>'
            h.append(f'<div class="bi" data-k="{E(k)}" data-pts="{pts}" data-acc="{E(json.dumps(acc,ensure_ascii=False))}">'
                     f'<label class="blab"><span class="bkey">{E(lab)}</span>{inp}</label>'
                     f'<div class="bres" hidden><div class="brow"><span class="btag">あなた</span><span class="byou"></span></div>'
                     f'<div class="brow"><span class="btag ok">解答例</span><span class="bmodel">{E(model)}</span></div>'
                     f'<label class="bchk"><input type="checkbox" class="bok"> 要点を満たした（{pts}点）</label>'+
                     (f'<button class="bgo" data-k="{E(k)}">解説を見る →</button>' if hasattr(M,'EXP') else f'<div class="bex"><b>解説</b>{li(expl)}</div>'+(f'<div class="bcm">{E(cm)}</div>' if cm else ''))+'</div></div>')
        h.append('</div>')
    h.append('<button class="bgrade">採点＋解説を見る</button></div></aside></div></section>\n')
    return ''.join(h)

def exphtml(M):
    lab={};top=''
    for gh,pr,items in M.Q:
        if gh.startswith('設問'): top=gh
        for it in items:
            l=it[1]
            if l.startswith('設問'): pass
            elif gh.startswith('('): l=top+gh+('' if it[1]==gh else ' '+it[1])
            else: l=top+' '+l
            lab[it[0]]=(l,it[5])
    o=['<div class="btabs" hidden><button class="btab on" data-v="q">問題文</button><button class="btab" data-v="e">解説</button></div>',
       '<div class="btxt">',M.body(),'</div><div class="bexp" hidden>',
       '<div class="xintro">'+''.join(f'<p>{t}</p>' for t in M.EXP_INTRO)+'</div>']
    for title,keys,kh in M.EXP_GROUPS:
        o.append(f'<section class="xg"><h3>{title}</h3>')
        for k in keys:
            x=M.EXP[k];l,model=lab[k]
            o.append(f'<div class="xi" id="{M.ID}-x-{E(k)}"><div class="xh"><span class="xk">{E(l)}</span><span class="xm">解答例：{E(model)}</span></div>')
            for nm,cls in [("根拠","xr"),("考え方","xt"),("外せない要素","xe"),("よくある誤答","xw")]:
                key={"外せない要素":"要素","よくある誤答":"誤答"}.get(nm,nm)
                v=x.get(key)
                if v: o.append(f'<div class="xs {cls}"><b>{nm}</b><ul>'+''.join(f'<li>{t}</li>' for t in v)+'</ul></div>')
            if x.get("用語"): o.append('<div class="xs xy"><b>用語</b><dl>'+''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a,b in x["用語"])+'</dl></div>')
            o.append('</div>')
        o.append('<div class="xk2"><b>講評（要約）</b><ul>'+''.join(f'<li>{t}</li>' for t in kh)+'</ul></div></section>')
    o.append('</div>')
    return ''.join(o)
EXORD=["R7秋","R7春","R6秋","R6春","R5秋"]
def toc(ms):
    g={}
    for m in ms: g.setdefault(getattr(m,'EXAM','R7秋'),[]).append(m)
    out=['<div id="btoc" class="toc">']
    for ex in [e for e in EXORD if e in g]:
        lst=sorted(g[ex],key=lambda m:getattr(m,'NO',1))
        out.append(f'<details data-k="b{ex}" open><summary>{ex}（{len(lst)}問）</summary><ul>'+''.join(f'<li tabindex="0" data-id="{m.ID}"><span>問{getattr(m,"NO",1)}　{E(m.TITLE)}</span><span class="sub" style="margin:0">→</span></li>' for m in lst)+'</ul></details>')
    out.append('</div>');return ''.join(out)
XCSS='<style id="bx">.bbody .stp{margin:4px 0;padding-left:4.2em;text-indent:-4.2em}.bbody .stp b{font-weight:600}.bbody ol.rl{list-style:none;padding-left:1em;margin:4px 0}.bbody ol.rl li{padding-left:3em;text-indent:-3em}.opts{margin:6px 0 0 1em;line-height:1.8}.opts span{display:inline-block;white-space:nowrap;margin-right:1.2em}.bbody pre.fig{white-space:pre-wrap;word-break:break-all}.btabs{position:sticky;top:-12px;margin-top:-12px;padding-top:12px!important;z-index:2;background:var(--bg);display:flex;gap:6px;padding:6px 0 8px;border-bottom:1px solid var(--bd);margin-bottom:10px}.btab{border:1px solid var(--bd);background:var(--bg);border-radius:999px;padding:4px 16px;font-size:14px;cursor:pointer}.btab.on{background:var(--ac);color:#fff;border-color:var(--ac)}.xintro{background:var(--soft);border-radius:10px;padding:10px 14px;margin-bottom:14px}.xintro p{margin:4px 0}.xg h3{margin:22px 0 8px;font-size:17px;border-left:5px solid var(--ac);padding-left:8px}.xi{border:1px solid var(--bd);border-radius:10px;padding:10px 14px;margin:10px 0;scroll-margin-top:60px}.xh{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;margin-bottom:6px}.xk{font-weight:700;background:var(--ac);color:#fff;border-radius:6px;padding:1px 8px}.xm{font-weight:600}.xs{margin:6px 0}.xs>b{display:inline-block;font-size:12px;border-radius:4px;padding:0 6px;background:var(--soft)}.xs ul{margin:2px 0 0;padding-left:1.3em}.xs li{margin:2px 0}.xw>b{background:var(--ngbg)}.xe>b{background:var(--okbg)}.xs dl{margin:4px 0 0}.xs dt{font-weight:600}.xs dd{margin:0 0 4px 1em}.xk2{background:var(--soft);border-radius:10px;padding:8px 14px;margin:10px 0 0}.xk2 ul{margin:4px 0 0;padding-left:1.3em}.flash{outline:3px solid var(--ac);outline-offset:2px}.bht{flex:1 1 auto;min-width:0}.bnav{flex:0 0 auto;display:flex;gap:6px;margin-left:auto}.bnav button{min-height:36px;padding:4px 10px;white-space:nowrap}.bnav button:disabled,.qnav button:disabled{opacity:.35;cursor:default}@media (max-width:600px){.bnav .lg{display:none}.bhd{gap:8px}.bhd .bh1{font-size:15px}.bnav button,.bback{padding:4px 8px}}.bgo{margin-top:6px;border:1px solid var(--ac);color:var(--ac);background:var(--bg);border-radius:8px;padding:4px 12px;cursor:pointer;font-size:13px}</style>'
ms=[importlib.import_module(m) for m in MODS]
s=open(N,encoding='utf-8').read()
a=s.index('<div id="bView" hidden>');b=s.index('<div id="cardView" hidden>')
s=s[:a]+'<div id="bView" hidden>'+toc(ms)+''.join(section(m) for m in ms)+'</div>\n'+s[b:]
s=re.sub(r'<style id="bx">.*?</style>','',s,flags=re.S);s=s.replace('<div id="bView" hidden>',XCSS+'<div id="bView" hidden>',1)
open(N,'w',encoding='utf-8').write(s);print('ok',len(ms),len(s))
