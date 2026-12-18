import DiscoveryWorkspace from '../../components/DiscoveryWorkspace';
import TopBar from '../../components/TopBar';
export default function Discoveries(): JSX.Element {
  return <><TopBar crumbs={[{ label: 'Diagnóstico avulso' }]} /><div className="page-wide space-y-5"><DiscoveryWorkspace /></div></>;
}
