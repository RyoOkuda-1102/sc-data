# sc-data 記録同期API

Cloudflare Workers + D1 で動く小さなAPIです。合言葉ごとに記録を分け（1つの合言葉が表の1行）、全体の版番号が合わない送信は弾きます。

## 用意するもの

- Cloudflare の無料アカウント
- D1 のデータベース（バインディング名は `DB`。表は `schema.sql` で作る）
- 前に KV で動かしていた場合：その KV 名前空間（バインディング名は `RECORDS`）。D1 にまだ無い合言葉は、KV の記録を1回だけ D1 へ写す。KV は書き換えない
- このフォルダの `index.ts`

## デプロイの流れ（Wrangler）

1. `npx wrangler login`
2. `npx wrangler d1 create sc-data-sync`。出てきた `database_id` を `wrangler.toml` の `database_id` に書く（今のデータベースを使うなら、2と3は要らない）
3. `npx wrangler d1 execute sc-data-sync --remote --file schema.sql`
4. `npx wrangler deploy`
5. 出てきた `https://...workers.dev` のURLを、`src/lib/sync.ts` の `API_URL` に書く（今のURLと同じなら変えなくてよい）
6. 学習ノートの「同期」で、PCとスマホに同じ合言葉を入れる

2〜4 はこのフォルダ（`worker/`）で実行する。

同期APIと学習ノートの両方を変えたときは、同期APIを先にデプロイする。
