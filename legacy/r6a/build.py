import json,re,sys,unicodedata
from html import escape as E
sys.path.insert(0,'/home/claude/scmemo/r6a')
from terms import T
from probs import P
KEY="R6秋";IDP="r6a";EXAM="令和6年秋期"
COL={"b":"var(--blue)","r":"var(--red)"}

def tw(s,fs=13):
    return sum(fs*0.55 if ord(c)<128 else fs for c in s)

def wrap(s,maxw,fs=13):
    out=[];cur=""
    for c in s:
        if tw(cur+c,fs)>maxw and cur: out.append(cur);cur=c
        else: cur+=c
    if cur: out.append(cur)
    return out

def marker(mid):
    return f'<defs><marker id="{mid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.6"/></marker></defs>'

def seq(fid,actors,msgs):
    n=len(actors);W=640
    xs=[W*(i+0.5)/n for i in range(n)]
    bw=min(190,W/n-20);H=70+len(msgs)*56+20
    s=[f'<svg viewBox="0 0 {W} {H}" width="100%" role="img" aria-label="{E("、".join(m[2] for m in msgs))}" style="max-width:640px;display:block">',marker(fid)]
    for x,a in zip(xs,actors):
        s.append(f'<rect x="{x-bw/2:.0f}" y="10" width="{bw:.0f}" height="40" rx="6" fill="var(--soft)" stroke="var(--bd)"/><text x="{x:.0f}" y="35" text-anchor="middle" font-size="14" fill="var(--ink)">{E(a)}</text>')
        s.append(f'<line x1="{x:.0f}" y1="50" x2="{x:.0f}" y2="{H-10}" stroke="var(--bd)" stroke-dasharray="4 4"/>')
    y=84
    for a,b,lab,c in msgs:
        col=COL.get(c,"var(--blue)")
        if a==b:
            lines=wrap(lab,240)
            cx=min(max(xs[a],130),W-130)
            for k,l in enumerate(lines):
                s.append(f'<text x="{cx:.0f}" y="{y+6+k*16}" text-anchor="middle" font-size="12" fill="{col}">{E(l)}</text>')
        else:
            x1,x2=xs[a],xs[b];cx=(x1+x2)/2
            w=tw(lab);cx=min(max(cx,w/2+6),W-w/2-6)
            s.append(f'<text x="{cx:.0f}" y="{y}" text-anchor="middle" font-size="13" fill="var(--ink)">{E(lab)}</text>')
            d=1 if x2>x1 else -1
            s.append(f'<line x1="{x1+2*d:.0f}" y1="{y+12}" x2="{x2-4*d:.0f}" y2="{y+12}" stroke="{col}" stroke-width="2.2" marker-end="url(#{fid})"/>')
        y+=56
    s.append('</svg>');return "".join(s)

def flow(fid,rows,arrows=True):
    W=640;gap=40;bh=56;rg=50
    H=10+len(rows)*(bh+rg)-rg+10
    s=[f'<svg viewBox="0 0 {W} {H}" width="100%" role="img" aria-label="{E(" → ".join(" ".join(x if isinstance(x,str) else " ".join(x) for x in r) for r in rows))}" style="max-width:640px;display:block">',marker(fid)]
    geo=[]
    for ri,row in enumerate(rows):
        n=len(row);bw=(W-20-gap*(n-1))/n;y=10+ri*(bh+rg);g=[]
        for ci,b in enumerate(row):
            x=10+ci*(bw+gap)
            if b in ("",None): g.append(None);continue
            title,sub=(b,None) if isinstance(b,str) else b
            g.append((x,y,bw))
            s.append(f'<rect x="{x:.0f}" y="{y}" width="{bw:.0f}" height="{bh}" rx="6" fill="var(--soft)" stroke="var(--bd)"/>')
            lines=wrap(title,bw-16,14)
            if sub: lines=lines[:1]
            ty=y+bh/2+5-(len(lines)-1)*9-(8 if sub else 0)
            for k,l in enumerate(lines[:2]):
                s.append(f'<text x="{x+bw/2:.0f}" y="{ty+k*18:.0f}" text-anchor="middle" font-size="14" fill="var(--ink)">{E(l)}</text>')
            if sub:
                s.append(f'<text x="{x+bw/2:.0f}" y="{y+bh/2+16:.0f}" text-anchor="middle" font-size="12" fill="var(--mu)">{E(sub)}</text>')
        geo.append(g)
        if arrows:
            prev=None
            for gg in g:
                if gg and prev:
                    s.append(f'<line x1="{prev[0]+prev[2]+2:.0f}" y1="{y+bh/2}" x2="{gg[0]-4:.0f}" y2="{y+bh/2}" stroke="var(--blue)" stroke-width="2" marker-end="url(#{fid})"/>')
                if gg: prev=gg
    if arrows:
        for ri in range(len(geo)-1):
            a,b=geo[ri],geo[ri+1]
            pairs=[(x,y) for x,y in zip(a,b) if x and y] if len(a)==len(b) else [(next(x for x in a if x),y) for y in b if y]
            for u,v in pairs:
                ux=u[0]+u[2]/2 if len(a)==len(b) else W/2
                if len([x for x in a if x])==1 and len(a)!=len(b): ux=a[[i for i,x in enumerate(a) if x][0]][0]+a[[i for i,x in enumerate(a) if x][0]][2]/2
                s.append(f'<line x1="{ux:.0f}" y1="{u[1]+bh+2}" x2="{v[0]+v[2]/2:.0f}" y2="{v[1]-4}" stroke="var(--blue)" stroke-width="2" marker-end="url(#{fid})"/>')
    s.append('</svg>');return "".join(s)

def grid(head,rows):
    th="".join(f'<th style="border:1px solid var(--bd);padding:6px 8px;background:var(--soft);text-align:left">{E(h)}</th>' for h in head)
    tr="".join("<tr>"+"".join(f'<td style="border:1px solid var(--bd);padding:6px 8px{";font-weight:600" if j==0 else ""}">{E(c)}</td>' for j,c in enumerate(r))+"</tr>" for r in rows)
    return f'<div style="overflow-x:auto"><table style="border-collapse:collapse;font-size:14px;min-width:100%"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'

def li(items):
    o=[]
    for it in items:
        if isinstance(it,tuple): o.append(f'<li>{E(it[0])}{li(it[1])}</li>')
        else: o.append(f'<li>{E(it)}</li>')
    return "<ul>"+"".join(o)+"</ul>"

def term_li(k):
    x=T[k];items=[x["r"]]+x["m"]+["試験："+q for q in x["p"]]
    return (k,items)

ROW={3:True,5:True,17:True,22:True}
def section(pr):
    n=pr["n"];sid=f"ex-{IDP}-{n}";fid=f"{IDP}{n}-a"
    h=[f'<section class="ex" id="{sid}" data-k="{KEY}" data-q="{n}" data-t="{E(pr["t"])}" hidden>']
    h.append(f'<div class="src">情報処理安全確保支援士 {EXAM} 午前Ⅱ 問{n}</div><h1>{E(pr["h1"])}</h1>')
    h.append(f'<div class="ans"><b>正解：{pr["a"]}</b>{li(pr["ans"])}</div>')
    if "table" in pr:
        hd,rows=pr["table"]
        tb='<table style="border-collapse:collapse;margin-top:8px;font-size:14px">'+"<tr>"+"".join(f'<th style="border:1px solid var(--bd);padding:4px 8px">{E(c)}</th>' for c in hd)+"</tr>"+"".join("<tr>"+"".join(f'<td style="border:1px solid var(--bd);padding:4px 8px">{E(c)}</td>' for c in r)+"</tr>" for r in rows)+"</table>"
        h.append(f'<div class="q">{E(pr["q"])}<div style="overflow-x:auto">{tb}</div></div>')
    else:
        h.append(f'<div class="q">{E(pr["q"])}<ol>'+"".join(f'<li>{"アイウエ"[i]}　{E(c)}</li>' for i,c in enumerate(pr["ch"]))+'</ol></div>')
    h.append('<h2>問題の要点</h2>'+li(pr["pts"]))
    h.append('<h2>用語の解説（基礎から順に）</h2>')
    for gname,keys in pr["g"]:
        h.append(f'<h3>{E(gname)}</h3>'+li([term_li(k) for k in keys]))
    f=pr["fig"]
    h.append('<h2>図</h2>')
    if f[0]=="seq": h.append(seq(fid,f[1],f[2]))
    elif f[0]=="grid": h.append(grid(f[1],f[2]))
    else:
        rows=f[1]
        if n in ROW: rows=[[tuple(r) if len(r)==2 else r[0] for r in rows]]
        h.append(flow(fid,rows,arrows=n not in (18,22)))
    h.append(f'<h2>正解（{pr["a"]}）の理由</h2>'+li(pr["why"]))
    h.append('<h2>他の選択肢が違う理由</h2>'+li([(f"{k}",v) for k,v in sorted(pr["oth"].items(),key=lambda kv:"アイウエ".index(kv[0]))]))
    h.append('<h2>覚えどころ</h2>'+li(pr["memo"]))
    h.append('</section>\n');return "".join(h)

def norm(s): return re.sub(r'[\s・\-/_]','',unicodedata.normalize('NFKC',s).lower())

src=open('/home/claude/scmemo/note.html',encoding='utf-8').read()
# check keys
miss=[k for pr in P for _,ks in pr["g"] for k in ks if k not in T]
assert not miss,miss
cards_block=re.search(r'const CARDS=\[\n(.*?)// __CARDS_END__',src,re.S).group(1)
have={norm(json.loads(l.rstrip(',').replace('<\\/','</'))["t"]) for l in cards_block.splitlines() if l.strip()}
new=[];skipped=[]
for pr in P:
    for _,ks in pr["g"]:
        for k in ks:
            if norm(k) in have:
                if k not in skipped and not any(c["t"]==k for c in new): skipped.append(k)
                continue
            have.add(norm(k));c=dict(T[k]);c["s"]=f"{KEY} 問{pr['n']}";new.append(c)
lines="".join(json.dumps(c,ensure_ascii=False).replace("</","<\\/")+",\n" for c in new)
secs="".join(section(pr) for pr in P)
assert src.count("<!-- __EXPL_END__ -->")==1 and src.count("// __CARDS_END__")==1
out=src.replace("<!-- __EXPL_END__ -->",secs+"<!-- __EXPL_END__ -->").replace("// __CARDS_END__",lines+"// __CARDS_END__")
open('/home/claude/scmemo/note_r6a.html','w',encoding='utf-8').write(out)
json.dump({"new":[c["t"] for c in new],"skipped":skipped},open('/home/claude/scmemo/r6a/report.json','w',encoding='utf-8'),ensure_ascii=False)
print(len(new),"new;",len(skipped),"skipped:",skipped,";size",len(out))
