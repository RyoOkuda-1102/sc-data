import sys
sys.path.insert(0,'/home/claude/scmemo/r6a')
from terms import T,t,S,N,D,K,M,O
# 問1
t("CSRF","Cross-Site Request Forgery（クロスサイトリクエストフォージェリ）",S,["ログイン中の利用者に意図しない操作をさせる攻撃","罠ページから本物サイトへ勝手に送信させる","例：勝手に送金・設定変更"],["対策：トークン照合、再認証、Referer確認","エスケープはXSS対策で無関係"],["XSS","ワンタイムトークン"])
t("ワンタイムトークン","One-time token（一度きりの合言葉）",S,["画面ごとに変わる秘密の値","フォーム送信時にサーバが照合する","攻撃者は値を知れないので偽造できない"],["CSRFの代表的な対策"],["CSRF"])
t("Referer","Referer（参照元。綴りはRFCの誤記のまま）",N,["どのページから来たかを示すHTTPヘッダー"],["CSRF対策で遷移元の確認に使う"],["CSRF","HTTP"])
t("エスケープ処理","Escape（特殊文字の置き換え）",S,["<や>を&lt;や&gt;に置き換えること","文字をただの文字として表示させる"],["XSS対策。CSRFには効かない"],["XSS"])
# 問2
t("MAC","Message Authentication Code（メッセージ認証符号）",S,["メッセージと共通鍵から作る検査値","受信者が同じ鍵で計算し比べる","改ざんと送信者を確認できる"],["共通鍵を持たない第三者は検証不可","否認防止はできない"],["共通鍵暗号方式","デジタル署名","完全性"])
t("完全性","Integrity（改ざんされていないこと）",S,["情報が正確で欠けていない状態","例：改ざん検知"],["情報セキュリティの3要素の1つ"],["機密性","可用性"])
t("真正性","Authenticity（本物であること）",S,["相手や情報が本物であること","例：なりすましでない"],["MACは鍵を持つ当事者間でのみ確認可"],["完全性"])
# 問3
t("PKI","Public Key Infrastructure（公開鍵基盤）",S,["公開鍵の持ち主を証明書で保証する仕組み全体","CA・RA・リポジトリなどで構成"],["RA＝本人確認と申請の審査"],["認証局","RA","デジタル証明書"])
t("認証局","CA：Certification Authority（認証局）",S,["デジタル証明書を発行する機関","証明書に自分のデジタル署名を付ける"],["失効した証明書はCRLで公開"],["PKI","RA","CRL"])
t("RA","Registration Authority（登録局）",S,["証明書の申請者の本人確認をする機関","発行申請を承認・却下する"],["署名を付けるのはCA（発行局）"],["認証局","PKI"])
t("属性証明書","Attribute certificate（属性の証明書）",S,["権限や所属などの属性を証明する証明書","属性認証局（AA）が発行"],["RAの役割ではない"],["デジタル証明書"])
t("CRL","Certificate Revocation List（証明書失効リスト）",S,["有効期限内に失効した証明書の一覧","シリアル番号で記載する","CAが公開する"],["期限切れではなく失効を載せる"],["OCSP","認証局"])
t("OCSP","Online Certificate Status Protocol（オンライン証明書状態プロトコル）",S,["証明書が失効していないか問い合わせる仕組み","CRL全体を取らずに1件ずつ確認"],["CRLの代わりの確認方法"],["CRL"])
# 問4
t("OASIS","Organization for the Advancement of Structured Information Standards（構造化情報標準促進協会）",O,["XML関連などの標準を作る団体","SAMLを策定"],["SAML＝OASIS"],["SAML"])
t("SOAP","Simple Object Access Protocol（XMLでの通信手順）",N,["XMLでメッセージをやり取りする規約","Webサービス間の呼出しに使う"],["認証情報交換の規格ではない"],["SAML"])
t("XKMS","XML Key Management Specification（XML鍵管理仕様）",S,["公開鍵の登録・検索をXMLで行う仕様"],["鍵管理。SAMLではない"],["PKI"])
t("XML Signature","XML Signature（XML署名）",S,["XML文書にデジタル署名を付ける規格"],["署名の規格。認証情報交換ではない"],["デジタル署名"])
# 問6
t("X.509","X.509（ITU-T規格番号）",S,["デジタル証明書とCRLの形式を決めた規格"],["インターネットではRFC 5280で規定"],["デジタル証明書","CRL"])
t("シリアル番号","Serial number（通し番号）",S,["CAが証明書ごとに付ける一意の番号"],["CRLにはシリアル番号を載せる"],["CRL"])
t("サーバ証明書","Server certificate（サーバの証明書）",S,["Webサーバの持ち主を証明する証明書","HTTPS通信で使う"],["ブラウザは失効も確認する"],["デジタル証明書","認証局"])
# 問7
t("ISMAP","Information system Security Management and Assessment Program（政府情報システムのためのセキュリティ評価制度）",S,["政府が使うクラウドを事前に評価・登録する制度"],["通称イスマップ"],["ISMAP-LIU"])
t("ISMAP-LIU","ISMAP for Low-Impact Use（低リスク用途向けISMAP）",S,["リスクの小さい業務に使うSaaSが対象","ISMAPより簡易な審査"],["対象：リスクの小さいSaaS"],["ISMAP","SaaS"])
t("SaaS","Software as a Service（サービスとしてのソフトウェア）",O,["インターネット経由で使うアプリ","例：Webメール、グループウェア"],["IaaS・PaaSとの区別"],["クラウドサービス"])
t("ISMS","Information Security Management System（情報セキュリティマネジメントシステム）",M,["組織の情報セキュリティを管理する仕組み","規格：JIS Q 27001"],["27017はクラウド向けの追加管理策"],["JIS Q 27001","JIS Q 27017"])
t("JIS Q 27001","JIS Q 27001（ISMSの要求事項。ISO/IEC 27001の日本版）",M,["ISMS認証の基準となる規格"],["ISMSの要求事項"],["ISMS"])
t("JIS Q 27017","JIS Q 27017（クラウドサービスの情報セキュリティ管理策）",M,["クラウド固有の管理策を定めた規格"],["問7アはISMSクラウド認証の説明"],["ISMS"])
# 問8
t("SIM3","Security Incident Management Maturity Model（セキュリティインシデント管理成熟度モデル）",S,["CSIRTの成熟度を評価するモデル","Open CSIRT Foundationが開発"],["インシデント管理の成熟度＝SIM3"],["CSIRT"])
t("CSIRT","Computer Security Incident Response Team（シーサート）",S,["セキュリティ事故に対応する組織内チーム"],["SIM3で成熟度を評価"],["SIM3"])
t("CMMI","Capability Maturity Model Integration（能力成熟度モデル統合）",M,["開発プロセスの成熟度を5段階で評価するモデル"],["インシデント管理向けではない"],["CMMC"])
t("CMMC","Cybersecurity Maturity Model Certification（サイバーセキュリティ成熟度モデル認証）",S,["米国国防総省の取引先向けセキュリティ認証"],["SIM3とは別物"],["CMMI"])
t("SAMM","Software Assurance Maturity Model（ソフトウェア保証成熟度モデル）",S,["安全なソフトウェア開発の成熟度モデル","OWASPが公開"],["開発向け。インシデント管理ではない"],[])
# 問9
t("CWE","Common Weakness Enumeration（共通脆弱性タイプ一覧）",S,["脆弱性の種類を分類した一覧","例：CWE-79はXSS"],["脆弱性の種類＝CWE"],["CVSS","CPE","JVN"])
t("JVN","Japan Vulnerability Notes（脆弱性対策情報ポータル）",S,["国内向けの脆弱性情報サイト","JPCERT/CCとIPAが運営"],["CWE・CVSSなどを採用"],["CWE"])
t("CPE","Common Platform Enumeration（共通プラットフォーム一覧）",S,["製品を識別するための名前の付け方"],["製品の識別＝CPE"],["CWE"])
t("CCE","Common Configuration Enumeration（共通セキュリティ設定一覧）",S,["セキュリティ設定項目の識別子"],["設定項目の識別＝CCE"],["CWE"])
# 問10
t("FIPS 140-3","Federal Information Processing Standards Publication 140-3（米国連邦情報処理規格140-3）",S,["暗号モジュールのセキュリティ要求事項","米国NISTが策定"],["暗号モジュール＝FIPS 140"],["暗号モジュール"])
t("暗号モジュール","Cryptographic module（暗号処理を行う部品）",S,["暗号化や鍵管理を行うハード・ソフト","例：HSM"],["FIPS 140-3で評価"],["FIPS 140-3"])
t("WPA3","Wi-Fi Protected Access 3（無線LANの保護規格 第3版）",S,["無線LANの最新の暗号化・認証規格","SAEで総当たりに強い"],["Enhanced Openと区別"],["Enhanced Open"])
# 問11
t("CASB","Cloud Access Security Broker（クラウド利用の仲介セキュリティ）",S,["従業員のクラウド利用を見える化・制御する仕組み","許可外のクラウド利用を発見"],["シャドーITの把握＝CASB"],["シャドーIT"])
t("シャドーIT","Shadow IT（影のIT）",S,["会社が許可していないIT・クラウドを業務で使うこと"],["CASBで検出"],["CASB"])
t("脆弱性診断","Vulnerability assessment（弱点の点検）",S,["システムの弱点を調べる検査"],["CASBの機能ではない"],["CWE"])
t("DDoS攻撃","Distributed Denial of Service（分散型サービス妨害）攻撃",S,["多数の機器から一斉に行うDoS攻撃","例：ボットネットを使う"],["CASBでは防げない"],["DoS攻撃","ボットネット"])
# 問12
t("Enhanced Open","Wi-Fi Enhanced Open（OWE：Opportunistic Wireless Encryption）",S,["パスワードなしで通信を暗号化する無線LAN仕様","公衆無線LAN向け"],["パスワード入力なしで暗号化"],["WPA3","公衆無線LAN"])
t("公衆無線LAN","Public Wi-Fi（誰でも使える無線LAN）",N,["駅や店で無料開放される無線LAN"],["暗号化なしだと盗聴の危険"],["Enhanced Open"])
# 問13
t("EV SSL証明書","Extended Validation SSL certificate（拡張認証SSL証明書）",S,["組織の実在を厳しく確認して発行する証明書"],["HSTSとは無関係"],["サーバ証明書"])
t("TLS再ネゴシエーション","TLS renegotiation（TLSの再交渉）",S,["確立済みのTLSセッション上で再度ハンドシェイクすること"],["HSTSの説明ではない"],["TLS"])
# 問15
t("DNS CAAレコード","Certification Authority Authorization（認証局の承認）レコード",S,["そのドメインの証明書を発行してよいCAをDNSに書く","CAは発行前に確認する"],["不正なサーバ証明書の発行を防ぐ"],["認証局","DNS"])
t("短縮URL","URL shortener（短いURLへの置き換え）",N,["長いURLを短い別URLに置き換える仕組み"],["CAAとは無関係"],[])
t("スパムメール","Spam mail（迷惑メール）",S,["受信者が望まない大量送信メール"],["対策：送信ドメイン認証、OP25B"],["OP25B"])
# 問16
t("PGP","Pretty Good Privacy（かなり良いプライバシー）",S,["メールを暗号化・署名する方式","利用者どうしで公開鍵を信頼し合う"],["公開鍵：メールアドレス（利用者）ごと"],["S/MIME"])
t("S/MIME","Secure/Multipurpose Internet Mail Extensions（安全なMIME）",S,["電子証明書を使うメールの暗号化・署名","CAが証明書を発行"],["公開鍵：メールアドレスごと"],["PGP","デジタル証明書"])
t("SMTP over TLS","SMTP over TLS（TLSで暗号化したSMTP）",S,["メールサーバ間などの通信路を暗号化","STARTTLSで開始"],["公開鍵：メールサーバごと"],["TLS","SMTP"])
# 問17
t("SBOM","Software Bill of Materials（ソフトウェア部品表）",S,["ソフトを構成する部品と依存関係の一覧","脆弱な部品を素早く特定できる"],["部品のリスト＝SBOM"],["CWE","CVSS"])
# 問18
t("TCPヘッダー","TCP header（TCPの見出し情報）",N,["TCPがデータに付ける見出し","ポート番号・シーケンス番号・フラグなど"],["IPアドレス・TTLはIPヘッダー"],["IPヘッダー","ポート番号"])
t("IPヘッダー","IP header（IPの見出し情報）",N,["IPがパケットに付ける見出し","送信元・宛先IP、TTL、プロトコル番号など"],["TCPヘッダーと区別"],["TCPヘッダー","TTL"])
t("プロトコル番号","Protocol number（上位プロトコルの番号）",N,["IPの上に何が載っているかを示す番号","例：TCP＝6、UDP＝17"],["IPヘッダーの項目"],["IPヘッダー"])
# 問19
t("サブミッションポート","Submission port（メール投稿用ポート、587番）",N,["利用者がメールを送信サーバへ出す専用ポート","SMTP-AUTHで認証する"],["迷惑メール対策で25番の代わり"],["OP25B","SMTP-AUTH"])
t("OP25B","Outbound Port 25 Blocking（外向き25番ポートの遮断）",S,["プロバイダ外への25番ポート送信を止める対策","迷惑メールの直接送信を防ぐ"],["代わりに587番を使う"],["サブミッションポート"])
t("FTP","File Transfer Protocol（ファイル転送プロトコル）",N,["ファイルを送受信するプロトコル","制御21番・データ20番"],["暗号化なし"],[])
t("TELNET","TELNET（遠隔操作プロトコル）",N,["遠隔のコンピュータを操作するプロトコル","23番、暗号化なし"],["暗号化版はSSH（22番）"],["SSH"])
t("SSH","Secure Shell（安全なシェル）",S,["暗号化した遠隔ログインのプロトコル","22番ポート"],["TELNETの代わり"],["TELNET"])
# 問20
t("Cache-Control","Cache-Control（キャッシュ制御ヘッダー）",N,["キャッシュの扱いを指示するHTTPヘッダー"],["no-store＝一切保存しない"],["キャッシュ"])
t("キャッシュ","Cache（一時保存）",N,["一度取得したデータを手元に保存する仕組み","次回の表示を速くする"],["機密ページは保存させない"],["Cache-Control"])
t("プロキシサーバ","Proxy server（代理サーバ）",N,["利用者の代わりにWebにアクセスする中継サーバ","キャッシュを持つことがある"],["共有キャッシュに注意"],["キャッシュ","リバースプロキシ"])
# 問21
t("SQL","Structured Query Language（構造化問い合わせ言語）",D,["データベースを操作する言語","例：SELECTで検索"],["条件式の優先順位に注意"],["SELECT文"])
t("SELECT文","SELECT statement（検索文）",D,["表から条件に合う行を取り出す命令","WHEREで条件を指定"],["AND・ORの組合せは括弧から"],["SQL"])
t("論理演算","AND・OR（かつ・または）",D,["条件を組み合わせる演算","ANDは両方、ORはどちらか"],["括弧がなければANDが先"],["SELECT文"])
# 問22
t("ウォークスルー","Walkthrough（机上で歩いて確かめる）",K,["作成者を含む複数人で動きを机上で追うレビュー"],["作成者が説明役として参加"],["インスペクション"])
t("インスペクション","Inspection（検査）",K,["モデレーターなど役割を決めた正式なレビュー"],["役割を決める＝インスペクション"],["ウォークスルー"])
t("サンドイッチテスト","Sandwich test（挟み込みテスト）",K,["上位と下位から同時に進める結合テスト"],["トップダウン＋ボトムアップ"],["トップダウンテスト"])
t("トップダウンテスト","Top-down test（上から下への結合テスト）",K,["上位モジュールから順に結合するテスト","下位はスタブで代用"],["スタブを使う"],["サンドイッチテスト"])
t("並行シミュレーション","Parallel simulation（並行模擬）",M,["監査人のプログラムで同じデータを処理し結果を比べる監査技法"],["システム監査の技法"],[])
# 問23
t("形式手法","Formal methods（形式的手法）",K,["厳密に意味が決まった言語で仕様を書く手法","性質を論理的・数学的に検証する"],["曖昧さのない仕様記述"],["インスペクション"])
t("ブラックボックステスト","Black-box test（中身を見ないテスト）",K,["内部構造を見ず、仕様どおりの動きを確かめる"],["問23イの説明"],["ホワイトボックステスト"])
t("ホワイトボックステスト","White-box test（中身を見るテスト）",K,["内部構造に着目して動作を確かめる"],["問23ウの説明"],["ブラックボックステスト"])
# 問24
t("逓減課金方式","Tapering charge（使うほど単価が下がる課金）",M,["利用量が増えるほど単価が下がる課金","グラフは傾きがだんだん緩やか"],["料金は増えるが増え方が鈍る"],["逓増課金方式","従量課金方式"])
t("逓増課金方式","Increasing charge（使うほど単価が上がる課金）",M,["利用量が増えるほど単価が上がる課金","グラフは傾きがだんだん急"],["逓減の逆"],["逓減課金方式"])
t("従量課金方式","Pay-per-use（使った分だけ払う課金）",M,["利用量に比例して料金がかかる"],["グラフは直線"],["逓減課金方式"])
# 問25
t("マスタデータ","Master data（基本データ）",D,["顧客・商品など業務の基本となるデータ"],["維持管理は業務処理統制"],["ITに係る業務処理統制"])
