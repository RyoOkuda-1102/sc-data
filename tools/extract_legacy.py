"""legacy/ の学習ノートと科目Bのデータから、data/ のJSONを作る（一度だけ使う移行用）。

使い方: python3 tools/extract_legacy.py
"""
import json, re, sys, importlib, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEG = os.path.join(ROOT, 'legacy')
OUT = os.path.join(ROOT, 'data')
s = open(os.path.join(LEG, 'index.html'), encoding='utf-8').read()

def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
        f.write('\n')

# ---------- フラッシュカード ----------
cards_src = re.search(r'const CARDS=\[\n(.*?)// __CARDS_END__', s, re.S).group(1)
cards = [json.loads(l.rstrip(',').replace('<\\/', '</')) for l in cards_src.splitlines() if l.strip()]
dump(os.path.join(OUT, 'cards.json'), cards)

# ---------- 科目A-Ⅱ ----------
SEC = re.compile(
    r'<section class="ex" id="(?P<id>[^"]+)" data-k="(?P<k>[^"]+)" data-q="(?P<no>\d+)" data-t="(?P<t>[^"]*)" hidden>'
    r'<div class="src">(?P<src>.*?)</div><div class="exgrid"><div class="exmain">'
    r'<div class="q">(?P<stem>.*?)(?:<ol class="qc">.*?</ol>|<div class="qc" style="overflow-x:auto"><table class="ctab">.*?</table></div>)</div>'
    r'<details class="hint"><summary>(?P<hs>.*?)</summary>(?P<hint>.*?)</details></div>'
    r'<aside class="expanel" data-a="(?P<a>[^"]+)"><div class="pq"><h2>選択肢</h2><div class="pframe">(?P<ch>.*?)</div><div class="ph"></div></div>'
    r'<div class="pbody" hidden><div class="ptop"><div class="res"></div><button class="pclose" aria-label="閉じる">×</button></div>'
    r'(?P<body>.*?)<button class="retry">もう一度解く</button></div></aside></div></section>', re.S)
LI = re.compile(r'<li data-c="([^"]+)"><span class="cb">[^<]*</span><span class="ct">(.*?)</span></li>', re.S)

def choices(ch):
    if ch.startswith('<ol class="pc">') and 'style="display:flex' in ch:
        # 選択肢が図や表になっている問題（3問）は、中身をそのまま持つ
        items = re.findall(r'<li data-c="([^"]+)" style="([^"]*)">(.*?)</li>(?=<li data-c=|</ol>$)', ch, re.S)
        assert ''.join(f'<li data-c="{c}" style="{st}">{t}</li>' for c, st, t in items) == ch[len('<ol class="pc">'):-len('</ol>')], ch[:200]
        return {'type': 'raw', 'items': [{'c': c, 'style': st, 'html': t} for c, st, t in items]}
    if ch.startswith('<ol class="pc">'):
        items = LI.findall(ch)
        assert ''.join(f'<li data-c="{c}"><span class="cb">{c}</span><span class="ct">{t}</span></li>' for c, t in items) == ch[len('<ol class="pc">'):-len('</ol>')], ch[:200]
        return {'type': 'list', 'items': [{'c': c, 'html': t} for c, t in items]}
    m = re.fullmatch(r'<div class="pc" style="overflow-x:auto"><table class="ctab">(.*)</table></div>', ch, re.S)
    assert m, ch[:200]
    rows = re.findall(r'<tr( data-c="[^"]+")?>(.*?)</tr>', m.group(1), re.S)
    head = re.findall(r'<th>(.*?)</th>', rows[0][1], re.S)
    body = []
    for attr, inner in rows[1:]:
        c = re.search(r'"([^"]+)"', attr).group(1)
        tds = re.findall(r'<td>(.*?)</td>', inner, re.S)
        assert tds[0] == c
        body.append({'c': c, 'cells': tds[1:]})
    return {'type': 'table', 'head': head[1:], 'rows': body}

EXAMS = {}
for raw in re.findall(r'<section class="ex".*?</section>', s, re.S):
    m = SEC.fullmatch(raw)
    assert m, raw[:120]
    d = m.groupdict()
    q = {'id': d['id'], 'k': d['k'], 'no': int(d['no']), 'title': html.unescape(d['t']),
         'src': d['src'], 'stem': d['stem'], 'choices': choices(d['ch']), 'answer': d['a'],
         'hintSummary': d['hs'], 'hint': d['hint'], 'body': d['body']}
    EXAMS.setdefault('hin' if d['k'] == '頻出' else d['id'].split('-')[1], []).append(q)
n = sum(len(v) for v in EXAMS.values())
assert n == s.count('<section class="ex"'), (n, s.count('<section class="ex"'))
for idp, qs in EXAMS.items():
    qs.sort(key=lambda x: x['no'])
    dump(os.path.join(OUT, 'a2', idp + '.json'), qs)

# ---------- 科目B ----------
sys.path.insert(0, os.path.join(LEG, 'b'))
MODS = 'r7a1 r7a2 r7a3 r7a4 r7h1 r7h2 r7h3 r7h4 r6a1 r6a2 r6a3 r6a4 r6h1 r6h2 r6h3 r6h4 r5a1 r5a2 r5a3 r5a4'.split()
KEYMAP = {'根拠': 'reason', '考え方': 'think', '要素': 'must', '誤答': 'wrong', '用語': 'terms'}
for name in MODS:
    M = importlib.import_module(name)
    qs = []
    for gh, prompt, items in M.Q:
        its = []
        for k, lab, typ, pts, acc, model, expl, cm in items:
            if typ.startswith('sel'):
                t, opts = 'select', (typ.split(':', 1)[1].split(',') if ':' in typ else ['できる', 'できない'])
            else:
                t, opts = typ, None
            it = {'k': k, 'label': lab, 'type': t, 'pts': pts, 'accept': acc, 'model': model, 'expl': expl, 'comment': cm}
            if opts: it['options'] = opts
            its.append(it)
        qs.append({'head': gh, 'prompt': prompt, 'items': its})
    b = {'id': M.ID, 'exam': getattr(M, 'EXAM', 'R7秋'), 'no': getattr(M, 'NO', 1), 'title': M.TITLE, 'src': M.SRC,
         'pointNote': getattr(M, 'PTNOTE', '配点はIPA非公表のため推定（合計50点）'),
         'shushi': M.SHUSHI, 'overall': M.OVERALL, 'body': M.body(), 'questions': qs}
    if hasattr(M, 'EXP'):
        b['exp'] = {'intro': M.EXP_INTRO,
                    'groups': [{'title': t, 'keys': ks, 'review': kh} for t, ks, kh in M.EXP_GROUPS],
                    'items': {k: {KEYMAP[a]: v for a, v in x.items()} for k, x in M.EXP.items()}}
    dump(os.path.join(OUT, 'b', M.ID + '.json'), b)

# ---------- 画面のCSS（そのまま移す） ----------
css = re.findall(r'<style[^>]*>(.*?)</style>', s, re.S)
open(os.path.join(ROOT, 'src', 'legacy.css'), 'w', encoding='utf-8').write('\n'.join(c.strip() for c in css) + '\n')
print('cards', len(cards), 'a2', n, 'exams', len(EXAMS), 'b', len(MODS), 'css blocks', len(css))
