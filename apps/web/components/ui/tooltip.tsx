"use client";

import { useId, type ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { cn } from "@/lib/utils";

interface HelpTipProps {
  children: ReactNode;
  label?: string;
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  /** Position against the nearest positioned ancestor and span its width. */
  fullWidth?: boolean;
  className?: string;
}

/** Discreet `?` affordance for secondary notes. Opens on hover and keyboard focus. */
export function HelpTip({ children, label = "Mais informações", side = "bottom", align = "center", fullWidth = false, className }: HelpTipProps): JSX.Element {
  const id = useId();
  return <span className={cn("group/tip inline-flex align-middle", !fullWidth && "relative", className)}>
    <button type="button" aria-label={label} aria-describedby={id} className="inline-flex h-5 w-5 items-center justify-center rounded-full text-fg-4 transition-colors duration-150 hover:text-ink focus-visible:text-ink">
      <CircleHelp size={14} strokeWidth={1.75} aria-hidden="true" />
    </button>
    <span role="tooltip" id={id} className={cn(
      "pointer-events-none invisible absolute z-50 rounded-lg bg-ink px-3 py-2 text-left font-sans text-[11.5px] font-normal normal-case leading-relaxed tracking-normal text-on-ink/90 opacity-0 shadow-float transition-opacity duration-150 group-focus-within/tip:visible group-focus-within/tip:opacity-100 group-hover/tip:visible group-hover/tip:opacity-100",
      fullWidth ? "inset-x-0 max-w-sm" : "w-64 max-w-[calc(100vw-2rem)]",
      side === "top" ? "bottom-full mb-2" : "top-full mt-2",
      !fullWidth && (align === "start" ? "left-0" : align === "end" ? "right-0" : "left-1/2 -translate-x-1/2"),
    )}>{children}</span>
  </span>;
}
