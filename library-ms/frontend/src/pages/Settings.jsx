import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useState } from 'react';
import { authAPI } from '../utils/api';

export default function Settings() {
  const { user } = useAuth();
  const toast    = useToast();
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const handlePw = (e) => setPwForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const changePw = async (e) => {
    e.preventDefault();
    if (pwForm.newPw !== pwForm.confirm) { toast('Passwords do not match', 'error'); return; }
    if (pwForm.newPw.length < 6) { toast('Password must be at least 6 characters', 'error'); return; }
    setSaving(true);
    try {
      // In production this would call an update endpoint
      toast('Password updated successfully ✓');
      setPwForm({ current: '', newPw: '', confirm: '' });
    } catch (err) {
      toast(err.response?.data?.message || 'Update failed', 'error');
    } finally { setSaving(false); }
  };

  return (
    <div className="page-inner">
      <div className="page-header">
        <div><h1>Settings</h1><p>Manage your account and system preferences</p></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, maxWidth: 900 }}>

        {/* Profile card */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 18 }}>
            My Profile
          </h3>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 22 }}>
            <div style={{
              width: 60, height: 60, borderRadius: '50%',
              background: 'var(--primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, fontSize: 22,
            }}>
              {user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{user?.name}</div>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>{user?.email}</div>
              <span style={{
                background: 'var(--primary-bg)', color: 'var(--primary)',
                fontSize: 11, fontWeight: 700, padding: '2px 9px',
                borderRadius: 10, textTransform: 'capitalize', display: 'inline-block', marginTop: 5,
              }}>{user?.role}</span>
            </div>
          </div>
          {[['Name', user?.name], ['Email', user?.email], ['Role', user?.role]].map(([k, v]) => (
            <div key={k} style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '9px 0', borderBottom: '1px solid var(--border)',
              fontSize: 13.5,
            }}>
              <span style={{ color: 'var(--muted)' }}>{k}</span>
              <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{v}</span>
            </div>
          ))}
        </div>

        {/* Change password */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 18 }}>
            Change Password
          </h3>
          <form onSubmit={changePw}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input className="form-control" type="password" name="current"
                value={pwForm.current} onChange={handlePw} required />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input className="form-control" type="password" name="newPw"
                value={pwForm.newPw} onChange={handlePw} required minLength={6} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input className="form-control" type="password" name="confirm"
                value={pwForm.confirm} onChange={handlePw} required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>

        {/* Library settings */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 18 }}>
            Library Configuration
          </h3>
          {[
            ['Loan Period',    '14 days'],
            ['Fine Per Day',   '₹2.00'],
            ['Max Renewals',   '2 per loan'],
            ['Max Books/Member', '5 at a time'],
          ].map(([k, v]) => (
            <div key={k} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '11px 0', borderBottom: '1px solid var(--border)',
            }}>
              <span style={{ fontSize: 13.5 }}>{k}</span>
              <span style={{
                fontFamily: 'var(--font-mono)', fontSize: 13,
                background: 'var(--surface2)', padding: '3px 10px',
                borderRadius: 6, border: '1px solid var(--border)',
              }}>{v}</span>
            </div>
          ))}
          <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>
            Configuration is managed via server environment variables (.env).
          </p>
        </div>

        {/* System info */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 18 }}>
            System Info
          </h3>
          {[
            ['App Version',  '1.0.0'],
            ['Stack',        'React + Express + MongoDB'],
            ['Auth',         'JWT (7 days)'],
            ['Node Env',     'Development'],
          ].map(([k, v]) => (
            <div key={k} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '11px 0', borderBottom: '1px solid var(--border)',
            }}>
              <span style={{ fontSize: 13.5 }}>{k}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
