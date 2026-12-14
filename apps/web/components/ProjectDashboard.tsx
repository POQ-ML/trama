"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpRight, FolderClosed, GitBranch, LayoutGrid, List, Plus, ScanSearch, Search } from 'lucide-react';
import { useProjectResource } from '../lib/useProjectResource';
import { projectsApi, projectMessage, type AcademicProjectRead } from '../lib/projects';
import { projectHref } from '../lib/projectRoutes';
import { shortDate } from '../lib/format';
import ProjectActivity from './ProjectActivity';
import TopBar from './TopBar';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';
import { EmptyState } from './ui/empty-state';
import { Notice } from './ui/notice';
import { Segmented } from './ui/segmented';
import { Skeleton } from './ui/skeleton';

const fold = (value: string): string => value.toLocaleLowerCase('pt-BR');

function SpaceSummary({ projects, links }: { projects?: number; links?: number }): JSX.Element {
  return <section aria-label="Resumo do espaço" className="relative overflow-hidden rounded-2xl bg-ink p-5 text-on-ink shadow-float">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,var(--on-ink)_1px,transparent_0)] [background-size:16px_16px]" />
    <div className="relative">
      <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-on-ink/50">Espaço de pesquisa</p>
      <dl className="mt-6 grid grid-cols-2 divide-x divide-on-ink/10">
        <div className="pr-4"><dd className="text-[44px] font-light leading-none tracking-[-0.045em] tnum">{projects ?? '—'}</dd><dt className="mt-2 text-[12px] text-on-ink/55">Projetos</dt></div>
        <div className="pl-4"><dd className="text-[44px] font-light leading-none tracking-[-0.045em] tnum">{links ?? '—'}</dd><dt className="mt-2 text-[12px] text-on-ink/55">Vínculos com fontes</dt></div>
      </dl>
      <Link href="/discoveries" className="mt-6 flex items-center justify-between rounded-xl border border-on-ink/10 bg-on-ink/[0.06] px-3 py-2.5 text-[12.5px] text-on-ink/80 transition-colors hover:bg-on-ink/10 hover:text-on-ink">
        <span className="inline-flex items-center gap-2"><ScanSearch size={14} strokeWidth={1.75} aria-hidden="true" />Diagnóstico avulso</span>
        <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
      </Link>
    </div>
  </section>;
}

export default function ProjectDashboard(): JSX.Element {
  const state=useProjectResource<AcademicProjectRead[]>('/projects');
  const [name,setName]=useState(''),[description,setDescription]=useState('');
  const [creating,setCreating]=useState(false),[error,setError]=useState<string|null>(null);
  const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[layout,setLayout]=useState<'grid'|'list'>('grid');
  const mutation=useRef<AbortController>();
  const router=useRouter();
  const params=useSearchParams();
  const wantsNew=params.get('novo')==='1';
  useEffect(()=>()=>mutation.current?.abort(),[]);
  // The sidebar "+" links here with ?novo=1; open the modal and clean the URL.
  useEffect(()=>{if(wantsNew){setError(null);setOpen(true);router.replace('/',{scroll:false});}},[wantsNew,router]);

  const projects=state.data;
  const links=projects?.reduce((n,p)=>n+p.source_count,0);
  const filtered=useMemo(()=>{
    const q=fold(query.trim());
    if(!projects)return [];
    return q?projects.filter(p=>fold(p.name).includes(q)||fold(p.description??'').includes(q)):projects;
  },[projects,query]);
  const openCreate=():void=>{setError(null);setOpen(true);};

  const submit=async(event:FormEvent<HTMLFormElement>):Promise<void>=>{
    event.preventDefault();if(mutation.current)return;
    if(!name.trim()){setError('Informe um nome para o projeto.');return;}
    const controller=new AbortController();mutation.current=controller;setCreating(true);setError(null);
    try{const p=await projectsApi.create(name.trim(),description.trim() || null,controller.signal);if(!controller.signal.aborted)router.push(projectHref(p.id));}
    catch(cause){if(!controller.signal.aborted)setError(projectMessage(cause));}
    finally{if(mutation.current===controller)mutation.current=undefined;if(!controller.signal.aborted)setCreating(false);}
  };
  const submitShortcut=(event:KeyboardEvent<HTMLFormElement>):void=>{if(event.key==='Enter'&&(event.metaKey||event.ctrlKey)){event.preventDefault();event.currentTarget.requestSubmit();}};

  return <>
    <TopBar crumbs={[{label:'Projetos'}]} actions={<Button size="sm" onClick={openCreate} aria-haspopup="dialog" aria-controls="new-project-dialog"><Plus size={14} strokeWidth={2} aria-hidden="true"/>Novo projeto</Button>}/>
    <div className="page space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">Seu espaço de pesquisa</p>
          <h1 className="page-title mt-2">Projetos acadêmicos</h1>
          <p className="mt-1.5 max-w-xl text-[13.5px] text-fg-3">Organize objetivos, reúna fontes e explore conexões com a literatura.</p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <label className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <span className="sr-only">Buscar projetos</span>
            <Search size={14} strokeWidth={1.75} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-4"/>
            <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar projetos" className="h-8 w-full rounded-full border border-line bg-surface pl-8 pr-3 text-[12.5px] shadow-soft placeholder:text-fg-4 hover:border-line-strong focus:border-fg-3 focus:outline-none focus:ring-4 focus:ring-ink/5"/>
          </label>
          <Segmented label="Disposição dos projetos" value={layout} onChange={setLayout} options={[{value:'grid',label:<span className="sr-only">Grade</span>,icon:<LayoutGrid size={13} strokeWidth={1.75} aria-hidden="true"/>},{value:'list',label:<span className="sr-only">Lista</span>,icon:<List size={13} strokeWidth={1.75} aria-hidden="true"/>}]}/>
        </div>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="projects-title" aria-busy={state.loading} className="min-w-0 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="projects-title" className="text-[13px] font-semibold tracking-[-0.01em]">Projetos {projects && <span className="font-mono font-normal text-fg-3 tnum">({projects.length})</span>}</h2>
            {query && projects && <span className="font-mono text-[11px] text-fg-3 tnum">{filtered.length} {filtered.length===1?'resultado':'resultados'}</span>}
          </div>
          {state.loading && !projects && <div role="status" className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3"><span className="sr-only">Carregando projetos…</span>{[0,1,2].map(i=><div key={i} className="card space-y-3 p-4"><Skeleton className="h-8 w-8 rounded-lg"/><Skeleton className="h-4 w-2/3"/><Skeleton className="h-3 w-full"/><Skeleton className="h-3 w-1/3"/></div>)}</div>}
          {state.error && <Notice tone="error" role="alert" action={<Button variant="secondary" size="xs" onClick={state.refresh} disabled={state.loading}>Tentar novamente</Button>}>{state.error}</Notice>}
          {projects?.length===0 && <EmptyState icon={<FolderClosed/>} title="Um lugar para começar sua pesquisa" description="Crie seu primeiro projeto. Depois, vincule um ou mais repositórios públicos do GitHub." action={<Button onClick={openCreate} aria-haspopup="dialog" aria-controls="new-project-dialog"><Plus size={14} strokeWidth={2} aria-hidden="true"/>Novo projeto</Button>}/>}
          {!!projects?.length && filtered.length===0 && <p role="status" className="rounded-xl border border-dashed border-line-strong px-4 py-10 text-center text-[13px] text-fg-3">Nenhum projeto corresponde a “{query.trim()}”.</p>}
          {filtered.length>0 && (layout==='grid'
            ? <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">{filtered.map(p=><li key={p.id}>
                <Link href={projectHref(p.id)} className="group flex h-full min-h-[148px] flex-col rounded-xl border border-line bg-surface p-4 shadow-soft transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-panel">
                  <div className="flex items-start justify-between gap-3">
                    <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-subtle text-fg-2"><FolderClosed size={15} strokeWidth={1.75}/></span>
                    <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" className="text-fg-4 opacity-0 transition-opacity duration-150 group-hover:text-ink group-hover:opacity-100"/>
                  </div>
                  <h3 className="mt-4 line-clamp-2 break-words text-[15px] font-semibold leading-snug tracking-[-0.015em]">{p.name}</h3>
                  {p.description && <p className="mt-1 line-clamp-2 whitespace-pre-wrap break-words text-[12.5px] leading-relaxed text-fg-3">{p.description}</p>}
                  <div className="mt-auto flex items-center justify-between pt-5 font-mono text-[11px] text-fg-3 tnum">
                    <span className="inline-flex items-center gap-1.5"><GitBranch size={12} strokeWidth={1.75} aria-hidden="true"/>{p.source_count} {p.source_count===1?'fonte':'fontes'}</span>
                    <span>{shortDate(p.created_at)}</span>
                  </div>
                </Link>
              </li>)}</ul>
            : <div className="card overflow-hidden">
                <div aria-hidden="true" className="hidden grid-cols-[minmax(0,1fr)_96px_132px_20px] gap-4 border-b border-line bg-subtle/60 px-4 py-2 text-[11px] font-medium text-fg-4 sm:grid"><span>Nome</span><span>Fontes</span><span>Criado em</span><span/></div>
                <ul className="divide-y divide-line">{filtered.map(p=><li key={p.id}>
                  <Link href={projectHref(p.id)} className="group grid grid-cols-[minmax(0,1fr)_20px] items-center gap-4 px-4 py-3 transition-colors duration-150 hover:bg-subtle/60 sm:grid-cols-[minmax(0,1fr)_96px_132px_20px]">
                    <span className="flex min-w-0 items-center gap-3">
                      <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-subtle text-fg-2"><FolderClosed size={13} strokeWidth={1.75}/></span>
                      <span className="min-w-0"><span className="block truncate text-[13.5px] font-medium">{p.name}</span>{p.description && <span className="block truncate text-[12px] text-fg-3">{p.description}</span>}</span>
                    </span>
                    <span className="hidden font-mono text-[11.5px] text-fg-2 tnum sm:block">{p.source_count} {p.source_count===1?'fonte':'fontes'}</span>
                    <span className="hidden font-mono text-[11.5px] text-fg-3 tnum sm:block">{shortDate(p.created_at)}</span>
                    <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" className="text-fg-4 group-hover:text-ink"/>
                  </Link>
                </li>)}</ul>
              </div>)}
        </section>
        <aside className="space-y-4" aria-label="Resumo e atividade">
          <SpaceSummary projects={projects?.length} links={links}/>
          <ProjectActivity/>
        </aside>
      </div>
    </div>

    <Dialog id="new-project-dialog" open={open} onClose={()=>setOpen(false)} title="Novo projeto" description="Um objetivo de pesquisa que reúne suas fontes."
      footer={<>
        <span className="mr-auto hidden items-center gap-1 text-[11.5px] text-fg-4 sm:inline-flex"><kbd className="kbd">Ctrl</kbd><kbd className="kbd">↵</kbd><span className="ml-1">para criar</span></span>
        <Button type="button" variant="ghost" size="sm" onClick={()=>setOpen(false)}>Cancelar</Button>
        <Button type="submit" form="new-project" size="sm" disabled={creating}>{creating?'Criando…':'Criar projeto'}</Button>
      </>}>
      <form id="new-project" className="space-y-4" onSubmit={submit} onKeyDown={submitShortcut}>
        <div><label className="field-label" htmlFor="project-name">Nome do projeto</label><input id="project-name" required maxLength={160} value={name} disabled={creating} onChange={e=>setName(e.target.value)} className="field mt-1.5" autoComplete="off" autoFocus placeholder="Ex.: Detecção de anomalias em séries temporais"/></div>
        <div><label className="field-label" htmlFor="project-description">Descrição <span className="font-normal text-fg-4">(opcional)</span></label><textarea id="project-description" maxLength={4000} rows={4} value={description} disabled={creating} onChange={e=>setDescription(e.target.value)} className="field mt-1.5 resize-y"/></div>
        {error && <p role="alert" className="text-[12.5px] text-danger">{error}</p>}
      </form>
    </Dialog>
  </>;
}
