import html as H
def tw(t,sz=14):
    return sum(sz if ord(c)>0x2000 else sz*0.6 for c in t)
def T(x,y,t,anc="middle",sz=14,fill="var(--ink)",w="normal"):
    return f'<text x="{x:.0f}" y="{y:.0f}" text-anchor="{anc}" font-size="{sz}" font-weight="{w}" fill="{fill}">{H.escape(t,quote=False)}</text>'
def R(x,y,w,h,fill="var(--soft)",st="var(--bd)",extra=""):
    return f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" rx="6" fill="{fill}" stroke="{st}" {extra}/>'
def L(x1,y1,x2,y2,fid,col="var(--blue)",sw=2,dash=""):
    d=f' stroke-dasharray="{dash}"' if dash else ''
    return f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{col}" stroke-width="{sw}"{d} marker-end="url(#{fid})"/>'
def svg(fid,w,h,label,body):
    return (f'<svg viewBox="0 0 {w} {h}" width="100%" role="img" aria-label="{H.escape(label)}" style="max-width:{w}px;display:block">'
      f'<defs><marker id="{fid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.6"/></marker></defs>'
      + "".join(body)+'</svg>')
def flow(fid,boxes,gap=36):
    """boxes: list of (lines[], sub or None)"""
    ws=[];hs=[]
    for lines,sub in boxes:
        subs=[sub] if isinstance(sub,str) else (sub or [])
        w=max([tw(l) for l in lines]+[tw(x,12) for x in subs])+24
        ws.append(max(w,90));hs.append(19*(len(lines)+len(subs))+24)
    H_=max(hs);W=sum(ws)+gap*(len(ws)-1)+20
    b=[];x=10
    for i,((lines,sub),w) in enumerate(zip(boxes,ws)):
        b.append(R(x,10,w,H_))
        subs=[sub] if isinstance(sub,str) else (sub or [])
        n=len(lines)+len(subs);y0=10+H_/2-(n*19)/2+14
        for j,l in enumerate(lines): b.append(T(x+w/2,y0+19*j,l))
        for j,l in enumerate(subs): b.append(T(x+w/2,y0+19*(len(lines)+j),l,sz=12,fill="var(--mu)"))
        if i<len(boxes)-1: b.append(L(x+w+2,10+H_/2,x+w+gap-4,10+H_/2,fid))
        x+=w+gap
    lab=" → ".join("".join(l)+("（"+"".join([s] if isinstance(s,str) else s)+"）" if s else "") for l,s in boxes)
    return svg(fid,round(W),round(H_+20),lab,b)

RED="var(--red)";MU="var(--mu)"
def stp(f):
    b=[f'<line x1="290" y1="64" x2="150" y2="170" stroke="var(--bd)" stroke-width="2.5"/>',
       f'<line x1="350" y1="64" x2="490" y2="170" stroke="var(--bd)" stroke-width="2.5"/>',
       f'<line x1="200" y1="192" x2="418" y2="192" stroke="var(--bd)" stroke-width="2.5" stroke-dasharray="6 5"/>',
       R(250,20,140,44),T(320,47,"スイッチA",w="600"),R(60,170,140,44),T(130,197,"スイッチB",w="600"),R(440,170,140,44),T(510,197,"スイッチC",w="600"),
       R(418,182,20,20,"var(--soft)",RED),T(428,197,"✕",sz=13,fill=RED,w="700"),
       T(320,112,"ループ：A→B→C→A",sz=13,fill=MU),T(320,132,"そのままだとフレームが回り続ける",sz=13,fill=MU),
       T(320,232,"Cのポートを1つ止めて（✕）ループを切る",sz=13,fill=RED)]
    return svg(f,640,245,"スイッチA・B・Cが三角形につながりループになっている。スイッチCのポートを1つ止めてループを切る",b)
def rproxy(f):
    b=[R(10,78,100,44),T(60,105,"利用者"),
       R(190,55,170,90,"var(--soft)",RED),T(275,85,"リバースプロキシ",w="600"),T(275,108,"② ここで1回だけ",sz=12,fill=MU),T(275,126,"認証（SSO）",sz=12,fill=MU),
       L(112,100,186,100,f),T(150,90,"① アクセス",sz=12),
       R(490,20,150,40),T(565,45,"業務サーバA"),R(490,80,150,40),T(565,105,"業務サーバB"),R(490,140,150,40),T(565,165,"業務サーバC"),
       L(362,100,486,40,f),L(362,100,486,100,f),L(362,100,486,160,f),T(432,90,"③ 中継",sz=12),
       T(325,205,"全通信がプロキシを通る → サーバの改修なしでSSO",sz=13,fill=MU)]
    return svg(f,660,215,"利用者のアクセスはすべてリバースプロキシを通り、プロキシで1回認証すると業務サーバA・B・Cに中継される",b)
def casb(f):
    b=[R(10,85,100,50),T(60,115,"従業員"),
       R(180,60,180,100,"var(--soft)",RED),T(270,88,"CASB",w="700"),T(270,114,"利用状況を可視化",sz=13),T(270,136,"ルールで制御",sz=13),
       L(112,110,176,110,f),
       R(470,30,190,44),T(565,57,"許可したクラウド"),R(470,146,190,44,"var(--soft)",RED),T(565,173,"未許可（シャドーIT）"),
       L(362,95,466,52,f),L(362,125,466,168,f,RED),T(410,62,"通す",sz=12),T(420,172,"✕ 遮断",sz=12,fill=RED),
       T(335,218,"社員とクラウドの間でCASBが利用を見張る",sz=13,fill=MU)]
    return svg(f,670,230,"従業員のクラウド利用をCASBが仲介し、利用状況を可視化し、許可したクラウドは通し未許可のクラウド（シャドーIT）は遮断する",b)
def side(f,dev,leaks,last,sub):
    b=[R(10,40,170,110),T(95,68,dev,w="600"),R(30,85,130,44,"none","var(--bd)"),T(95,112,"秘密鍵で処理",sz=13)]
    for i,(y,l) in enumerate(zip([62,97,132],leaks)):
        b+=[L(184,y,354,y,f,RED,1.6,"5 4"),T(268,y-6,l,sz=12,fill=RED)]
    b+=[R(360,45,130,100),T(425,70,"攻撃者",w="600"),T(425,90,"測定・記録",sz=12,fill=MU),
        '<polyline points="375,125 385,125 390,108 397,132 404,112 411,128 418,104 425,130 432,115 440,125 475,125" fill="none" stroke="var(--red)" stroke-width="1.5"/>',
        L(492,95,526,95,f),R(530,65,140,60,"var(--soft)",RED),T(600,92,last,w="600"),T(600,112,sub,sz=12,fill=MU),
        T(340,185,"処理の中身で漏れ方が変わる → そこから鍵を逆算",sz=13,fill=MU)]
    return svg(f,680,198,f"{dev}が秘密鍵で処理するときに漏れる{'・'.join(leaks)}を攻撃者が測定し、{sub}で{last}",b)
def clickjack(f):
    b=[T(160,20,"利用者に見える画面",sz=12,fill=MU),R(20,30,280,200),T(160,70,"攻撃者のページ",w="600"),
       R(85,130,150,44,"none","var(--ink)"),T(160,157,"景品を受け取る"),
       '<rect x="76" y="121" width="168" height="62" rx="6" fill="none" stroke="var(--red)" stroke-width="2" stroke-dasharray="6 4"/>',
       '<path d="M222 150 L222 172 L227 167 L231 176 L235 174 L231 165 L238 165 Z" fill="var(--ink)"/>',
       T(160,206,"透明な本物サイトのボタン",sz=12,fill=RED),T(160,222,"（退会する）が真上に重なる",sz=12,fill=RED),
       R(350,30,310,50),T(505,60,"① 景品ボタンを押したつもり"),R(350,105,310,50),T(505,135,"② クリックは透明な本物サイトへ"),
       R(350,180,310,50,"var(--soft)",RED),T(505,210,"③ 本物サイトで退会などを実行"),
       L(505,82,505,101,f),L(505,157,505,176,f)]
    return svg(f,680,240,"攻撃者のページのボタンの真上に透明な本物サイトのボタンを重ね、利用者のクリックを本物サイトで実行させる",b)
def csma(f):
    b=[T(30,63,"端末X",sz=13),T(30,123,"端末A",sz=13),T(30,183,"端末B",sz=13),
       '<line x1="80" y1="22" x2="650" y2="22" stroke="var(--bd)" marker-end="url(#%s)"/>'%f,T(655,16,"時間",anc="end",sz=12,fill=MU),
       R(80,45,180,30),T(170,65,"送信中",sz=13),
       '<line x1="260" y1="34" x2="260" y2="206" stroke="var(--bd)" stroke-dasharray="3 3"/>',T(262,220,"空いた",anc="middle",sz=12,fill=MU),
       R(262,105,66,30,"none","var(--bd)"),T(295,125,"DIFS",sz=12,fill=MU),R(330,105,58,30,"none","var(--bd)",'stroke-dasharray="4 3"'),T(359,125,"ランダム",sz=12,fill=MU),
       R(390,105,160,30,"var(--soft)","var(--blue)"),T(470,125,"送信",sz=13),
       R(262,165,66,30,"none","var(--bd)"),T(295,185,"DIFS",sz=12,fill=MU),R(330,165,58,30,"none","var(--bd)",'stroke-dasharray="4 3"'),T(359,185,"ランダム",sz=12,fill=MU),
       T(396,185,"Aの送信を検知 → 待つ",anc="start",sz=12,fill=RED),
       T(340,246,"空きを確認＋ランダムに待つ → 同時送信（衝突）を避ける",sz=13,fill=MU)]
    return svg(f,680,258,"端末Xの送信が終わると、端末AとBはDIFSとランダムな時間待つ。先に待ち終えたAが送信し、BはAの送信を検知して待つことで衝突を避ける",b)
def mvddos(f):
    b=[R(10,85,160,50),T(90,115,"攻撃者（ボット群）"),
       R(240,20,220,64),T(350,47,"SYN Flood",w="600"),T(350,68,"接続表を埋める（ネットワーク層）",sz=12,fill=MU),
       R(240,126,220,64),T(350,153,"HTTP POST Flood",w="600"),T(350,174,"処理を埋める（アプリケーション層）",sz=12,fill=MU),
       L(172,100,236,55,f,RED),L(172,120,236,160,f,RED),T(212,114,"同時に",sz=12,fill=RED),
       L(462,52,536,98,f,RED),L(462,158,536,122,f,RED),R(540,85,120,50,"var(--soft)",RED),T(600,115,"Webサイト",w="600"),
       T(335,222,"片方の対策だけでは防げない",sz=13,fill=MU)]
    return svg(f,670,232,"攻撃者がネットワーク層のSYN Floodとアプリケーション層のHTTP POST Floodを同時に行いWebサイトを停止させる",b)
def blueborne(f):
    b=['<ellipse cx="245" cy="112" rx="232" ry="92" fill="none" stroke="var(--bd)" stroke-dasharray="5 4"/>',T(245,40,"Bluetoothの電波が届く範囲",sz=12,fill=MU),
       R(30,88,110,50,"var(--soft)",RED),T(85,118,"攻撃者",w="600"),
       R(300,70,160,84),T(380,97,"スマホ・PCなど",w="600"),T(380,118,"Bluetoothオン",sz=12,fill=MU),T(380,136,"ペアリングなし",sz=12,fill=MU),
       L(142,113,296,113,f,RED),T(220,103,"① 機器を探す",sz=12),T(220,132,"② 弱点を突く通信",sz=12,fill=RED),
       L(462,113,526,113,f,RED),R(530,83,140,60,"var(--soft)",RED),T(600,110,"③ 乗っ取り",w="600"),T(600,130,"情報を盗む",sz=12,fill=MU),
       T(340,225,"利用者の操作もペアリングも不要",sz=13,fill=MU)]
    return svg(f,680,235,"攻撃者が電波の届く範囲でBluetoothがオンの機器を探し、ペアリングなしで脆弱性を突いて乗っ取る",b)
def nfv(f):
    b=[T(150,22,"従来",sz=13,fill=MU)]
    for y,t in zip([35,90,145],["ルータ（専用機器）","FW（専用機器）","負荷分散装置（専用機器）"]):
        b+=[R(40,y,220,40),T(150,y+25,t)]
    b+=[L(270,110,376,110,f),T(323,100,"NFV",w="700"),T(323,130,"ソフトで実現",sz=12,fill=MU),
        R(390,30,270,170,"none","var(--bd)"),T(525,52,"汎用サーバ1台",w="600")]
    for x,t in zip([405,488,571],["ルータ","FW","負荷分散"]):
        b+=[R(x,65,74,85),T(x+37,102,t,sz=13),T(x+37,122,"VM",sz=12,fill=MU)]
    b+=[R(405,160,240,28,"var(--soft)","var(--bd)"),T(525,179,"仮想化基盤",sz=12),
        T(340,222,"専用機器をソフトに置き換え、汎用サーバに集約",sz=13,fill=MU)]
    return svg(f,670,232,"ルータ・FW・負荷分散装置などの専用機器を、汎用サーバ上の仮想マシンで動くソフトウェアに置き換える",b)
def layers(f):
    b=[]
    for i,(n,t) in enumerate([("第1層","企業間のつながり"),("第2層","フィジカルとサイバーの間"),("第3層","サイバー空間のつながり")]):
        y=10+i*52;b+=[R(10,y,100,42,"var(--soft)","var(--blue)"),T(60,y+27,n,w="600"),R(120,y,330,42),T(285,y+27,t)]
    return svg(f,460,166,"第1層 企業間のつながり、第2層 フィジカルとサイバーの間、第3層 サイバー空間のつながり",b)
