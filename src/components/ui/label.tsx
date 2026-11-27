import { type LabelHTMLAttributes } from "react";
import { cn } from "../../lib/utils.ts";

function Label({ className, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("text-sm font-black", className)} {...props} />;
}

export { Label };
