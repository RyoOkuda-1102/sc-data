---
name: notebook
description: 学習ノート（このリポジトリの notebooks/ の問題集）に、過去問・解説・単語帳のカードを追加・修正するときに使う。/notebook や /sc-data と送られたとき、試験の問題・解答例・講評（PDFなど）を渡されて学習ノートへの追加・修正を頼まれたときも使う。JSONを直し、ビルドして push まで行う。
---

# notebook：学習ノートの更新（Claude Code 用）

渡された資料から `notebooks/<問題集>/` のJSONを作り・直し、ビルドして push する。

試験ごとの決めごと（資料の種類、区分、試験回の id、書き方、カードの分野の中身、写してはいけないもの）は、問題集のフォルダの `GUIDE.md` に書いてある。このskillには、どの試験でも同じことだけを書く。**`GUIDE.md` とこのskillが食い違ったら `GUIDE.md` に従う。**

## 前提

- このリポジトリのフォルダで Claude Code を起動して使う
- 仕組み・データの形は README.md と `src/lib/types.ts` のとおり。区分・試験回・カードの分野・出力名は `notebooks/<問題集>/notebook.json` に書いてある
- 学習ノートは `dist/<notebook.json の output>` を開いて使う（ふだん開く場所は `GUIDE.md`）
  - 別の場所へのコピー（`npm run export`）は、ユーザーに頼まれたときだけ行う

## 守ること

- 順番は必ず：`git pull` → 直す → `npm run build` → 確認 → commit → `git push`
  - push した時点で、このPCとGitHubが同じ状態になっていること
- `dist/` を直接直さない。直すのは `notebooks/`（データ）と `src/`（画面）だけ
- 画面のコード（`src/`）に試験の名前や区分の名前を書かない。試験ごとの違いは `notebook.json` とデータで表す
- 学習ノートは外部読み込みなしの1ファイル。CDN・外部script/CSS・Google Fonts・@import・外部画像・iframe・fetch は使わない
  - JSONの文字の中に `fetch(` を書くときは `fetch&#40;`、表示用の `<` `>` は `&lt;` `&gt;`
- push の前に必ず AskUserQuestion で確認する
- 報告は、結論を太字で1行目、階層の箇条書き、です・ます を使わない

## 手順

### 1. 最新にする・問題集を決める

- `git status` で変更途中のファイルが無いことを確かめる（あれば止めてユーザーに聞く）
- `git pull`
- どの問題集か決める：`notebooks/` に1冊だけならそれ。2冊以上なら、頼まれた内容から選ぶ（分からなければ聞く）
  - 2冊以上あるときは、以降のコマンドを `NOTEBOOK=<名前>` を付けて実行する
- `notebooks/<問題集>/GUIDE.md` と `notebook.json` を読む

### 2. 資料を読む

- 渡された資料（PDFなど）を Read で読む。図や表はページを画像で見て確かめる
- どの区分・どの試験回（`sets`）の問題かを、`GUIDE.md` に従って判定する

### 3. JSONを作る・直す

- 新しい試験回なら、`notebook.json` の `sets` に1行足す（`id`・`label`・`order`。付け方は `GUIDE.md`）
- 問題は `notebooks/<問題集>/problems/<区分>/*.json`。1ファイルに1問でも、配列で何問でもよい（分け方は `GUIDE.md`）
  - 問題の id は `<区分>-<set>-<no>`。ファイルには書かない（読み込むときに作る）
  - `category`（分類）を使う区分では、`notebook.json` の `categories` から1つ選んで付ける（新しい分類は作らない。選び方は `GUIDE.md`）
  - 問題文・ヒント・解説は部品（`html`・`figure`・`text`・`list`・`section`・`notes`・`glossary`）の並びで書く
  - 区分の `layout` が `instant`（選ぶとすぐ正誤が出る）なら：`set`・`no`・`title`・`source`・`stem`・`choice`（`layout`＝ふつうの一覧 `list`／表 `table`／図や式 `raw`・`options`・`answer`＝正解の記号）・`hint`（任意。`title`・`blocks`）・`cards`（任意。紐づくカードの名前を基礎から順に。ヒントに並べる）・`explanation`
    - `title` は一覧に出るので、何を問う問題かを書き、正解の選択肢の言葉や言い換えを入れない（答えが分かってしまう）
  - `graded`（解答欄をまとめて採点する）なら：`set`・`no`・`title`・`source`・`body`・`questions`（設問・解答欄・配点・`accept`・`model`）・`summary`・`explanation`（`intro`・`groups`。解答欄ごとの解説と、設問ごとのまとめ）
  - 中身の構成（見出しの並び・部品の使い分け）は `GUIDE.md` と既存のファイルに合わせる
  - 図はSVGで書き、色は `var(--ink)` などのCSS変数を使う
- 新しく出た用語は `cards.json` にカードとして追加する（同じ語・表記ゆれがあれば追加しない）
  - `term`・`reading`（任意）・`gloss`・`group`・`meaning`・`related`・`from`（出典の問題 id）
  - `group` は `notebook.json` のカードの区分の `groups` から選ぶ（新しい分野は作らない。各分野に入れるものは `GUIDE.md`）
  - `meaning` の書き方は `GUIDE.md`。`related` は既存のカードと同じくらい書く。`related` に書いた語は、カードが無ければ作る。問題の中だけの言葉（登場する仕組みの名前など）はカードにしない
  - 足したら `npm run sort-cards` で並べ直す
  - 出典の問題が `cards` を持つなら、その問題の `cards` にも入れる
- 編集はスクリプト（Python など）で読み込み→書き換え→書き出しにしてよい

### 4. 点検

- 各問の正解（`answer`・`model`）が資料の解答と一致するか
- 解説の用語に出した語が `cards.json` に入っているか（既存の語で代わりになるものは除く）
- `GUIDE.md` に書いてある点検
- 形の点検は `npm run check`（`npm run build` の最初、`npm run dev` で開いたときにも走る）。NG が出たら直す

### 5. ビルドと確認

- `npm run build`。最後に「外部読み込みなし」と出ることを確かめる（出なければ直す）
- `open dist/<output>` でブラウザに出し、追加・変更した問題をユーザーに見てもらう
  - 見る場所（例：`#<区分>-<set>-<no>`）を具体的に伝える

### 6. push（確認してから）

- 変更したファイルと内容を報告し、AskUserQuestion で push してよいか確認する
- `git add -A && git commit -m "<何を追加・修正したか（日本語）>" && git push`
- push が断られたら（別のPCが先に push していた）、`git pull` で取り込み、5 をやり直してから push する。ぶつかった箇所はユーザーに確認する

### 7. 報告

- 結論（何を追加・修正し、push まで終わったか）を太字の1行目に
- 追加した問題・カードの数、点検の結果、推測を含む箇所
- `GUIDE.md` に報告で伝えることがあれば、それも書く

## 新しい試験の問題集を作るとき

- `notebooks/<名前>/` に `notebook.json`・`problems/`・`cards.json`・`GUIDE.md` を作る（`notebooks/sc/` を手本にする）
- `GUIDE.md` には、上で「`GUIDE.md` に従う」としたこと（資料・区分・試験回の id・ファイルの分け方・中身の構成・カードの分野・写してはいけないもの・ふだん開く場所）を書く
