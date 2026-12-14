"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  headerExtra?: ReactNode;
  /** `modal` is centered; `drawer` slides over from the right edge. */
  variant?: "modal" | "drawer";
  id?: string;
}

/**
 * Native <dialog>: focus trap, Escape and top-layer stacking come from the
 * platform. Content stays in the DOM while closed so forms keep their state.
 */
export function Dialog({ open, onClose, title, description, children, footer, headerExtra, variant = "modal", id }: DialogProps): JSX.Element {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const drawer = variant === "drawer";
  return <dialog
    ref={ref}
    id={id}
    aria-labelledby={titleId}
    aria-describedby={description ? descriptionId : undefined}
    className={cn("ui-dialog", drawer ? "ui-dialog--drawer" : "ui-dialog--modal")}
    onClose={onClose}
    onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}
  >
    <div className={cn("flex flex-col bg-surface text-ink", drawer
      ? "ui-drawer-panel h-full border-l border-line shadow-float"
      : "ui-modal-panel max-h-[calc(100dvh-48px)] rounded-2xl border border-line shadow-float")}>
      <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h2 id={titleId} className="text-[15px] font-semibold tracking-[-0.015em]">{title}</h2>
          {description && <p id={descriptionId} className="mt-0.5 text-[12.5px] leading-relaxed text-fg-3">{description}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {headerExtra}
          <button type="button" onClick={onClose} aria-label="Fechar" className="icon-btn -mr-1.5 -mt-1 h-7 w-7"><X size={15} strokeWidth={1.75} aria-hidden="true" /></button>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
      {footer && <footer className={cn("flex shrink-0 items-center justify-end gap-2 border-t border-line bg-subtle/60 px-5 py-3", !drawer && "rounded-b-2xl")}>{footer}</footer>}
    </div>
  </dialog>;
}
