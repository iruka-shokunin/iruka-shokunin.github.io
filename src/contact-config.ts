/**
 * お問い合わせの送信先は、このファイルだけを編集します。
 * `endpoint` が空、またはプレースホルダのままなら、フォームは
 * 「送信先が未設定です」と表示し、通信しません。
 *
 * The contact form reads only this file.
 * An empty or placeholder `endpoint` shows "not configured yet"
 * and does not send.
 *
 * provider は "gas" のままにします。
 * endpoint は、デプロイ済みウェブアプリの /exec URL です。
 * 手順は contact/README-ja.md。個人のメールアドレスはここにも書きません。
 *
 * emailRequired: false ならメールは任意（入力されたときだけ形式を確認）。
 * true にすると必須。
 */
export type ContactProvider = "forminit" | "formspree" | "web3forms" | "gas";

export const contactConfig = {
  provider: "gas" as ContactProvider,
  endpoint:
    "https://script.google.com/macros/s/AKfycbyn8lGoGEXaTMUyRw2dewP-IPWZJoIxuj7hvr-WF_fl1JhaoT3-Ng3WQQaT5ujPuasv/exec",
  emailRequired: false,
  maxTotalBytes: 10 * 1024 * 1024,
  maxFiles: 8,
};
