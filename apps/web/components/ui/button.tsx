import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full border text-[13px] font-medium leading-none transition-[background-color,border-color,color,box-shadow,opacity] duration-150 ease-out disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        default: "border-ink bg-ink text-on-ink shadow-pill hover:border-ink-2 hover:bg-ink-2",
        secondary: "border-line bg-surface text-ink shadow-soft hover:border-line-strong hover:bg-subtle",
        outline: "border-line bg-surface text-ink shadow-soft hover:border-line-strong hover:bg-subtle",
        ghost: "border-transparent bg-transparent text-fg-2 hover:bg-subtle-2 hover:text-ink",
        subtle: "border-transparent bg-subtle-2 text-ink hover:bg-line",
      },
      size: {
        default: "h-9 px-4",
        sm: "h-8 px-3 text-[12.5px]",
        xs: "h-7 px-2.5 text-xs",
        lg: "h-10 px-5",
        icon: "h-8 w-8 p-0",
        "icon-sm": "h-7 w-7 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
