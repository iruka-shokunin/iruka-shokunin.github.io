import { ImagePlus } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { contactConfig } from "../contact-config.ts";
import { useLang } from "../lang.tsx";
import {
  isAllowedImage,
  isContactConfigured,
  MAX_MESSAGE_LENGTH,
  submitContact,
  validateContact,
  type ContactErrors,
} from "../lib/contact.ts";
import { cn } from "../lib/utils.ts";
import { Button } from "./ui/button.tsx";
import { Input } from "./ui/input.tsx";
import { Label } from "./ui/label.tsx";
import { Textarea } from "./ui/textarea.tsx";

type LocalFile = { id: string; file: File; url: string };
type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "unconfigured" }
  | { kind: "sent" }
  | { kind: "error"; detail: string };

const configured = isContactConfigured(contactConfig);
const maxMb = Math.round(contactConfig.maxTotalBytes / (1024 * 1024));

export function ContactForm() {
  const { t } = useLang();
  const formId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honey, setHoney] = useState("");
  const [files, setFiles] = useState<LocalFile[]>([]);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [fileNote, setFileNote] = useState<ContactErrors["files"]>();
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const filesRef = useRef(files);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    return () => {
      for (const item of filesRef.current) URL.revokeObjectURL(item.url);
    };
  }, []);

  const totalBytes = files.reduce((sum, item) => sum + item.file.size, 0);
  const hint = t.imagesHint
    .replace("{count}", String(contactConfig.maxFiles))
    .replace("{mb}", String(maxMb));

  function addFiles(list: FileList | File[]) {
    const next = [...files];
    let note: ContactErrors["files"];
    for (const file of list) {
      if (!isAllowedImage(file)) {
        note = "file_type";
        continue;
      }
      if (next.length >= contactConfig.maxFiles) {
        note = "file_count";
        break;
      }
      const nextTotal = next.reduce((sum, item) => sum + item.file.size, 0) + file.size;
      if (nextTotal > contactConfig.maxTotalBytes) {
        note = "file_total";
        continue;
      }
      next.push({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) });
    }
    setFiles(next);
    setFileNote(note);
    setErrors((current) => ({ ...current, files: note }));
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeFile(id: string) {
    setFiles((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return current.filter((item) => item.id !== id);
    });
    setFileNote(undefined);
    setErrors((current) => ({ ...current, files: undefined }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateContact(
      { name, email, message, files: files.map((item) => item.file) },
      contactConfig,
    );
    if (!result.ok) {
      setErrors(result.errors);
      setStatus({ kind: "idle" });
      return;
    }
    setErrors({});
    if (!configured) {
      setStatus({ kind: "unconfigured" });
      return;
    }
    setStatus({ kind: "sending" });
    const sent = await submitContact({ ...result.value, honey }, contactConfig);
    if (sent.status === "sent") {
      for (const item of files) URL.revokeObjectURL(item.url);
      setFiles([]);
      setName("");
      setEmail("");
      setMessage("");
      setHoney("");
      setStatus({ kind: "sent" });
      return;
    }
    if (sent.status === "unconfigured") {
      setStatus({ kind: "unconfigured" });
      return;
    }
    setStatus({ kind: "error", detail: sent.detail });
  }

  return (
    <section id="contact" data-section="contact" className="overflow-hidden px-4 py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)]">
        <div>
          <p className="font-grotesk text-5xl leading-none font-bold text-magenta sm:text-6xl">{t.contactKicker}</p>
          <h2 className="mt-1 font-display text-4xl leading-none sm:text-6xl">
            <span className="pop-ink">{t.contactTitle}</span>
          </h2>
          <p className="relative mt-5 inline-block max-w-full -rotate-2 rounded-[1.6rem] border-4 border-black bg-yellow px-4 py-3 font-display text-2xl shadow-[6px_6px_0_#000] sm:text-3xl">
            {t.speech}
            <span
              aria-hidden="true"
              className="absolute -bottom-2 left-8 size-4 rotate-45 border-r-4 border-b-4 border-black bg-yellow"
            />
          </p>
          <p className="mt-6 leading-relaxed font-medium">{t.contactLead}</p>
          <p className="mt-3 text-sm font-bold">{t.contactPrivacy}</p>
        </div>
        <form
          noValidate
          onSubmit={onSubmit}
          className="relative rounded-3xl border-4 border-black bg-white p-4 shadow-[8px_8px_0_#000] sm:p-6"
        >
          {!configured ? (
            <div
              data-testid="contact-unconfigured"
              role="status"
              className="rounded-2xl border-4 border-black bg-yellow p-3 shadow-[4px_4px_0_#000]"
            >
              <p className="font-black">{t.unconfiguredTitle}</p>
              <p className="mt-1 text-sm leading-relaxed">{t.unconfiguredBody}</p>
            </div>
          ) : null}

          <div className="absolute -left-[9999px] h-0 overflow-hidden" aria-hidden="true">
            <label>
              Company
              <input
                tabIndex={-1}
                autoComplete="off"
                value={honey}
                onChange={(event) => setHoney(event.target.value)}
              />
            </label>
          </div>

          <div className="mt-4 grid gap-4">
            <Field
              id={`${formId}-name`}
              label={t.name}
              mark={t.required}
              error={errors.name ? t.errors[errors.name] : undefined}
            >
              <Input
                id={`${formId}-name`}
                name="name"
                autoComplete="name"
                maxLength={80}
                value={name}
                aria-invalid={Boolean(errors.name)}
                onChange={(event) => {
                  setName(event.target.value);
                  setErrors((current) => ({ ...current, name: undefined }));
                }}
              />
            </Field>
            <Field
              id={`${formId}-email`}
              label={t.email}
              mark={contactConfig.emailRequired ? t.required : t.optional}
              error={errors.email ? t.errors[errors.email] : undefined}
            >
              <Input
                id={`${formId}-email`}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                maxLength={120}
                value={email}
                aria-invalid={Boolean(errors.email)}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((current) => ({ ...current, email: undefined }));
                }}
              />
            </Field>
            <Field
              id={`${formId}-message`}
              label={t.message}
              mark={t.required}
              error={errors.message ? t.errors[errors.message] : undefined}
            >
              <Textarea
                id={`${formId}-message`}
                name="message"
                maxLength={MAX_MESSAGE_LENGTH}
                placeholder={t.messagePlaceholder}
                value={message}
                aria-invalid={Boolean(errors.message)}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setErrors((current) => ({ ...current, message: undefined }));
                }}
              />
              <p className="text-right text-xs font-bold text-ink/60">
                {message.trim().length} / {MAX_MESSAGE_LENGTH}
              </p>
            </Field>
            <div>
              <Label htmlFor={`${formId}-images`}>
                {t.images} <span className="font-medium text-ink/60">({t.optional})</span>
              </Label>
              <p className="mt-1 text-xs leading-relaxed">{hint}</p>
              <label
                htmlFor={`${formId}-images`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragOver(false);
                  addFiles(event.dataTransfer.files);
                }}
                data-testid="contact-drop"
                className={cn(
                  "mt-2 flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-4 border-dashed border-black bg-paper px-3 py-4 text-center text-sm font-black",
                  dragOver && "bg-yellow",
                )}
              >
                <ImagePlus aria-hidden="true" />
                {t.drop}
                <input
                  ref={inputRef}
                  id={`${formId}-images`}
                  className="sr-only"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={(event) => {
                    if (event.target.files) addFiles(event.target.files);
                  }}
                />
              </label>
              {errors.files || fileNote ? (
                <p className="mt-2 text-sm font-bold text-magenta" role="alert">
                  {t.errors[(errors.files ?? fileNote)!]}
                </p>
              ) : null}
              {files.length > 0 ? (
                <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {files.map((item) => (
                    <li key={item.id} className="relative -rotate-2 rounded-sm border-4 border-black bg-white p-2 pb-3 shadow-[4px_4px_0_#000]">
                      <span aria-hidden="true" className="absolute -top-2 left-3 h-4 w-10 -rotate-3 bg-yellow/90" />
                      <img
                        src={item.url}
                        alt={item.file.name}
                        loading="lazy"
                        className="aspect-square w-full object-cover"
                      />
                      <p className="mt-1 truncate text-xs font-bold">{item.file.name}</p>
                      <p className="text-[11px]">{formatBytes(item.file.size)}</p>
                      <button
                        type="button"
                        className="mt-1 text-xs font-black underline"
                        onClick={() => removeFile(item.id)}
                      >
                        {t.remove}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-2 text-xs font-bold">
                {t.total} {formatBytes(totalBytes)} / {maxMb}MB
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg" disabled={status.kind === "sending"}>
              {status.kind === "sending" ? t.sending : t.submit}
            </Button>
          </div>
          <StatusPanel status={status} />
        </form>
      </div>
      <Toast status={status} />
    </section>
  );
}

function Field({
  id,
  label,
  mark,
  error,
  children,
}: {
  id: string;
  label: string;
  mark: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={id}>
        {label} <span className="font-medium text-ink/60">({mark})</span>
      </Label>
      <div className="mt-1 grid gap-1">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="text-sm font-bold text-magenta" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function StatusPanel({ status }: { status: Status }) {
  const { t } = useLang();
  if (status.kind === "idle" || status.kind === "sending") return null;
  const errorDetail =
    status.kind === "error" && status.detail && status.detail.length <= 160 && !/[<>]/.test(status.detail)
      ? status.detail
      : null;
  const tone =
    status.kind === "error" ? "bg-magenta text-white" : "bg-yellow";
  const text =
    status.kind === "sent" ? t.success : status.kind === "error" ? t.error : t.notSent;
  return (
    <div data-testid="contact-status" role="status" className={cn("mt-4 rounded-2xl border-4 border-black p-3 shadow-[4px_4px_0_#000]", tone)}>
      <p className="font-black">{text}</p>
      {errorDetail ? <p className="mt-1 text-sm">{errorDetail}</p> : null}
    </div>
  );
}

function Toast({ status }: { status: Status }) {
  const { t } = useLang();
  if (status.kind !== "sent" && status.kind !== "unconfigured" && status.kind !== "error") return null;
  const text = status.kind === "sent" ? t.success : status.kind === "error" ? t.error : t.notSent;
  return (
    <div className="toast-pop pointer-events-none fixed inset-x-0 bottom-20 z-[80] flex justify-center px-4">
      <p className="max-w-md rounded-full border-4 border-black bg-yellow px-4 py-2 text-center text-sm font-black shadow-[6px_6px_0_#000]">
        {text}
      </p>
    </div>
  );
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
