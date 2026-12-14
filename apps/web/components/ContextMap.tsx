"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, GitBranch, Minus, Plus, RotateCcw, Tag } from "lucide-react";
import type { ProjectRead, SuggestionRead } from "../../../packages/shared/src";
import { statusLabel, type MapSelection } from "../lib/discovery";
import { ARTICLE_HEIGHT, ARTICLE_WIDTH, MAP_CENTER, MAP_HEIGHT, MAP_PAGE_SIZE, MAP_WIDTH, connector, orbitLayout } from "../lib/contextMapLayout";
import { Button } from "./ui/button";
import { HelpTip } from "./ui/tooltip";
import { cn } from "@/lib/utils";

export type ReviewFilter = "all" | SuggestionRead["status"];

interface Props {
  project: ProjectRead;
  suggestions: SuggestionRead[];
  totalSuggestions: number;
  selection: MapSelection | null;
  onSelect: (selection: MapSelection) => void;
  filter: ReviewFilter;
  toolbarStart?: ReactNode;
  toolbarEnd?: ReactNode;
}

const labels = { pending: "A avaliar", confirmed: "Avaliado como relevante", rejected: "Avaliado como não relevante" } as const;
const HUB = { w: 232, h: 72 };
const CARD = { w: ARTICLE_WIDTH - 12, h: ARTICLE_HEIGHT - 28 };
const MONO = "var(--font-geist-mono), ui-monospace, monospace";
const edgeStyle = {
  confirmed: { stroke: "var(--ink)", width: 1.5, dash: undefined, opacity: 1 },
  pending: { stroke: "var(--fg-3)", width: 1.25, dash: "5 4", opacity: 1 },
  rejected: { stroke: "var(--fg-4)", width: 1.25, dash: "1.5 4", opacity: 0.8 },
} as const;
const stateChip = {
  pending: "border border-dashed border-line-strong text-fg-3",
  confirmed: "border border-ink bg-ink text-on-ink",
  rejected: "border border-transparent bg-subtle-2 text-fg-4 line-through",
} as const;

function Swatch({ status }: { status: SuggestionRead["status"] }): JSX.Element {
  const s = edgeStyle[status];
  return <svg width="22" height="6" aria-hidden="true"><line x1="1" y1="3" x2="21" y2="3" stroke={s.stroke} strokeWidth={1.5} strokeDasharray={s.dash} strokeLinecap="round" /></svg>;
}

export default function ContextMap({ project, suggestions, totalSuggestions, selection, onSelect, filter, toolbarStart, toolbarEnd }: Props): JSX.Element {
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const filtered = suggestions.filter(s => filter === "all" || s.status === filter);
  const pages = Math.max(1, Math.ceil(filtered.length / MAP_PAGE_SIZE));
  const currentPage = Math.min(page, pages - 1);
  const visible = filtered.slice(currentPage * MAP_PAGE_SIZE, (currentPage + 1) * MAP_PAGE_SIZE);
  const positions = orbitLayout(visible.length);
  const scale = fit * zoom;
  const selectedId = selection && selection.kind !== "project" ? selection.id : null;
  const selectedOutside = selectedId !== null && !visible.some(s => s.id === selectedId);

  const center = (): void => {
    const element = viewport.current;
    if (element) element.scrollTo({ left: (MAP_WIDTH * scale - element.clientWidth) / 2, top: (MAP_HEIGHT * scale - element.clientHeight) / 2, behavior: "auto" });
  };

  useEffect(() => { setPage(0); }, [filter]);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setFit(Math.max(.6, Math.min(1, (entry.contentRect.width - 24) / MAP_WIDTH, (entry.contentRect.height - 24) / MAP_HEIGHT))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = viewport.current;
    if (element) element.scrollTo({ left: (MAP_WIDTH * scale - element.clientWidth) / 2, top: (MAP_HEIGHT * scale - element.clientHeight) / 2, behavior: "auto" });
  }, [scale, currentPage, filter]);

  const number = (index: number): number => currentPage * MAP_PAGE_SIZE + index + 1;

  return <section className="card flex flex-col overflow-hidden" aria-labelledby={`${uid}-title`}>
    <h3 id={`${uid}-title`} className="sr-only">Mapa de conexões</h3>
    <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2 sm:px-4">
      {toolbarStart}
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Zoom do mapa" className="flex h-8 items-center rounded-full border border-line bg-surface shadow-soft">
          <button type="button" className="icon-btn h-7 w-7 disabled:pointer-events-none disabled:opacity-35" aria-label="Diminuir zoom" disabled={zoom <= .8} onClick={() => setZoom(value => Math.max(.8, +(value - .1).toFixed(1)))}><Minus size={13} strokeWidth={1.75} aria-hidden="true" /></button>
          <span className="w-11 text-center font-mono text-[11.5px] text-fg-2 tnum" aria-live="polite">{Math.round(zoom * 100)}%</span>
          <button type="button" className="icon-btn h-7 w-7 disabled:pointer-events-none disabled:opacity-35" aria-label="Aumentar zoom" disabled={zoom >= 1.4} onClick={() => setZoom(value => Math.min(1.4, +(value + .1).toFixed(1)))}><Plus size={13} strokeWidth={1.75} aria-hidden="true" /></button>
        </div>
        <Button size="sm" variant="secondary" aria-label="Restaurar zoom e centralizar projeto" onClick={() => { setZoom(1); center(); }}><RotateCcw size={13} strokeWidth={1.75} aria-hidden="true" />Restaurar</Button>
        {toolbarEnd}
      </div>
    </div>
    <p id={`${uid}-instructions`} className="sr-only">Selecione o projeto, um artigo ou uma conexão numerada. Use Tab e Enter; Escape fecha o detalhe. Deslize o mapa para explorar ou escolha a visualização Lista.</p>
    <div className="relative">
      <div ref={viewport} tabIndex={0} role="region" aria-label="Área navegável do mapa" aria-describedby={`${uid}-instructions`} className="ctx-viewport dot-grid">
        <div className="ctx-stage" style={{ width: MAP_WIDTH * scale, height: MAP_HEIGHT * scale }}>
          <div className="ctx-world" style={{ width: MAP_WIDTH, height: MAP_HEIGHT, transform: `scale(${scale})` }}>
            <svg width={MAP_WIDTH} height={MAP_HEIGHT} role="group" aria-label="Conexões do projeto com os artigos" className="absolute inset-0">
              <defs><marker id={`${uid}-arrow`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 1 L6.5 4 L1 7" fill="none" stroke="var(--fg-2)" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></marker></defs>
              {visible.map((s, index) => {
                const c = connector(MAP_CENTER, HUB, positions[index], CARD);
                const selected = s.id === selectedId;
                const style = edgeStyle[s.status];
                return <g key={s.id}>
                  {selected && <path aria-hidden="true" d={c.d} fill="none" stroke="var(--ink)" strokeOpacity={.08} strokeWidth={10} strokeLinecap="round" />}
                  <path aria-hidden="true" d={c.d} fill="none" stroke={selected ? "var(--ink)" : style.stroke} strokeWidth={selected ? 2 : style.width} strokeDasharray={style.dash} strokeLinecap="round" opacity={selected ? 1 : style.opacity} markerEnd={`url(#${uid}-arrow)`} />
                  <circle aria-hidden="true" cx={c.sx} cy={c.sy} r={2.5} fill="var(--ink)" />
                  <circle aria-hidden="true" cx={c.mx} cy={c.my} r={10} fill="var(--surface)" stroke={selected ? "var(--ink)" : "var(--line)"} />
                  <text aria-hidden="true" x={c.mx} y={c.my + 3.5} textAnchor="middle" fontSize={10} fontWeight={500} fill="var(--ink)" fontFamily={MONO}>{number(index)}</text>
                  <path d={c.d} fill="none" stroke="transparent" strokeWidth={28} role="button" tabIndex={0} className="ctx-edge-hit" aria-controls="selection-panel" aria-pressed={selection?.kind === "relationship" && selected} aria-label={`Conexão ${number(index)} com ${s.article.label} · ${labels[s.status]}`} onClick={() => onSelect({ kind: "relationship", id: s.id })} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect({ kind: "relationship", id: s.id }); } }} />
                </g>;
              })}
            </svg>
            <button type="button" aria-label={`Projeto analisado · GitHub · ${project.label}`} aria-pressed={selection?.kind === "project"} aria-controls="selection-panel"
              className={cn("absolute flex items-center gap-3 rounded-2xl bg-ink px-3.5 text-left text-on-ink shadow-float transition-[background-color,box-shadow] duration-150 hover:bg-ink-2", selection?.kind === "project" && "ring-4 ring-ink/15 ring-offset-2 ring-offset-surface")}
              style={{ left: MAP_CENTER.x - HUB.w / 2, top: MAP_CENTER.y - HUB.h / 2, width: HUB.w, height: HUB.h }} onClick={() => onSelect({ kind: "project" })}>
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-on-ink/10"><GitBranch size={16} strokeWidth={1.75} /></span>
              <span className="min-w-0">
                <span className="block font-mono text-[9.5px] uppercase tracking-[0.1em] text-on-ink/50">Projeto analisado · GitHub</span>
                <span className="mt-1 block truncate font-mono text-[13px] font-medium" title={project.label}>{project.label}</span>
              </span>
            </button>
            {visible.map((s, index) => {
              const selected = selectedId === s.id;
              return <button type="button" key={s.id} aria-label={`Artigo ${number(index)} · OpenAlex · ${s.article.label} · ${labels[s.status]}`} aria-pressed={selection?.kind === "article" && selected} aria-controls="selection-panel"
                className={cn("absolute flex flex-col rounded-xl border bg-surface p-3.5 text-left shadow-soft transition-[border-color,box-shadow,opacity] duration-150 hover:border-line-strong hover:shadow-float",
                  selected ? "border-ink shadow-float ring-4 ring-ink/[.06]" : "border-line", s.status === "rejected" && !selected && "opacity-75")}
                style={{ left: positions[index].x - CARD.w / 2, top: positions[index].y - CARD.h / 2, width: CARD.w, height: CARD.h }} onClick={() => onSelect({ kind: "article", id: s.id })}>
                <span className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-3"><span className="text-ink">{String(number(index)).padStart(2, "0")}</span> · Artigo · OpenAlex</span>
                  <span className={cn("shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none", stateChip[s.status])}>{statusLabel[s.status]}</span>
                </span>
                <span className="mt-2 line-clamp-3 text-[13.5px] font-medium leading-[1.4] tracking-[-0.005em] text-ink [overflow-wrap:anywhere]">{s.article.label}</span>
                <span className="mt-auto flex items-center gap-1.5 border-t border-line/70 pt-2 text-[10.5px] text-fg-3">
                  <Tag size={11} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                  <span className="truncate" title={s.topics[0]?.label}>{s.topics[0]?.label ?? "Classificação OpenAlex não disponível"}</span>
                </span>
              </button>;
            })}
          </div>
        </div>
      </div>
      <p role="status" className="pointer-events-none absolute left-3 top-3 rounded-full border border-line bg-surface/95 px-2.5 py-1 font-mono text-[10.5px] text-fg-3 shadow-soft tnum">{visible.length} artigos visíveis · {suggestions.length} carregados de {totalSuggestions}</p>
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2">
        <div aria-label="Legenda das avaliações humanas" className="pointer-events-auto flex flex-wrap items-center gap-x-3.5 gap-y-1 rounded-full border border-line bg-surface/95 py-1 pl-3 pr-1.5 text-[11px] text-fg-2 shadow-soft">
          {(["pending", "confirmed", "rejected"] as const).map(status => <span key={status} className="flex items-center gap-1.5"><Swatch status={status} />{labels[status]}</span>)}
          <HelpTip side="top" align="end" label="Como ler o mapa">Linhas indicam associações sugeridas e avaliação humana, não uso comprovado. Posição, distância e tamanho apenas organizam o mapa; não representam score. Temas são classificações OpenAlex do artigo.</HelpTip>
        </div>
        <div className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-line bg-surface/95 p-1 shadow-soft">
          <button type="button" className="icon-btn h-7 w-7 disabled:pointer-events-none disabled:opacity-35" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} aria-label="Página anterior de artigos no mapa"><ChevronLeft size={14} strokeWidth={1.75} aria-hidden="true" /></button>
          <span className="min-w-10 text-center font-mono text-[11px] text-fg-2 tnum">{currentPage + 1} / {pages}</span>
          <button type="button" className="icon-btn h-7 w-7 disabled:pointer-events-none disabled:opacity-35" disabled={currentPage >= pages - 1} onClick={() => setPage(currentPage + 1)} aria-label="Próxima página de artigos no mapa"><ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
    {visible.length === 0 && <p role="status" className="border-t border-line px-4 py-2.5 text-[12.5px] text-fg-2">Nenhum artigo carregado corresponde a esta avaliação. Troque o filtro ou consulte a lista.</p>}
    {selectedOutside && <p role="status" className="border-t border-line px-4 py-2.5 text-[12px] text-fg-3">A conexão em detalhe está fora desta página ou filtro do mapa.</p>}
  </section>;
}
