import sys,re
sys.path.insert(0,'/home/claude/scmemo/r6a')
import build as B
from html import escape as E
def section2(pr,KEY="R6秋",IDP="r6a",EXAM="令和6年秋期"):
    n=pr["n"];sid=f"ex-{IDP}-{n}";fid=f"{IDP}{n}-a";li=B.li
    h=[f'<section class="ex" id="{sid}" data-k="{KEY}" data-q="{n}" data-t="{E(pr["t"])}" hidden>']
    h.append(f'<div class="src">情報処理安全確保支援士 {EXAM} 午前Ⅱ 問{n}</div><h1>{E(pr["h1"])}</h1>')
    h.append('<div class="exgrid"><div class="exmain">')
    def chs(cls):
        if "table" in pr:
            hd,rows=pr["table"]
            return f'<div class="{cls}" style="overflow-x:auto"><table class="ctab">'+"<tr>"+"".join(f'<th>{E(c)}</th>' for c in hd)+"</tr>"+"".join(f'<tr data-c="{r[0]}">'+"".join(f'<td>{E(c)}</td>' for c in r)+"</tr>" for r in rows)+"</table></div>"
        if pr.get("chsvg"):
            return f'<ol class="{cls}">'+"".join(f'<li data-c="{"アイウエ"[i]}" style="display:flex;align-items:center;gap:12px">{"アイウエ"[i]}　{c}</li>' for i,c in enumerate(pr["chsvg"]))+'</ol>'
        return f'<ol class="{cls}">'+"".join(f'<li data-c="{"アイウエ"[i]}">{"アイウエ"[i]}　{E(c)}</li>' for i,c in enumerate(pr["ch"]))+'</ol>'
    h.append(f'<h2>問題</h2><div class="q">{E(pr["q"])}{pr.get("qextra","")}{chs("qc")}</div>')
    if False:
        hd,rows=pr["table"]
        tb='<table style="border-collapse:collapse;margin-top:8px;font-size:14px">'+"<tr>"+"".join(f'<th style="border:1px solid var(--bd);padding:4px 8px">{E(c)}</th>' for c in hd)+"</tr>"+"".join(f'<tr data-c="{r[0]}">'+"".join(f'<td style="border:1px solid var(--bd);padding:6px 8px">{E(c)}</td>' for c in r)+"</tr>" for r in rows)+"</table>"
        h.append(f'<h2>問題</h2><div class="q">{E(pr["q"])}<div style="overflow-x:auto">{tb}</div><div class="hint">選択肢を押すと正解と解説が出る</div></div>')
    h.append('<details class="hint"><summary>ヒント（問題の要点・用語の解説・図）</summary><h2>問題の要点</h2>'+li(pr["pts"]))
    h.append('<h2>用語の解説（基礎から順に）</h2>')
    META=("誤り","3つのA","その他")
    items=[]
    for g,ks in pr["g"]:
        for k in ks:
            nm,its=B.term_li(k)
            items.append((nm,([g] if not any(m in g for m in META) else [])+its))
    h.append(li(items))
    f=pr["fig"];h.append('<h2>図</h2>')
    if f[0]=="multi":
        for j,ff in enumerate(f[1]):
            h.append(B.seq(f"{fid}{j}",ff[1],ff[2]) if ff[0]=="seq" else B.grid(ff[1],ff[2]))
    elif f[0]=="seq": h.append(B.seq(fid,f[1],f[2]))
    elif f[0]=="grid": h.append(B.grid(f[1],f[2]))
    else:
        rows=f[1]
        if IDP=="r6a" and n in B.ROW: rows=[[tuple(r) if len(r)==2 else r[0] for r in rows]]
        h.append(B.flow(fid,rows,arrows=not(IDP=="r6a" and n in (18,22))))
    h.append(f'</details></div><aside class="expanel" data-a="{pr["a"]}"><div class="pq">'+f'<h2>選択肢</h2><div class="pframe">{chs("pc")}</div>'+'<div class="ph"></div></div><div class="pbody" hidden><div class="ptop"><div class="res"></div><button class="pclose" aria-label="閉じる">×</button></div>')
    h.append(li(pr["ans"]))
    h.append(f'<h2>正解（{pr["a"]}）の理由</h2>'+li(pr["why"]))
    h.append('<h2>他の選択肢が違う理由</h2>'+li([(k,v) for k,v in sorted(pr["oth"].items(),key=lambda kv:"アイウエ".index(kv[0]))]))
    h.append('<h2>覚えどころ</h2>'+li(pr["memo"]))
    h.append('<button class="retry">もう一度解く</button></div></aside></div></section>\n')
    return "".join(h)
