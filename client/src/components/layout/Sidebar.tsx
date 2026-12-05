import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';

type Role = 'admin' | 'manager' | 'librarian' | null;

const ROLE_RANK: Record<string, number> = { admin: 3, manager: 2, librarian: 1 };

const ITEMS = [
  { to: '/', labelKey: 'nav.dashboard', roles: ['admin', 'manager', 'librarian'] },
  { to: '/catalogue', labelKey: 'nav.catalogue', roles: ['admin', 'manager', 'librarian'] },
  { to: '/acquisitions', labelKey: 'nav.acquisitions', roles: ['admin', 'manager', 'librarian'] },
  { to: '/students', labelKey: 'nav.students', roles: ['admin', 'manager', 'librarian'] },
  { to: '/circulation', labelKey: 'nav.circulation', roles: ['admin', 'manager', 'librarian'] },
  { to: '/visits', labelKey: 'nav.visits', roles: ['admin', 'manager', 'librarian'] },
  { to: '/reports', labelKey: 'nav.reports', roles: ['admin', 'manager'] },
  { to: '/settings', labelKey: 'nav.settings', roles: ['admin', 'manager'] },
  { to: '/staff', labelKey: 'nav.staff', roles: ['admin'] },
];

function hasAccess(itemRoles: string[], userRole: Role): boolean {
  if (!userRole) {
    return false;
  }
  const userRank = ROLE_RANK[userRole] ?? 0;
  return itemRoles.some((r) => (ROLE_RANK[r] ?? 0) <= userRank);
}

export default function Sidebar() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { staff } = useAuth();
  const role = staff?.role ?? null;

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <aside className="sidebar">
      <div className="nav-brand">{t('nav.brand')}</div>
      <ul className="nav-list">
        {ITEMS.filter((item) => hasAccess(item.roles, role)).map((item) => {
          const to = item.to.replace(/^\//, '');
          return (
            <li key={item.labelKey}>
              <NavLink
                to={item.to}
                className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
                end={to === ''}
              >
                {t(item.labelKey)}
              </NavLink>
            </li>
          );
        })}
      </ul>
      <div className="nav-spacer">
        {staff ? `${staff.full_name} • ${staff.role}` : t('nav.notSignedIn')}
      </div>
      <div className="nav-spacer" style={{ marginTop: 12 }}>
        <button
          className="btn-icon"
          title={t('common.theme')}
          onClick={toggleTheme}
          style={{
            width: '100%',
            justifyContent: 'flex-start',
            paddingLeft: 16,
            paddingRight: 16,
            textAlign: 'left',
          }}
        >
          {theme === 'light' ? t('common.dark') : t('common.light')}
        </button>
      </div>
    </aside>
  );
}
