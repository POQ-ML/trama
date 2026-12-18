"use client";
import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, GitBranch } from 'lucide-react';
import type { RunStatus } from '../../../packages/shared/src';
import { sourceHref } from '../lib/projectRoutes';
import { orbitLayout, connector, MAP_WIDTH, MAP_HEIGHT, MAP_CENTER } from '../lib/contextMapLayout';
import { runLabel } from '../lib/discovery';
import { runTone } from './RunStatus';
import { StatusDot } from './ui/badge';
import { HelpTip } from './ui/tooltip';

const HUB = { w: 240, h: 96 };
const NODE = { w: 236, h: 120 };
const MONO = 'var(--font-geist-mono), ui-monospace, monospace';

type SourceNode = { id: string; label: string; status?: RunStatus | null };
export default function ProjectSourcesMap({ project, sources }: { project: { id: string; name: string }; sources: SourceNode[] }): JSX.Element {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(sources.length / 5));
  const current = Math.min(page, pages - 1);
  const visible = sources.slice(current * 5, (current + 1) * 5);
  const positions = orbitLayout(visible.length);
  return <section aria-label="Mapa de fontes do projeto acadêmico" className="card overflow-hidden">
    <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2.5">
      <div className="flex items-center gap-1"><h3 className="text-[13px] font-semibold tracking-[-0.01em]">Um projeto, suas fontes</h3><HelpTip fullWidth label="Como ler o mapa de fontes">Linhas contínuas indicam fontes vinculadas ao projeto. Selecione uma fonte para consultar seu diagnóstico. Posição e distância apenas organizam a navegação; vínculos não representam relevância descoberta.</HelpTip></div>
      <p className="font-mono text-[11px] text-fg-3 tnum">{visible.length} fontes visíveis · {sources.length} carregadas</p>
    </div>
    <div className="relative">
      <div tabIndex={0} role="region" aria-label="Mapa navegável de fontes" className="dot-grid overflow-auto" style={{maxHeight:600}}>
        <div className="relative mx-auto" style={{width:MAP_WIDTH,height:MAP_HEIGHT}}>
          <svg aria-hidden="true" width={MAP_WIDTH} height={MAP_HEIGHT} className="absolute inset-0">
            {positions.map((p,i) => { const c=connector(MAP_CENTER,HUB,p,NODE); return <g key={visible[i].id}>
              <path d={c.d} fill="none" stroke="var(--fg-4)" strokeWidth={1.25} strokeLinecap="round"/>
              <circle cx={c.sx} cy={c.sy} r={2.5} fill="var(--ink)"/>
              <circle cx={c.ex} cy={c.ey} r={3} fill="var(--surface)" stroke="var(--fg-4)" strokeWidth={1.25}/>
              <rect x={c.mx-48} y={c.my-9} width={96} height={18} rx={9} fill="var(--surface)" stroke="var(--line)"/>
              <text x={c.mx} y={c.my+3.5} textAnchor="middle" fontSize={10} fill="var(--fg-3)" fontFamily={MONO}>Fonte vinculada</text>
            </g>; })}
          </svg>
          <div className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col justify-center rounded-2xl bg-ink px-4 py-3.5 text-on-ink shadow-float" style={{left:MAP_CENTER.x,top:MAP_CENTER.y,width:HUB.w,minHeight:HUB.h}}>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-on-ink/50">Projeto acadêmico</span>
            <h3 title={project.name} className="mt-1.5 line-clamp-4 max-w-full break-words text-[14px] font-semibold leading-snug tracking-[-0.01em]">{project.name}</h3>
          </div>
          {visible.map((s,i)=><Link key={s.id} href={sourceHref({projectId:project.id,sourceId:s.id})} aria-label={`Fonte GitHub ${s.label}. Abrir fonte e diagnóstico`} title={s.label} className="group absolute flex flex-col rounded-xl border border-line bg-surface p-3.5 shadow-soft transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-float" style={{left:positions[i].x-NODE.w/2,top:positions[i].y-NODE.h/2,width:NODE.w,height:NODE.h}}>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-3"><GitBranch size={12} strokeWidth={1.75} aria-hidden="true"/>Fonte · GitHub</span>
            <span className="mt-2 line-clamp-3 break-all font-mono text-[12.5px] font-medium leading-snug text-ink">{s.label}</span>
            <span className="mt-auto flex items-center justify-between gap-2 pt-2 text-[11px] text-fg-3">
              {s.status !== undefined ? <span className="inline-flex min-w-0 items-center gap-1.5 truncate">{s.status ? <><StatusDot tone={runTone(s.status)}/>{runLabel[s.status]}</> : 'Ainda não analisada'}</span> : <span/>}
              <span className="inline-flex shrink-0 items-center gap-0.5 group-hover:text-ink">Abrir <ArrowUpRight size={12} strokeWidth={1.75} aria-hidden="true"/></span>
            </span>
          </Link>)}
        </div>
      </div>
      <div className="absolute bottom-3 right-3 flex items-center gap-0.5 rounded-full border border-line bg-surface/95 p-1 shadow-soft backdrop-blur">
        <button type="button" className="icon-btn h-7 w-7 disabled:pointer-events-none disabled:opacity-35" disabled={current===0} onClick={()=>setPage(current-1)} aria-label="Página anterior de fontes"><ChevronLeft size={14} strokeWidth={1.75} aria-hidden="true"/></button>
        <span className="min-w-10 text-center font-mono text-[11px] text-fg-2 tnum">{current+1} / {pages}</span>
        <button type="button" className="icon-btn h-7 w-7 disabled:pointer-events-none disabled:opacity-35" disabled={current+1>=pages} onClick={()=>setPage(current+1)} aria-label="Próxima página de fontes"><ChevronRight size={14} strokeWidth={1.75} aria-hidden="true"/></button>
      </div>
    </div>
  </section>;
}
