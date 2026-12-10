# sc-data

情報処理安全確保支援士（SC）学習ノートのデータと、画面を作るReactのコード。

## フォルダ

| 場所 | 中身 |
| --- | --- |
| `data/a2/*.json` | 科目A-Ⅱ。試験回ごと（`hin.json` は頻出問題） |
| `data/b/*.json` | 科目B。1問1ファイル（問題文・設問・解答例・詳しい解説） |
| `data/cards.json` | フラッシュカード（分野の順→語の五十音順に並べる。分野は9つ。一覧は sc-data skill に書いてある） |
| `src/` | 画面（React）。`A2View.jsx`・`BView.jsx`・`CardsView.jsx` |
| `src/legacy.css` | 見た目（旧版のCSSをそのまま移したもの） |
| `セキスペ過去問.html` | ビルドの入口（ひな形）。ブラウザで直接開いても何も出ない |
| `dist/セキスペ過去問.html` | 出来上がり。ブラウザで開くのはこれ。学習ノートとして公開する |
| `tools/` | 点検・比較用のスクリプト |
| `legacy/` | React化する前の作り（2026-12-10時点）。比べる基準として残す |

## 作り方

```sh
npm install        # 初回だけ
npm run build      # dist/セキスペ過去問.html を作り、外部読み込みが無いか点検する
npm run export     # build したうえで ~/Desktop/SC/セキスペ過去問.html に上書きコピー（Mac用）
npm run dev        # 手元で確認しながら直すとき
```

## 直し方

- 問題文・解説・カードの中身 → `data/` のJSONを直す
- 見た目・動き → `src/` を直す
- `dist/` の中は直接直さない（作り直すと消える）
- 上書きコピー先を変えるときは `SC_EXPORT=/別の/場所.html npm run export`
- 直したら `npm run build` が「外部読み込みなし」で終わることを確かめる

## データの形

### 科目A-Ⅱ（`data/a2/*.json` の1要素）

| 項目 | 意味 |
| --- | --- |
| `id` | `ex-r6a-1` の形（URLの `#` の後ろにも使う） |
| `k` | 試験回（`R6秋`、頻出は `頻出`） |
| `no`・`title`・`src` | 問番号・テーマ・出典の表示 |
| `stem` | 問題文（HTML） |
| `choices` | 選択肢。`list`（ふつう）／`table`（表）／`raw`（図や式） |
| `answer` | 正解（ア〜エ） |
| `hintSummary`・`hint` | ヒントの見出しと中身（HTML） |
| `body` | 解答後に出す解説（HTML） |

### 科目B（`data/b/*.json`）

| 項目 | 意味 |
| --- | --- |
| `id`・`exam`・`no`・`title`・`src` | 問題の識別と表示 |
| `body` | 問題文（HTML。図はSVGで中に入っている） |
| `questions[]` | 設問。`head`（設問1など）・`prompt`・`items[]` |
| `items[]` | 解答欄。`type`（select／short／long）・`pts`・`accept`（自動で〇にする答え）・`model`（解答例） |
| `exp` | 詳しい解説。`intro`・`groups[]`（設問ごとのまとまりと講評の要約）・`items`（解答欄ごとの根拠・考え方・外せない要素・よくある誤答・用語） |
| `shushi`・`overall`・`pointNote` | 出題趣旨の要約・総評・配点の注記 |

## ルール

- 学習ノートは外部読み込みなしの1ファイルのHTMLにする
  - CDN・外部script/CSS・Google Fonts・@import・外部画像・iframe・fetch は使わない
  - `npm run build` の最後の点検（`tools/check_build.mjs`）で確かめる
- 解答・習得済の記録はブラウザ（localStorage）に保存する。キーは旧版と同じ
  - `sc-a-rec`（A-Ⅱの正答）・`sc-b-ans`（Bの解答欄）・`sc-known`（習得済）・`sc-toc-open`（一覧の開閉）

## 旧版との比較

```sh
NODE_PATH=$(npm root -g) node tools/compare.cjs   # 全問の中身と動きを比べる
NODE_PATH=$(npm root -g) node tools/shots.cjs     # 見た目を撮って比べる
```
