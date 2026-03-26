import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { label: 'Dashboard',  icon: '🏠', path: '/' },
  { label: 'Books',      icon: '📖', path: '/books' },
  { label: 'Members',    icon: '👥', path: '/members' },
  { label: 'Loans',      icon: '📋', path: '/loans' },
  { label: 'Overdue',    icon: '⏰', path: '/overdue', badge: true },
];

export default function Sidebar({ overdueCount = 0 }) {
  const { user, logout, initials } = useAuth();
  const navigate  = useNavigate();
  const { pathname } = useLocation();

  const isActive = (path) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">📚</div>
        <div className="sidebar-logo-text">
          LibraryMS
          <span>Management System</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Navigation</div>
        {NAV.map(item => (
          <button
            key={item.path}
            className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="sl-icon">{item.icon}</span>
            {item.label}
            {item.badge && overdueCount > 0 && (
              <span className="sidebar-badge">{overdueCount}</span>
            )}
          </button>
        ))}

        {user?.role === 'admin' && (
          <>
            <div className="sidebar-section-label" style={{ marginTop: 8 }}>Admin</div>
            <button
              className={`sidebar-link ${isActive('/settings') ? 'active' : ''}`}
              onClick={() => navigate('/settings')}
            >
              <span className="sl-icon">⚙️</span>
              Settings
            </button>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{initials(user?.name)}</div>
          <div className="sidebar-user-info">
            <div className="name">{user?.name}</div>
            <div className="role">{user?.role}</div>
          </div>
        </div>
        <button
          className="sidebar-link"
          style={{ color: 'rgba(232,228,222,.5)', marginTop: 4 }}
          onClick={logout}
        >
          <span className="sl-icon">🚪</span>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
