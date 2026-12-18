import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SegmentedProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<{ value: T; label: ReactNode; icon?: ReactNode }>;
  label: string;
  className?: string;
}

/** Pill segmented control; each option keeps `aria-pressed` semantics. */
export function Segmented<T extends string>({ value, onChange, options, label, className }: SegmentedProps<T>): JSX.Element {
  return <div role="group" aria-label={label} className={cn("inline-flex h-8 shrink-0 items-center rounded-full border border-line bg-subtle-2 p-0.5", className)}>
    {options.map(option => {
      const active = option.value === value;
      return <button
        key={option.value}
        type="button"
        aria-pressed={active}
        onClick={() => onChange(option.value)}
        className={cn("inline-flex h-[26px] items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-[background-color,color,box-shadow] duration-150",
          active ? "bg-surface text-ink shadow-pill" : "text-fg-3 hover:text-ink")}
      >{option.icon}{option.label}</button>;
    })}
  </div>;
}
