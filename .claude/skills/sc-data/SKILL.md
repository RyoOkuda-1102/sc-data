---
name: sc-data
description: /sc-data と送られたとき、または支援士（SC）の過去問・解答例・講評のPDFを渡されて学習ノート（sc-data）への追加・修正を頼まれたときに使う。JSONを直し、ビルド・push・デスクトップへの上書きまで行う。
---

# sc-data：支援士 学習ノートの更新（Claude Code 用）

渡されたPDF（問題冊子・解答例・講評）から `notebooks/sc/` のJSONを作り・直し、ビルドして push し、デスクトップの `~/Desktop/SC/セキスペ過去問.html` を最新にする。

## 前提

- このリポジトリ（RyoOkuda-1102/sc-data）のフォルダで Claude Code を起動して使う
  - 置き場所はどのPCでも `~/workspace/sc-data`（Windows は `%USERPROFILE%\workspace\sc-data`）
- データの形・作り方は README.md に従う。出力名・出力先などの設定はリポジトリ側にあるので、このskillでは変えない
- 公開中の学習ノート（claude.ai の artifact）の差し替えはここではできない。最後にユーザーへ案内する

## 守ること

- 順番は必ず：`git pull` → 直す → `npm run build` → 確認 → commit → `git push` → `npm run export`
  - push した時点で、このPCとGitHubが同じ状態になっていること
- `dist/` を直接直さない。直すのは `notebooks/sc/`（データ）と `src/`（画面）だけ
- 学習ノートは外部読み込みなしの1ファイル。CDN・外部script/CSS・Google Fonts・@import・外部画像・iframe・fetch は使わない
  - JSONの文字の中に `fetch(` を書くときは `fetch&#40;`、表示用の `<` `>` は `&lt;` `&gt;`
- IPAの問題文は使ってよい。sc-siken など他サイトの解説文・画像は写さない
- 講評の指摘は全部、設問ごとのまとめ（B の `explanation.groups[].after` の「講評（要約）」）に入れる。講評に無い誤答例は推測として書く
- push の前に必ず AskUserQuestion で確認する
- 報告は、結論を太字で1行目、階層の箇条書き、です・ます を使わない

## 手順

### 1. 最新にする

- `git status` で変更途中のファイルが無いことを確かめる（あれば止めてユーザーに聞く）
- `git pull`

### 2. PDFを読む

- 渡されたPDFを Read で読む。図や表はページを画像で見て確かめる
- 午前Ⅱ（A-Ⅱ）か午後（B）か、試験回（例：R8秋）を判定する

### 3. JSONを作る・直す

- データの形は README.md と `src/lib/types.ts` のとおり。区分・試験回・カードの分野は `notebooks/sc/notebook.json` に書いてある
- 新しい試験回なら、`notebook.json` の `sets` に1行足す（例：`{"id": "r8a", "label": "R8秋", "order": 20262}`。order は 西暦×10＋春1/秋2）
- A-Ⅱ：`notebooks/sc/problems/a2/<試験回>.json`（例：r8a.json）に1問1要素
  - set・no・title・source（例：令和8年秋期 午前Ⅱ 問1）・stem・choice・hint・explanation
  - hint：問題の要点 → 図（SVG。色は var(--ink) などのCSS変数）→ 用語の解説（基礎から順に）
  - explanation：要点 → 正解（X）の理由 → 他の選択肢が違う理由 → 覚えどころ
  - 既存の `problems/a2/r6a.json` の書き方に合わせる
- B：`notebooks/sc/problems/b/<試験回>-<問番号>.json` に1問1ファイル
  - set・no・title・source・body（問題文。図はSVG）・questions（設問・解答欄・配点・accept・model）・summary（配点の注記・出題趣旨・総評）・explanation
  - explanation の各解答欄は、根拠（reason）・考え方（think）・外せない要素（must）・よくある誤答（wrong）・用語（glossary）の部品で書く
  - 既存の `problems/b/r7a-1.json` の書き方に合わせる
- 新しく出た用語は `notebooks/sc/cards.json` にカードとして追加する（同じ語・表記ゆれがあれば追加しない）
  - term・gloss・group・meaning・points・related・from（出典の問題 id。例：`a2-r8a-1`、`b-r8a-1`）
  - group は `notebook.json` の cards の groups から選ぶ（新しい分野は作らない）
    - 暗号：暗号方式・ハッシュ・署名・証明書・PKI・TLS
    - 認証・アクセス管理：パスワード・多要素・SSO・OAuth・権限
    - Web：XSS・CSRF・cookie・CSP・HTTPの仕組み
    - ネットワーク：通信の基礎・メール・DNS・ファイアウォール・無線LAN
    - 攻撃・マルウェア：攻撃手法・マルウェア・ソーシャルエンジニアリング
    - 検知・運用：IDS/IPS・EDR・SIEM・脆弱性管理・CSIRT・フォレンジック
    - マネジメント・法規：ISMS・リスク管理・監査・規格・制度・法律
    - 開発・テスト：開発手法・テスト・セキュアプログラミング
    - 基礎・その他：DB・OS・クラウド・数学・情報セキュリティの要素
  - meaning・points・related は既存のカードと同じくらい書く。問題の中だけの言葉（登場する仕組みの名前など）はカードにしない
  - 足したら `npm run sort-cards` で並べ直す
- 編集はスクリプト（Python など）で読み込み→書き換え→書き出しにしてよい

### 4. 点検

- 各問の answer・model が解答例のPDFと一致するか
- B：用語の部品に出した語が `cards.json` に入っているか（既存の語で代わりになるものは除く）
- 形の点検は `npm run check`（`npm run build` の最初にも走る）。NG が出たら直す
  - 必須の項目・試験回・選択肢と正解・解答欄と解説の対応・カードの重複と分野と並び順・出典の問題があるか

### 5. ビルドと確認

- `npm run build`。最後に「外部読み込みなし」と出ることを確かめる（出なければ直す）
- `open dist/セキスペ過去問.html` でブラウザに出し、追加・変更した問題をユーザーに見てもらう
  - 見る場所（例：#a2-r8a-1、#b-r8a-1）を具体的に伝える

### 6. push（確認してから）

- 変更したファイルと内容を報告し、AskUserQuestion で push してよいか確認する
- `git add -A && git commit -m "<何を追加・修正したか（日本語）>" && git push`
- push が断られたら（別のPCが先に push していた）、`git pull` で取り込み、5 をやり直してから push する。ぶつかった箇所はユーザーに確認する

### 7. デスクトップへの上書き

- `npm run export`
- Windowsでデスクトップの場所が違う（OneDrive など）ときは `SC_EXPORT=<実際のパス>` を付けて実行する

### 8. 報告

- 結論（何を追加・修正し、push とデスクトップの上書きまで終わったか）を太字の1行目に
- 追加した問題・カードの数、点検の結果、推測を含む箇所
- 公開中の学習ノート（claude.ai）を差し替えたいときは、claude.ai のチャットで「sc-data の最新で公開を差し替えて」と頼むよう案内する
