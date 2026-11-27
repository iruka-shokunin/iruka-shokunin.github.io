import { type InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils.ts";

function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "min-h-11 w-full border-[3px] border-ink bg-cream px-3 py-2 text-base text-ink shadow-[3px_3px_0_#16130f] placeholder:text-ink/40",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
