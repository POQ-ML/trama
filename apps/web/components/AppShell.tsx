"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import { ShellContext } from "./shell-context";

const COLLAPSED_KEY = "trama.sidebar.collapsed";

/** Persistent workspace frame: sidebar on the canvas, content in a raised panel. */
export default function AppShell({ children }: { children: ReactNode }): JSX.Element {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projectsVersion, setProjectsVersion] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    try { setCollapsed(window.localStorage.getItem(COLLAPSED_KEY) === "1"); } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const toggle = useCallback(() => setCollapsed(value => {
    const next = !value;
    try { window.localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0"); } catch { /* storage unavailable */ }
    return next;
  }), []);
  const context = useMemo(
    () => ({ openNav: () => setMobileOpen(true), refreshProjects: () => setProjectsVersion(version => version + 1) }),
    [],
  );

  return <ShellContext.Provider value={context}>
    <a href="#main-content" className="skip-link">Ir para o conteúdo</a>
    <div className="flex min-h-dvh">
      <Sidebar collapsed={collapsed} onToggle={toggle} mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} projectsVersion={projectsVersion} />
      <div className="flex min-w-0 flex-1 flex-col lg:py-2 lg:pr-2">
        <main id="main-content" className="relative flex min-h-dvh flex-1 flex-col bg-bg lg:h-[calc(100dvh-16px)] lg:min-h-0 lg:overflow-y-auto lg:rounded-2xl lg:border lg:border-line lg:shadow-panel">
          {children}
        </main>
      </div>
    </div>
  </ShellContext.Provider>;
}
