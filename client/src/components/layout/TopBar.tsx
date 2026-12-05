import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const SECTION_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  catalogue: 'Catalogue',
  acquisitions: 'Acquisitions',
  students: 'Students',
  circulation: 'Circulation',
  visits: 'Visits',
  reports: 'Reports',
  settings: 'Settings',
};

export default function TopBar({ currentSection }: { currentSection: string }) {
  const { staff, signOut, lock, setupRequired } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/sign-in');
  };

  const handleLock = async () => {
    await lock();
    navigate('/sign-in');
  };

  const isSetup = setupRequired === null && !staff;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="section-title">{SECTION_LABELS[currentSection] ?? currentSection}</div>
        <div className="search-wrap">
          <input
            className="search-input"
            type="search"
            placeholder="Search catalogue…"
            aria-label="Search catalogue"
          />
        </div>
      </div>
      <div className="topbar-right">
        {isSetup ? (
          <>
            <button className="btn-primary" onClick={() => navigate('/setup')}>
              First-run admin setup
            </button>
          </>
        ) : staff ? (
          <>
            <div className="staff-note">
              {staff.full_name} ({staff.role})
            </div>
            <button
              className="btn-icon"
              title="Lock"
              onClick={handleLock}
              style={{ marginLeft: 10, padding: '4px 10px', fontSize: 12 }}
            >
              Lock
            </button>
            <button
              className="btn-icon"
              title="Sign out"
              onClick={handleSignOut}
              style={{ marginLeft: 6, padding: '4px 10px', fontSize: 12 }}
            >
              Sign out
            </button>
          </>
        ) : (
          <button className="btn-primary" onClick={() => navigate('/sign-in')}>
            Sign in
          </button>
        )}
      </div>
    </header>
  );
}
