import {
  contactConfig,
  type ContactProvider,
} from "../contact-config.ts";

export const MAX_NAME_LENGTH = 80;
export const MAX_EMAIL_LENGTH = 120;
export const MAX_MESSAGE_LENGTH = 4000;

const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;
const PLACEHOLDER = /YOUR_|REPLACE_ME|PASTE_|xxxxxxxx|TODO/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactConfig = {
  provider: ContactProvider;
  endpoint: string;
  emailRequired: boolean;
  maxTotalBytes: number;
  maxFiles: number;
};

export type ContactDraft = {
  name: string;
  email: string;
  message: string;
  files: File[];
};

export type ContactErrors = Partial<{
  name: "name_required" | "name_too_long";
  email: "email_required" | "email_invalid" | "email_too_long";
  message: "message_required" | "message_too_long";
  files: "file_type" | "file_count" | "file_total";
}>;

export type ValidContact = {
  name: string;
  email: string;
  message: string;
  files: File[];
};

export type SubmitResult =
  | { status: "sent" }
  | { status: "unconfigured" }
  | { status: "error"; detail: string };

export function isAllowedImage(file: File) {
  if (IMAGE_TYPES.has(file.type)) return true;
  return file.type === "" && IMAGE_EXT.test(file.name);
}

export function isContactConfigured(config: ContactConfig = contactConfig) {
  const value = config.endpoint.trim();
  if (!value || PLACEHOLDER.test(value)) return false;
  if (config.provider === "web3forms") {
    return /^[A-Za-z0-9_-]{8,}$/.test(value);
  }
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function validateContact(
  draft: ContactDraft,
  config: ContactConfig = contactConfig,
): { ok: true; value: ValidContact } | { ok: false; errors: ContactErrors } {
  const errors: ContactErrors = {};
  const name = draft.name.trim();
  const email = draft.email.trim();
  const message = draft.message.trim();

  if (!name) errors.name = "name_required";
  else if (name.length > MAX_NAME_LENGTH) errors.name = "name_too_long";

  if (!email && config.emailRequired) errors.email = "email_required";
  else if (email && email.length > MAX_EMAIL_LENGTH) errors.email = "email_too_long";
  else if (email && !EMAIL_PATTERN.test(email)) errors.email = "email_invalid";

  if (!message) errors.message = "message_required";
  else if (message.length > MAX_MESSAGE_LENGTH) errors.message = "message_too_long";

  if (draft.files.length > config.maxFiles) {
    errors.files = "file_count";
  } else if (draft.files.some((file) => !isAllowedImage(file))) {
    errors.files = "file_type";
  } else if (
    draft.files.reduce((sum, file) => sum + file.size, 0) > config.maxTotalBytes
  ) {
    errors.files = "file_total";
  }

  if (errors.name || errors.email || errors.message || errors.files) {
    return { ok: false, errors };
  }
  return { ok: true, value: { name, email, message, files: draft.files } };
}

export async function submitContact(
  input: ValidContact & { honey: string },
  config: ContactConfig = contactConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<SubmitResult> {
  if (input.honey.trim()) return { status: "sent" };
  if (!isContactConfigured(config)) return { status: "unconfigured" };

  try {
    const response =
      config.provider === "gas"
        ? await fetchImpl(config.endpoint.trim(), {
            method: "POST",
            redirect: "follow",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              name: input.name,
              email: input.email,
              message: input.message,
              honey: input.honey,
              images: await Promise.all(input.files.map(fileToPayload)),
            }),
          })
        : await fetchImpl(requestUrl(config), {
            method: "POST",
            headers: { Accept: "application/json" },
            body: multipartBody(input, config),
          });

    // Apps Script answers with a 302 to script.googleusercontent.com.
    // A readable {ok:true} is the result we want. An opaque redirect
    // still means the browser accepted the POST, so that counts as sent.
    if (response.type === "opaque" || response.type === "opaqueredirect") {
      return { status: "sent" };
    }

    const text = await response.text();
    if (!response.ok) {
      return { status: "error", detail: errorDetail(text, response.status) };
    }
    if (!text) return { status: "sent" };
    try {
      const data = JSON.parse(text) as {
        ok?: boolean;
        success?: boolean;
        error?: unknown;
        message?: unknown;
      };
      if (data.ok === false || data.success === false || data.error) {
        return { status: "error", detail: errorDetail(text, response.status) };
      }
    } catch {
      return { status: "sent" };
    }
    return { status: "sent" };
  } catch (error) {
    const message = error instanceof Error ? error.message : "network";
    return { status: "error", detail: message.slice(0, 160) };
  }
}

function requestUrl(config: ContactConfig) {
  if (config.provider === "web3forms") return "https://api.web3forms.com/submit";
  return config.endpoint.trim();
}

function multipartBody(input: ValidContact, config: ContactConfig) {
  const body = new FormData();
  if (config.provider === "forminit") {
    body.set("fi-sender-fullName", input.name);
    if (input.email) body.set("fi-sender-email", input.email);
    body.set("fi-text-message", input.message);
    for (const file of input.files) body.append("fi-file-images[]", file, file.name);
    return body;
  }
  if (config.provider === "web3forms") {
    body.set("access_key", config.endpoint.trim());
    body.set("subject", "イルカ職人サイトからのメッセージ");
  }
  body.set("name", input.name);
  if (input.email) {
    body.set("email", input.email);
    body.set("_replyto", input.email);
  }
  body.set("message", input.message);
  for (const file of input.files) body.append("attachment", file, file.name);
  return body;
}

async function fileToPayload(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return {
    filename: file.name,
    mimeType: file.type || "application/octet-stream",
    base64: btoa(binary),
  };
}

function errorDetail(text: string, status: number) {
  try {
    const data = JSON.parse(text) as {
      error?: unknown;
      message?: unknown;
    };
    const nested =
      data.error && typeof data.error === "object" && "message" in data.error
        ? (data.error as { message?: unknown }).message
        : undefined;
    const message = [data.message, nested, data.error].find(
      (item) => typeof item === "string" && item.trim(),
    );
    if (typeof message === "string") return message.slice(0, 160);
  } catch {
    /* HTML or empty bodies fall through to the status code. */
  }
  return `HTTP ${status}`;
}
