import sys,re,io,json,copy,contextlib,importlib
sys.path[:0]=['/home/claude/scmemo/r6a']
with contextlib.redirect_stdout(io.StringIO()):
    import build as B
import sec2
from html import escape as E
N='/home/claude/scmemo/note_all.html'
s=open(N,encoding='utf-8').read()
for l in re.search(r'const CARDS=\[\n(.*?)// __CARDS_END__',s,re.S).group(1).splitlines():
    c=json.loads(l.rstrip(',').replace('<\\/','</'))
    B.T.setdefault(c["t"],dict(t=c["t"],r=c["r"],c=c["c"],m=c["m"],p=c["p"],rel=c.get("rel",[])))
MOD={"r5s":("r5s","probs5s","令和5年春期"),"r5a":("r5a","probs5a","令和5年秋期"),"r4a":("r4a2","probs4a","令和4年秋期"),"r4s":("r4s","probs4s","令和4年春期"),"r3a":("r3a","probs3a","令和3年秋期"),"r3s":("r3s","probs3s","令和3年春期"),"r1a":("r1a","probs1a","令和元年秋期")}
L=[("SQLインジェクション対策の組合せ",8,"r5s",17),("DKIMの説明",7,"r5s",15),("Smurf攻撃",7,"r4a",4),("X.509のCRLの運用",6,"r3a",8),("サイドチャネル攻撃の説明",6,"r3s",5),("ハッシュ関数の衝突発見困難性",6,"r5s",4),("DNSSECの説明",5,"r5a",13),("CVE識別子の説明",5,"r3s",8),("ダイナミックパケットフィルタリング",5,"r1a",5),("タイミング攻撃の対策",5,"r5s",11),("OCSPを利用する目的",5,"r3s",2),("CRYPTREC暗号リストの説明",5,"r5s",1),("DNSSECで実現できること",5,"r4s",13)]
out=[]
for i,(title,cnt,ex,n) in enumerate(L,1):
    d,pm,EXAM=MOD[ex]
    sys.path.insert(0,'/home/claude/scmemo/'+d)
    with contextlib.redirect_stdout(io.StringIO()):
        P=importlib.import_module(pm).P
    pr=copy.deepcopy([x for x in P if x["n"]==n][0])
    h=sec2.section2(pr,KEY="頻出",IDP=f"hin{i}",EXAM=EXAM)
    h=h.replace(f'data-q="{n}"',f'data-q="{i}"',1)
    h=re.sub(r'data-t="[^"]*"',f'data-t="{E(title)}（{cnt}回）"',h,count=1)
    h=h.replace(f'<div class="src">情報処理安全確保支援士 {EXAM} 午前Ⅱ 問{n}</div>',f'<div class="src">頻出 {i}（16年間で{cnt}回出題）｜掲載：{EXAM} 午前Ⅱ 問{n}</div>',1)
    assert f'頻出 {i}（' in h
    out.append(h)
s=s.replace('<!-- __EXPL_END__ -->',"".join(out)+'<!-- __EXPL_END__ -->')
a="function ykey(k){const m="
assert s.count(a)==1
s=s.replace(a,"function ykey(k){if(k==='頻出')return 1e9;const m=")
b="'<li tabindex=\"0\" data-id=\"'+esc(e.id)+'\"><span>問'+esc(e.dataset.q)+'　'+esc(e.dataset.t)+'</span>"
assert s.count(b)==1,s.count(b)
s=s.replace(b,"'<li tabindex=\"0\" data-id=\"'+esc(e.id)+'\"><span>'+(k==='頻出'?esc(e.dataset.q)+'. ':'問'+esc(e.dataset.q)+'　')+esc(e.dataset.t)+'</span>")
open(N,'w',encoding='utf-8').write(s)
print("ok",len(out))
