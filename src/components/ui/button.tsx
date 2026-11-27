import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils.ts";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full border-4 border-black font-black tracking-wide transition-[transform,box-shadow] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-yellow text-ink shadow-[6px_6px_0_#000] hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000]",
        ink: "bg-black text-yellow shadow-[6px_6px_0_#ff3333] hover:-translate-y-0.5",
        outline: "bg-white text-ink shadow-[6px_6px_0_#000] hover:bg-yellow",
        ghost: "border-transparent bg-transparent shadow-none hover:bg-black/5",
      },
      size: {
        default: "min-h-11 px-4 py-2 text-sm",
        sm: "min-h-9 px-3 py-1 text-xs",
        lg: "min-h-12 px-5 py-3 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      type={asChild ? undefined : type}
      {...props}
    />
  );
}

export { Button };
