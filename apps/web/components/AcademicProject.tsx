"use client";
import { useContext, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, GitBranch, List, Network, Plus } from 'lucide-react';
import { useProjectResource } from '../lib/useProjectResource';
import { githubRepoUrl, projectMessage, projectsApi, type AcademicProjectDetail } from '../lib/projects';
import { projectHref, sourceHref } from '../lib/projectRoutes';
import { runLabel } from '../lib/discovery';
import { shortDate } from '../lib/format';
import ProjectSourcesMap from './ProjectSourcesMap';
import { runTone } from './RunStatus';
import TopBar from './TopBar';
import { ShellContext } from './shell-context';
import { Badge, StatusDot } from './ui/badge';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';
import { EmptyState } from './ui/empty-state';
import { Notice } from './ui/notice';
import { Segmented } from './ui/segmented';
import { Skeleton } from './ui/skeleton';
import { HelpTip } from './ui/tooltip';

export default function AcademicProject({projectId}:{projectId:string}): JSX.Element {
  const {refreshProjects}=useContext(ShellContext);
  const state=useProjectResource<AcademicProjectDetail>(projectHref(projectId));
  const [repo,setRepo]=useState(''),[view,setView]=useState<'map'|'list'>('list');
  const [busy,setBusy]=useState(false),[error,setError]=useState<string|null>(null),[notice,setNotice]=useState<string|null>(null);
  const [adding,setAdding]=useState(false);
  const mutation=useRef<AbortController>();
  useEffect(()=>()=>mutation.current?.abort(),[]);
  const project=state.data;
  const openAdd=():void=>{setError(null);setAdding(true);};

  const submit=async(event:FormEvent<HTMLFormElement>):Promise<void>=>{
    event.preventDefault();if(mutation.current)return;
    let repoUrl:string;try{repoUrl=githubRepoUrl(repo);}catch{setError('Use https://github.com/organizacao/repositorio, sem caminhos de arquivo ou parâmetros.');return;}
    const controller=new AbortController();mutation.current=controller;setBusy(true);setError(null);setNotice(null);
    try{await projectsApi.addSource(projectId,repoUrl,controller.signal);if(!controller.signal.aborted){setRepo('');setAdding(false);setNotice('Fonte adicionada. Abra a fonte para iniciar ou consultar sua análise.');state.refresh();refreshProjects();}}
    catch(cause){if(!controller.signal.aborted)setError(projectMessage(cause));}
    finally{if(mutation.current===controller)mutation.current=undefined;if(!controller.signal.aborted)setBusy(false);}
  };
  const submitShortcut=(event:KeyboardEvent<HTMLFormElement>):void=>{if(event.key==='Enter'&&(event.metaKey||event.ctrlKey)){event.preventDefault();event.currentTarget.requestSubmit();}};

  return <>
    <TopBar crumbs={[{label:'Projetos',href:'/'},{label:project?.name || 'Projeto acadêmico'}]} actions={<Button size="sm" onClick={openAdd} disabled={!project} aria-haspopup="dialog" aria-controls="add-source-dialog"><Plus size={14} strokeWidth={2} aria-hidden="true"/>Adicionar fonte</Button>}/>
    <div className="page space-y-6">
      {state.loading && !project && <div role="status" className="space-y-6"><span className="sr-only">Carregando projeto e fontes…</span><div className="space-y-2.5"><Skeleton className="h-3 w-28"/><Skeleton className="h-7 w-80 max-w-full"/><Skeleton className="h-3 w-64"/></div><div className="card divide-y divide-line">{[0,1,2].map(i=><div key={i} className="flex items-center gap-3 px-4 py-3.5"><Skeleton className="h-7 w-7 rounded-lg"/><Skeleton className="h-3.5 w-56"/></div>)}</div></div>}
      {state.error && <Notice tone="error" role="alert" action={<Button size="xs" variant="secondary" disabled={state.loading} onClick={state.refresh}>Tentar novamente</Button>}>{state.error}</Notice>}
      {project && <>
        <header className="min-w-0 max-w-3xl">
          <p className="eyebrow">Projeto acadêmico</p>
          <h1 className="page-title mt-2 break-words">{project.name}</h1>
          {project.description && <p title={project.description} className="mt-2 line-clamp-3 whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-fg-3">{project.description}</p>}
          <p className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] text-fg-3 tnum">
            <span className="inline-flex items-center gap-1.5"><GitBranch size={12} strokeWidth={1.75} aria-hidden="true"/>{project.source_count} {project.source_count===1?'fonte':'fontes'}</span>
            <span aria-hidden="true">·</span><span>criado em {shortDate(project.created_at)}</span>
          </p>
        </header>
        {notice && <Notice tone="success" role="status">{notice}</Notice>}
        <section aria-labelledby="sources-title" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex items-center gap-2">
              <h2 id="sources-title" className="text-[14px] font-semibold tracking-[-0.01em]">Fontes do projeto</h2>
              <Badge variant="outline" className="font-mono tnum">{project.source_count}</Badge>
              <HelpTip label="Sobre fontes compartilhadas" align="start">O mesmo repositório pode estar em vários projetos e compartilhar análises, monitoramento e avaliações.</HelpTip>
            </div>
            {project.sources.length>0 && <Segmented label="Visualização das fontes" value={view} onChange={setView} options={[{value:'list',label:'Lista',icon:<List size={13} strokeWidth={1.75} aria-hidden="true"/>},{value:'map',label:'Mapa',icon:<Network size={13} strokeWidth={1.75} aria-hidden="true"/>}]}/>}
          </div>
          {!project.sources.length
            ? <EmptyState icon={<GitBranch/>} title="Nenhuma fonte vinculada" description="Vincule um repositório público do GitHub para iniciar diagnósticos desta pesquisa." action={<Button onClick={openAdd} aria-haspopup="dialog" aria-controls="add-source-dialog"><Plus size={14} strokeWidth={2} aria-hidden="true"/>Adicionar repositório GitHub</Button>}/>
            : view==='map'
              ? <ProjectSourcesMap project={project} sources={project.sources.map(s=>({id:s.id,label:s.label,status:s.latest_run?.status ?? null}))}/>
              : <div className="card overflow-hidden">
                  <div aria-hidden="true" className="hidden grid-cols-[minmax(0,1.6fr)_88px_minmax(0,1fr)_120px_20px] gap-4 border-b border-line bg-subtle/60 px-4 py-2 text-[11px] font-medium text-fg-4 md:grid"><span>Repositório</span><span>Tipo</span><span>Último diagnóstico</span><span>Vinculada em</span><span/></div>
                  <ul className="divide-y divide-line">{project.sources.map(s=><li key={s.id}>
                    <Link href={sourceHref({projectId,sourceId:s.id})} aria-label={`${s.label}. Abrir fonte e diagnóstico`} className="group grid grid-cols-[minmax(0,1fr)_20px] items-center gap-4 px-4 py-3 transition-colors duration-150 hover:bg-subtle/60 md:grid-cols-[minmax(0,1.6fr)_88px_minmax(0,1fr)_120px_20px]">
                      <span className="flex min-w-0 items-center gap-3">
                        <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-subtle text-fg-2"><GitBranch size={13} strokeWidth={1.75}/></span>
                        <span className="min-w-0">
                          <span className="block truncate font-mono text-[13px] font-medium text-ink">{s.label}</span>
                          <span className="block truncate text-[11.5px] text-fg-4">{s.repo_url.replace(/^https:\/\//,'')}</span>
                          <span className="mt-1 flex items-center gap-1.5 text-[11.5px] text-fg-3 md:hidden">{s.latest_run?<><StatusDot tone={runTone(s.latest_run.status)}/>{runLabel[s.latest_run.status]}</>:'Ainda não analisada'}</span>
                        </span>
                      </span>
                      <span className="hidden md:block"><Badge variant="outline">GitHub</Badge></span>
                      <span className="hidden items-center gap-2 text-[12.5px] text-fg-2 md:flex">{s.latest_run?<><StatusDot tone={runTone(s.latest_run.status)}/>{runLabel[s.latest_run.status]}</>:<span className="text-fg-4">Ainda não analisada</span>}</span>
                      <span className="hidden font-mono text-[11.5px] text-fg-3 tnum md:block">{shortDate(s.created_at)}</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" className="text-fg-4 group-hover:text-ink"/>
                    </Link>
                  </li>)}</ul>
                </div>}
        </section>
      </>}
    </div>

    <Dialog id="add-source-dialog" open={adding} onClose={()=>setAdding(false)} title="Adicionar fonte" description="Vincule um repositório público. A análise é iniciada por você na página da fonte."
      footer={<>
        <span className="mr-auto hidden items-center gap-1 text-[11.5px] text-fg-4 sm:inline-flex"><kbd className="kbd">Ctrl</kbd><kbd className="kbd">↵</kbd><span className="ml-1">para adicionar</span></span>
        <Button type="button" variant="ghost" size="sm" onClick={()=>setAdding(false)}>Cancelar</Button>
        <Button type="submit" form="add-source" size="sm" disabled={busy}>{busy?'Adicionando…':'Adicionar fonte'}</Button>
      </>}>
      <form id="add-source" className="space-y-4" onSubmit={submit} onKeyDown={submitShortcut}>
        <div><label htmlFor="source-type" className="field-label">Tipo de fonte</label><select id="source-type" name="source_type" defaultValue="github" disabled={busy} className="field mt-1.5"><option value="github">GitHub</option></select></div>
        <div>
          <label htmlFor="source-repo" className="field-label">URL do repositório GitHub</label>
          <div className="relative mt-1.5"><GitBranch size={14} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-4"/><input id="source-repo" type="url" required autoCapitalize="none" spellCheck={false} value={repo} disabled={busy} onChange={e=>setRepo(e.target.value)} placeholder="https://github.com/organizacao/repositorio" className="field pl-9 font-mono text-[12.5px]"/></div>
          <p className="mt-1.5 text-[11.5px] text-fg-4">Apenas repositórios públicos, sem caminhos de arquivo ou parâmetros.</p>
        </div>
        {error && <p role="alert" className="text-[12.5px] text-danger">{error}</p>}
      </form>
    </Dialog>
  </>;
}
