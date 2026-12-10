{
const CARDS=[
{"t": "パケット", "r": "packet（小包）", "c": "ネットワーク", "m": ["通信で送る小分けのデータ", "先頭に宛先などの情報を持つ"], "p": ["通信の観測はパケット単位"], "rel": ["IPアドレス", "TCP"], "s": "R4秋 問5"},
{"t": "IPアドレス", "r": "IP＝Internet Protocol（インターネットの通信規約）", "c": "ネットワーク", "m": ["ネットワーク上の住所の番号", "例：192.0.2.10"], "p": ["送信元と宛先の2つがある"], "rel": ["送信元IPアドレス", "宛先IPアドレス"], "s": "R4秋 問5"},
{"t": "送信元IPアドレス", "r": "source IP address", "c": "ネットワーク", "m": ["パケットを送った側の住所", "受け手はここへ返信する"], "p": ["偽装できる点が攻撃に悪用される"], "rel": ["IPスプーフィング"], "s": "R4秋 問5"},
{"t": "宛先IPアドレス", "r": "destination IP address", "c": "ネットワーク", "m": ["パケットを届ける先の住所"], "p": ["ダークネット宛は通常ありえない"], "rel": ["ダークネット"], "s": "R4秋 問5"},
{"t": "ポート番号", "r": "port number（港の番号）", "c": "ネットワーク", "m": ["1台の中のサービスの窓口番号", "例：80はHTTP、443はHTTPS"], "p": ["送信元ポートで応答したサービスがわかる"], "rel": ["80/tcp"], "s": "R4秋 問5"},
{"t": "80/tcp", "r": "HTTPの標準ポート／HTTP＝HyperText Transfer Protocol", "c": "ネットワーク", "m": ["TCPの80番ポート", "Webサーバの窓口"], "p": ["送信元が80/tcp＝Webサーバの応答"], "rel": ["ポート番号", "HTTP"], "s": "R4秋 問5"},
{"t": "TCP", "r": "Transmission Control Protocol（伝送制御プロトコル）", "c": "ネットワーク", "m": ["データを確実に届ける通信の約束事", "接続を確立してから送る"], "p": ["接続開始は3ウェイハンドシェイク"], "rel": ["UDP", "コネクション"], "s": "R4秋 問5"},
{"t": "コネクション", "r": "connection（接続）", "c": "ネットワーク", "m": ["通信する2台の間の接続", "TCPは通信の前に確立する"], "p": ["確立の要求はSYNパケット"], "rel": ["TCP", "SYN"], "s": "R4秋 問5"},
{"t": "クライアント", "r": "client（依頼人）", "c": "ネットワーク", "m": ["サービスを利用する側", "TCPの接続を開始する側"], "p": ["SYNを最初に送る側"], "rel": ["サーバ"], "s": "R4秋 問5"},
{"t": "サーバ", "r": "server（提供する者）", "c": "ネットワーク", "m": ["サービスを提供する側", "接続を受け付けて応答する側"], "p": ["SYNを受けてSYN/ACKを返す"], "rel": ["クライアント"], "s": "R4秋 問5"},
{"t": "TCPフラグ", "r": "TCP flag（目印の旗）", "c": "ネットワーク", "m": ["パケットの役割を示す印", "SYN・ACKなどがある"], "p": ["フラグの組合せで段階を判断"], "rel": ["SYN", "ACK"], "s": "R4秋 問5"},
{"t": "SYN", "r": "SYNchronize（同期する）", "c": "ネットワーク", "m": ["接続したいと伝えるパケット", "3ウェイハンドシェイクの1番目"], "p": ["大量送信がSYN flood攻撃"], "rel": ["SYN/ACK", "SYN flood攻撃"], "s": "R4秋 問5"},
{"t": "SYN/ACK", "r": "SYN＋ACK（同期＋確認応答）", "c": "ネットワーク", "m": ["SYNへの了解の返事", "3ウェイハンドシェイクの2番目"], "p": ["SYNを受けた側が送る", "送信元＝SYNを受けたホスト"], "rel": ["SYN", "ACK"], "s": "R4秋 問5"},
{"t": "ACK", "r": "ACKnowledgement（確認応答）", "c": "ネットワーク", "m": ["受け取ったという確認", "3ウェイハンドシェイクの3番目"], "p": ["来ないと接続待ちが残り続ける"], "rel": ["SYN/ACK"], "s": "R4秋 問5"},
{"t": "3ウェイハンドシェイク", "r": "3-way handshake（3回の握手）", "c": "ネットワーク", "m": ["TCP接続を始める3回のやり取り", "SYN→SYN/ACK→ACK"], "p": ["3回目が来ない状態を悪用＝SYN flood"], "rel": ["TCP", "SYN flood攻撃"], "s": "R4秋 問5"},
{"t": "シーケンス番号", "r": "sequence number（順序番号）", "c": "ネットワーク", "m": ["送るデータの通し番号", "受信側が順番を並べ直す"], "p": ["応答側は相手の番号＋1を返す"], "rel": ["確認応答番号"], "s": "R4秋 問5"},
{"t": "確認応答番号", "r": "acknowledgement number（ACK番号）", "c": "ネットワーク", "m": ["次に受け取りたいデータの番号", "受信済みの範囲を伝える"], "p": ["相手のシーケンス番号＋1"], "rel": ["シーケンス番号"], "s": "R4秋 問5"},
{"t": "ダークネット", "r": "darknet（暗いネット）／未使用のIPアドレス空間", "c": "セキュリティ", "m": ["誰にも割り当てていないIPの範囲", "届く通信はすべて異常"], "p": ["攻撃を観測するセンサーに使う"], "rel": ["バックスキャッタ"], "s": "R4秋 問5"},
{"t": "IPスプーフィング", "r": "IP spoofing（なりすまし）／送信元IPアドレスの偽装", "c": "セキュリティ", "m": ["送信元IPを偽って送ること", "攻撃元を隠せる"], "p": ["返信は偽装したIPへ届く", "偽装元ではTCP接続は完了しない"], "rel": ["SYN flood攻撃"], "s": "R4秋 問5"},
{"t": "DoS攻撃", "r": "DoS＝Denial of Service（サービス拒否）／サービス妨害攻撃", "c": "セキュリティ", "m": ["サービスを止める攻撃", "大量の通信などで負荷をかける"], "p": ["複数台から行うとDDoS攻撃"], "rel": ["DDoS攻撃", "SYN flood攻撃"], "s": "R4秋 問5"},
{"t": "SYN flood攻撃", "r": "SYN＋flood（洪水）／SYNを洪水のように送る", "c": "セキュリティ", "m": ["SYNを大量に送るDoS攻撃", "接続待ちで受付枠が埋まる"], "p": ["送信元IPの偽装とセット", "対策：SYN cookie"], "rel": ["DoS攻撃", "バックスキャッタ"], "s": "R4秋 問5"},
{"t": "バックスキャッタ", "r": "backscatter（後方散乱＝跳ね返り）", "c": "セキュリティ", "m": ["偽装の巻き添えで届く応答", "ダークネットで観測される"], "p": ["応答の送信元が攻撃の被害者"], "rel": ["ダークネット", "IPスプーフィング"], "s": "R4秋 問5"},
{"t": "パスワードリスト攻撃", "r": "list-based attack／リスト型攻撃", "c": "セキュリティ", "m": ["流出したIDとパスワードを使う", "他サイトへのログインを試す"], "p": ["原因はパスワードの使い回し", "対策：使い回し禁止・多要素認証"], "rel": ["ブルートフォース攻撃"], "s": "R4秋 問5"},
{"t": "RADIUS", "r": "Remote Authentication Dial In User Service（遠隔認証の仕組み）", "c": "セキュリティ", "m": ["利用者の認証をまとめて行うプロトコル", "例：社内無線LANのログイン確認", "機器ごとにID管理しなくて済む"], "p": ["AAAを提供する代表例", "UDPを使う"], "rel": ["Diameter", "AAAフレームワーク", "IEEE 802.1X"], "s": "R6秋 問1"},
{"t": "Diameter", "r": "Diameter（直径。RADIUS＝半径の後継の洒落）", "c": "セキュリティ", "m": ["RADIUSの後継のAAAプロトコル", "例：携帯電話網の認証で使用"], "p": ["RADIUSより信頼性・拡張性が高い", "TCPやSCTPを使う"], "rel": ["RADIUS"], "s": "R6秋 問1"},
{"t": "AAAフレームワーク", "r": "Authentication・Authorization・Accounting（認証・認可・アカウンティング）", "c": "セキュリティ", "m": ["利用者管理の3要素の枠組み", "誰か確認→何を許すか→何をしたか記録"], "p": ["3つ目はAccounting", "RADIUS・Diameterが提供"], "rel": ["認証", "認可", "アカウンティング"], "s": "R6秋 問1"},
{"t": "認証", "r": "Authentication（本人確認）", "c": "セキュリティ", "m": ["相手が本人かを確かめること", "例：パスワード、指紋"], "p": ["認可とは別の段階"], "rel": ["認可", "AAAフレームワーク"], "s": "R6秋 問1"},
{"t": "認可", "r": "Authorization（権限の付与）", "c": "セキュリティ", "m": ["認証した相手に何を許すか決めること", "例：管理者だけ設定画面を開ける"], "p": ["認証の後に行う", "OAuthは認可の仕組み"], "rel": ["認証", "OAuth 2.0"], "s": "R6秋 問1"},
{"t": "アカウンティング", "r": "Accounting（記録・課金）", "c": "セキュリティ", "m": ["利用の記録を残すこと", "例：接続時間・通信量の記録", "課金や追跡に使う"], "p": ["AAAの3つ目のA"], "rel": ["AAAフレームワーク"], "s": "R6秋 問1"},
{"t": "Activation", "r": "Activation（有効化・起動）", "c": "その他", "m": ["機能やライセンスを使える状態にすること", "AAAの要素ではない"], "p": ["問1の誤りの選択肢"], "rel": ["AAAフレームワーク"], "s": "R6秋 問1"},
{"t": "監査", "r": "Audit（監査）", "c": "マネジメント", "m": ["基準どおりかを第三者が点検すること", "例：システム監査"], "p": ["AAAの要素ではない"], "rel": ["アカウンティング"], "s": "R6秋 問1"},
{"t": "AR", "r": "Augmented Reality（拡張現実）", "c": "その他", "m": ["現実の映像に情報を重ねる技術", "例：スマホゲームのキャラ表示"], "p": ["セキュリティ用語ではない"], "rel": [], "s": "R6秋 問1"},
{"t": "Adversarial Examples攻撃", "r": "Adversarial Examples（敵対的サンプル）", "c": "セキュリティ", "m": ["AIをだますよう細工した入力", "人には見えないノイズを画像に加える", "AIの判定を誤らせる"], "p": ["画像に微小な変化→誤判定"], "rel": ["Model Inversion攻撃"], "s": "R6秋 問2"},
{"t": "Model Inversion攻撃", "r": "Model Inversion（モデル反転）攻撃", "c": "セキュリティ", "m": ["AIの出力から学習データを推測する攻撃", "例：顔認識AIから顔画像を復元"], "p": ["狙いは学習データの漏えい"], "rel": ["Adversarial Examples攻撃"], "s": "R6秋 問2"},
{"t": "Adaptively Chosen Message攻撃", "r": "Adaptively Chosen Message（適応的選択メッセージ）攻撃", "c": "セキュリティ", "m": ["デジタル署名への攻撃モデル", "攻撃者が選んだ文に署名させ続ける", "署名の偽造を狙う"], "p": ["AIへの攻撃ではない"], "rel": ["デジタル署名"], "s": "R6秋 問2"},
{"t": "DRDoS攻撃", "r": "Distributed Reflection Denial of Service（分散反射型サービス妨害）", "c": "セキュリティ", "m": ["多数のサーバの応答を被害者へ集める攻撃", "送信元を被害者に偽装して要求する", "例：NTPリフレクション攻撃"], "p": ["反射＋増幅で大量通信"], "rel": ["NTPリフレクション攻撃", "Smurf攻撃", "DoS攻撃"], "s": "R6秋 問2"},
{"t": "MITRE ATT&CK", "r": "MITRE ATT&CK（マイター アタック。攻撃の戦術・技術・知識）", "c": "セキュリティ", "m": ["攻撃者の手口を分類した知識ベース", "戦術（目的）ごとに技術を整理", "米国MITRE社が公開"], "p": ["攻撃手法のナレッジベース"], "rel": ["サイバーキルチェーン", "STIX"], "s": "R6秋 問3"},
{"t": "サイバーキルチェーン", "r": "Cyber Kill Chain（攻撃の連鎖）", "c": "セキュリティ", "m": ["標的型攻撃を7段階に分けたモデル", "偵察→武器化→配送→攻撃→インストール→遠隔操作→目的実行"], "p": ["段階のモデル。手法の知識ベースではない"], "rel": ["MITRE ATT&CK"], "s": "R6秋 問3"},
{"t": "CVSS", "r": "Common Vulnerability Scoring System（共通脆弱性評価システム）", "c": "セキュリティ", "m": ["脆弱性の深刻度を0〜10で表す基準", "例：9.8は緊急"], "p": ["脆弱性の評価。手口の分類ではない"], "rel": ["脆弱性"], "s": "R6秋 問3"},
{"t": "STIX", "r": "Structured Threat Information eXpression（脅威情報構造化記述形式）", "c": "セキュリティ", "m": ["脅威情報を書くための共通形式", "攻撃者・手口などを決まった形で記述"], "p": ["記述形式＝STIX、交換手順＝TAXII"], "rel": ["TAXII", "脅威インテリジェンス"], "s": "R6秋 問3"},
{"t": "TAXII", "r": "Trusted Automated eXchange of Indicator Information（検知指標情報自動交換手順）", "c": "セキュリティ", "m": ["STIXの情報を自動でやり取りする手順", "組織間の脅威情報共有に使う"], "p": ["STIXを運ぶプロトコル"], "rel": ["STIX"], "s": "R6秋 問3"},
{"t": "UDP", "r": "User Datagram Protocol（利用者データグラムプロトコル）", "c": "ネットワーク", "m": ["接続確立をしない軽い通信方式", "例：動画配信、DNS、NTP", "速いが届いた確認はない"], "p": ["ハンドシェイクがない→偽装しやすい"], "rel": ["TCP", "DTLS"], "s": "R6秋 問4"},
{"t": "NTP", "r": "Network Time Protocol（時刻同期プロトコル）", "c": "ネットワーク", "m": ["機器の時計を合わせるプロトコル", "UDP 123番ポートを使う"], "p": ["UDPなので送信元を偽装しやすい"], "rel": ["NTPリフレクション攻撃", "UDP"], "s": "R6秋 問4"},
{"t": "ICMPエコー要求", "r": "ICMP Echo Request（応答要求）", "c": "ネットワーク", "m": ["相手が生きているか確かめる問合せ", "pingコマンドが送る"], "p": ["返事はEcho Reply"], "rel": ["ICMP", "Echo Reply", "Smurf攻撃"], "s": "R6秋 問4"},
{"t": "NTPリフレクション攻撃", "r": "NTP reflection（反射）攻撃", "c": "セキュリティ", "m": ["NTPサーバの大きな応答を被害者へ送らせる攻撃", "送信元を被害者のIPに偽装する", "小さな要求→大きな応答で増幅"], "p": ["偽装＋応答が大きくなる要求", "例：monlistコマンド"], "rel": ["DRDoS攻撃", "増幅攻撃", "NTP"], "s": "R6秋 問4"},
{"t": "増幅攻撃", "r": "Amplification（増幅）攻撃", "c": "セキュリティ", "m": ["小さな要求で大きな応答を出させる攻撃", "例：DNS・NTPの悪用"], "p": ["リフレクションと組み合わせる"], "rel": ["NTPリフレクション攻撃", "DRDoS攻撃"], "s": "R6秋 問4"},
{"t": "量子コンピュータ", "r": "Quantum Computer（量子計算機）", "c": "その他", "m": ["量子の性質で計算するコンピュータ", "特定の計算が非常に速い"], "p": ["RSAなどの公開鍵暗号を破る恐れ"], "rel": ["ショアのアルゴリズム", "PQC"], "s": "R6秋 問5"},
{"t": "量子アニーリング", "r": "Quantum Annealing（量子焼きなまし）", "c": "その他", "m": ["組合せ最適化に特化した量子計算方式", "例：配送ルートの最適化"], "p": ["暗号方式ではない"], "rel": ["量子コンピュータ"], "s": "R6秋 問5"},
{"t": "量子鍵配送", "r": "QKD：Quantum Key Distribution（量子鍵配送）", "c": "セキュリティ", "m": ["量子の性質で鍵を安全に共有する方式", "盗聴されると状態が変わり気付ける"], "p": ["量子暗号の中心技術"], "rel": ["量子暗号", "量子通信路"], "s": "R6秋 問5"},
{"t": "RSA", "r": "Rivest・Shamir・Adleman（考案者3人の頭文字）", "c": "セキュリティ", "m": ["代表的な公開鍵暗号", "素因数分解の難しさが安全性の根拠"], "p": ["量子計算機で破られる恐れ"], "rel": ["公開鍵暗号方式", "素因数分解"], "s": "R6秋 問5"},
{"t": "素因数分解", "r": "Prime factorization（素数の積に分けること）", "c": "その他", "m": ["数を素数のかけ算に分解すること", "例：15＝3×5", "大きな数ほど非常に難しい"], "p": ["RSA暗号の安全性の根拠"], "rel": ["RSA", "ショアのアルゴリズム"], "s": "R6秋 問5"},
{"t": "ショアのアルゴリズム", "r": "Shor's algorithm（ショアの解法）", "c": "セキュリティ", "m": ["量子計算で素因数分解を速く解く方法", "RSA暗号の解読につながる"], "p": ["暗号を破る技術。PQCではない"], "rel": ["素因数分解", "量子コンピュータ"], "s": "R6秋 問5"},
{"t": "PQC", "r": "Post-Quantum Cryptography（耐量子計算機暗号）", "c": "セキュリティ", "m": ["量子コンピュータでも破れない暗号", "例：格子暗号", "今の公開鍵暗号の置き換え候補"], "p": ["量子計算機でも解読困難な暗号方式"], "rel": ["量子コンピュータ", "量子暗号"], "s": "R6秋 問5"},
{"t": "ICMP", "r": "Internet Control Message Protocol（インターネット制御通知プロトコル）", "c": "ネットワーク", "m": ["IP通信の異常や状態を伝えるプロトコル", "例：ping、到達不能の通知"], "p": ["メッセージの種類が問われる"], "rel": ["ICMPエコー要求", "Redirect", "Destination Unreachable"], "s": "R6秋 問6"},
{"t": "ブロードキャストアドレス", "r": "Broadcast address（一斉送信アドレス）", "c": "ネットワーク", "m": ["同じネットワークの全機器宛のアドレス", "例：192.168.1.255"], "p": ["1つ送ると全員が受け取る→Smurfに悪用"], "rel": ["Smurf攻撃"], "s": "R6秋 問6"},
{"t": "Smurf攻撃", "r": "Smurf（スマーフ）攻撃", "c": "セキュリティ", "m": ["ICMPエコー要求を悪用したDoS攻撃", "送信元＝被害者、宛先＝ブロードキャスト", "多数の機器の応答が被害者に集中"], "p": ["ICMP＋ブロードキャスト＋送信元偽装"], "rel": ["ICMPエコー要求", "ブロードキャストアドレス", "DRDoS攻撃"], "s": "R6秋 問6"},
{"t": "Ping of Death", "r": "Ping of Death（死のping）", "c": "セキュリティ", "m": ["規定より大きいpingで相手を落とす攻撃", "古いOSの不具合を狙った"], "p": ["問6イの説明"], "rel": ["ICMP"], "s": "R6秋 問6"},
{"t": "ボットネット", "r": "Botnet（ロボットのネットワーク）", "c": "セキュリティ", "m": ["乗っ取られた多数の端末の集まり", "攻撃者の指令で一斉に攻撃する"], "p": ["DDoSやスパム送信に使われる"], "rel": ["DoS攻撃", "C&Cサーバ"], "s": "R6秋 問6"},
{"t": "なりすましメール", "r": "Spoofed mail（送信者を偽ったメール）", "c": "セキュリティ", "m": ["送信者を偽って送るメール", "例：銀行を装ったフィッシング"], "p": ["対策：送信ドメイン認証"], "rel": ["SPF", "DKIM", "DMARC"], "s": "R6秋 問6"},
{"t": "IdP", "r": "Identity Provider（認証情報の提供者）", "c": "セキュリティ", "m": ["利用者の認証を担当するサービス", "例：Googleでログイン", "他のサービスに認証結果を渡す"], "p": ["SSO・SAML・OIDCの中心"], "rel": ["SAML", "シングルサインオン"], "s": "R6秋 問7"},
{"t": "パスキー", "r": "Passkey（パスワードの代わりの鍵）", "c": "セキュリティ", "m": ["FIDOの仕組みでログインする方式", "端末の指紋・顔認証で解錠", "パスワードを使わない"], "p": ["生体情報は端末から出ない"], "rel": ["FIDO", "生体認証"], "s": "R6秋 問7"},
{"t": "FIDO", "r": "Fast IDentity Online（高速オンライン認証）", "c": "セキュリティ", "m": ["パスワードを使わない認証の標準規格", "公開鍵暗号の署名で本人確認"], "p": ["サーバには公開鍵だけ登録", "生体情報はサーバに送らない"], "rel": ["パスキー", "FIDO認証器", "公開鍵暗号方式"], "s": "R6秋 問7"},
{"t": "FIDO認証器", "r": "FIDO Authenticator（認証器）", "c": "セキュリティ", "m": ["秘密鍵を持ち署名する装置", "例：スマホ、USBキー", "生体認証で利用者を確認"], "p": ["生体照合は認証器の中だけで行う"], "rel": ["FIDO", "秘密鍵"], "s": "R6秋 問7"},
{"t": "生体認証", "r": "Biometric authentication（身体の特徴による認証）", "c": "セキュリティ", "m": ["指紋・顔・静脈などで本人確認", "忘れない・なくさない"], "p": ["FIDOでは端末内で照合"], "rel": ["パスキー", "FIDO認証器"], "s": "R6秋 問7"},
{"t": "公開鍵暗号方式", "r": "Public key cryptography（公開鍵暗号）", "c": "セキュリティ", "m": ["暗号化と復号で別の鍵を使う方式", "例：RSA、楕円曲線暗号", "鍵の受け渡し問題を解決"], "p": ["暗号化＝相手の公開鍵"], "rel": ["共通鍵暗号方式", "RSA"], "s": "R6秋 問7"},
{"t": "秘密鍵", "r": "Private key（本人だけが持つ鍵）", "c": "セキュリティ", "m": ["公開鍵と対になる非公開の鍵", "署名の作成や復号に使う"], "p": ["絶対に外へ出さない"], "rel": ["公開鍵", "デジタル署名"], "s": "R6秋 問7"},
{"t": "公開鍵", "r": "Public key（公開する鍵）", "c": "セキュリティ", "m": ["誰に渡してもよい鍵", "署名の検証や暗号化に使う"], "p": ["秘密鍵と必ずペア"], "rel": ["秘密鍵", "公開鍵暗号方式"], "s": "R6秋 問7"},
{"t": "デジタル署名", "r": "Digital signature（電子的な署名）", "c": "セキュリティ", "m": ["秘密鍵で作り公開鍵で確かめる署名", "送り主の確認と改ざん検知"], "p": ["署名＝秘密鍵、検証＝公開鍵"], "rel": ["秘密鍵", "公開鍵", "公開鍵暗号方式"], "s": "R6秋 問7"},
{"t": "チャレンジレスポンス認証", "r": "Challenge-Response（問いかけと応答）", "c": "セキュリティ", "m": ["毎回違う問いに応答して本人確認", "パスワード自体は送らない"], "p": ["盗聴・再送攻撃に強い"], "rel": ["FIDO", "デジタル署名"], "s": "R6秋 問7"},
{"t": "シングルサインオン", "r": "SSO：Single Sign-On（一度のログイン）", "c": "セキュリティ", "m": ["1回のログインで複数システムを使える仕組み", "パスワード管理の手間が減る"], "p": ["方式：SAML、エージェント、リバースプロキシ、代理認証"], "rel": ["SAML", "リバースプロキシ方式", "IdP"], "s": "R6秋 問8"},
{"t": "SAML", "r": "Security Assertion Markup Language（セキュリティ表明マークアップ言語）", "c": "セキュリティ", "m": ["認証結果をXMLでやり取りする規格", "IdPが発行し、各サービスが信頼する"], "p": ["ドメインをまたぐSSOに使う", "利用者IDを自動生成はしない"], "rel": ["IdP", "シングルサインオン"], "s": "R6秋 問8"},
{"t": "エージェント方式", "r": "Agent（代理プログラム）方式", "c": "セキュリティ", "m": ["各サーバにSSO用の部品を入れる方式", "部品が認証状態を確認する"], "p": ["サーバ側の改修が必要"], "rel": ["シングルサインオン"], "s": "R6秋 問8"},
{"t": "代理認証方式", "r": "Proxy authentication（代理入力）方式", "c": "セキュリティ", "m": ["PCの部品がログイン画面に代理入力する方式", "対象システムの改修が不要"], "p": ["問8イの説明はこれ"], "rel": ["シングルサインオン"], "s": "R6秋 問8"},
{"t": "リバースプロキシ方式", "r": "Reverse proxy（逆向きの代理サーバ）方式", "c": "セキュリティ", "m": ["サーバの手前の中継サーバで認証する方式", "全通信がこの中継サーバを通る"], "p": ["通信が集中→負荷・単一障害点"], "rel": ["シングルサインオン", "リバースプロキシ"], "s": "R6秋 問8"},
{"t": "リバースプロキシ", "r": "Reverse proxy（逆代理サーバ）", "c": "ネットワーク", "m": ["Webサーバの前に置く中継サーバ", "利用者は中継サーバにアクセスする"], "p": ["負荷分散・SSO・WAF設置に使う"], "rel": ["リバースプロキシ方式", "WAF"], "s": "R6秋 問8"},
{"t": "量子通信路", "r": "Quantum channel（量子の通信路）", "c": "セキュリティ", "m": ["光子1粒ずつで情報を送る通信路", "盗み見ると状態が壊れる"], "p": ["量子鍵配送で使う"], "rel": ["量子鍵配送"], "s": "R6秋 問9"},
{"t": "量子ビット", "r": "Qubit（キュービット）", "c": "その他", "m": ["0と1を重ね合わせて持てる情報単位", "量子コンピュータの計算単位"], "p": ["量子暗号の説明としては誤り"], "rel": ["量子コンピュータ"], "s": "R6秋 問9"},
{"t": "量子暗号", "r": "Quantum cryptography（量子の性質を使う暗号）", "c": "セキュリティ", "m": ["量子鍵配送で共有した鍵で暗号化する方式", "鍵を使い捨てにする", "盗聴は原理的に検知できる"], "p": ["量子通信路で乱数列を共有→使い捨て鍵"], "rel": ["量子鍵配送", "ワンタイムパッド", "PQC"], "s": "R6秋 問9"},
{"t": "ワンタイムパッド", "r": "One-time pad（使い捨ての鍵）", "c": "セキュリティ", "m": ["平文と同じ長さの乱数鍵を一度だけ使う暗号", "正しく使えば解読不可能"], "p": ["量子暗号はこの鍵配送に量子を使う"], "rel": ["量子暗号", "共通鍵暗号方式"], "s": "R6秋 問9"},
{"t": "共通鍵暗号方式", "r": "Symmetric key cryptography（共通鍵暗号）", "c": "セキュリティ", "m": ["暗号化と復号に同じ鍵を使う方式", "例：AES", "高速だが鍵の受け渡しが課題"], "p": ["鍵の安全な共有が弱点"], "rel": ["公開鍵暗号方式", "ワンタイムパッド"], "s": "R6秋 問9"},
{"t": "SMTP", "r": "Simple Mail Transfer Protocol（簡易メール転送プロトコル）", "c": "ネットワーク", "m": ["メールを送るためのプロトコル", "25番・587番ポートを使う"], "p": ["送信元を簡単に偽れる"], "rel": ["SMTP-AUTH", "送信ドメイン認証"], "s": "R6秋 問10"},
{"t": "DNS", "r": "Domain Name System（ドメイン名の仕組み）", "c": "ネットワーク", "m": ["ドメイン名とIPアドレスを対応させる仕組み", "例：example.com→192.0.2.1"], "p": ["SPF・DKIM・DMARCの情報もDNSに置く"], "rel": ["SPF", "DKIM"], "s": "R6秋 問10"},
{"t": "送信ドメイン認証", "r": "Sender domain authentication（送信元ドメインの確認）", "c": "セキュリティ", "m": ["メールの送信元ドメインが本物か確かめる技術", "SPF・DKIM・DMARCがある"], "p": ["なりすましメール対策"], "rel": ["SPF", "DKIM", "DMARC"], "s": "R6秋 問10"},
{"t": "SPF", "r": "Sender Policy Framework（送信者ポリシーの枠組み）", "c": "セキュリティ", "m": ["送信を許すサーバのIPをDNSに公開する方式", "受信側が送信元IPと照合"], "p": ["IPアドレスで確認"], "rel": ["DKIM", "DMARC", "DNS"], "s": "R6秋 問10"},
{"t": "DKIM", "r": "DomainKeys Identified Mail（ドメイン鍵で識別するメール）", "c": "セキュリティ", "m": ["メールに電子署名を付ける方式", "公開鍵はDNSに公開", "改ざんも検知できる"], "p": ["署名で確認"], "rel": ["SPF", "DMARC", "デジタル署名"], "s": "R6秋 問10"},
{"t": "DMARC", "r": "Domain-based Message Authentication, Reporting and Conformance（ドメインベースの認証・報告・適合）", "c": "セキュリティ", "m": ["SPF・DKIM失敗時の扱いを送信側が指定する仕組み", "例：拒否・隔離・何もしない", "結果のレポートも受け取れる"], "p": ["失敗時の処理方針を指定＝DMARC"], "rel": ["SPF", "DKIM"], "s": "R6秋 問10"},
{"t": "SMTP-AUTH", "r": "SMTP Authentication（メール送信時の認証）", "c": "セキュリティ", "m": ["メール送信時に利用者を認証する仕組み", "IDとパスワードで送信者を確認"], "p": ["送信サーバの不正利用対策。ドメイン認証ではない"], "rel": ["SMTP"], "s": "R6秋 問10"},
{"t": "SOAR", "r": "Security Orchestration, Automation and Response（セキュリティの連携・自動化・対応）", "c": "セキュリティ", "m": ["セキュリティ運用を自動化する技術", "脅威情報を使い対応手順を自動実行"], "p": ["運用の自動化・インシデント対応の効率化"], "rel": ["SIEM", "脅威インテリジェンス"], "s": "R6秋 問11"},
{"t": "SIEM", "r": "Security Information and Event Management（セキュリティ情報・イベント管理）", "c": "セキュリティ", "m": ["各機器のログを集めて相関分析する仕組み", "攻撃の兆候を見つける"], "p": ["ログ集約・相関分析＝SIEM"], "rel": ["SOAR", "ログ"], "s": "R6秋 問11"},
{"t": "脅威インテリジェンス", "r": "Threat intelligence（脅威情報）", "c": "セキュリティ", "m": ["攻撃者や手口に関する分析済みの情報", "例：悪性IPアドレスの一覧"], "p": ["防御や検知に活用する"], "rel": ["STIX", "SOAR"], "s": "R6秋 問11"},
{"t": "ゼロトラスト", "r": "Zero Trust（何も信頼しない）", "c": "セキュリティ", "m": ["社内外を問わず全アクセスを検証する考え方", "境界防御だけに頼らない"], "p": ["問11イの説明"], "rel": ["境界防御"], "s": "R6秋 問11"},
{"t": "ファイアウォール", "r": "Firewall（防火壁）", "c": "セキュリティ", "m": ["通信を許可・拒否で制御する装置", "IPアドレスやポートで判断"], "p": ["中身の攻撃は防げない→WAF・IPS"], "rel": ["WAF", "IPS"], "s": "R6秋 問11"},
{"t": "マルウェア", "r": "Malware（悪意のあるソフトウェア）", "c": "セキュリティ", "m": ["害を与えるソフトの総称", "例：ウイルス、ランサムウェア"], "p": ["対策ソフトで検知・駆除"], "rel": ["ボットネット"], "s": "R6秋 問11"},
{"t": "IDS", "r": "Intrusion Detection System（侵入検知システム）", "c": "セキュリティ", "m": ["不正な通信を検知して知らせる装置", "遮断はしない"], "p": ["IDS＝検知、IPS＝防止"], "rel": ["IPS"], "s": "R6秋 問11"},
{"t": "HTTP", "r": "HyperText Transfer Protocol（ハイパーテキスト転送プロトコル）", "c": "ネットワーク", "m": ["WebブラウザとWebサーバの通信規約", "リクエストとレスポンスでやり取り"], "p": ["ヘッダーでセキュリティ設定できる"], "rel": ["HTTPリクエスト", "HTTPレスポンスヘッダー"], "s": "R6秋 問12"},
{"t": "HTTPリクエスト", "r": "HTTP request（HTTPの要求）", "c": "ネットワーク", "m": ["ブラウザがサーバに送る要求", "例：ページ取得、フォーム送信"], "p": ["パラメータに攻撃が仕込まれる"], "rel": ["HTTP", "WAF"], "s": "R6秋 問12"},
{"t": "RFC", "r": "Request for Comments（コメント募集）", "c": "ネットワーク", "m": ["インターネット技術の標準文書", "例：HTTPの仕様"], "p": ["規格の出典として登場"], "rel": [], "s": "R6秋 問12"},
{"t": "WAF", "r": "Web Application Firewall（Webアプリケーション用ファイアウォール）", "c": "セキュリティ", "m": ["Webアプリへの攻撃を通信の中身で防ぐ装置", "例：SQLインジェクションの遮断"], "p": ["誤検知・見逃しが問われる"], "rel": ["フォールスポジティブ", "ファイアウォール"], "s": "R6秋 問12"},
{"t": "フォールスポジティブ", "r": "False positive（誤検知）", "c": "セキュリティ", "m": ["正常なものを攻撃と判定すること", "例：数式の「<」で遮断"], "p": ["正常→遮断＝フォールスポジティブ"], "rel": ["フォールスネガティブ", "WAF"], "s": "R6秋 問12"},
{"t": "フォールスネガティブ", "r": "False negative（見逃し）", "c": "セキュリティ", "m": ["攻撃を正常と判定して通すこと", "例：分割された攻撃を素通し"], "p": ["攻撃→通過＝フォールスネガティブ"], "rel": ["フォールスポジティブ"], "s": "R6秋 問12"},
{"t": "インラインモード", "r": "Inline mode（経路の途中に入る形）", "c": "ネットワーク", "m": ["通信が装置を必ず通る設置方法", "通信を止められる"], "p": ["ミラーポート接続は遮断できない"], "rel": ["ミラーポート", "IPS"], "s": "R6秋 問13"},
{"t": "ミラーポート", "r": "Mirror port（複製ポート）", "c": "ネットワーク", "m": ["スイッチの通信のコピーを出すポート", "監視装置をつなぐ"], "p": ["コピーを見るだけで遮断は不可"], "rel": ["インラインモード", "ネットワークタップ"], "s": "R6秋 問13"},
{"t": "スイッチ", "r": "Switch（L2スイッチ）", "c": "ネットワーク", "m": ["同じネットワーク内で通信を振り分ける機器", "MACアドレスで宛先を判断"], "p": ["ミラーポートを持つ"], "rel": ["ミラーポート", "ルータ"], "s": "R6秋 問13"},
{"t": "IPS", "r": "Intrusion Prevention System（侵入防止システム）", "c": "セキュリティ", "m": ["不正な通信を検知して遮断する装置", "通信経路上に置く"], "p": ["遮断するにはインラインで設置"], "rel": ["IDS", "インラインモード"], "s": "R6秋 問13"},
{"t": "アノマリ型", "r": "Anomaly（異常）検知型", "c": "セキュリティ", "m": ["普段の通信を定義し、外れたら不正と判断", "未知の攻撃も見つけられる"], "p": ["正常を定義→外れを検知", "誤検知が多め"], "rel": ["シグネチャ型"], "s": "R6秋 問13"},
{"t": "シグネチャ型", "r": "Signature（特徴パターン）検知型", "c": "セキュリティ", "m": ["攻撃のパターンを定義し、一致したら不正", "既知の攻撃に強い"], "p": ["異常を定義→一致を検知", "未知の攻撃に弱い"], "rel": ["アノマリ型"], "s": "R6秋 問13"},
{"t": "Cookie", "r": "Cookie（クッキー）", "c": "ネットワーク", "m": ["ブラウザに保存する小さなデータ", "例：ログイン状態の保持"], "p": ["属性で安全性を高める"], "rel": ["HttpOnly属性", "Secure属性"], "s": "R6秋 問14"},
{"t": "iframe", "r": "inline frame（埋め込み枠）", "c": "ネットワーク", "m": ["ページの中に別ページを表示する仕組み"], "p": ["クリックジャッキングに悪用"], "rel": ["クリックジャッキング"], "s": "R6秋 問14"},
{"t": "HTTPレスポンスヘッダー", "r": "HTTP response header（応答の見出し情報）", "c": "ネットワーク", "m": ["サーバが応答に付ける付加情報", "ブラウザの動作を指示できる"], "p": ["セキュリティ設定の置き場所"], "rel": ["X-Frame-Options", "HSTS"], "s": "R6秋 問14"},
{"t": "クリックジャッキング", "r": "Clickjacking（クリックの乗っ取り）", "c": "セキュリティ", "m": ["透明な画面を重ねて誤クリックさせる攻撃", "別サイトをiframeで透明に重ねる"], "p": ["対策：X-Frame-Options"], "rel": ["X-Frame-Options", "iframe"], "s": "R6秋 問14"},
{"t": "X-Frame-Options", "r": "X-Frame-Options（フレーム表示の設定）", "c": "セキュリティ", "m": ["他サイトのフレーム内表示を禁止するヘッダー", "値：DENY、SAMEORIGIN"], "p": ["クリックジャッキング対策"], "rel": ["クリックジャッキング", "HTTPレスポンスヘッダー"], "s": "R6秋 問14"},
{"t": "HttpOnly属性", "r": "HttpOnly（HTTP通信専用）属性", "c": "セキュリティ", "m": ["JavaScriptからCookieを読めなくする設定"], "p": ["XSSでのCookie盗難対策"], "rel": ["Cookie", "XSS"], "s": "R6秋 問14"},
{"t": "Secure属性", "r": "Secure（安全）属性", "c": "セキュリティ", "m": ["HTTPSのときだけCookieを送る設定"], "p": ["盗聴によるCookie漏えい対策"], "rel": ["Cookie", "HSTS"], "s": "R6秋 問14"},
{"t": "HSTS", "r": "HTTP Strict Transport Security（HTTP厳格通信保護）", "c": "セキュリティ", "m": ["以後HTTPSだけで接続させるヘッダー", "ヘッダー名：Strict-Transport-Security"], "p": ["HTTPへの格下げ攻撃対策"], "rel": ["Secure属性"], "s": "R6秋 問14"},
{"t": "XSS", "r": "Cross-Site Scripting（クロスサイトスクリプティング）", "c": "セキュリティ", "m": ["Webページに不正なスクリプトを埋め込む攻撃", "Cookie盗難などに使われる"], "p": ["対策：出力時のエスケープ"], "rel": ["HttpOnly属性"], "s": "R6秋 問14"},
{"t": "ペイロード", "r": "Payload（積み荷）", "c": "ネットワーク", "m": ["パケットの見出しを除いた中身", "送りたいデータ本体"], "p": ["暗号化の対象として登場"], "rel": ["パケット"], "s": "R6秋 問15"},
{"t": "PPP", "r": "Point-to-Point Protocol（2点間接続プロトコル）", "c": "ネットワーク", "m": ["2台を1対1でつなぐ通信規約", "例：昔のダイヤルアップ接続"], "p": ["認証にPAP・CHAPを使う"], "rel": ["CHAP"], "s": "R6秋 問15"},
{"t": "TLS", "r": "Transport Layer Security（トランスポート層セキュリティ）", "c": "セキュリティ", "m": ["TCP通信を暗号化するプロトコル", "例：HTTPSの鍵マーク"], "p": ["TCP上で動く。UDP版はDTLS"], "rel": ["DTLS", "TCP"], "s": "R6秋 問15"},
{"t": "DTLS", "r": "Datagram Transport Layer Security（データグラム用TLS）", "c": "セキュリティ", "m": ["UDP通信を暗号化するTLS", "例：音声通話、VPN"], "p": ["UDPのペイロードを暗号化"], "rel": ["TLS", "UDP"], "s": "R6秋 問15"},
{"t": "IPsec", "r": "IP Security（IPのセキュリティ）", "c": "セキュリティ", "m": ["ネットワーク層でIPパケットを暗号化する規格", "例：拠点間VPN"], "p": ["ネットワーク層のトンネリング"], "rel": ["L2TP", "VPN", "トンネリング"], "s": "R6秋 問15"},
{"t": "CHAP", "r": "Challenge Handshake Authentication Protocol（チャレンジ認証）", "c": "セキュリティ", "m": ["PPPのチャレンジレスポンス認証", "パスワードを直接送らない"], "p": ["問15イの説明に近い"], "rel": ["PPP", "チャレンジレスポンス認証"], "s": "R6秋 問15"},
{"t": "OAuth 2.0", "r": "Open Authorization 2.0（オープン認可）", "c": "セキュリティ", "m": ["他サービスへ限定的なアクセスを許す仕組み", "パスワードを渡さずトークンで許可"], "p": ["認可サーバがアクセストークンを発行"], "rel": ["アクセストークン", "認可サーバ"], "s": "R6秋 問16"},
{"t": "リソースオーナー", "r": "Resource owner（資源の持ち主）", "c": "セキュリティ", "m": ["データの持ち主＝利用者"], "p": ["OAuthで許可を出す人"], "rel": ["OAuth 2.0"], "s": "R6秋 問16"},
{"t": "認可サーバ", "r": "Authorization server（認可を出すサーバ）", "c": "セキュリティ", "m": ["利用者の同意を得てトークンを出すサーバ"], "p": ["問16ではWebサービスCが兼ねる"], "rel": ["OAuth 2.0", "アクセストークン"], "s": "R6秋 問16"},
{"t": "アクセストークン", "r": "Access token（アクセス許可証）", "c": "セキュリティ", "m": ["リソースへのアクセスを許す証明", "範囲と期限が限られている"], "p": ["発行するのは認可サーバ"], "rel": ["OAuth 2.0"], "s": "R6秋 問16"},
{"t": "デジタル証明書", "r": "Digital certificate（電子証明書）", "c": "セキュリティ", "m": ["公開鍵の持ち主を認証局が証明するもの", "例：サーバ証明書"], "p": ["OAuthでは使わない"], "rel": ["公開鍵"], "s": "R6秋 問16"},
{"t": "アクセスポイント", "r": "Access Point（無線LANの親機）", "c": "ネットワーク", "m": ["無線端末を有線LANにつなぐ機器"], "p": ["802.1Xではオーセンティケータ"], "rel": ["オーセンティケータ"], "s": "R6秋 問17"},
{"t": "IEEE 802.1X", "r": "IEEE 802.1X（ポート単位の認証規格）", "c": "セキュリティ", "m": ["LANにつなぐ前に利用者を認証する規格", "3役：サプリカント、オーセンティケータ、認証サーバ"], "p": ["AP＝オーセンティケータ＋RADIUSクライアント"], "rel": ["サプリカント", "オーセンティケータ", "RADIUS"], "s": "R6秋 問17"},
{"t": "サプリカント", "r": "Supplicant（申請者）", "c": "セキュリティ", "m": ["認証を受ける端末側のソフト", "例：PC、スマホ"], "p": ["PCに実装する"], "rel": ["IEEE 802.1X"], "s": "R6秋 問17"},
{"t": "オーセンティケータ", "r": "Authenticator（認証の仲介役）", "c": "セキュリティ", "m": ["端末と認証サーバの間を仲介する機器", "例：無線LANアクセスポイント"], "p": ["RADIUSクライアントを兼ねる"], "rel": ["IEEE 802.1X", "アクセスポイント"], "s": "R6秋 問17"},
{"t": "EAP", "r": "Extensible Authentication Protocol（拡張可能な認証プロトコル）", "c": "セキュリティ", "m": ["802.1Xで使う認証の手順", "例：EAP-TLS（証明書で認証）"], "p": ["方式によって認証方法を選べる"], "rel": ["IEEE 802.1X"], "s": "R6秋 問17"},
{"t": "OSI参照モデル", "r": "OSI reference model（開放型システム間相互接続の参照モデル）", "c": "ネットワーク", "m": ["通信の機能を7つの層に分けたモデル", "物理・データリンク・ネットワーク・トランスポート・セッション・プレゼンテーション・アプリケーション"], "p": ["何層の技術かがよく問われる"], "rel": ["ネットワーク層", "データリンク層"], "s": "R6秋 問18"},
{"t": "ネットワーク層", "r": "Network layer（第3層）", "c": "ネットワーク", "m": ["宛先までの経路を決める層", "IPが代表"], "p": ["IPsecはこの層"], "rel": ["OSI参照モデル"], "s": "R6秋 問18"},
{"t": "データリンク層", "r": "Data link layer（第2層）", "c": "ネットワーク", "m": ["隣の機器との通信を担う層", "例：イーサネット、PPP"], "p": ["L2TP・PPTPはこの層を運ぶ"], "rel": ["OSI参照モデル"], "s": "R6秋 問18"},
{"t": "トンネリング", "r": "Tunneling（トンネル化）", "c": "ネットワーク", "m": ["パケットを別のパケットに包んで運ぶこと", "例：VPN"], "p": ["包む＝カプセル化"], "rel": ["カプセル化", "IPsec"], "s": "R6秋 問18"},
{"t": "カプセル化", "r": "Encapsulation（包み込み）", "c": "ネットワーク", "m": ["データに見出しを付けて包むこと", "例：IPパケットごと別のIPで包む"], "p": ["トンネリングの基本動作"], "rel": ["トンネリング"], "s": "R6秋 問18"},
{"t": "VPN", "r": "Virtual Private Network（仮想専用網）", "c": "ネットワーク", "m": ["公衆網の上に専用線のような通信路を作る技術", "例：自宅から社内へ接続"], "p": ["トンネリングと暗号化で実現"], "rel": ["IPsec", "トンネリング"], "s": "R6秋 問18"},
{"t": "L2TP", "r": "Layer 2 Tunneling Protocol（第2層トンネリング）", "c": "ネットワーク", "m": ["データリンク層のフレームを運ぶ規格", "暗号化はなくIPsecと組み合わせる"], "p": ["データリンク層が対象"], "rel": ["PPTP", "IPsec"], "s": "R6秋 問18"},
{"t": "PPTP", "r": "Point-to-Point Tunneling Protocol（2点間トンネリング）", "c": "ネットワーク", "m": ["PPPのフレームを運ぶ古いVPN規格", "安全性が低く非推奨"], "p": ["データリンク層が対象"], "rel": ["L2TP", "PPP"], "s": "R6秋 問18"},
{"t": "RSTP", "r": "Rapid Spanning Tree Protocol（高速スパニングツリー）", "c": "ネットワーク", "m": ["スイッチ網のループを防ぐ規格", "障害時に素早く経路を切り替える"], "p": ["トンネリングではない"], "rel": ["スイッチ"], "s": "R6秋 問18"},
{"t": "IPv4", "r": "Internet Protocol version 4（IP第4版）", "c": "ネットワーク", "m": ["32ビットのアドレスを使うIP", "例：192.0.2.10"], "p": ["ICMPと組み合わせて動く"], "rel": ["ICMP"], "s": "R6秋 問19"},
{"t": "ルータ", "r": "Router（経路を選ぶ機器）", "c": "ネットワーク", "m": ["異なるネットワーク間でパケットを中継する機器", "IPアドレスで宛先を判断"], "p": ["ネットワーク層の機器"], "rel": ["スイッチ", "Redirect"], "s": "R6秋 問19"},
{"t": "TTL", "r": "Time To Live（生存時間）", "c": "ネットワーク", "m": ["ルータを通るたび1減る数値", "0で破棄し無限ループを防ぐ"], "p": ["0で破棄→Time Exceeded"], "rel": ["Time Exceeded"], "s": "R6秋 問19"},
{"t": "フラグメント", "r": "Fragment（断片）", "c": "ネットワーク", "m": ["大きなパケットを分割した一部", "宛先で再び組み立てる"], "p": ["再組立ての時間切れ→Time Exceeded"], "rel": ["IPv4"], "s": "R6秋 問19"},
{"t": "ソースルーティング", "r": "Source routing（送信元による経路指定）", "c": "ネットワーク", "m": ["通る経路を送信元が指定する機能", "悪用されるため通常は無効"], "p": ["失敗時はDestination Unreachable"], "rel": ["ICMP"], "s": "R6秋 問19"},
{"t": "Echo Reply", "r": "ICMP Echo Reply（応答）", "c": "ネットワーク", "m": ["エコー要求への返事", "pingの応答"], "p": ["エラー通知ではない"], "rel": ["ICMPエコー要求"], "s": "R6秋 問19"},
{"t": "Redirect", "r": "ICMP Redirect（経路変更の通知）", "c": "ネットワーク", "m": ["より良いルータを送信元に知らせるメッセージ"], "p": ["経路変更の要請＝Redirect"], "rel": ["ICMP", "ルータ"], "s": "R6秋 問19"},
{"t": "Destination Unreachable", "r": "ICMP Destination Unreachable（宛先到達不能）", "c": "ネットワーク", "m": ["宛先に届けられないときの通知", "例：ポートが閉じている"], "p": ["TTL切れはTime Exceeded"], "rel": ["Time Exceeded"], "s": "R6秋 問19"},
{"t": "Time Exceeded", "r": "ICMP Time Exceeded（時間超過）", "c": "ネットワーク", "m": ["TTLが0になった、または再組立ての時間切れの通知"], "p": ["TTL＝0・再組立てタイムアウト→これ"], "rel": ["TTL", "Destination Unreachable"], "s": "R6秋 問19"},
{"t": "Parameter Problem", "r": "ICMP Parameter Problem（パラメータ異常）", "c": "ネットワーク", "m": ["IPヘッダーの中身がおかしいときの通知"], "p": ["タイムアウトでは使わない"], "rel": ["ICMP"], "s": "R6秋 問19"},
{"t": "ネットワークタップ", "r": "Network TAP（Test Access Point：試験用接続点）", "c": "ネットワーク", "m": ["通信線を分岐して監視用に取り出す装置", "光ファイバでは光を分ける"], "p": ["光学的に分岐＝ネットワークタップ"], "rel": ["ミラーポート", "光ファイバ"], "s": "R6秋 問20"},
{"t": "光ファイバ", "r": "Optical fiber（光の線）", "c": "ネットワーク", "m": ["光で信号を送るケーブル", "高速で長距離に強い"], "p": ["タップで光を分岐できる"], "rel": ["ネットワークタップ"], "s": "R6秋 問20"},
{"t": "波長分割多重装置", "r": "WDM：Wavelength Division Multiplexing（波長分割多重）", "c": "ネットワーク", "m": ["1本の光ファイバに複数の波長を通す装置", "回線を増やす技術"], "p": ["監視用の分岐装置ではない"], "rel": ["光ファイバ"], "s": "R6秋 問20"},
{"t": "関係モデル", "r": "Relational model（リレーショナルモデル）", "c": "データベース", "m": ["データを表の形で扱う考え方", "例：顧客表、注文表"], "p": ["キーの性質が問われる"], "rel": ["外部キー", "候補キー"], "s": "R6秋 問21"},
{"t": "主キー", "r": "Primary key（主となるキー）", "c": "データベース", "m": ["候補キーから1つ選んだ代表のキー", "重複不可・空欄不可"], "p": ["一意性は主キーの性質"], "rel": ["候補キー"], "s": "R6秋 問21"},
{"t": "候補キー", "r": "Candidate key（行を特定できるキーの候補）", "c": "データベース", "m": ["行を一意に特定できる最小の列の組", "この中から主キーを選ぶ"], "p": ["外部キーの参照先"], "rel": ["主キー", "外部キー"], "s": "R6秋 問21"},
{"t": "外部キー", "r": "Foreign key（他の表を指すキー）", "c": "データベース", "m": ["他の表の候補キーを参照する列", "例：注文表の顧客ID"], "p": ["1つの表に複数あってよい", "重複してよい"], "rel": ["候補キー", "参照整合性"], "s": "R6秋 問21"},
{"t": "参照整合性", "r": "Referential integrity（参照の正しさ）", "c": "データベース", "m": ["外部キーの値が参照先に必ずあること", "例：存在しない顧客IDの注文は不可"], "p": ["一致する値がなくてよい、は誤り"], "rel": ["外部キー"], "s": "R6秋 問21"},
{"t": "オブジェクト指向", "r": "Object-oriented（物を中心とした考え方）", "c": "開発", "m": ["データと処理をまとめた部品で作る考え方", "例：クラス、継承"], "p": ["GoFはオブジェクト指向向け"], "rel": ["GoF"], "s": "R6秋 問22"},
{"t": "デザインパターン", "r": "Design pattern（設計の型）", "c": "開発", "m": ["よくある設計問題の解決策の型", "例：Singleton、Observer"], "p": ["GoFは23種類"], "rel": ["GoF"], "s": "R6秋 問22"},
{"t": "GoF", "r": "Gang of Four（4人組。著者4人の愛称）", "c": "開発", "m": ["デザインパターンの本の著者4人", "生成・構造・振る舞いの3分類"], "p": ["3分類がGoFの特徴"], "rel": ["デザインパターン", "オブジェクト指向"], "s": "R6秋 問22"},
{"t": "アーキテクチャパターン", "r": "Architecture pattern（全体構造の型）", "c": "開発", "m": ["システム全体の構造の型", "例：Layers、Broker、MVC"], "p": ["問22ウ・エの説明（POSA）"], "rel": ["デザインパターン"], "s": "R6秋 問22"},
{"t": "アジャイル", "r": "Agile（機敏な）", "c": "開発", "m": ["短い期間で作って直しを繰り返す開発", "変化に強い"], "p": ["XP・スクラムが代表"], "rel": ["XP"], "s": "R6秋 問23"},
{"t": "XP", "r": "eXtreme Programming（エクストリームプログラミング）", "c": "開発", "m": ["アジャイル開発の手法の1つ", "短い周期で小さく作る"], "p": ["テスト駆動・ペアプロ・リファクタリング"], "rel": ["テスト駆動開発", "アジャイル"], "s": "R6秋 問23"},
{"t": "テスト駆動開発", "r": "TDD：Test-Driven Development（テスト駆動開発）", "c": "開発", "m": ["先にテストを書き、通るコードを書く手法", "失敗→成功→整理を繰り返す"], "p": ["プログラムより先にテストケース"], "rel": ["XP", "リファクタリング"], "s": "R6秋 問23"},
{"t": "リファクタリング", "r": "Refactoring（作り直し）", "c": "開発", "m": ["動きを変えずにコードを整理すること"], "p": ["TDDの3段階目"], "rel": ["テスト駆動開発"], "s": "R6秋 問23"},
{"t": "テストケース", "r": "Test case（テストの事例）", "c": "開発", "m": ["入力と期待する結果の組", "例：1+1を入れると2が返る"], "p": ["TDDでは最初に作る"], "rel": ["テスト駆動開発"], "s": "R6秋 問23"},
{"t": "カバレージ", "r": "Coverage（網羅率）", "c": "開発", "m": ["テストでコードを通った割合", "例：命令網羅、分岐網羅"], "p": ["TDDの特徴ではない"], "rel": ["テストケース"], "s": "R6秋 問23"},
{"t": "JIS Q 20000-1", "r": "JIS Q 20000-1（ITサービスマネジメントの規格。ISO/IEC 20000-1の日本版）", "c": "マネジメント", "m": ["サービスマネジメントシステムの要求事項", "用語の定義も含む"], "p": ["継続的改善＝繰り返し行う活動"], "rel": ["サービスマネジメントシステム"], "s": "R6秋 問24"},
{"t": "サービスマネジメントシステム", "r": "SMS：Service Management System（サービスマネジメントシステム）", "c": "マネジメント", "m": ["サービスを管理する仕組み全体", "方針・プロセス・資源を含む"], "p": ["略称SMS"], "rel": ["JIS Q 20000-1", "継続的改善"], "s": "R6秋 問24"},
{"t": "継続的改善", "r": "Continual improvement（継続的改善）", "c": "マネジメント", "m": ["パフォーマンス向上のため繰り返す活動", "例：PDCAを回す"], "p": ["定義：繰り返し行われる活動"], "rel": ["PDCAサイクル"], "s": "R6秋 問24"},
{"t": "PDCAサイクル", "r": "Plan・Do・Check・Act（計画・実行・評価・改善）", "c": "マネジメント", "m": ["改善を繰り返すための4段階"], "p": ["継続的改善の代表的な方法"], "rel": ["継続的改善"], "s": "R6秋 問24"},
{"t": "プロセス", "r": "Process（一連の活動）", "c": "マネジメント", "m": ["入力を使って結果を出す一連の活動"], "p": ["問24アの定義"], "rel": ["継続的改善"], "s": "R6秋 問24"},
{"t": "サービスマネジメント", "r": "Service management（サービス管理）", "c": "マネジメント", "m": ["サービスを計画・提供・改善する能力とプロセス"], "p": ["問24イの定義"], "rel": ["サービスマネジメントシステム"], "s": "R6秋 問24"},
{"t": "可用性", "r": "Availability（使える状態）", "c": "セキュリティ", "m": ["必要なときに使える度合い", "例：稼働率99.9%"], "p": ["情報セキュリティの3要素の1つ"], "rel": ["機密性", "完全性"], "s": "R6秋 問24"},
{"t": "J-SOX", "r": "Japanese Sarbanes-Oxley（日本版SOX法：財務報告の内部統制制度）", "c": "マネジメント", "m": ["上場企業に財務報告の内部統制評価を求める制度", "金融商品取引法に基づく"], "p": ["金融庁の実施基準が出典"], "rel": ["内部統制"], "s": "R6秋 問25"},
{"t": "内部統制", "r": "Internal control（内部の管理の仕組み）", "c": "マネジメント", "m": ["業務を正しく行うための社内の仕組み", "例：承認ルール、アクセス管理"], "p": ["J-SOXで財務報告の内部統制を評価"], "rel": ["ITに係る業務処理統制", "ITに係る全般統制"], "s": "R6秋 問25"},
{"t": "ITに係る全般統制", "r": "IT general controls（全般的なIT統制）", "c": "マネジメント", "m": ["業務処理統制を支える組織全体の統制", "例：規程整備、教育、運用管理"], "p": ["規程・方針・教育は全般統制"], "rel": ["ITに係る業務処理統制"], "s": "R6秋 問25"},
{"t": "ITに係る業務処理統制", "r": "IT application controls（業務処理のIT統制）", "c": "マネジメント", "m": ["個々の業務システムに組み込む統制", "例：入力チェック、ID・パスワード認証"], "p": ["システムの機能として組み込む"], "rel": ["ITに係る全般統制", "内部統制"], "s": "R6秋 問25"},
{"t": "アクセス管理", "r": "Access management（利用権限の管理）", "c": "セキュリティ", "m": ["誰が何を使えるかを管理すること", "例：ID発行、権限設定"], "p": ["統制の種類の例として登場"], "rel": ["認可", "内部統制"], "s": "R6秋 問25"},
// __CARDS_END__
];
let view='notes';
const exs=[...document.querySelectorAll('section.ex')];
function srcLink(s){const e=exs.find(e=>e.dataset.k+' 問'+e.dataset.q===s);return e?'<a href="#'+e.id+'">解説：'+esc(s)+'</a>':esc(s||'')}
let known={};try{known=JSON.parse(localStorage.getItem('sc-known')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('sc-known',JSON.stringify(known))}catch(e){}};
const $=id=>document.getElementById(id);
let list=[],i=0,flip=false;
const cats=['すべて',...new Set(CARDS.map(c=>c.c))];
$('cat').innerHTML=cats.map(c=>'<option>'+esc(c)+'</option>').join('');
function esc(s){return String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]))}
function ul(a){return a&&a.length?'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}
function build(){const c=$('cat').value,m=$('mode').value;list=CARDS.filter(x=>(c==='すべて'||x.c===c)&&(m==='all'||!known[x.t]));i=0;flip=false;show()}
function show(){const n=list.length,k=CARDS.filter(x=>known[x.t]).length;
$('cnt').textContent=(n?(i+1)+' / '+n:'0枚')+'（習得 '+k+' / '+CARDS.length+'）';
if(!n){$('card').innerHTML='<div class="sub">該当するカードなし</div>';return}
const x=list[i];
$('card').innerHTML=flip
?'<div class="back"><div class="term" style="font-size:20px">'+esc(x.t)+'</div>'+(x.r?'<div class="sub">'+esc(x.r)+'</div>':'')+'<h3>意味</h3>'+ul(x.m)+'<h3>試験のポイント</h3>'+ul(x.p)+(x.rel&&x.rel.length?'<h3>関連</h3>'+ul(x.rel):'')+'<div class="sub">'+srcLink(x.s)+'</div></div>'
:'<div class="term">'+esc(x.t)+'</div><div class="sub">'+esc(x.r||'')+'　'+esc(x.c)+(known[x.t]?'　✓習得':'')+'</div><div class="sub">タップで裏返す</div>'}
function go(d){if(!list.length)return;i=(i+d+list.length)%list.length;flip=false;show()}
$('card').onclick=e=>{if(e.target.closest('a'))return;flip=!flip;show()};
$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);
$('ok').onclick=()=>{if(list[i]){known[list[i].t]=1;save();go(1)}};
$('ng').onclick=()=>{if(list[i]){delete known[list[i].t];save();go(1)}};
$('shuf').onclick=()=>{for(let a=list.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[list[a],list[b]]=[list[b],list[a]]}i=0;flip=false;show()};
$('cat').onchange=build;$('mode').onchange=build;
document.onkeydown=e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;if(view==='notes'){if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&curSec()){const b=document.querySelector(e.key==='ArrowLeft'?'.prevQ':'.nextQ');if(b&&!b.hidden&&b.dataset.to){e.preventDefault();location.hash=b.dataset.to}}return}if(ixOn)return;if(e.key===' '){e.preventDefault();flip=!flip;show()}else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)};
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s・\-\/_]/g,'');
const dupc={};CARDS.forEach(x=>{const k=norm(x.t);dupc[k]=(dupc[k]||0)+1});
let ixOn=false;
function renderIndex(){const g={};CARDS.forEach((x,n)=>{(g[x.c]=g[x.c]||[]).push(n)});
$('index').innerHTML='<div class="ix">'+Object.keys(g).map(c=>'<h2>'+esc(c)+'（'+g[c].length+'語）</h2><ul>'+g[c].sort((a,b)=>CARDS[a].t.localeCompare(CARDS[b].t,'ja')).map(n=>{const x=CARDS[n];return '<li data-n="'+n+'"><span>'+(known[x.t]?'✓ ':'')+esc(x.t)+(dupc[norm(x.t)]>1?' <span class="dup">重複</span>':'')+'</span><span class="sub" style="margin:0">'+esc(x.s||'')+'</span></li>'}).join('')+'</ul>').join('')+'</div>'}
function toggleIx(on){ixOn=on;$('index').hidden=!on;$('card').hidden=on;document.querySelector('.nav').hidden=on;$('idx').textContent=on?'カードへ':'一覧';if(on)renderIndex()}
$('idx').onclick=()=>toggleIx(!ixOn);
$('index').onclick=e=>{const li=e.target.closest('li');if(!li)return;const x=CARDS[+li.dataset.n];$('cat').value='すべて';$('mode').value='all';list=CARDS.slice();i=list.indexOf(x);flip=false;toggleIx(false);show()};
function ykey(k){const m=String(k).match(/^([RH])(\d+)(春|秋)/);return m?((m[1]==='R'?2018:1988)+ +m[2])*2+(m[3]==='秋'?1:0):0}
let tocOpen={};try{tocOpen=JSON.parse(localStorage.getItem('sc-toc-open')||'{}')}catch(e){}
function renderToc(){const g={};exs.forEach(e=>{(g[e.dataset.k]=g[e.dataset.k]||[]).push(e)});
const ks=Object.keys(g).sort((a,b)=>ykey(b)-ykey(a));
$('toc').innerHTML=ks.length?ks.map(k=>'<details data-k="'+esc(k)+'"'+(tocOpen[k]?' open':'')+'><summary>'+esc(k)+'（'+g[k].length+'問）</summary><ul>'+g[k].sort((a,b)=>a.dataset.q-b.dataset.q).map(e=>'<li tabindex="0" data-id="'+esc(e.id)+'"><span>問'+esc(e.dataset.q)+'　'+esc(e.dataset.t)+'</span><span class="sub" style="margin:0">→</span></li>').join('')+'</ul></details>').join(''):'<p class="sub">まだ解説なし</p>'}
$('toc').addEventListener('toggle',e=>{const d=e.target;if(d.tagName!=='DETAILS')return;tocOpen[d.dataset.k]=d.open?1:0;try{localStorage.setItem('sc-toc-open',JSON.stringify(tocOpen))}catch(x){}},true);
$('toc').onclick=e=>{const li=e.target.closest('li');if(li)location.hash=li.dataset.id};
$('toc').onkeydown=e=>{const li=e.target.closest('li');if(li&&e.key==='Enter')location.hash=li.dataset.id};
$('back').onclick=()=>{location.hash='notes'};
let lastNotes='notes';
$('tabEx').onclick=()=>{if(view==='cards')location.hash=lastNotes};
$('tabCards').onclick=()=>{location.hash='cards'};
function curSec(){return exs.find(e=>!e.hidden)}
function narrow(){return !(window.matchMedia&&matchMedia('(min-width:1100px)').matches)}
function syncReopen(){const s=curSec(),p=s&&s.querySelector('.expanel');$('reopen').hidden=true;exs.forEach(e=>{const ph=e.querySelector('.ph');if(ph)ph.innerHTML=''});if(view==='notes'&&s&&p&&s.dataset.done&&narrow()&&!p.classList.contains('open'))p.querySelector('.ph').innerHTML='<button class="popen">正解と解説を開く</button>';document.body.style.paddingBottom=(view==='notes'&&s&&p&&narrow())?(p.offsetHeight+16)+'px':''}
function answer(sec,c){sec.dataset.sel=c;const p=sec.querySelector('.expanel'),a=p.dataset.a;
sec.querySelectorAll('[data-c]').forEach(el=>{el.classList.remove('ok','ng');if(el.dataset.c===a)el.classList.add('ok');else if(el.dataset.c===c)el.classList.add('ng')});
const r=p.querySelector('.res');r.textContent=c===a?'○ 正解（'+a+'）':'× 不正解（あなた：'+c+'／正解：'+a+'）';r.className='res '+(c===a?'okc':'ngc');
p.querySelector('.pbody').hidden=false;sec.dataset.done=1;p.classList.add('open');if(narrow())p.scrollTop=0;syncReopen()}
$('exView').addEventListener('click',e=>{const sec=e.target.closest('section.ex');if(!sec)return;
const ch=e.target.closest('.q [data-c],.pq [data-c]');if(ch){if(sec.dataset.sel===ch.dataset.c){resetSec(sec);syncReopen()}else answer(sec,ch.dataset.c);return}
if(e.target.closest('.popen')){sec.querySelector('.expanel').classList.add('open');syncReopen();return}
if(e.target.closest('.pclose')){sec.querySelector('.expanel').classList.remove('open');syncReopen();return}
if(e.target.closest('.retry')){const p=sec.querySelector('.expanel');sec.querySelectorAll('[data-c]').forEach(el=>el.classList.remove('ok','ng'));p.querySelector('.ph').hidden=false;p.querySelector('.pbody').hidden=true;p.classList.remove('open');delete sec.dataset.done;syncReopen();sec.querySelector('.q').scrollIntoView({block:'center'})}});
$('reopen').onclick=()=>{const s=curSec();if(s){s.querySelector('.expanel').classList.add('open');syncReopen()}};
addEventListener('resize',syncReopen);
function order(){return exs.slice().sort((a,b)=>ykey(b.dataset.k)-ykey(a.dataset.k)||a.dataset.q-b.dataset.q)}
function syncNav(){const s=curSec(),o=order(),i=s?o.indexOf(s):-1;
document.querySelectorAll('.prevQ').forEach(b=>{b.hidden=!(s&&i>0);if(i>0)b.dataset.to=o[i-1].id});
document.querySelectorAll('.nextQ').forEach(b=>{b.hidden=!(s&&i<o.length-1);if(i>=0&&i<o.length-1)b.dataset.to=o[i+1].id});
document.querySelector('.exbot').hidden=!s}
document.querySelectorAll('.prevQ,.nextQ').forEach(b=>b.onclick=()=>{if(b.dataset.to)location.hash=b.dataset.to});
function resetSec(sec){sec.querySelectorAll('[data-c]').forEach(el=>el.classList.remove('ok','ng'));const p=sec.querySelector('.expanel');if(p){const ph=p.querySelector('.ph'),pb=p.querySelector('.pbody');if(ph)ph.hidden=false;if(pb)pb.hidden=true;p.classList.remove('open')}delete sec.dataset.done;delete sec.dataset.sel}
function route(){const h=location.hash.slice(1);view=h==='cards'?'cards':'notes';if(view==='notes')lastNotes=h||'notes';
$('cardView').hidden=view!=='cards';$('exView').hidden=view==='cards';
$('tabEx').setAttribute('aria-current',view==='notes');$('tabCards').setAttribute('aria-current',view==='cards');
const open=view==='notes'&&exs.some(e=>e.id===h)?h:null;
exs.forEach(e=>{e.hidden=e.id!==open;const p=e.querySelector('.expanel');if(p)p.classList.remove('open');if(e.id!==open)resetSec(e)});$('toc').hidden=!!open;$('back').hidden=!open;window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0));syncReopen();syncNav()}
window.addEventListener('hashchange',route);
renderToc();build();route();
}
