# sc-data 記録同期API

Cloudflare Workers + KV で動く小さなAPIです。合言葉ごとに記録を分け、全体の版番号が合わない送信は弾きます。

## 用意するもの

- Cloudflare の無料アカウント
- Workers 用の KV 名前空間（バインディング名は `RECORDS`）
- このフォルダの `index.ts`

## デプロイの流れ

- Cloudflare で KV 名前空間を作る
- Worker を作り、`index.ts` の中身を入れる
- Worker の設定で KV を `RECORDS` として結び付ける
- デプロイして出てくる `https://...workers.dev` のURLを、`src/lib/sync.ts` の `API_URL` に書く（今のURLと同じなら変えなくてよい）
- 学習ノートの「同期」で、PCとスマホに同じ合言葉を入れる

Wrangler を使う場合は、`wrangler.toml` の `REPLACE_WITH_KV_NAMESPACE_ID` を KV 名前空間のIDに置き換えてからデプロイします。
