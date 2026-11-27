import { type TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/utils.ts";

function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-32 w-full resize-y border-[3px] border-ink bg-cream px-3 py-2 text-base text-ink shadow-[3px_3px_0_#16130f] placeholder:text-ink/40",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
