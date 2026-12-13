import '@/style/workspace.css';
import ToolBar from '@/component/ToolBar';

export default function ToolsLayout({children}:{children:React.ReactNode}) {
  return <><ToolBar/>{children}</>;
}
