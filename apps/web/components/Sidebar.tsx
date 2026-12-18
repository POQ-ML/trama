"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderClosed, LayoutGrid, PanelLeftClose, PanelLeftOpen, Plus, ScanSearch, Search, Settings, X } from "lucide-react";
import { useProjectResource } from "../lib/useProjectResource";
import type { AcademicProjectRead } from "../lib/projects";
import { projectHref } from "../lib/projectRoutes";
import HealthBadge from "./HealthBadge";
import { Skeleton } from "./ui/skeleton";
import { HelpTip } from "./ui/tooltip";
import { cn } from "@/lib/utils";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
  projectsVersion?: number;
}

export function TramaMark({ className }: { className?: string }): JSX.Element {
  return <span aria-hidden="true" className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-ink text-on-ink shadow-pill", className)}>
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M5.5 1.75v12.5M10.5 1.75v12.5" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1.75 5.5h12.5M1.75 10.5h12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  </span>;
}

function NavItem({ href, icon, label, active, collapsed, count }: { href: string; icon: ReactNode; label: string; active: boolean; collapsed: boolean; count?: number }): JSX.Element {
  return <Link
    href={href}
    aria-current={active ? "page" : undefined}
    title={collapsed ? label : undefined}
    className={cn("group flex h-8 items-center gap-2.5 rounded-full text-[13px] transition-colors duration-150",
      collapsed ? "mx-auto w-8 justify-center" : "px-2.5",
      active ? "bg-ink text-on-ink shadow-pill" : "text-fg-2 hover:bg-surface/80 hover:text-ink")}
  >
    <span className={cn("shrink-0 [&_svg]:h-[15px] [&_svg]:w-[15px] [&_svg]:stroke-[1.75]", active ? "text-on-ink" : "text-fg-3 group-hover:text-ink")}>{icon}</span>
    <span className={cn("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{label}</span>
    {count !== undefined && !collapsed && <span className={cn("rounded-full px-1.5 py-px font-mono text-[10.5px] tnum", active ? "bg-on-ink/15 text-on-ink" : "border border-line bg-surface text-fg-3")}>{count}</span>}
  </Link>;
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose, projectsVersion = 0 }: SidebarProps): JSX.Element {
  const pathname = usePathname() ?? "/";
  const projects = useProjectResource<AcademicProjectRead[]>("/projects");
  const [query, setQuery] = useState("");
  const initialized = useRef(false);
  const mobileDrawerRef = useRef<HTMLElement>(null);
  const refresh = projects.refresh;

  // Keep counts fresh after navigating or mutating projects/sources on the current route.
  useEffect(() => {
    if (!initialized.current) { initialized.current = true; return; }
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, projectsVersion]);

  // Accessible mobile drawer: Escape to close, focus trap, and focus restoration.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const drawer = mobileDrawerRef.current;
    const selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusables = (): HTMLElement[] =>
      drawer ? Array.from(drawer.querySelectorAll<HTMLElement>(selector)).filter(el => el.offsetParent !== null) : [];
    const first = focusables()[0];
    (first ?? drawer)?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") { event.preventDefault(); onMobileClose(); return; }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previous?.focus({ preventScroll: true });
    };
  }, [mobileOpen, onMobileClose]);

  const recent = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("pt-BR");
    return [...(projects.data ?? [])]
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .filter(p => !q || p.name.toLocaleLowerCase("pt-BR").includes(q))
      .slice(0, 12);
  }, [projects.data, query]);

  const content = (mobile: boolean): JSX.Element => {
    const compact = collapsed && !mobile;
    return <div className="flex h-full min-h-0 flex-col">
      <div className={cn("flex h-10 items-center gap-2.5", compact ? "justify-center" : "px-1.5")}>
        <Link href="/" aria-label="TRAMA, início" className="flex min-w-0 items-center gap-2.5 rounded-lg">
          <TramaMark />
          {!compact && <span className="min-w-0">
            <span className="block text-[14px] font-semibold leading-none tracking-[-0.01em]">TRAMA</span>
            <span className="mt-1 block truncate font-mono text-[9.5px] uppercase leading-none tracking-[0.1em] text-fg-3">Contexto acadêmico</span>
          </span>}
        </Link>
        {!compact && !mobile && <button type="button" onClick={onToggle} aria-label="Recolher barra lateral" className="icon-btn ml-auto h-7 w-7"><PanelLeftClose size={15} strokeWidth={1.75} aria-hidden="true" /></button>}
        {mobile && <button type="button" onClick={onMobileClose} aria-label="Fechar navegação" className="icon-btn ml-auto h-7 w-7"><X size={15} strokeWidth={1.75} aria-hidden="true" /></button>}
      </div>
      {compact && <button type="button" onClick={onToggle} aria-label="Expandir barra lateral" className="icon-btn mx-auto mt-3 h-7 w-7"><PanelLeftOpen size={15} strokeWidth={1.75} aria-hidden="true" /></button>}

      <nav aria-label="Seções" className="mt-6 space-y-0.5">
        {!compact && <p className="px-2.5 pb-1.5 text-[11px] font-medium text-fg-4">Workspace</p>}
        <NavItem href="/" icon={<LayoutGrid />} label="Projetos" active={pathname === "/"} collapsed={compact} count={projects.data?.length} />
        <NavItem href="/discoveries" icon={<ScanSearch />} label="Diagnóstico avulso" active={pathname.startsWith("/discoveries")} collapsed={compact} />
      </nav>

      {compact ? <div className="flex-1" /> : <section aria-labelledby="sidebar-recent" className="mt-6 flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-2.5 pb-1.5">
          <h2 id="sidebar-recent" className="text-[11px] font-medium text-fg-4">Projetos recentes</h2>
          <Link href="/?novo=1" aria-label="Novo projeto" title="Novo projeto" className="flex h-5 w-5 items-center justify-center rounded-full border border-line bg-surface text-fg-3 shadow-soft transition-colors hover:text-ink"><Plus size={12} strokeWidth={2} aria-hidden="true" /></Link>
        </div>
        {(projects.data?.length ?? 0) > 4 && <label className="relative mb-2 block">
          <span className="sr-only">Filtrar projetos recentes</span>
          <Search size={13} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-4" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Filtrar projetos" className="h-8 w-full rounded-full border border-line bg-surface/70 pl-8 pr-3 text-[12.5px] placeholder:text-fg-4 focus:border-fg-3 focus:bg-surface focus:outline-none" />
        </label>}
        <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
          {projects.loading && !projects.data && <div className="space-y-2 px-2.5 py-1">{[0, 1, 2].map(i => <Skeleton key={i} className="h-5 rounded-full" />)}</div>}
          {projects.error && !projects.data && <p className="px-2.5 text-[12px] text-fg-3">Lista indisponível. <button type="button" onClick={refresh} className="underline underline-offset-2 hover:text-ink">Tentar de novo</button></p>}
          {projects.data?.length === 0 && <p className="px-2.5 text-[12px] text-fg-4">Nenhum projeto ainda.</p>}
          {projects.data && projects.data.length > 0 && recent.length === 0 && <p className="px-2.5 text-[12px] text-fg-4">Nenhum resultado.</p>}
          <ul className="space-y-0.5">{recent.map(p => <li key={p.id}>
            <NavItem href={projectHref(p.id)} icon={<FolderClosed />} label={p.name} active={pathname.startsWith(projectHref(p.id))} collapsed={false} count={p.source_count} />
          </li>)}</ul>
        </div>
      </section>}

      <footer className={cn("mt-3 space-y-2 border-t border-line pt-3", compact && "flex flex-col items-center")}>
        <NavItem href="/configuracoes" icon={<Settings />} label="Configurações" active={pathname.startsWith("/configuracoes")} collapsed={compact} />
        <HealthBadge compact={compact} />
        {!compact && <div className="flex items-center gap-1 px-2.5 text-[11px] text-fg-4">
          <span>Ambiente local</span>
          <HelpTip side="top" align="start" label="Sobre o ambiente local">Espaço local compartilhado, sem contas individuais. As fontes e avaliações não são privadas por projeto.</HelpTip>
        </div>}
      </footer>
    </div>;
  };

  return <>
    <aside aria-label="Navegação principal" className={cn("sticky top-0 z-20 hidden h-dvh shrink-0 flex-col py-3 pl-3 pr-2 transition-[width] duration-200 ease-out lg:flex", collapsed ? "w-[68px]" : "w-[252px]")}>
      {content(false)}
    </aside>
    {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 animate-fade-in bg-overlay/30" onClick={onMobileClose} aria-hidden="true" />
      <aside ref={mobileDrawerRef} role="dialog" aria-modal="true" aria-label="Navegação principal" tabIndex={-1} className="absolute inset-y-0 left-0 flex w-[280px] flex-col bg-canvas p-3 shadow-float focus:outline-none">{content(true)}</aside>
    </div>}
  </>;
}
