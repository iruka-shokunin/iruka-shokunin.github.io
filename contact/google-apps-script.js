/**
 * イルカ職人サイトのお問い合わせ受信スクリプト。
 * ウェブサイトからは読み込みません。手順は contact/README-ja.md です。
 *
 * デプロイ: ウェブアプリ / 実行ユーザー「自分」 / アクセス「全員」
 * ブラウザは CORS の事前確認を避けるため、JSON を text/plain で POST します。
 *
 * 受け取る JSON:
 *   { name, email, message, images: [{ filename, mimeType, base64 }] }
 * 画像は最大 8 枚、合計 10MB。
 *
 * 保存先: マイドライブのフォルダ「HPお問い合わせ」
 *   1件ごとにサブフォルダを作り、message.json と画像を入れます。
 * 通知: スクリプトプロパティ NOTIFY_EMAIL（サイトには書きません）
 */

var FOLDER_NAME = "HPお問い合わせ";
var MAX_BYTES = 10 * 1024 * 1024;
var MAX_IMAGES = 8;

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.honey) return json_({ ok: true });
    if (!data.name || !data.message) {
      return json_({ ok: false, error: "name and message are required" });
    }

    var notify = PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL");
    if (!notify) {
      return json_({
        ok: false,
        error: "NOTIFY_EMAIL is not set in the script properties",
      });
    }

    var images = data.images || [];
    if (images.length > MAX_IMAGES) {
      return json_({ ok: false, error: "too many images" });
    }

    var prepared = [];
    var total = 0;
    for (var i = 0; i < images.length; i++) {
      var image = images[i];
      if (!image || !image.base64 || !image.filename) continue;
      var mime = image.mimeType || "";
      if (!/^image\/(jpeg|png|webp|gif)$/.test(mime)) {
        return json_({ ok: false, error: "only jpeg, png, webp, and gif are accepted" });
      }
      var bytes = Utilities.base64Decode(image.base64);
      total += bytes.length;
      if (total > MAX_BYTES) {
        return json_({ ok: false, error: "attachments exceed 10MB" });
      }
      prepared.push({
        filename: safeName_(image.filename),
        mimeType: mime,
        bytes: bytes,
      });
    }

    var folder = submissionFolder_(String(data.name));
    var imageNames = [];
    var imageUrls = [];
    for (var j = 0; j < prepared.length; j++) {
      var item = prepared[j];
      var file = folder.createFile(
        Utilities.newBlob(item.bytes, item.mimeType, item.filename),
      );
      imageNames.push(item.filename);
      imageUrls.push(file.getUrl());
    }

    var record = {
      receivedAt: new Date().toISOString(),
      name: String(data.name),
      email: data.email ? String(data.email) : "",
      message: String(data.message),
      images: imageNames,
    };
    folder.createFile(
      Utilities.newBlob(
        JSON.stringify(record, null, 2),
        "application/json",
        "message.json",
      ),
    );

    var mailBody = [
      "名前: " + record.name,
      "メール: " + (record.email || "（なし）"),
      "",
      record.message,
      "",
      "保存フォルダ: " + folder.getUrl(),
      "画像:",
      imageUrls.length ? imageUrls.join("\n") : "（なし）",
    ].join("\n");

    MailApp.sendEmail({
      to: notify,
      subject: "【イルカ職人】サイトからのメッセージ",
      replyTo: record.email || notify,
      body: mailBody,
    });
    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false, error: String(error).slice(0, 160) });
  }
}

function submissionFolder_(name) {
  var root = getRootFolder_();
  var stamp = Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy-MM-dd HH-mm-ss");
  var title = stamp + " " + safeName_(name).slice(0, 24);
  return root.createFolder(title);
}

function getRootFolder_() {
  var folders = DriveApp.getFoldersByName(FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(FOLDER_NAME);
}

function safeName_(name) {
  var cleaned = String(name).replace(/[^\w.\-()+\u3000-\u9fff]/g, "_");
  return cleaned.slice(0, 80) || "image";
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

// Apps Script calls doPost by name. This file is not part of the website bundle.
globalThis.doPost = doPost;
