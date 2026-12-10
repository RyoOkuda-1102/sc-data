# SC（情報処理安全確保支援士）問題集の決めごと

この問題集だけの決めごと。共通の手順は `.claude/skills/notebook/SKILL.md`、仕組みとデータの形は README.md。

## 資料

- 午後（B）：IPA の問題冊子・解答例・講評のPDFが渡される
- 午前Ⅱ（A-Ⅱ）：sc-siken の過去問ページを元に作ってある。今後足すことはあまりない
- IPAの問題文は使ってよい。sc-siken など他サイトの解説文・画像は写さない

## ふだん開く場所

- Mac：`~/Desktop/SC/` に `dist/セキスペ過去問.html` へのエイリアスがある。ビルドすれば最新になる
- エイリアスの無いPC：頼まれたら `npm run export`（コピー先は `notebook.json` の `exportTo`。Windows でデスクトップが別の場所（OneDrive など）のときは `SC_EXPORT=<実際のパス>` を付ける）
- 置き場所はどのPCでも `~/workspace/sc-data`（Windows は `%USERPROFILE%\workspace\sc-data`）

## 試験回（sets）

- id は 令和の年＋春 `h`／秋 `a`（例：R8秋は `r8a`、R8春は `r8h`）。`label` は `R8秋` の形
- `order` は 西暦×10＋春1/秋2（例：R8秋は 20262）。大きいほど一覧の上
- 例：`{"id": "r8a", "label": "R8秋", "order": 20262}`

## 区分

### a2（A-Ⅱ・選ぶとすぐ正誤が出る）

- `problems/a2/<試験回>.json`（例：`r8a.json`）に、その回の問題を配列で入れる
- `source` は `令和8年秋期 午前Ⅱ 問1` の形
- `hint`
  - `title` は「ヒント（問題の要点・図・用語の解説）」
  - 中身は、`section` 3つ：問題の要点（`list`）→ 図（`figure`）→ 用語の解説（基礎から順に）（`terms`）
- `explanation`：要点（`list`）→ 正解（X）の理由 → 他の選択肢が違う理由 → 覚えどころ（それぞれ `section`）
- 手本：`problems/a2/r6a.json`

### b（B・午後・解答欄をまとめて採点する）

- `problems/b/<試験回>-<問番号>.json`（例：`r8a-1.json`）に1問1ファイル
- `source` は `令和8年秋期 午後 問1` の形（「情報処理安全確保支援士」は付けない）
- `summary`：配点の注記（`text`・tone `note`）→ 出題趣旨（要約）（`notes`・tone `aim`）→ 総評（`text`・tone `comment`）
- `explanation` の解答欄ごとの解説：根拠（`notes`・reason）→ 考え方（think）→ 外せない要素（must）→ よくある誤答（wrong）→ 用語（`glossary`・terms）
- 講評の指摘は全部、設問ごとのまとめ（`groups[].after` の「講評（要約）」。`notes`・tone `review`）に入れる。講評に無い誤答例は推測として書く
- 手本：`problems/b/r7a-1.json`

### cards（フラッシュカード）

分野（`notebook.json` の `groups`）と、それぞれに入れるもの：

- 暗号：暗号方式・ハッシュ・署名・証明書・PKI・TLS
- 認証・アクセス管理：パスワード・多要素・SSO・OAuth・権限
- Web：XSS・CSRF・cookie・CSP・HTTPの仕組み
- ネットワーク：通信の基礎・メール・DNS・ファイアウォール・無線LAN
- 攻撃・マルウェア：攻撃手法・マルウェア・ソーシャルエンジニアリング
- 検知・運用：IDS/IPS・EDR・SIEM・脆弱性管理・CSIRT・フォレンジック
- マネジメント・法規：ISMS・リスク管理・監査・規格・制度・法律
- 開発・テスト：開発手法・テスト・セキュアプログラミング
- 基礎・その他：DB・OS・クラウド・数学・情報セキュリティの要素

B の解説の用語（`glossary`）に出した語は、カードにも入れる。

## 報告で伝えること

- 公開中の学習ノート（claude.ai の artifact）の差し替えはここではできない。差し替えたいときは、claude.ai のチャットで「sc-data の最新で公開を差し替えて」と頼むよう案内する
