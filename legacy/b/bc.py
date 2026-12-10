from html import escape as E
BK=lambda x:f'<span class="bk">{x}</span>'
U=lambda x:f'<u>{x}</u>'
def svg(w,h,label,body,mid="bm"):
    return (f'<svg viewBox="0 0 {w} {h}" width="100%" role="img" aria-label="{E(label)}" style="max-width:{w}px;display:block;margin:auto">'
      f'<defs><marker id="{mid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="var(--ink)" stroke-width="1.5"/></marker></defs>'+"".join(body)+'</svg>')
def bx(x,y,w,h,lines,sz=12,fill="var(--soft)",dash=False):
    d=' stroke-dasharray="6 4"' if dash else ''
    o=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="var(--ink)"{d}/>'
    if isinstance(lines,str): lines=[lines]
    n=len(lines)
    for i,t in enumerate(lines): o+=f'<text x="{x+w/2}" y="{y+h/2+sz/2.6+(i-(n-1)/2)*(sz+3)}" text-anchor="middle" font-size="{sz}" fill="var(--ink)">{t}</text>'
    return o
def grp(x,y,w,h,t,dash=True,anc="start",sz=12):
    d=' stroke-dasharray="6 4"' if dash else ''
    tx=x+6 if anc=="start" else x+w-6
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="var(--ink)"{d}/><text x="{tx}" y="{y+sz+3}" text-anchor="{anc}" font-size="{sz}" fill="var(--ink)">{t}</text>'
def ell(cx,cy,rx,ry,t,sz=12):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="var(--soft)" stroke="var(--ink)"/><text x="{cx}" y="{cy+sz/2.6}" text-anchor="middle" font-size="{sz}" fill="var(--ink)">{t}</text>'
def pl(pts,arrow=None,dash=False):
    d=' stroke-dasharray="6 4"' if dash else ''
    a=f' marker-end="url(#{arrow})"' if arrow else ''
    return f'<polyline points="{pts}" fill="none" stroke="var(--ink)"{d}{a}/>'
def tx(x,y,t,sz=12,anc="middle",fill="var(--ink)"):
    return f'<text x="{x}" y="{y}" text-anchor="{anc}" font-size="{sz}" fill="{fill}">{t}</text>'
def dot(x,y,t,dx=-14,dy=4):
    return f'<circle cx="{x}" cy="{y}" r="4.5" fill="var(--ink)"/><text x="{x+dx}" y="{y+dy}" text-anchor="middle" font-size="11" fill="var(--red)">{t}</text>'
def ol(items,start=1,cap=None):
    o='<div class="fbox">'+"".join(f'<div class="stp">{i}.　{t}</div>' for i,t in enumerate(items,start))+'</div>'
    return o+(f'<div class="cap">{cap}</div>' if cap else '')
def bul(items,mk="・",cap=None):
    o='<div class="fbox">'+"".join(f'<div class="stp" style="padding-left:1.2em;text-indent:-1.2em">{mk}{t}</div>' for t in items)+'</div>'
    return o+(f'<div class="cap">{cap}</div>' if cap else '')
def talk(rows,w=5):
    return '<div class="talk">'+"".join(f'<div class="stp" style="padding-left:{w}em;text-indent:-{w}em">{a}：{b}</div>' for a,b in rows)+'</div>'
def tbl(head,rows,cap=None,nm=True,note=None):
    o=(f'<div class="cap">{cap}</div>' if cap else '')+'<div class="tw"><table class="bt"><tr>'+"".join(f'<th>{x}</th>' for x in head)+'</tr>'
    for r in rows:
        if isinstance(r,str): o+=f'<tr><td colspan="{len(head)}">{r}</td></tr>';continue
        o+='<tr>'+"".join(f'<td{" class=nm" if (i==0 and nm) else ""}>{c}</td>' for i,c in enumerate(r))+'</tr>'
    o+='</table></div>'
    return o+(f'<div class="note">{note}</div>' if note else '')
def note(t): return f'<div class="note">{t}</div>'
def cap(t): return f'<div class="cap">{t}</div>'
class Body:
    def __init__(s): s.h=[]
    def p(s,t): s.h.append(f'<p>{t}</p>')
    def h3(s,t): s.h.append(f'<h3>{t}</h3>')
    def lead(s,t): s.h.append(f'<p class="lead">{t}</p>')
    def a(s,t): s.h.append(t)
    def out(s): return "".join(s.h)
ZEI='<ruby>脆<rt>ぜい</rt></ruby>'
E2=E
