import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps): JSX.Element {
  return <div className={cn("flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface/60 px-6 py-14 text-center", className)}>
    <span aria-hidden="true" className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-fg-2 shadow-soft [&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:stroke-[1.75]">{icon}</span>
    <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-ink">{title}</h3>
    {description && <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-fg-3">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>;
}
