import { type TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/utils.ts";

function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-32 w-full resize-y rounded-2xl border-4 border-black bg-white px-3 py-2 text-base text-ink shadow-[4px_4px_0_#000] placeholder:text-ink/40",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
