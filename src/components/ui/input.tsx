import { type InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils.ts";

function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "min-h-12 w-full rounded-2xl border-4 border-black bg-white px-3 py-2 text-base text-ink shadow-[4px_4px_0_#000] placeholder:text-ink/40",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
