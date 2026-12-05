import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Shell({ children }: { children?: React.ReactNode }) {
  const { pathname } = useLocation();
  const section = pathname.replace(/^\//, '') || 'dashboard';
  return (
    <div className="shell">
      <Sidebar />
      <div className="app">
        <TopBar currentSection={section} />
        <main className="page">{children}</main>
      </div>
    </div>
  );
}
