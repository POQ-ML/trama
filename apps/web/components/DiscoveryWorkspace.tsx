"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, CircleAlert, GitBranch, List, Network, RotateCw, Search, TriangleAlert, X } from "lucide-react";
import type { RunRead, SuggestionRead } from "../../../packages/shared/src";
import type { SourceScope } from "../lib/projectRoutes";
import { useDiscovery } from "../lib/useDiscovery";
import { dateLabel, runLabel, sourceErrorLabel, sourceUrl, statusLabel, warningLabel, type MapSelection } from "../lib/discovery";
import { analysisLabel } from "../lib/readableAnalysis";
import ContextMap, { type ReviewFilter } from "./ContextMap";
import SuggestionDetail from "./SuggestionDetail";
import SourceMonitor from "./SourceMonitor";
import { RunStatusBadge, runTone } from "./RunStatus";
import { StatusDot } from "./ui/badge";
import { Button } from "./ui/button";
import { EmptyState } from "./ui/empty-state";
import { Notice } from "./ui/notice";
import { Segmented } from "./ui/segmented";
import { Skeleton } from "./ui/skeleton";
import { HelpTip } from "./ui/tooltip";
import { cn } from "@/lib/utils";

type SourceInput = { scope: SourceScope; repoUrl: string; initialRun: RunRead | null; label?: string };

const filterOptions: ReadonlyArray<{ value: ReviewFilter; label: string }> = [
  { value: "all", label: "Todas" }, { value: "pending", label: "A avaliar" },
  { value: "confirmed", label: "Avaliadas como relevantes" }, { value: "rejected", label: "Avaliadas como não relevantes" },
];
const listChip: Record<SuggestionRead["status"], string> = {
  pending: "border border-dashed border-line-strong text-fg-3",
  confirmed: "border border-ink bg-ink text-on-ink",
  rejected: "border border-transparent bg-subtle-2 text-fg-4",
};

/** Compact horizontal pipeline: status, the three stages, key counters and caveats. */
function RunPipeline({ run, busy, total, loaded, reviewed }: { run: RunRead; busy: boolean; total: number; loaded: number; reviewed: number }): JSX.Element {
  const reached = [true, run.status !== "queued", run.status === "completed" || run.status === "partial"];
  const steps = ["Projeto recebido", "Buscar e relacionar", "Conferir evidências"];
  const activeIndex = busy ? reached.lastIndexOf(true) : -1;
  const warnings = Array.from(new Set(run.warnings));
  return <section aria-label="Andamento da análise" className="card">
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-2.5">
      <p role="status" className="flex items-center gap-2 text-[13px] font-medium text-ink"><StatusDot tone={runTone(run.status)} />{runLabel[run.status]}</p>
      <span aria-hidden="true" className="hidden h-4 w-px bg-line sm:block" />
      <ol aria-label="Etapas" className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[12.5px]">
        {steps.map((label, index) => <li key={label} className={cn("flex items-center gap-2", reached[index] ? "text-ink" : "text-fg-4")}>
          {index > 0 && <span aria-hidden="true" className={cn("h-px w-5", reached[index] ? "bg-ink/35" : "bg-line-strong")} />}
          <span aria-hidden="true" className={cn("flex h-[18px] w-[18px] items-center justify-center rounded-full border",
            index === activeIndex ? "border-ink" : reached[index] ? "border-ink bg-ink text-on-ink" : "border-line-strong")}>
            {index === activeIndex ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink motion-reduce:animate-none" /> : reached[index] ? <Check size={10} strokeWidth={2.5} /> : null}
          </span>
          <span><span className="font-mono text-[11px] text-fg-4">{String(index + 1).padStart(2, "0")}</span> · {label}</span>
        </li>)}
      </ol>
      <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] text-fg-3 tnum lg:ml-auto">
        <div className="flex gap-1.5"><dt>Conexões</dt><dd className="text-ink">{total}</dd></div>
        <div className="flex gap-1.5"><dt>Avaliadas</dt><dd className="text-ink">{reviewed}/{loaded}</dd></div>
        <div className="flex gap-1.5"><dt>Iniciada</dt><dd className="text-ink">{dateLabel(run.created_at)}</dd></div>
        <div className="flex items-center gap-1.5">
          <dt>{run.finished_at ? "Finalizada" : "Em andamento"}</dt>
          <dd className="text-ink">{run.finished_at ? dateLabel(run.finished_at) : <HelpTip align="end" label="Sobre o andamento">Você pode recarregar esta página para recuperar o andamento.</HelpTip>}</dd>
        </div>
      </dl>
    </div>
    {(run.status === "partial" || run.status === "failed") && <div className="flex items-start gap-2 border-t border-line bg-subtle/60 px-4 py-2.5 text-[12.5px] text-fg-2 last:rounded-b-[11px]">
      <CircleAlert size={14} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-fg-3" />
      <p>{run.status === "partial" ? "Resultados parciais preservados. " : ""}{sourceErrorLabel(run.error_code)}</p>
    </div>}
    {warnings.length > 0 && <details className="group border-t border-warning-border bg-warning-bg/70 text-warning-text last:rounded-b-[11px]">
      <summary className="flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium">
        <TriangleAlert size={14} strokeWidth={1.75} aria-hidden="true" className="text-warning" />Ressalvas desta análise
        <span className="rounded-full bg-warning-bg px-1.5 font-mono text-[10.5px] text-warning-text tnum">{warnings.length}</span>
        <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" className="ml-auto text-warning transition-transform group-open:rotate-180" />
      </summary>
      <ul className="list-disc space-y-1.5 pb-3 pl-10 pr-4 text-[12.5px] leading-relaxed text-warning-text/85">{warnings.map(warning => <li key={warning}>{warningLabel(warning)}</li>)}</ul>
    </details>}
  </section>;
}

export default function DiscoveryWorkspace({ source }: { source?: SourceInput }): JSX.Element {
  const discovery = useDiscovery(source);
  const [repoUrl, setRepoUrl] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "map">("map");
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [selection, setSelection] = useState<MapSelection | null>(null);
  const detailContainer = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  useEffect(() => { setSelection(null); }, [discovery.runId]);
  const { run, suggestions } = discovery;
  const busy = discovery.starting || !!run && ["queued", "running"].includes(run.status);
  const selected = selection && selection.kind !== "project" ? suggestions.find(s => s.id === selection.id) : undefined;
  const listed = suggestions.filter(s => filter === "all" || s.status === filter);
  const reviewed = suggestions.filter(s => s.status !== "pending").length;
  const headerLabel = source?.label ?? run?.project?.label ?? run?.repo_url.replace("https://github.com/", "");
  const headerUrl = sourceUrl(source?.repoUrl ?? run?.repo_url ?? null);

  const select = (next: MapSelection): void => {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelection(next);
    requestAnimationFrame(() => {
      const heading = detailContainer.current?.querySelector<HTMLElement>("h2");
      heading?.focus({ preventScroll: true });
      if (window.matchMedia("(max-width: 1023px)").matches) heading?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    });
  };
  const close = (): void => { setSelection(null); trigger.current?.focus({ preventScroll: true }); };

  const resultsTitle = <h2 id="results-title" className="mr-1 text-[14px] font-semibold tracking-[-0.01em]">Artigos &amp; possibilidades <span className="font-mono text-[12px] font-normal text-fg-3 tnum">({discovery.total})</span></h2>;
  const filterControl = <label className="relative inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface pl-3 pr-7 text-[12px] text-fg-3 shadow-soft transition-colors focus-within:border-fg-3 focus-within:ring-4 focus-within:ring-ink/5 hover:border-line-strong">
    Avaliações
    <select value={filter} onChange={event => setFilter(event.target.value as ReviewFilter)} className="max-w-[180px] cursor-pointer appearance-none truncate bg-transparent font-medium text-ink focus:outline-none">
      {filterOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
    <ChevronDown size={13} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute right-2.5 text-fg-3" />
  </label>;
  const viewSwitch = <Segmented label="Visualização dos resultados" value={view} onChange={setView} options={[
    { value: "map", label: "Mapa", icon: <Network size={13} strokeWidth={1.75} aria-hidden="true" /> },
    { value: "list", label: "Lista", icon: <List size={13} strokeWidth={1.75} aria-hidden="true" /> },
  ]} />;

  return <div className="space-y-4">
    {!source && <section aria-labelledby="hero-title" className="space-y-3">
      <div>
        <p className="eyebrow">GitHub → OpenAlex</p>
        <h1 id="hero-title" className="page-title mt-2">Diagnóstico avulso</h1>
        <p className="mt-1.5 max-w-2xl text-[13.5px] text-fg-3">Parta de um repositório público e confira os trechos que sustentam cada conexão com a literatura.</p>
      </div>
      <form id="discovery-form" className="flex max-w-3xl flex-col gap-2 rounded-2xl border border-line bg-surface p-1.5 shadow-soft transition-[border-color,box-shadow] focus-within:border-fg-3 focus-within:ring-4 focus-within:ring-ink/5 sm:flex-row"
        onSubmit={event => {
          event.preventDefault(); setFormError(null);
          try {
            const url = new URL(repoUrl.trim());
            if (url.protocol !== "https:" || url.hostname !== "github.com" || url.port || url.username || url.password || url.search || url.hash || !/^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/.test(url.pathname) || url.pathname.split("/").some(p => p === "." || p === "..")) throw new Error();
            void discovery.start(url.href.replace(/\/$/, ""));
          } catch { setFormError("Use uma URL como https://github.com/organizacao/projeto, sem parâmetros ou caminho de arquivo."); }
        }}>
        <label htmlFor="repo-url" className="sr-only">Qual projeto você quer explorar?</label>
        <div className="relative flex-1">
          <GitBranch aria-hidden="true" size={15} strokeWidth={1.75} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-4" />
          <input id="repo-url" name="repo_url" type="url" required value={repoUrl} onChange={e => setRepoUrl(e.target.value)} placeholder="https://github.com/organizacao/projeto" autoCapitalize="none" autoCorrect="off" spellCheck={false}
            aria-describedby="repo-help repo-error" aria-invalid={!!formError} className="h-10 w-full rounded-xl bg-transparent pl-10 pr-3 font-mono text-[13px] placeholder:font-sans placeholder:text-fg-4 focus:outline-none focus-visible:outline-none" />
        </div>
        <Button type="submit" className="h-10" disabled={busy}><Search size={14} strokeWidth={1.75} aria-hidden="true" />{discovery.starting ? "Iniciando…" : "Encontrar conexões"}<ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" /></Button>
      </form>
      <p id="repo-help" className="font-mono text-[11px] text-fg-4">Apenas repositórios públicos · sem token GitHub · o tempo depende das fontes e da fila de processamento.</p>
      <div id="repo-error">{formError && <p role="alert" className="text-[12.5px] text-danger">{formError}</p>}</div>
    </section>}

    {headerLabel && <header className={cn("flex flex-wrap items-start justify-between gap-4", !source && "border-t border-line pt-5")}>
      <div className="flex min-w-0 items-start gap-3">
        <span aria-hidden="true" className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-on-ink shadow-pill"><GitBranch size={18} strokeWidth={1.75} /></span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {source ? <h1 className="break-all font-mono text-[19px] font-semibold leading-tight tracking-[-0.02em] text-ink">{headerLabel}</h1>
              : <p className="break-all font-mono text-[19px] font-semibold leading-tight tracking-[-0.02em] text-ink">{headerLabel}</p>}
            {run && <RunStatusBadge status={run.status} />}
          </div>
          <div className="relative mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-fg-3">
            <span>{source ? "Fonte vinculada · GitHub" : "Diagnóstico avulso · GitHub"}</span>
            {headerUrl && <><span aria-hidden="true">·</span><a href={headerUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-center gap-1 break-all font-mono text-[11.5px] text-fg-2 underline-offset-4 hover:text-ink hover:underline">{headerUrl.replace(/^https:\/\//, "")}<ArrowUpRight size={12} strokeWidth={1.75} aria-hidden="true" className="shrink-0" /></a></>}
            {source && <HelpTip fullWidth label="Sobre o diagnóstico">Diagnóstico deste repositório. Análises, monitoramento e avaliações podem ser compartilhados com outros projetos que usam a mesma fonte.</HelpTip>}
          </div>
        </div>
      </div>
      {run && <div className="flex flex-wrap items-center gap-2">
        <SourceMonitor key={run.id} scope={source?.scope} run={run} reanalyzing={busy} onReanalyze={() => void discovery.reanalyze()} />
        <Button size="sm" disabled={busy} aria-label="Reanalisar projeto" onClick={() => void discovery.reanalyze()}><RotateCw size={13} strokeWidth={1.75} aria-hidden="true" className={busy ? "animate-spin motion-reduce:animate-none" : undefined} />{busy ? "Analisando…" : "Reanalisar"}</Button>
      </div>}
    </header>}

    {source && !run && !discovery.loading && <EmptyState icon={<Network />} title="Conexões desta fonte" description="Abra a última análise ou solicite um diagnóstico deste repositório."
      action={<Button disabled={busy} onClick={() => void discovery.start(source.repoUrl)}>{busy ? "Iniciando…" : "Analisar fonte GitHub"}</Button>} />}

    {discovery.error && <Notice tone="error" role="alert" title={discovery.error}
      action={discovery.runId ? <Button variant="secondary" size="xs" disabled={discovery.loading} onClick={discovery.refresh}>Tentar atualizar</Button> : undefined}>Os dados já carregados continuam visíveis.</Notice>}

    {run && <RunPipeline run={run} busy={busy} total={discovery.total} loaded={suggestions.length} reviewed={reviewed} />}

    {!source && !run && !discovery.loading && !discovery.starting && <section className="grid max-w-3xl gap-3 sm:grid-cols-3" aria-label="Como explorar">
      {[
        ["01", "Comece pelo que está construindo", "O contexto vem do repositório público e do README disponível."],
        ["02", "Siga as conexões", "Leia a contribuição sugerida e os trechos do projeto e do artigo."],
        ["03", "Dê seu parecer", "Marque o que é relevante. Sua avaliação acompanha a relação."],
      ].map(([n, title, body]) => <div key={n} className="card p-4"><span className="font-mono text-[11px] text-fg-4">{n}</span><h2 className="mt-3 text-[13.5px] font-semibold tracking-[-0.01em]">{title}</h2><p className="mt-1 text-[12.5px] leading-relaxed text-fg-3">{body}</p></div>)}
    </section>}

    {discovery.loading && !run && <div role="status" className="space-y-3">
      <p className="flex items-center gap-2 text-[12.5px] text-fg-3"><StatusDot tone="busy" />Recuperando sua análise…</p>
      <Skeleton className="h-12 rounded-xl" /><Skeleton className="h-[420px] rounded-xl" />
    </div>}

    {run && <div className={cn("grid items-start gap-4", selection && "lg:grid-cols-[minmax(0,1fr)_minmax(340px,400px)]")}>
      <section className="min-w-0" aria-labelledby="results-title" aria-busy={discovery.loading}>
        {suggestions.length === 0 ? <div className="card overflow-hidden">
          <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">{resultsTitle}</div>
          <EmptyState className="m-4 border-line" icon={busy ? <Network className="animate-pulse motion-reduce:animate-none" /> : <BookOpen />}
            title={busy ? "Costurando o contexto…" : run.status === "failed" ? "A análise precisa de outra tentativa" : run.status === "partial" ? "Sem conexões nesta análise parcial" : "Nenhuma conexão encontrada"}
            description={busy ? "Os resultados aparecem conforme a análise avança. Não há uma estimativa de conclusão." : run.status === "failed" || run.status === "partial" ? "O processamento terminou com limitações, sem sugestões disponíveis. Confira o motivo acima e tente reanalisar o projeto." : "A busca terminou sem conexões com evidências suficientes. Isso não significa que não exista pesquisa relacionada ao projeto."} />
        </div>
        : view === "map" && run.project ? <ContextMap project={run.project} suggestions={suggestions} totalSuggestions={discovery.total} selection={selection} onSelect={select} filter={filter} toolbarStart={<>{resultsTitle}{filterControl}</>} toolbarEnd={viewSwitch} />
        : <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2 sm:px-4">{resultsTitle}{filterControl}<div className="ml-auto">{viewSwitch}</div></div>
            <ul aria-label="Artigos relacionados" className="divide-y divide-line">{listed.map(s => {
              const index = suggestions.indexOf(s);
              const active = selected?.id === s.id;
              return <li key={s.id} className={cn("relative flex items-start transition-colors duration-150", active ? "bg-subtle/80" : "hover:bg-subtle/50")}>
                {active && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-ink" />}
                <button type="button" onClick={() => select({ kind: "relationship", id: s.id })} aria-pressed={active} aria-controls="selection-panel" className="flex min-w-0 flex-1 items-start gap-3 py-3 pl-4 pr-2 text-left focus-visible:outline-offset-[-2px]">
                  <span className="mt-px w-6 shrink-0 font-mono text-[11px] text-fg-4 tnum">{String(index + 1).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[13.5px] font-medium leading-snug tracking-[-0.005em] text-ink">{s.article.label}</span>
                    <span className="mt-0.5 block truncate text-[12px] text-fg-3">{analysisLabel(s.justification)}</span>
                    {s.topics.length > 0 && <span className="mt-2 flex flex-wrap gap-1.5">{s.topics.slice(0, 2).map(t => <span key={t.id} className="rounded-full border border-line bg-surface px-2 py-0.5 text-[10.5px] text-fg-3">{t.label}</span>)}</span>}
                  </span>
                </button>
                <div className="flex shrink-0 items-center gap-1 py-3 pr-3">
                  <span className={cn("mr-1 hidden rounded-full px-2 py-0.5 text-[10.5px] font-medium sm:inline-flex", listChip[s.status])}>{statusLabel[s.status]}</span>
                  <button type="button" className="eval-btn" aria-label={`Marcar como relevante: ${s.article.label}`} aria-pressed={s.status === "confirmed"} disabled={discovery.savingId !== null} onClick={() => void discovery.feedback(s.id, "confirmed")}><Check size={13} strokeWidth={2} aria-hidden="true" /></button>
                  <button type="button" className="eval-btn" aria-label={`Marcar como não relevante: ${s.article.label}`} aria-pressed={s.status === "rejected"} disabled={discovery.savingId !== null} onClick={() => void discovery.feedback(s.id, "rejected")}><X size={13} strokeWidth={2} aria-hidden="true" /></button>
                </div>
              </li>;
            })}</ul>
            {listed.length === 0 && <p role="status" className="px-4 py-8 text-center text-[12.5px] text-fg-3">Nenhum artigo carregado corresponde a esta avaliação.</p>}
            {discovery.feedbackError && !selected && <p role="alert" className="border-t border-line px-4 py-2.5 text-[12px] text-danger">{discovery.feedbackError} Sua avaliação anterior foi mantida.</p>}
          </div>}
        {suggestions.length > 0 && <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] text-fg-3 tnum">{suggestions.length} de {discovery.total} conexões carregadas · ordem estável, não classificação por relevância.</p>
          {discovery.cursor && <Button variant="secondary" size="sm" disabled={discovery.loading || busy} onClick={() => void discovery.loadMore()}>{discovery.loading ? "Carregando…" : "Carregar mais artigos"}</Button>}
        </div>}
      </section>

      {selection && <div aria-hidden="true" className="fixed inset-0 z-30 animate-fade-in bg-overlay/25 lg:hidden" onClick={close} />}
      <div id="selection-panel" ref={detailContainer} className={selection ? "inspector" : "hidden"} onKeyDown={e => { if (e.key === "Escape") close(); }}>
        {selected ? <SuggestionDetail suggestion={selected} saving={discovery.savingId !== null} error={discovery.feedbackErrorId === selected.id ? discovery.feedbackError : null} onFeedback={status => void discovery.feedback(selected.id, status)} onClose={close} />
        : selection?.kind === "project" && run.project ? <section className="flex flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-2.5"><span className="eyebrow">Projeto analisado</span><Button size="icon-sm" variant="ghost" onClick={close} aria-label="Fechar detalhes"><X size={15} strokeWidth={1.75} aria-hidden="true" /></Button></div>
            <div className="space-y-3 p-5">
              <h2 tabIndex={-1} className="break-all font-mono text-[16px] font-semibold tracking-[-0.015em] focus:outline-none">{run.project.label}</h2>
              <p className="text-[13px] leading-relaxed text-fg-3">Projeto público do GitHub usado como origem das conexões.</p>
              {sourceUrl(run.project.original_url) && <a href={sourceUrl(run.project.original_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-fg-2 underline-offset-4 hover:text-ink hover:underline">Abrir repositório<ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" /></a>}
              <div><Button variant="secondary" size="sm" onClick={close}>Fechar detalhes</Button></div>
            </div>
          </section>
        : <div className="p-5"><EmptyState icon={<Network />} title="Toda conexão tem uma história." description="Selecione um artigo ou uma aresta do mapa para explorar a contribuição, as fontes e as evidências dos dois lados." /></div>}
      </div>
    </div>}
  </div>;
}
