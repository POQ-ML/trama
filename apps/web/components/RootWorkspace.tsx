"use client";
import { useSearchParams } from 'next/navigation';
import DiscoveryWorkspace from './DiscoveryWorkspace';
import ProjectDashboard from './ProjectDashboard';
import TopBar from './TopBar';
export default function RootWorkspace(): JSX.Element {
  const query = useSearchParams();
  return query.has('run')
    ? <><TopBar crumbs={[{ label: 'Diagnóstico avulso' }]} /><div className="page-wide space-y-5"><DiscoveryWorkspace /></div></>
    : <ProjectDashboard />;
}
