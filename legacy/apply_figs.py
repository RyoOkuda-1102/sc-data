import re,sys
sys.path.insert(0,'r6a');from figs2 import *
N='note_all.html';s=open(N).read()
SIDE1=("暗号化装置",["消費電力","処理時間","電磁波"],"秘密鍵を推定","統計処理")
FL={
 'r5s-8':[(["JIS Q 27001","27002・27017"],None),(["クラウド情報","セキュリティ管理基準"],"JASA"),(["ISMAP管理基準"],None)],
 'r5s-13':[(["メモリ上の情報"],"ARP・経路表"),(["一時ファイル"],None),(["ディスク上の","ファイル"],"ログ・文書"),(["外部のログ"],None)],
 'r3a-12':[(["d ルーティング","テーブル"],["メモリ上","最も消えやすい"]),(["c HDD上の","ファイル"],["上書きの","恐れ"]),(["a 遠隔のログ"],["ローテーション","で消える"]),(["b インストール","CD"],["ほぼ","変化しない"])],
 'r3a-14':[(["侵入"],"管理者権限を奪う"),(["ルートキット","を組み込む"],None),(["ログやプロセス","を改ざん"],None),(["不正ツールが","見えなくなる"],None)],
 'r5s-22':[(["攻撃者の視点で"],None),(["ネットワーク・バス・","デバッグ端子から"],None),(["侵入を試す"],None)],
 'r1a-15':[(["利用者が","Webサイトを閲覧"],None),(["Exploit Kitが","脆弱性を調べる"],None),(["合う攻撃コード","で感染"],None)],
 'r6a-23':[(["① テストを書く"],"失敗する"),(["② 通るコードを書く"],"成功する"),(["③ リファクタリング"],None)],
}
FL['r3s-23']=FL['r6a-23']
CU={'r4s-20':stp,'r2a-20':stp,'r6a-8':rproxy,'r4a-7':rproxy,'r6s-11':casb,'r4a-10':casb,'r3s-11':casb,
 'r4s-3':lambda f:side(f,"暗号化装置",["消費電力","処理時間","電磁波"],"秘密鍵を推定","測定値を統計処理"),
 'r3s-5':lambda f:side(f,*SIDE1[:2],"秘密鍵を推定","測定値を統計処理"),
 'hin5-5':lambda f:side(f,*SIDE1[:2],"秘密鍵を推定","測定値を統計処理"),
 'r2a-4':lambda f:side(f,"暗号デバイス",["処理時間","消費電流","エラーの有無"],"秘密情報を推定","測定値を分析"),
 'r6a-14':clickjack,'r4a-11':clickjack,'r4s-18':csma,'r1a-13':mvddos,'r1a-10':blueborne,'r3s-18':nfv,'r2a-7':layers}
TX={'ランダムなIPに弱いパスワードを試し感':'ランダムなIPに弱いパスワード','染拡大':'を試して感染を広げる',
    '以後の期間はhttp://でも自動でhttps:':'以後の期間はhttp://でも','//に':'自動でhttps://に切り替え'}
done=[]
def rep(sid,fn):
    global s
    m=re.search(r'<section class="ex" id="ex-%s".*?</section>'%sid,s,re.S);sec=m.group(0)
    a=sec.index('<h2>図</h2>')+len('<h2>図</h2>');b=sec.index('</details>',a)
    sec=sec[:a]+fn(sec[a:b],sid.replace('-',''))+sec[b:]
    s=s[:m.start()]+sec+s[m.end():];done.append(sid)
for k,v in FL.items(): rep(k,lambda old,f,v=v:flow(f+'fx',v))
for k,fn in CU.items(): rep(k,lambda old,f,fn=fn:fn(f+'fx'))
for k in ['r5a-6','r6s-13','r4s-14']:
    def p(old,f):
        for a,b in TX.items(): old=old.replace('>'+a+'<','>'+b+'<')
        return old
    rep(k,p)
open(N,'w').write(s);print(len(done),done)
