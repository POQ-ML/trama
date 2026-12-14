"use client";
import Link from 'next/link';
import type { ProjectActivityRead } from '../lib/projects';
import { projectHref, sourceHref } from '../lib/projectRoutes';
import { dateLabel } from '../lib/discovery';
import { useProjectResource } from '../lib/useProjectResource';
import { Badge, StatusDot } from './ui/badge';
import { Button } from './ui/button';
import { Notice } from './ui/notice';
import { HelpTip } from './ui/tooltip';
export default function ProjectActivity(): JSX.Element | null {
  const state=useProjectResource<ProjectActivityRead[]>('/projects/activity');
  if(state.error)return <Notice tone="error" role="alert" action={<Button variant="secondary" size="xs" disabled={state.loading} onClick={state.refresh}>Tentar atualizar mudanças</Button>}>Não foi possível consultar as mudanças recentes.</Notice>;
  if(!state.data?.length)return null;
  const unread=state.data.filter(e=>!e.read_at).length;
  return <section aria-labelledby="activity-title" className="card overflow-hidden">
    <div className="relative flex items-center justify-between gap-2 border-b border-line px-4 py-3">
      <div className="flex items-center gap-1"><h2 id="activity-title" className="text-[13px] font-semibold tracking-[-0.01em]">Mudanças recentes nas fontes</h2><HelpTip fullWidth label="Sobre as mudanças recentes">Até dez registros de mudanças detectadas. Um aviso pode corresponder a contexto já reanalisado.</HelpTip></div>
      <span className="shrink-0 font-mono text-[11px] text-fg-3 tnum">{unread} não {unread===1?'lida':'lidas'}</span>
    </div>
    <ul className="divide-y divide-line">{state.data.map(event=><li key={`${event.project_id}/${event.source_id}/${event.id}`} className="flex gap-3 px-4 py-3">
      <StatusDot tone={event.read_at?'off':'warn'} className="mt-[7px]"/>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <Link className="truncate font-mono text-[12.5px] font-medium text-ink underline-offset-4 hover:underline" href={sourceHref({projectId:event.project_id,sourceId:event.source_id})}>{event.source_label}</Link>
          <Badge variant={event.read_at?'outline':'warning'}>{event.read_at?'Lido':'Não lido'}</Badge>
        </div>
        <p className="mt-0.5 text-[11.5px] text-fg-3">Mudança detectada · <span className="font-mono tnum">{dateLabel(event.observed_at)}</span></p>
        <Link className="mt-1 inline-block max-w-full truncate text-[12px] text-fg-2 transition-colors hover:text-ink" href={projectHref(event.project_id)}>Projeto: {event.project_name}</Link>
      </div>
    </li>)}</ul>
  </section>;
}
