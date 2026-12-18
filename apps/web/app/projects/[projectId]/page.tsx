import AcademicProject from '../../../components/AcademicProject';
export default function ProjectPage({params}:{params:{projectId:string}}): JSX.Element { return <AcademicProject key={params.projectId} projectId={params.projectId}/>; }
