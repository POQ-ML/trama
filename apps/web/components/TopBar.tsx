"use client";

import { Fragment, useContext, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, Menu } from "lucide-react";
import { ShellContext } from "./shell-context";
import ThemeToggle from "./ThemeToggle";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string; mono?: boolean };

/** Slim sticky header: breadcrumbs on the left, contextual actions on the right. */
export default function TopBar({ crumbs, actions }: { crumbs: Crumb[]; actions?: ReactNode }): JSX.Element {
  const { openNav } = useContext(ShellContext);
  return <header className="sticky top-0 z-30 flex h-[52px] shrink-0 items-center gap-2 border-b border-line bg-bg/80 px-3 backdrop-blur-md sm:px-5">
    <button type="button" onClick={openNav} aria-label="Abrir navegação" className="icon-btn lg:hidden"><Menu size={16} strokeWidth={1.75} aria-hidden="true" /></button>
    <nav aria-label="Caminho de navegação" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-0.5 text-[13px]">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return <Fragment key={`${index}-${crumb.label}`}>
            {index > 0 && <li aria-hidden="true" className="shrink-0 text-fg-4"><ChevronRight size={13} strokeWidth={1.75} /></li>}
            <li className={cn("flex min-w-0 items-center", !last && "max-w-[200px] shrink-0 max-sm:hidden")}>
              {crumb.href && !last
                ? <Link href={crumb.href} className={cn("truncate rounded-md px-1.5 py-1 text-fg-3 transition-colors hover:bg-subtle-2 hover:text-ink", crumb.mono && "font-mono text-[12.5px]")}>{crumb.label}</Link>
                : <span aria-current={last ? "page" : undefined} className={cn("truncate px-1.5 py-1 font-medium text-ink", crumb.mono && "font-mono text-[12.5px]")}>{crumb.label}</span>}
            </li>
          </Fragment>;
        })}
      </ol>
    </nav>
    <ThemeToggle />
    {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
  </header>;
}
