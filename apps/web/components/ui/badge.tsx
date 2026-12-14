import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-[3px] text-[11px] font-medium leading-4",
  {
    variants: {
      variant: {
        default: "border-transparent bg-subtle-2 text-fg-2",
        outline: "border-line bg-surface text-fg-2",
        dashed: "border-dashed border-line-strong bg-surface text-fg-3",
        filled: "border-ink bg-ink text-on-ink",
        warning: "border-warning-border bg-warning-bg text-warning-text",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps): JSX.Element {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export type DotTone = "ok" | "warn" | "busy" | "idle" | "off" | "error";

const dotTones: Record<DotTone, string> = {
  ok: "bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.15)]",
  warn: "bg-amber-500 shadow-[0_0_0_3px_rgba(245,158,11,0.16)]",
  busy: "bg-ink animate-pulse motion-reduce:animate-none",
  idle: "bg-fg-4",
  off: "border border-fg-4 bg-transparent",
  error: "bg-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.14)]",
};

/** Tiny semantic signal. Color is reserved for state; everything else stays monochrome. */
function StatusDot({ tone = "idle", className }: { tone?: DotTone; className?: string }): JSX.Element {
  return <span aria-hidden="true" className={cn("inline-block h-1.5 w-1.5 shrink-0 rounded-full", dotTones[tone], className)} />;
}

export { Badge, badgeVariants, StatusDot };
