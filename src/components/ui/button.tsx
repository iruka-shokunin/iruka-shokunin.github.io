import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils.ts";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 border-[3px] border-ink font-black tracking-wide transition-[transform,box-shadow] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-yellow text-ink shadow-[4px_4px_0_#16130f] hover:translate-x-px hover:translate-y-px hover:shadow-[3px_3px_0_#16130f]",
        ink: "bg-ink text-yellow shadow-[4px_4px_0_#ff2d78] hover:translate-x-px hover:translate-y-px",
        outline:
          "bg-cream text-ink shadow-[4px_4px_0_#16130f] hover:bg-yellow",
        ghost: "border-transparent bg-transparent shadow-none hover:bg-white/10",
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
