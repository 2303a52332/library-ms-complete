import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const [form, setForm]     = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast     = useToast();
  const navigate  = useNavigate();

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      toast(err.response?.data?.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fill = (email, password) => setForm({ email, password });

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'var(--bg)',
    }}>
      {/* Left decorative panel */}
      <div style={{
        flex: 1,
        background: 'var(--ink)',
        display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '60px 56px',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Decorative blobs */}
        <div style={{
          position: 'absolute', top: -60, right: -60,
          width: 280, height: 280, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(45,106,79,.22), transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', bottom: -60, left: -40,
          width: 240, height: 240, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(181,130,58,.18), transparent 70%)',
        }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 52 }}>
          <div style={{
            width: 48, height: 48, background: 'var(--primary)',
            borderRadius: 12, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 22,
          }}>📚</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', color: '#e8e4de', fontSize: 20, fontWeight: 700 }}>
              LibraryMS
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'rgba(232,228,222,.4)', letterSpacing: '.1em' }}>
              MANAGEMENT SYSTEM
            </div>
          </div>
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)', color: '#e8e4de',
          fontSize: 42, fontWeight: 700, lineHeight: 1.15, marginBottom: 18,
        }}>
          Organise.<br />Lend.<br />
          <span style={{ color: 'var(--primary-lt)' }}>Inspire.</span>
        </h1>
        <p style={{ color: 'rgba(232,228,222,.55)', fontSize: 14.5, lineHeight: 1.75, maxWidth: 340 }}>
          A complete library management solution for tracking books, members, loans and fines —
          all in one place.
        </p>

        <div style={{ display: 'flex', gap: 32, marginTop: 52 }}>
          {[['📖','Books'],['👥','Members'],['📋','Loans']].map(([ic, lb]) => (
            <div key={lb}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: 'var(--primary-lt)' }}>
                {ic}
              </div>
              <div style={{ fontSize: 11, color: 'rgba(232,228,222,.45)', letterSpacing: '.09em', textTransform: 'uppercase', marginTop: 3 }}>
                {lb}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div style={{
        width: 460, background: 'var(--surface)',
        display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '56px 48px',
      }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, marginBottom: 6 }}>
          Sign In
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 32 }}>
          Sign in to access your library dashboard
        </p>

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-control"
              name="email" type="email"
              placeholder="admin@library.com"
              value={form.email} onChange={handle}
              required autoComplete="username"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-control"
              name="password" type="password"
              placeholder="••••••••"
              value={form.password} onChange={handle}
              required autoComplete="current-password"
            />
          </div>
          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>
        </form>

        {/* Demo credentials */}
        <div style={{ marginTop: 28 }}>
          <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10, textAlign: 'center' }}>
            — Demo accounts —
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              ['Admin User',     'admin@library.com',     'admin123',  'admin'],
              ['Jane Librarian', 'librarian@library.com', 'lib123',    'librarian'],
            ].map(([name, email, pw, role]) => (
              <button
                key={email}
                type="button"
                onClick={() => fill(email, pw)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 14px',
                  border: '1.5px solid var(--border)',
                  borderRadius: 8, background: 'var(--surface2)',
                  cursor: 'pointer', transition: 'border-color .15s',
                  fontFamily: 'var(--font-body)',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{name}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{email}</div>
                </div>
                <span style={{
                  background: 'var(--primary-bg)', color: 'var(--primary)',
                  fontSize: 10, fontWeight: 700, padding: '2px 8px',
                  borderRadius: 10, textTransform: 'capitalize',
                }}>{role}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
