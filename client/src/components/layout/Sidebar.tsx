import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

type Role = 'admin' | 'manager' | 'librarian' | null;

const ROLE_RANK: Record<string, number> = { admin: 3, manager: 2, librarian: 1 };

const ITEMS = [
  { to: '/', label: 'Dashboard', roles: ['admin', 'manager', 'librarian'] },
  { to: '/catalogue', label: 'Catalogue', roles: ['admin', 'manager', 'librarian'] },
  { to: '/acquisitions', label: 'Acquisitions', roles: ['admin', 'manager', 'librarian'] },
  { to: '/students', label: 'Students', roles: ['admin', 'manager', 'librarian'] },
  { to: '/circulation', label: 'Circulation', roles: ['admin', 'manager', 'librarian'] },
  { to: '/visits', label: 'Visits', roles: ['admin', 'manager', 'librarian'] },
  { to: '/reports', label: 'Reports', roles: ['admin', 'manager'] },
  { to: '/settings', label: 'Settings', roles: ['admin', 'manager'] },
  { to: '/staff', label: 'Staff accounts', roles: ['admin'] },
];

function hasAccess(itemRoles: string[], userRole: Role): boolean {
  if (!userRole) {
    return false;
  }
  const userRank = ROLE_RANK[userRole] ?? 0;
  return itemRoles.some((r) => (ROLE_RANK[r] ?? 0) <= userRank);
}

export default function Sidebar() {
  const { staff } = useAuth();
  const role = staff?.role ?? null;

  return (
    <aside className="sidebar">
      <div className="nav-brand">LAU Library</div>
      <ul className="nav-list">
        {ITEMS.filter((item) => hasAccess(item.roles, role)).map((item) => {
          const to = item.to.replace(/^\//, '');
          return (
            <li key={item.label}>
              <NavLink
                to={item.to}
                className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
                end={to === ''}
              >
                {item.label}
              </NavLink>
            </li>
          );
        })}
      </ul>
      <div className="nav-spacer">
        {staff ? `${staff.full_name} • ${staff.role}` : 'Not signed in'}
      </div>
    </aside>
  );
}
