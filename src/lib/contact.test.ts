import { describe, expect, it } from "vitest";
import {
  isContactConfigured,
  submitContact,
  validateContact,
  type ContactConfig,
} from "./contact.ts";

const base: ContactConfig = {
  provider: "forminit",
  endpoint: "",
  emailRequired: false,
  maxTotalBytes: 10 * 1024 * 1024,
  maxFiles: 8,
};

function image(bytes = 12, name = "site.png", type = "image/png") {
  return new File([new Uint8Array(bytes)], name, { type });
}

describe("validateContact", () => {
  it("requires a name and a message, and treats email as optional", () => {
    const missing = validateContact(
      { name: "  ", email: "", message: " ", files: [] },
      base,
    );
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.errors.name).toBe("name_required");
      expect(missing.errors.message).toBe("message_required");
      expect(missing.errors.email).toBeUndefined();
    }

    const ok = validateContact(
      { name: " 現場の太郎 ", email: "", message: " 感想です ", files: [] },
      base,
    );
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.value.name).toBe("現場の太郎");
      expect(ok.value.message).toBe("感想です");
    }
  });

  it("checks email only when it is filled in, unless it is required", () => {
    const invalid = validateContact(
      { name: "太郎", email: "not-an-email", message: "こんにちは", files: [] },
      base,
    );
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.errors.email).toBe("email_invalid");

    const required = validateContact(
      { name: "太郎", email: "", message: "こんにちは", files: [] },
      { ...base, emailRequired: true },
    );
    expect(required.ok).toBe(false);
    if (!required.ok) expect(required.errors.email).toBe("email_required");
  });

  it("rejects non-images, too many files, and a total over 10MB", () => {
    const text = validateContact(
      {
        name: "太郎",
        email: "",
        message: "こんにちは",
        files: [new File(["hello"], "notes.txt", { type: "text/plain" })],
      },
      base,
    );
    expect(text.ok).toBe(false);
    if (!text.ok) expect(text.errors.files).toBe("file_type");

    const tooMany = validateContact(
      {
        name: "太郎",
        email: "",
        message: "こんにちは",
        files: Array.from({ length: 9 }, (_, index) => image(8, `p${index}.png`)),
      },
      base,
    );
    expect(tooMany.ok).toBe(false);
    if (!tooMany.ok) expect(tooMany.errors.files).toBe("file_count");

    const huge = validateContact(
      {
        name: "太郎",
        email: "",
        message: "こんにちは",
        files: [image(10 * 1024 * 1024 + 1, "big.jpg", "image/jpeg")],
      },
      base,
    );
    expect(huge.ok).toBe(false);
    if (!huge.ok) expect(huge.errors.files).toBe("file_total");

    const exact = validateContact(
      {
        name: "太郎",
        email: "taro@example.com",
        message: "こんにちは",
        files: [image(10 * 1024 * 1024, "ok.jpg", "image/jpeg")],
      },
      base,
    );
    expect(exact.ok).toBe(true);
  });
});

describe("submitContact", () => {
  const value = {
    name: "太郎",
    email: "taro@example.com",
    message: "現場から",
    files: [image(3, "a.png")],
    honey: "",
  };

  it("does not call the network when the endpoint is not configured", async () => {
    let called = false;
    const result = await submitContact(value, base, async () => {
      called = true;
      return new Response("nope");
    });
    expect(result).toEqual({ status: "unconfigured" });
    expect(called).toBe(false);
    expect(isContactConfigured(base)).toBe(false);
    expect(isContactConfigured({ ...base, endpoint: "https://forminit.com/f/YOUR_FORM_ID" })).toBe(
      false,
    );
  });

  it("posts Forminit fields, including multiple images", async () => {
    const files = [image(3, "a.png"), image(4, "b.jpg", "image/jpeg")];
    const box: { body: FormData | null } = { body: null };
    const result = await submitContact(
      { ...value, files },
      { ...base, endpoint: "https://forminit.com/f/abc123" },
      async (_url, init) => {
        box.body = init?.body instanceof FormData ? init.body : null;
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      },
    );
    expect(result.status).toBe("sent");
    const seen = box.body;
    if (!seen) throw new Error("expected FormData");
    expect(seen.get("fi-sender-fullName")).toBe("太郎");
    expect(seen.get("fi-sender-email")).toBe("taro@example.com");
    expect(seen.get("fi-text-message")).toBe("現場から");
    expect(seen.getAll("fi-file-images[]")).toHaveLength(2);
  });

  it("posts text JSON to Google Apps Script and skips the honeypot", async () => {
    let contentType = "";
    let payload = "";
    const gas: ContactConfig = {
      ...base,
      provider: "gas",
      endpoint: "https://script.google.com/macros/s/demo/exec",
    };
    const sent = await submitContact(value, gas, async (_url, init) => {
      contentType = new Headers(init?.headers).get("Content-Type") ?? "";
      payload = String(init?.body);
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });
    expect(sent.status).toBe("sent");
    expect(contentType).toContain("text/plain");
    const parsed = JSON.parse(payload) as {
      name: string;
      email: string;
      message: string;
      honey: string;
      images: { filename: string; mimeType: string; base64: string }[];
    };
    expect(parsed.name).toBe("太郎");
    expect(parsed.email).toBe("taro@example.com");
    expect(parsed.message).toBe("現場から");
    expect(parsed.honey).toBe("");
    expect(parsed.images).toHaveLength(1);
    expect(parsed.images[0]?.filename).toBe("a.png");
    expect(parsed.images[0]?.mimeType).toBe("image/png");
    expect(parsed.images[0]?.base64).toBe(btoa(String.fromCharCode(0, 0, 0)));

    let called = false;
    const honey = await submitContact({ ...value, honey: "bot" }, gas, async () => {
      called = true;
      return new Response("no");
    });
    expect(honey.status).toBe("sent");
    expect(called).toBe(false);

    const opaque = await submitContact(value, gas, async () => {
      return { type: "opaqueredirect", ok: false, status: 0, text: async () => "" } as Response;
    });
    expect(opaque.status).toBe("sent");

    const rejected = await submitContact(value, gas, async () => {
      return new Response(JSON.stringify({ ok: false, error: "too many images" }), { status: 200 });
    });
    expect(rejected.status).toBe("error");
    if (rejected.status === "error") expect(rejected.detail).toBe("too many images");
  });

  it("surfaces a server error without pretending success", async () => {
    const result = await submitContact(
      value,
      { ...base, endpoint: "https://formspree.io/f/abcdwxyz" },
      async () => new Response(JSON.stringify({ error: "storage full" }), { status: 422 }),
    );
    expect(result.status).toBe("error");
    if (result.status === "error") expect(result.detail).toBe("storage full");
  });
});
