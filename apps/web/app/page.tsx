import { Suspense } from 'react';
import RootWorkspace from '../components/RootWorkspace';
export default function Home(): JSX.Element {
  return <Suspense fallback={<p role="status" className="page text-[13px] text-fg-3">Carregando espaço de projetos…</p>}><RootWorkspace /></Suspense>;
}
