import { useAuth } from '../../context/AuthContext';

const PAGE_TITLES = {
  '/':         'Dashboard',
  '/books':    'Book Catalogue',
  '/members':  'Members',
  '/loans':    'Loans',
  '/overdue':  'Overdue Loans',
  '/settings': 'Settings',
};

export default function Topbar({ pathname }) {
  const { user } = useAuth();
  const title = Object.entries(PAGE_TITLES).find(
    ([k]) => k === '/' ? pathname === '/' : pathname.startsWith(k)
  )?.[1] ?? 'LibraryMS';

  return (
    <header className="topbar">
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-right">
        <span style={{ fontSize: 13, color: 'var(--muted)' }}>
          {new Date().toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' })}
        </span>
        <span
          style={{
            background: 'var(--primary-bg)', color: 'var(--primary)',
            fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 12,
            fontFamily: 'var(--font-mono)', textTransform: 'capitalize',
          }}
        >
          {user?.role}
        </span>
      </div>
    </header>
  );
}
