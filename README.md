# sc-data

試験の学習ノート（過去問・解説・単語帳）を、外部読み込みなしの1ファイルのHTMLにする仕組みと、そのデータ。
今入っている問題集は情報処理安全確保支援士（SC）の1冊（`notebooks/sc/`）。

画面のコードには試験の名前や区分（午前・午後など）を書かない。区分・試験回・見出し・カードの分野は、すべて問題集の設定（`notebook.json`）とデータで決める。

## フォルダ

| 場所 | 中身 |
| --- | --- |
| `notebooks/<名前>/notebook.json` | 問題集の設定（題名・出力名・試験回・区分・カードの分野など） |
| `notebooks/<名前>/problems/<区分>/*.json` | 問題。1ファイルに1問でも、配列で何問でもよい |
| `notebooks/<名前>/cards.json` | 単語帳のカード |
| `notebooks/<名前>/GUIDE.md` | その問題集だけの決めごと（資料・試験回の id・書き方・カードの分野の中身など） |
| `.claude/skills/notebook/` | データを足すときの手順（Claude Code の skill。どの問題集でも共通） |
| `src/lib/types.ts` | データの型（形の正本） |
| `src/lib/` | 読み込み・保存・URL・部品をHTMLにする処理 |
| `src/views/`・`src/layouts/`・`src/components/` | 画面 |
| `src/style.css` | 見た目 |
| `index.html` | ビルドの入口（ひな形） |
| `dist/<出力名>` | 出来上がり。ブラウザで開くのはこれ |
| `tools/` | データの点検・ビルド後の点検・別の場所へのコピー |

## 作り方

```sh
npm install          # 初回だけ
npm run build        # データの点検 → 型の点検 → dist/ に出力 → 外部読み込みの点検
npm run export       # build したうえで notebook.json の exportTo に上書きコピー（エイリアスの無いPC用）
npm run check        # データの点検だけ
npm run sort-cards   # カードを「分野の順 → 語の五十音順」に並べ直す
npm run dev          # 手元で確認しながら直すとき（開くたびにデータの点検も走る）
```

- 学習ノートは `dist/<出力名>` を開いて使う。エイリアスやショートカットを置いておけば、ビルドするだけで最新になる（ふだん開く場所は各問題集の `GUIDE.md`）
  - エイリアスやショートカットを作れないときだけ、`npm run export` でコピーする
- 問題集が1冊だけなら、それをビルドする。2冊以上あるときは `NOTEBOOK=<名前> npm run build`
- コピー先を一時的に変えるときは `SC_EXPORT=/別の/場所.html npm run export`
- `dist/` の中は直接直さない（作り直すと消える）

## データの形

型の正本は `src/lib/types.ts`。ここでは要点だけ書く。

### 問題集の設定（`notebook.json`）

| 項目 | 意味 |
| --- | --- |
| `title`・`output`・`exportTo` | 題名・出力ファイル名・`npm run export` のコピー先 |
| `storage` | ブラウザへの保存のキーの頭（`<storage>:<区分>:<名前>`） |
| `choiceKeys` | 選択肢の名前と、それを選ぶキー（例：`{"ア": "a"}`）。書いていない選択肢はキーでは選べない |
| `sets` | 問題のまとまり（試験回など）。`id`・`label`（表示名）・`order`（大きいほど一覧の上） |
| `sections` | 上のタブの並び。問題の区分は `kind: "problems"`、単語帳は `kind: "cards"` |
| `redirects` | 古いURLの `#` を新しい形へ移す規則 |
| `legacyStorage` | 古い保存キーからの引き継ぎ |
| `removedStorage` | もう使わない保存キー。起動したときにブラウザから消す（`storage` の頭も含めた名前で書く） |

問題の区分の設定：

| 項目 | 意味 |
| --- | --- |
| `layout` | 画面の形。`instant`＝選ぶとすぐ正誤が出る、`graded`＝解答欄をまとめて採点する |
| `listLabel` | 一覧の1行の書き方（`{no}`・`{title}`） |
| `review` | 間違えた問題のまとまりの名前（例：`不正解`。`instant` の区分だけ）。一覧のいちばん上に出し、ここから開くと答える前の状態で解き直せる（`#<区分>-wrong-<まとまり>-<番号>`） |
| `cardSource` | カードの出典の書き方（`{set}`・`{no}`・`{label}`） |

### 問題

- id は `<区分>-<まとまり>-<番号>`（例：`a2-r6a-1`、`b-r7a-1`）。読み込むときに作るので、ファイルには書かない
- 問題文・ヒント・解説は「部品」の並びで書く。画面は部品を順に表示する

| 部品（type） | 中身 |
| --- | --- |
| `html`・`figure` | HTMLそのまま（図はSVGなど） |
| `text` | 文字だけの1段落 |
| `list` | 箇条書き（入れ子にできる） |
| `section` | 見出しと、その下の部品 |
| `terms` | 用語の解説（語・読み・説明の箇条書き） |
| `notes` | 見出し付きのメモ（根拠・考え方など。`tone` で色分け） |
| `glossary` | 用語と説明の対 |

### カード（`cards.json`）

`term`・`reading`・`gloss`（正式名や言いかえ）・`group`（分野）・`meaning`・`points`・`related`・`from`（出典の問題 id）。分野の順 → 語の五十音順に並べる。

## ルール

- 学習ノートは外部読み込みなしの1ファイルのHTMLにする
  - CDN・外部script/CSS・Google Fonts・@import・外部画像・iframe・fetch は使わない
  - `npm run build` の最後の点検（`tools/check_build.mjs`）で確かめる
- 解答・習得済の記録はブラウザ（localStorage）に保存する。古いキーの記録は、初めて開いたときに新しいキーへ写す（古いキーは消さない）
