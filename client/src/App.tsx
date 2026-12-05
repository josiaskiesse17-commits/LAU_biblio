import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Shell from './components/layout/Shell';
import Dashboard from './pages/Dashboard';
import SignIn from './pages/SignIn';
import Setup from './pages/Setup';
import ComingSoon from './pages/ComingSoon';
import NotFound from './pages/NotFound';
import StaffList from './pages/StaffList';
import TitleList from './pages/TitleList';
import CopyList from './pages/CopyList';
import AcquisitionList from './pages/AcquisitionList';
import StudentList from './pages/StudentList';
import CirculationPage from './pages/CirculationPage';
import VisitsPage from './pages/VisitsPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import AuditLog from './pages/AuditLog';
import { useAuth } from './context/AuthContext';
import { useTranslation } from './context/LanguageContext';

const PUBLIC_SECTIONS = ['catalogue', 'acquisitions', 'students', 'settings', 'staff'];

function RequireRole({ children, allowed }: { children: JSX.Element; allowed: string[] }) {
  const { staff } = useAuth();
  const role = staff?.role ?? null;
  if (!role) {
    return <Navigate to="/sign-in" replace />;
  }
  const rank = { admin: 3, manager: 2, librarian: 1 } as Record<string, number>;
  const userRank = rank[role] ?? 0;
  const allowedRank = allowed.map((r) => rank[r] ?? 0);
  if (!allowedRank.some((r) => r <= userRank)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  const { t } = useTranslation();
  const { isLoading, isAuthenticated, setupRequired } = useAuth();
  const { pathname } = useLocation();

  // Show a loading indicator while auth state is being determined
  if (isLoading) {
    return (
      <div className="auth-layout">
        <div className="auth-card">
          <div className="page-header">
            <h1 className="page-title">{t('app.loading')}</h1>
            <p className="page-sub">{t('app.checkingSession')}</p>
          </div>
        </div>
      </div>
    );
  }

  // If no staff account exists yet, only /setup is accessible
  if (setupRequired === null) {
    if (pathname === '/setup') {
      return <Setup />;
    }
    return <Navigate to="/setup" replace />;
  }

  // Public routes (setup already complete)
  if (pathname === '/sign-in') {
    if (isAuthenticated) {
      return <Navigate to="/" replace />;
    }
    return <SignIn />;
  }
  if (pathname === '/setup') {
    // Setup already complete — send to sign-in with a clear message
    return <Navigate to="/sign-in?setup=done" replace />;
  }

  // Require authentication for all other routes
  if (!isAuthenticated) {
    return <Navigate to="/sign-in" replace />;
  }

  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="catalogue" element={<TitleList />} />
        <Route path="copies" element={<CopyList />} />
        <Route path="acquisitions" element={<AcquisitionList />} />
        <Route path="students" element={<StudentList />} />
        <Route path="circulation" element={<CirculationPage />} />
        <Route path="visits" element={<VisitsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route
          path="staff"
          element={
            <RequireRole allowed={['admin']}>
              <StaffList />
            </RequireRole>
          }
        />
        <Route
          path="settings"
          element={
            <RequireRole allowed={['admin', 'manager']}>
              <SettingsPage />
            </RequireRole>
          }
        />
        <Route
          path="audit"
          element={
            <RequireRole allowed={['admin', 'manager']}>
              <AuditLog />
            </RequireRole>
          }
        />
        {PUBLIC_SECTIONS.map((section) => (
          <Route key={section} path={section} element={<ComingSoon section={section} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Shell>
  );
}
