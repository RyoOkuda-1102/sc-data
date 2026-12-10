import sys,re,io,contextlib,importlib
sys.path[:0]=['/home/claude/scmemo/r6a']
with contextlib.redirect_stdout(io.StringIO()):
    import build
import sec2
NOTE='/home/claude/scmemo/note_all.html'
s=open(NOTE,encoding='utf-8').read()
import json
for l in re.search(r'const CARDS=\[\n(.*?)// __CARDS_END__',s,re.S).group(1).splitlines():
    c=json.loads(l.rstrip(',').replace('<\\/','</'))
    build.T.setdefault(c["t"],dict(t=c["t"],r=c["r"],c=c["c"],m=c["m"],p=c["p"],rel=c.get("rel",[])))
cfg=[('r6s','probs6s','R6春','r6s','令和6年春期'),('r5a','probs5a','R5秋','r5a','令和5年秋期'),('r5s','probs5s','R5春','r5s','令和5年春期')]
for d,pm,K,I,EX in cfg:
    sys.path.insert(0,'/home/claude/scmemo/'+d)
    with contextlib.redirect_stdout(io.StringIO()):
        P=importlib.import_module(pm).P
    for pr in P:
        if pr["fig"][0]=="flow" and pr["n"] in (3,5,17,18,22):
            new=sec2.section2(pr,KEY=K,IDP=I,EXAM=EX)
            pat=re.compile(r'<section class="ex" id="ex-%s-%d".*?</section>\n'%(I,pr["n"]),re.S)
            assert len(pat.findall(s))==1
            s=pat.sub(lambda m:new,s);print("regen",I,pr["n"])
open(NOTE,'w',encoding='utf-8').write(s)
