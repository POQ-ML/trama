import type { RunStatus } from "../../../packages/shared/src";
import { runLabel } from "../lib/discovery";
import { Badge, StatusDot, type DotTone } from "./ui/badge";

const tones: Record<RunStatus, DotTone> = { queued: "busy", running: "busy", completed: "ok", partial: "warn", failed: "error" };

export const runTone = (status: RunStatus): DotTone => tones[status];

export function RunStatusBadge({ status, className }: { status: RunStatus; className?: string }): JSX.Element {
  return <Badge variant={status === "partial" ? "warning" : "outline"} className={className}>
    <StatusDot tone={runTone(status)} />{runLabel[status]}
  </Badge>;
}
