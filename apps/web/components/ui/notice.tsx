import type { ReactNode } from "react";
import { Check, CircleAlert, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "success" | "warning" | "error";

const tones: Record<Tone, { box: string; body: string; icon: ReactNode }> = {
  neutral: { box: "border-line bg-surface text-ink", body: "text-fg-2", icon: <Info size={15} strokeWidth={1.75} className="text-fg-3" /> },
  success: { box: "border-line bg-surface text-ink", body: "text-fg-2", icon: <Check size={15} strokeWidth={2} className="text-success" /> },
  warning: { box: "border-warning-border bg-warning-bg text-warning-text", body: "text-warning-text/80", icon: <TriangleAlert size={15} strokeWidth={1.75} className="text-warning" /> },
  error: { box: "border-line bg-surface text-ink", body: "text-fg-2", icon: <CircleAlert size={15} strokeWidth={1.75} className="text-danger" /> },
};

interface NoticeProps {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  role?: "status" | "alert";
  className?: string;
}

/** Compact inline alert: one icon, a short message and an optional action. */
export function Notice({ tone = "neutral", title, children, action, role, className }: NoticeProps): JSX.Element {
  const style = tones[tone];
  return <div role={role} className={cn("flex items-start gap-3 rounded-xl border px-3.5 py-3 text-[13px] shadow-soft", style.box, className)}>
    <span aria-hidden="true" className="mt-px shrink-0">{style.icon}</span>
    <div className="min-w-0 flex-1">
      {title && <p className="font-medium leading-snug">{title}</p>}
      {children && <div className={cn("text-[12.5px] leading-relaxed", title && "mt-0.5", style.body)}>{children}</div>}
    </div>
    {action && <div className="shrink-0 self-center">{action}</div>}
  </div>;
}
