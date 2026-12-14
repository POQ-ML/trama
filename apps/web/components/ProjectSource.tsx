"use client";
import { useProjectResource } from '../lib/useProjectResource';
import type { AcademicProjectDetail, ProjectSourceRead } from '../lib/projects';
import { projectHref, sourceHref, type SourceScope } from '../lib/projectRoutes';
import DiscoveryWorkspace from './DiscoveryWorkspace';
import TopBar from './TopBar';
import { Button } from './ui/button';
import { Notice } from './ui/notice';
import { Skeleton } from './ui/skeleton';
export default function ProjectSource({scope}:{scope:SourceScope}): JSX.Element {
  const parent=useProjectResource<AcademicProjectDetail>(projectHref(scope.projectId));
  const state=useProjectResource<ProjectSourceRead>(sourceHref(scope));
  const source=state.data;
  const error=state.error || parent.error;
  const ready=!!source && !!parent.data && !error;
  return <>
    <TopBar crumbs={[{label:'Projetos',href:'/'},{label:parent.data?.name || 'Projeto acadêmico',href:projectHref(scope.projectId)},{label:source?.label || 'Fonte GitHub',mono:!!source}]}/>
    <div className="page-wide space-y-4">
      {(state.loading || parent.loading) && !ready && !error && <div role="status" className="space-y-4">
        <span className="sr-only">Carregando fonte e última análise…</span>
        <div className="flex items-center gap-3"><Skeleton className="h-10 w-10 rounded-xl"/><div className="space-y-2"><Skeleton className="h-4 w-60"/><Skeleton className="h-3 w-80 max-w-full"/></div></div>
        <Skeleton className="h-12 rounded-xl"/><Skeleton className="h-[460px] rounded-xl"/>
      </div>}
      {error && <Notice tone="error" role="alert" action={<Button size="xs" variant="secondary" disabled={state.loading || parent.loading} onClick={()=>{state.refresh();parent.refresh();}}>Tentar novamente</Button>}>{error}</Notice>}
      {ready && <DiscoveryWorkspace key={`${scope.projectId}/${scope.sourceId}`} source={{scope,repoUrl:source.repo_url,initialRun:source.latest_run,label:source.label}}/>}
    </div>
  </>;
}
