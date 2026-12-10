import sys,re,io,json,importlib,contextlib,unicodedata
sys.path.insert(0,'/home/claude/scmemo/r6a')
with contextlib.redirect_stdout(io.StringIO()):
    import build as B
import sec2
# usage: add_exam.py <dir> <terms_module> <probs_module> <KEY> <IDP> <EXAM> [answers]
d,tm,pm,KEY,IDP,EXAM=sys.argv[1:7]
ANS=sys.argv[7] if len(sys.argv)>7 else ""
sys.path.insert(0,d)
NOTE='/home/claude/scmemo/note_all.html'
s=open(NOTE,encoding='utf-8').read()
cards=re.search(r'const CARDS=\[\n(.*?)// __CARDS_END__',s,re.S).group(1)
for l in cards.splitlines():
    c=json.loads(l.rstrip(',').replace('<\\/','</'))
    B.T.setdefault(c["t"],dict(t=c["t"],r=c["r"],c=c["c"],m=c["m"],p=c["p"],rel=c.get("rel",[])))
importlib.import_module(tm)
P=importlib.import_module(pm).P
miss=sorted({k for pr in P for _,ks in pr["g"] for k in ks if k not in B.T})
assert not miss,("missing terms",miss)
if ANS:
    bad=[(pr["n"],pr["a"],ANS[pr["n"]-1]) for pr in P if pr["a"]!=ANS[pr["n"]-1]]
    assert not bad,("answer mismatch",bad)
def norm(x): return re.sub(r'[\s・\-/_]','',unicodedata.normalize('NFKC',x).lower())
have={norm(json.loads(l.rstrip(',').replace('<\\/','</'))["t"]) for l in cards.splitlines() if l.strip()}
new=[];skip=[]
for pr in P:
    sid=f'id="ex-{IDP}-{pr["n"]}"'
    assert sid not in s,("exists",sid)
    for _,ks in pr["g"]:
        for k in ks:
            if norm(k) in have:
                if k not in skip and not any(c["t"]==k for c in new): skip.append(k)
                continue
            have.add(norm(k));c=dict(B.T[k]);c["t"]=k;c["s"]=f"{KEY} 問{pr['n']}";new.append(c)
secs="".join(sec2.section2(pr,KEY=KEY,IDP=IDP,EXAM=EXAM) for pr in P)
from yomi import apply_html as _ya
secs=_ya(secs)[0]
from yomi import Y as _Y
for c in new:
    if c["t"] in _Y: c["y"]=_Y[c["t"]]
lines="".join(json.dumps({k:c[k] for k in ("t","r","c","m","p","rel","s","y") if k in c},ensure_ascii=False).replace("</","<\\/")+",\n" for c in new)
s=s.replace('<!-- __EXPL_END__ -->',secs+'<!-- __EXPL_END__ -->').replace('// __CARDS_END__',lines+'// __CARDS_END__')
open(NOTE,'w',encoding='utf-8').write(s)
json.dump({"new":[c["t"] for c in new],"skip":skip},open(f'{d}/report.json','w',encoding='utf-8'),ensure_ascii=False)
print(KEY,len(P),"problems;",len(new),"new cards;",len(skip),"skipped; size",len(s))
