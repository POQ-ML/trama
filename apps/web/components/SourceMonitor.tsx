"use client";

import { useEffect, useState } from "react";
import type { RunRead } from "../../../packages/shared/src";
import { ArrowUpRight, Check, ChevronDown, RefreshCw } from "lucide-react";
import { runHref, type SourceScope } from "../lib/projectRoutes";
import { useMonitor } from "../lib/useMonitor";
import { dateLabel, sourceErrorLabel } from "../lib/discovery";
import { Badge, StatusDot, type DotTone } from "./ui/badge";
import { Button } from "./ui/button";
import { Dialog } from "./ui/dialog";
import { Notice } from "./ui/notice";
import { cn } from "@/lib/utils";

/** Header trigger + slide-over drawer. Polling and mutations stay in useMonitor. */
export default function SourceMonitor({ run, reanalyzing, onReanalyze, scope }: { run: RunRead; reanalyzing: boolean; onReanalyze: () => void; scope?: SourceScope }): JSX.Element {
  const state = useMonitor(run.id, run.status);
  const [intervalSeconds, setIntervalSeconds] = useState(300);
  const [open, setOpen] = useState(false);
  const { monitor } = state;
  const configuredInterval = monitor?.interval_seconds;
  useEffect(() => { if (configuredInterval !== undefined) setIntervalSeconds(configuredInterval); }, [configuredInterval]);
  const oldRun = monitor && monitor.latest_run_id !== run.id;
  const unread = state.changes.filter(e => !e.read_at);
  const attention = !!(monitor?.stale || oldRun);

  const statusText = monitor ? monitor.enabled ? "Monitoramento ativo" : "Monitoramento desativado" : state.error ? "Estado indisponível" : state.loading ? "Consultando estado" : "Não configurado";
  const shortText = monitor ? oldRun ? "Análise anterior" : monitor.stale ? "Fonte mudou" : monitor.enabled ? "Ativo" : "Desativado" : state.error ? "Indisponível" : state.loading ? "Consultando…" : "Não configurado";
  const tone: DotTone = monitor ? attention ? "warn" : monitor.enabled ? "ok" : "off" : state.error ? "error" : state.loading ? "busy" : "idle";

  return <>
    <Button variant="secondary" size="sm" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-controls="monitor-dialog"
      className={cn(attention && "border-warning-border bg-warning-bg text-warning-text hover:border-warning/40 hover:bg-warning-bg/70")}>
      <StatusDot tone={tone} />Monitoramento<span className={cn("font-normal", attention ? "text-warning-text/80" : "text-fg-3")}>· {shortText}</span>
      {unread.length > 0 && <span className="ml-0.5 rounded-full bg-ink px-1.5 py-px font-mono text-[10px] text-on-ink tnum"><span className="sr-only">Avisos não lidos: </span>{unread.length}</span>}
    </Button>

    <Dialog id="monitor-dialog" variant="drawer" open={open} onClose={() => setOpen(false)} title="Monitoramento da fonte" description="Quando a fonte muda, vale olhar de novo."
      headerExtra={<Badge variant="outline"><StatusDot tone={tone} />{statusText}</Badge>}>
      <div className="space-y-6">
        <p className="text-[12.5px] leading-relaxed text-fg-3">Acompanha mudanças no contexto público coletado do repositório e do README, não em todos os commits. As checagens são periódicas, em segundo plano.</p>

        {(attention || unread.length > 0) && <Notice tone="warning" role="status"
          title={oldRun ? "Você está vendo uma análise anterior" : monitor?.stale ? "A fonte mudou: sugestões podem estar antigas" : "Há avisos de mudança para revisar"}>
          <p>{oldRun ? "Já existe outra análise para esta fonte. As evidências desta página pertencem à execução anterior." : monitor?.stale ? "Confira o contexto atual com uma nova análise. As evidências anteriores ficam preservadas." : "Consulte o histórico abaixo. Esses avisos podem corresponder a mudanças já reanalisadas."}</p>
          {(oldRun || monitor?.stale) && <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {oldRun && <a className="inline-flex h-7 items-center gap-1 rounded-full border border-warning-border bg-surface px-2.5 text-[12px] font-medium text-warning-text hover:bg-warning-bg/60" href={runHref(scope, monitor.latest_run_id)}>Abrir análise mais recente<ArrowUpRight size={12} strokeWidth={1.75} aria-hidden="true" /></a>}
            <Button size="xs" variant={oldRun ? "secondary" : "default"} disabled={reanalyzing} onClick={onReanalyze}><RefreshCw size={12} strokeWidth={1.75} aria-hidden="true" />{reanalyzing ? "Análise em andamento…" : "Reanalisar contexto atual"}</Button>
          </div>}
        </Notice>}

        <section aria-labelledby="monitor-settings" className="space-y-2.5">
          <h3 id="monitor-settings" className="text-[12px] font-medium text-fg-2">Configuração</h3>
          <div className="space-y-3 rounded-xl border border-line p-3.5">
            <label className="field-label">Intervalo solicitado
              <select value={intervalSeconds} onChange={e => setIntervalSeconds(Number(e.target.value))} disabled={state.busy} className="field mt-1.5">
                <option value={60}>1 minuto</option><option value={300}>5 minutos</option><option value={900}>15 minutos</option><option value={3600}>1 hora</option><option value={86400}>24 horas</option>
                {![60, 300, 900, 3600, 86400].includes(intervalSeconds) && <option value={intervalSeconds}>{intervalSeconds} segundos</option>}
              </select>
            </label>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant={monitor?.enabled ? "secondary" : "default"} disabled={state.busy || state.loading || !run.project} onClick={() => void state.configure(!monitor?.enabled, monitor?.enabled ? monitor.interval_seconds : intervalSeconds)}>
                {state.busy ? "Salvando…" : monitor?.enabled ? "Desativar monitoramento" : "Ativar monitoramento"}
              </Button>
              {monitor?.enabled && <Button size="sm" variant="ghost" disabled={state.busy || state.loading} onClick={() => void state.configure(true, intervalSeconds)}>Aplicar intervalo</Button>}
              {monitor && <Button size="sm" variant="secondary" disabled={state.busy || state.loading || !monitor.enabled} onClick={() => void state.check()}><RefreshCw size={12} strokeWidth={1.75} aria-hidden="true" />Checar agora</Button>}
            </div>
            {!run.project && <p className="text-[11.5px] text-fg-3">Disponível quando a análise tiver identificado o projeto.</p>}
            {monitor && <p className="text-[11.5px] leading-relaxed text-fg-4">Intervalo configurado: <span className="font-mono tnum">{monitor.interval_seconds}</span> segundos. A fila pode atrasar uma checagem. Reanálise automática {monitor.reanalyze_on_change ? "ativada na configuração existente" : "desativada"}.</p>}
          </div>
        </section>

        {monitor && <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
          {[["Última checagem", dateLabel(monitor.last_checked_at)], ["Última mudança detectada", dateLabel(monitor.last_changed_at)], ["Próxima checagem prevista", monitor.enabled ? dateLabel(monitor.next_check_at) : "Monitoramento pausado"]].map(([label, value]) =>
            <div key={label} className="bg-surface p-3"><dt className="text-[11px] text-fg-4">{label}</dt><dd className="mt-1 font-mono text-[12px] text-ink tnum">{value}</dd></div>)}
        </dl>}
        {monitor?.error_code && <Notice role="status">{sourceErrorLabel(monitor.error_code)} O contexto anterior foi preservado.</Notice>}
        {state.notice && <p role="status" className="flex items-start gap-2 text-[12.5px] leading-relaxed text-fg-2"><Check size={14} strokeWidth={2} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />{state.notice}</p>}
        {state.error && <Notice tone="error" role="alert" action={<Button size="xs" variant="secondary" disabled={state.loading} onClick={state.refresh}>Atualizar monitor</Button>}>{state.error}</Notice>}
        {state.loading && !monitor && <p role="status" className="text-[12px] text-fg-3">Consultando monitoramento…</p>}

        {monitor && <section aria-labelledby="monitor-history" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 id="monitor-history" className="text-[12px] font-medium text-fg-2">Histórico de mudanças</h3>
            {unread.length > 0 && <span className="font-mono text-[11px] text-fg-3 tnum">{unread.length} avisos não lidos carregados</span>}
          </div>
          {!state.changes.length && <p className="rounded-xl border border-dashed border-line-strong px-4 py-6 text-center text-[12.5px] text-fg-3">Nenhuma mudança registrada até o momento.</p>}
          {state.changes.length > 0 && <ol className="space-y-2">{state.changes.map(event => <li key={event.id} className="rounded-xl border border-line p-3 text-[12px]">
            <div className="flex items-start gap-2.5">
              <StatusDot tone={event.read_at ? "off" : "warn"} className="mt-[5px]" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">Contexto da fonte alterado</p>
                <p className="mt-0.5 font-mono text-[11px] text-fg-3 tnum">{dateLabel(event.observed_at)}</p>
                <details className="group mt-2">
                  <summary className="inline-flex items-center gap-1 text-[11.5px] text-fg-2 hover:text-ink">Comparar versões coletadas<ChevronDown size={12} strokeWidth={1.75} aria-hidden="true" className="transition-transform group-open:rotate-180" /></summary>
                  <dl className="mt-2 space-y-1.5 break-all rounded-lg bg-subtle p-2.5 font-mono text-[10.5px] text-fg-2">
                    <div><dt className="text-fg-4">Anterior</dt><dd>{event.previous_hash}</dd></div>
                    <div><dt className="text-fg-4">Atual</dt><dd>{event.current_hash}</dd></div>
                  </dl>
                </details>
                {event.read_at ? <p className="mt-2 text-[11px] text-fg-4">Lido em <span className="font-mono tnum">{dateLabel(event.read_at)}</span></p>
                  : <Button size="xs" variant="secondary" className="mt-2.5" disabled={state.busy} onClick={() => void state.markRead(event.id)}>Marcar aviso como lido</Button>}
              </div>
            </div>
          </li>)}</ol>}
          {state.cursor && <Button size="sm" variant="secondary" disabled={state.busy || state.loading} onClick={() => void state.loadMore()}>Carregar mais mudanças</Button>}
        </section>}
      </div>
    </Dialog>
  </>;
}
