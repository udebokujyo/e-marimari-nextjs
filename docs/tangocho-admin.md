# 単語帳の管理ページ（/admin）の設定

まんま!電子単語帳の単語帳は DynamoDB に保存し、管理ページ `/admin` から追加・削除します。
公開サイト（AWS Amplify Hosting）で使うには、次の設定が必要です。

## 1. DynamoDB のテーブルを作る

AWS コンソールの DynamoDB で、テーブルを作成します。

| 項目 | 値 |
| --- | --- |
| テーブル名 | 例: `tangocho-decks`（環境変数 `DECKS_TABLE_NAME` に同じ名前を設定する） |
| パーティションキー | `id`（文字列） |
| ソートキー | なし |
| 容量モード | オンデマンド |
| リージョン | 例: `ap-northeast-1`（東京） |

## 2. アクセス権限を用意する

サイトのサーバーから、このテーブルを読み書きできる権限が必要です。必要な操作は `Scan`、`PutItem`、`UpdateItem`、`DeleteItem` の4つです。

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["dynamodb:Scan", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem"],
      "Resource": "arn:aws:dynamodb:ap-northeast-1:<アカウントID>:table/tangocho-decks"
    }
  ]
}
```

次のどちらかの方法で渡します。

- **A. Amplify のコンピューティングロール（おすすめ）**: 上のポリシーを付けた IAM ロールを作り、Amplify コンソールの「アプリケーションの設定 → IAM ロール → コンピューティングロール」に設定します。アクセスキーは不要です。
- **B. アクセスキー**: 上のポリシーだけを付けた IAM ユーザーを作ってアクセスキーを発行し、環境変数 `TANGOCHO_AWS_ACCESS_KEY_ID` と `TANGOCHO_AWS_SECRET_ACCESS_KEY` に設定します。

## 3. 環境変数を設定する

Amplify コンソールの「ホスティング → 環境変数」に設定します。

| 変数名 | 内容 | 必須 |
| --- | --- | --- |
| `DECKS_TABLE_NAME` | 1 で作ったテーブル名 | 必須 |
| `ADMIN_PASSWORD` | 管理ページのパスワード。長く、推測されにくいものにする | 必須 |
| `TANGOCHO_AWS_REGION` | テーブルのリージョン。省略すると `ap-northeast-1` | 任意 |
| `TANGOCHO_AWS_ACCESS_KEY_ID` | 2 で B を選んだときのアクセスキー ID | B のときだけ |
| `TANGOCHO_AWS_SECRET_ACCESS_KEY` | 2 で B を選んだときのシークレットアクセスキー | B のときだけ |

Amplify では `AWS_` で始まる環境変数を設定できないため、`TANGOCHO_AWS_` という名前にしています。

### 環境変数をサーバーに渡す（重要）

Amplify Hosting では、コンソールで設定した環境変数は**ビルド中にしか読めません**。サーバーが動いているときにも読めるよう、ビルド設定（`amplify.yml`）の `build` の `commands` で `.env.production` に書き出します。

```yaml
    build:
      commands:
        - env | grep -e DECKS_TABLE_NAME -e ADMIN_PASSWORD -e TANGOCHO_AWS_ >> .env.production
        - npm run build
```

ビルド設定は、Amplify コンソールの「ホスティング → ビルドの設定」で編集できます。

## 4. 初期データを取り込む

デプロイしたら `/admin` を開いてログインします。テーブルが空のときは「初期データを取り込む」ボタンが出るので、押すとこれまでサイトに入っていた単語帳（`app/app/tangocho/decks.ts` の `initialDecks`）が登録されます。

## ローカルで動かすとき

- `DECKS_TABLE_NAME` を設定しないと、DynamoDB の代わりにメモリ上の仮データ（`initialDecks`）で動きます。追加・削除は開発サーバーを止めると元に戻ります。
- 管理ページを試すには、`ADMIN_PASSWORD` を設定してから `npm run dev` を実行します。プロジェクト直下に `.env.local` を作って書いておくこともできます（`.env*` は Git の管理対象外です）。

```
ADMIN_PASSWORD=ローカル用のパスワード
```

- ローカルから本物の DynamoDB を使うときは、`.env.local` に `DECKS_TABLE_NAME` と `TANGOCHO_AWS_` の変数も書きます。
