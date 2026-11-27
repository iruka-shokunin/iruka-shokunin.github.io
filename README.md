# イルカ職人

通信工事の職人「イルカ職人」の、1枚もののプロフィールサイトです。表示は日本語で、右上から英語に切り替えられます。サーバーは不要で、ビルドした `dist/` を無料の静的ホスティングに置けます。

## 動かし方

```bash
npm install
npm run dev
```

ブラウザで <http://127.0.0.1:47321/> を開きます。公開URLは <https://iruka-shokunin.github.io/> で、Vite の base は `/` です。

```bash
npm test
npm run build
npm run preview
```

`npm run build` の出力は `dist/` です。ユーザーサイト `iruka-shokunin.github.io` は `main` のルートをそのまま公開するので、`dist/` の中身と空の `.nojekyll` をその `main` に置きます。Actions の Pages ワークフローは使いません。

## お問い合わせフォーム

受け取りは Google ドライブ（Apps Script）です。送信先の URL は `src/contact-config.ts` の `endpoint` です。`endpoint` を空に戻すと、画面は「送信先が未設定です」に戻ります。手順は `contact/README-ja.md` です。

送信先は `src/contact-config.ts` だけを編集します。

- `endpoint` が空、または `YOUR_` / `REPLACE_ME` のようなプレースホルダのままなら、画面に **「送信先が未設定です」** と出て、通信はしません。プレビューの初期状態がこれです。
- `emailRequired` は初期値 `false`（メールは任意。入力されたときだけ形式を見ます）。必須にするときは `true`。
- 画像は JPEG / PNG / WebP / GIF、最大 8 枚、合計 10MB。枚数と容量は送信前にブラウザ側で確認します。

電話番号、住所、個人のメールアドレスはページに出していません。通知先のアドレスは、フォームサービスの管理画面か、下の Apps Script のスクリプトプロパティにだけ置いてください。このリポジトリや `contact-config.ts` には書かないでください。

### おすすめ: Forminit（旧 Getform）

無料プランでファイル添付が使えます。2026年11月に [公式の料金ページ](https://forminit.com/pricing) で確認した内容です。

| | Free |
| --- | --- |
| 料金 | $0。クレジットカード不要 |
| 送信 | 100件 / 月 |
| フォーム | 1個 |
| ファイル | アップロード可。保存 100MB |
| 通知 | メールあり |

月の送信数を超えると、その月は新しい送信を受け付けません。保存容量を超えると、ファイル付きの送信だけ拒否されます（ファイルなしは受け取れます）。

手順:

1. <https://forminit.com> で無料アカウントを作る
2. フォームを1つ作る
3. Form Settings で認証を **Public** にする（ブラウザから送るため）
4. Form ID をコピーする
5. `src/contact-config.ts` を次のようにする

```ts
provider: "forminit",
endpoint: "https://forminit.com/f/あなたのフォームID",
```

6. `npm run build` して `dist/` を公開し直す

このサイトが送るフィールド:

| フィールド | 内容 |
| --- | --- |
| `fi-sender-fullName` | 名前 |
| `fi-sender-email` | メール。空のときは送りません |
| `fi-text-message` | 本文 |
| `fi-file-images[]` | 画像。複数 |

メールを必須にしたいときは、サイトの `emailRequired: true` と、Forminit 側のメール項目の必須を両方そろえてください。

### もう一つの無料案: Google Apps Script

第三者のフォームサービスを使わず、画像を自分の Google ドライブに保存し、自分の Gmail に通知します。ファイル添付に対応します。アカウントの作成は Google アカウントだけで済みます。

制限の目安（コンシューマの Gmail。正確な数字は [Google のクォータ](https://developers.google.com/apps-script/guides/services/quotas) を見てください）:

- メール送信はおおよそ 1日 100通
- サイト側で、画像の合計を 10MB までにしています。Apps Script が受け取れるサイズはそれより大きいです

手順は `contact/google-apps-script.js` の先頭に書いてあります。要約:

1. <https://script.google.com> に、そのファイルの内容を貼る
2. スクリプトプロパティ `NOTIFY_EMAIL` に、受信したいアドレスを入れる（サイトには書かない）
3. ウェブアプリとしてデプロイする。実行ユーザーは自分、アクセスは全員
4. 出た `/exec` の URL を `endpoint` に入れ、`provider` を `"gas"` にする
5. ビルドし直して公開する

ブラウザからは `text/plain` の JSON を POST します。これは Apps Script が CORS の事前リクエストを返さないための形です。画像は base64 で送り、スクリプトがドライブに保存します。

公開 URL を知っていれば誰でも送れるので、大量に来たらデプロイをやり直して URL を変えてください。

### Formspree は、無料プランでは画像を受け取れません

[Formspree のファイルアップロードの説明](https://help.formspree.io/articles/building-your-form/file-uploads.md)（2026年1月8日更新）では、アップロードは Personal / Professional / Business だけで、Free にはありません。Free は月 50件程度のテスト用です。画像付きのこのフォームを無料で使うなら向きません。

有料プランにする場合:

```ts
provider: "formspree",
endpoint: "https://formspree.io/f/あなたのフォームID",
```

送る名前は `name`、`email`、`message`、画像は `attachment` です。

### Web3Forms も、無料プランでは画像がありません

[公式の料金](https://web3forms.com/pricing) では、Free は月 250件でファイル添付なし。添付は Pro（年払いで月 $12 相当）からです。

使う場合、`endpoint` には URL ではなくアクセスキーを入れます。

```ts
provider: "web3forms",
endpoint: "アクセスキー",
```

### どれを選ぶか

画像を無料で受け取るなら **Forminit**。アカウントを増やしたくなく、画像を自分のドライブに残したいなら **Google Apps Script**。Formspree と Web3Forms の無料プランは、このフォームの画像添付には使えません。

## LINEスタンプのリンク

販売中のセットは、制作者ページに出ている公開URLを使っています。

<https://store.line.me/stickershop/author/6546799/ja>（表示名 Safety firstTCD）

指定された制作者側のID（49345459、49347016、49349546、49348722）は、2026-11-27 時点で `store.line.me` が 404 を返しました。方言編の公開IDは別番号です。一覧と切り替え方は `src/data/stickers.ts` の先頭に書いてあります。

名古屋弁編は審査中です。ページ上の表示は「審査中・近日公開」だけで、リンクは出していません。URL は設定の中に残してあります。公開されたら、実在する公開URLに差し替え、`status` を `"sale"`、`verifiedLive` を `true` にしてください。404 のURLのままフラグだけ変えないでください。

## 書いてある数字

ページに出している数字は、通信工事歴 22年+ と、開始 2003年9月だけです。工事件数と資格は「未公開」「未掲載」のままにしています。
