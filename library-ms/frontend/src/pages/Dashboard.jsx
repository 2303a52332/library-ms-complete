import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { statsAPI } from '../utils/api';
import { format, isAfter } from 'date-fns';

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    statsAPI.dashboard()
      .then(r => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-inner"><div className="spinner" /></div>;

  const STAT_CARDS = [
    { label: 'Total Books',       value: stats?.totalBooks,       sub: 'In catalogue',       color: 'green', icon: '📚' },
    { label: 'Available Copies',  value: stats?.totalAvailable,   sub: 'Ready to borrow',    color: 'blue',  icon: '✅' },
    { label: 'Active Members',    value: stats?.totalMembers,     sub: 'Registered members', color: 'gold',  icon: '👥' },
    { label: 'Active Loans',      value: stats?.activeLoans,      sub: 'Books out',          color: 'blue',  icon: '📋' },
    { label: 'Overdue Loans',     value: stats?.overdueLoans,     sub: 'Need attention',     color: 'red',   icon: '⏰' },
    { label: 'Returned Today',    value: stats?.returnedToday,    sub: 'Today',              color: 'green', icon: '↩️' },
  ];

  return (
    <div className="page-inner">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back — here's your library at a glance.</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        {STAT_CARDS.map(c => (
          <div key={c.label} className={`stat-card ${c.color}`}>
            <div className="stat-card-icon">{c.icon}</div>
            <div className="stat-card-label">{c.label}</div>
            <div className="stat-card-value">{c.value ?? '—'}</div>
            <div className="stat-card-sub">{c.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Recent Activity */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Recent Loans</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/loans')}>View all →</button>
          </div>
          {stats?.recentIssues?.length === 0 && (
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>No active loans.</p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats?.recentIssues?.slice(0, 6).map(issue => {
              const overdue = isAfter(new Date(), new Date(issue.dueDate)) && issue.status !== 'returned';
              return (
                <div key={issue._id} style={{
                  display: 'flex', gap: 12, alignItems: 'flex-start',
                  padding: '10px 12px',
                  background: 'var(--surface2)',
                  borderRadius: 8,
                  borderLeft: `3px solid ${overdue ? 'var(--red)' : 'var(--primary)'}`,
                }}>
                  <div style={{ fontSize: 22 }}>📖</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }} className="truncate">
                      {issue.book?.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                      {issue.member?.name} · {issue.member?.memberId}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span className={`badge badge-${overdue ? 'overdue' : issue.status}`}>
                      {overdue ? 'overdue' : issue.status}
                    </span>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
                      Due: {format(new Date(issue.dueDate), 'dd MMM')}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
            Books by Category
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats?.categoryStats?.map(c => {
              const pct = Math.round((c.count / (stats.totalBooks || 1)) * 100);
              return (
                <div key={c._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{c._id}</span>
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>{c.count} books</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', width: `${pct}%`,
                      background: 'var(--primary)',
                      borderRadius: 3,
                      transition: 'width .6s ease',
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Overdue alert */}
      {stats?.overdueLoans > 0 && (
        <div style={{
          marginTop: 20, padding: '14px 18px',
          background: 'var(--red-bg)', border: '1px solid #f5c6c6',
          borderRadius: 10, display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', gap: 12,
        }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 20 }}>⚠️</span>
            <span style={{ fontSize: 14, color: 'var(--red)', fontWeight: 600 }}>
              {stats.overdueLoans} loan{stats.overdueLoans > 1 ? 's are' : ' is'} overdue.
              Fines are accumulating at ₹2/day.
            </span>
          </div>
          <button className="btn btn-danger btn-sm" onClick={() => navigate('/overdue')}>
            View Overdue
          </button>
        </div>
      )}
    </div>
  );
}
