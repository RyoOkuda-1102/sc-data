N='/home/claude/scmemo/note_all.html'
s=open(N).read()
if 'function bExp(' not in s:
    a="function bGrade(sec){"
    s=s.replace(a,"function bExp(sec,on){const t=sec.querySelector('.btabs');if(!t)return;t.hidden=!on;bTab(sec,on?'e':'q')}\nfunction bTab(sec,v){sec.querySelectorAll('.btab').forEach(b=>b.classList.toggle('on',b.dataset.v===v));sec.querySelector('.btxt').hidden=v!=='q';sec.querySelector('.bexp').hidden=v!=='e';sec.querySelector('.bbody').scrollTo(0,0)}\n"+a,1)
    s=s.replace("sec.querySelector('.bsum').hidden=false;p.classList.add('graded','open');","sec.querySelector('.bsum').hidden=false;p.classList.add('graded','open');bExp(sec,1);",1)
    s=s.replace("function bReset(sec){const p=sec.querySelector('.bpanel');","function bReset(sec){const p=sec.querySelector('.bpanel');bExp(sec,0);",1)
    s=s.replace("if(t.closest('.bgrade')){bGrade(sec);return}","if(t.closest('.bgrade')){bGrade(sec);return}\nif(t.closest('.btab')){bTab(sec,t.closest('.btab').dataset.v);return}\nif(t.closest('.bgo')){bTab(sec,'e');const x=document.getElementById(sec.id+'-x-'+t.closest('.bgo').dataset.k);if(x){x.scrollIntoView({block:'start'});x.classList.add('flash');setTimeout(()=>x.classList.remove('flash'),1200)}if(narrow()){sec.querySelector('.bpanel').classList.remove('open');bPad()}return}",1)
    assert s.count('bExp(')==3 and 'bTab(sec,t.closest' in s
    open(N,'w').write(s);print('patched')
else: print('already')

s=open(N).read()
if 'function bNav(' not in s:
    a="function bRoute(h){"
    s=s.replace(a,"function bNav(open){if(!open)return;const s=document.getElementById(open),g=open.split('-').slice(0,2).join('-')+'-',o=bqs.filter(e=>e.id.startsWith(g)),i=o.indexOf(s),p=s.querySelector('.bprev'),n=s.querySelector('.bnext');if(!p||!n)return;p.disabled=i<=0;n.disabled=i<0||i>=o.length-1;p.dataset.to=i>0?o[i-1].id:'';n.dataset.to=(i>=0&&i<o.length-1)?o[i+1].id:''}\n"+a,1)
    s=s.replace("document.getElementById(open).querySelector('.bbody').scrollTo(0,0);if(view==='b')bPad()}","document.getElementById(open).querySelector('.bbody').scrollTo(0,0);bNav(open);if(view==='b')bPad()}",1)
    s=s.replace("if(t.closest('.bback')){location.hash='b';return}","if(t.closest('.bback')){location.hash='b';return}\nif(t.closest('.bprev,.bnext')){const b=t.closest('.bprev,.bnext');if(!b.disabled&&b.dataset.to)location.hash=b.dataset.to;return}",1)
    s=s.replace("if(view==='notes'){if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&curSec()){const b=document.querySelector(e.key==='ArrowLeft'?'.prevQ':'.nextQ');if(b&&!b.hidden&&b.dataset.to)","if(view==='b'){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const q=bqs.find(x=>!x.hidden),b=q&&q.querySelector(e.key==='ArrowLeft'?'.bprev':'.bnext');if(b&&!b.disabled&&b.dataset.to){e.preventDefault();location.hash=b.dataset.to}}return}if(view==='notes'){if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&curSec()){const b=document.querySelector(e.key==='ArrowLeft'?'.prevQ':'.nextQ');if(b&&!b.hidden&&!b.disabled&&b.dataset.to)",1)
    s=s.replace("document.querySelectorAll('.prevQ').forEach(b=>{b.hidden=!(s&&i>0);if(i>0)b.dataset.to=o[i-1].id});","document.querySelectorAll('.prevQ').forEach(b=>{b.hidden=!s;b.disabled=!(i>0);b.dataset.to=i>0?o[i-1].id:''});",1)
    s=s.replace("document.querySelectorAll('.nextQ').forEach(b=>{b.hidden=!(s&&i<o.length-1);if(i>=0&&i<o.length-1)b.dataset.to=o[i+1].id});","document.querySelectorAll('.nextQ').forEach(b=>{b.hidden=!s;b.disabled=!(i>=0&&i<o.length-1);b.dataset.to=(i>=0&&i<o.length-1)?o[i+1].id:''});",1)
    for k in ["function bNav(","bNav(open);if(view","t.closest('.bprev,.bnext')","if(view==='b'){if(e.key","b.disabled=!(i>0)","b.disabled=!(i>=0&&i<o.length-1)"]:
        assert k in s,k
    open(N,'w').write(s);print('nav patched')

s=open(N).read()
if 'exNavB' not in s:
    a="function syncNav(){"
    s=s.replace(a,"const exNavB=document.createElement('div');exNavB.onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled&&b.dataset.to)location.hash=b.dataset.to};exNavB.className='exbar qnav exnavb';exNavB.innerHTML='<button class=\"prevQ\">← 前の問題</button><button class=\"nextQ\">次の問題 →</button>';\nfunction syncNav(){{const c=curSec(),pb=c&&c.querySelector('.pbody');if(pb&&exNavB.parentNode!==pb)pb.appendChild(exNavB)}",1)
    s=s.replace('<div id="exView">','<style>.exnavb{justify-content:flex-end;margin:28px 0 8px;padding-top:14px;border-top:1px solid var(--bd)}</style>\n<div id="exView">',1)
    s=s.replace('<div class="src">情報処理安全確保支援士 ','<div class="src">')
    assert 'exNavB.parentNode' in s and '.exnavb{' in s
    open(N,'w').write(s);print('exnav patched')

s=open(N).read()
if "'1234'.indexOf(e.key)" not in s:
    a="if(view==='notes'){if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&curSec()){"
    s=s.replace(a,"if(view==='notes'){const ks='1234'.indexOf(e.key);if(ks>=0&&curSec()){const el=curSec().querySelector('.pq [data-c=\\\"'+'アイウエ'[ks]+'\\\"]');if(el){e.preventDefault();el.click()}return}if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&curSec()){",1)
    open(N,'w').write(s)
