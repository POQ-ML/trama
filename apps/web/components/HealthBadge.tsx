"use client";

import { useEffect, useState } from "react";
import { getApiHealth } from "../lib/api";
import { StatusDot, type DotTone } from "./ui/badge";
import { cn } from "@/lib/utils";

type BadgeState = "checking" | "healthy" | "degraded" | "unreachable";

function resolveState(status: string): BadgeState {
  const s = status.toLowerCase();
  if (s === "ok" || s === "healthy" || s === "up") return "healthy";
  if (s === "unreachable" || s === "down" || s === "offline") return "unreachable";
  if (s === "checking") return "checking";
  return "degraded";
}

const tones: Record<BadgeState, DotTone> = { checking: "busy", healthy: "ok", degraded: "warn", unreachable: "error" };

export default function HealthBadge({ compact = false }: { compact?: boolean }): JSX.Element {
  const [state, setState] = useState<BadgeState>("checking");
  const [detail, setDetail] = useState<string>("API checando…");

  useEffect(() => {
    let alive = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    getApiHealth(controller.signal)
      .then((h) => {
        if (!alive) return;
        setState(resolveState(h.status));
        const db = h.database !== undefined && h.database !== "" ? ` · db ${h.database}` : "";
        setDetail(`API ${h.status}${db}`);
      })
      .catch(() => {
        if (!alive) return;
        setState("unreachable");
        setDetail("API unreachable");
      });

    return (): void => { alive = false; clearTimeout(timeout); controller.abort(); };
  }, []);

  return (
    <div
      role="status"
      title={detail}
      className={cn("flex h-8 items-center gap-2 rounded-full border border-line bg-surface font-mono text-[11px] text-fg-2 shadow-soft tnum", compact ? "w-8 justify-center" : "px-3")}
    >
      <StatusDot tone={tones[state]} />
      <span className={compact ? "sr-only" : "truncate"}>{detail}</span>
    </div>
  );
}
