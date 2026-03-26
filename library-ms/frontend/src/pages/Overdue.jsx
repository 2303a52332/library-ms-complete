import { useState, useEffect } from 'react';
import { issuesAPI } from '../utils/api';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { format, differenceInDays } from 'date-fns';

export default function Overdue() {
  const [loans, setLoans]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [returning, setReturning] = useState(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await issuesAPI.overdue();
      setLoans(data);
    } catch { toast('Failed to load overdue loans', 'error'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const doReturn = async () => {
    try {
      const { data } = await issuesAPI.return(returning);
      toast(`Book returned. Fine charged: ₹${data.fine}`);
      load();
    } catch (err) { toast(err.response?.data?.message || 'Return failed', 'error'); }
  };

  const calcFine = (dueDate) => {
    const days = differenceInDays(new Date(), new Date(dueDate));
    return Math.max(0, days) * 2;
  };

  return (
    <div className="page-inner">
      <div className="page-header">
        <div>
          <h1>Overdue Loans</h1>
          <p>{loans.length} overdue books requiring attention</p>
        </div>
      </div>

      {!loading && loans.length === 0 && (
        <div style={{
          textAlign: 'center', padding: '60px 20px',
          background: 'var(--surface)', borderRadius: 12,
          border: '1px solid var(--border)',
        }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>🎉</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
            No Overdue Loans!
          </div>
          <div style={{ color: 'var(--muted)', fontSize: 14 }}>
            All books have been returned on time.
          </div>
        </div>
      )}

      {loading && <div className="spinner" />}

      {!loading && loans.length > 0 && (
        <>
          {/* Summary banner */}
          <div style={{
            padding: '16px 20px',
            background: 'var(--red-bg)',
            border: '1px solid #f5c6c6',
            borderRadius: 10, marginBottom: 20,
            display: 'flex', gap: 32, flexWrap: 'wrap',
          }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--red)', marginBottom: 3 }}>Overdue Books</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: 'var(--red)' }}>{loans.length}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--red)', marginBottom: 3 }}>Total Fines Accrued</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: 'var(--red)' }}>
                ₹{loans.reduce((sum, l) => sum + calcFine(l.dueDate), 0)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {loans.map(l => {
              const daysLate = differenceInDays(new Date(), new Date(l.dueDate));
              const fine     = daysLate * 2;
              return (
                <div key={l._id} style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderLeft: '4px solid var(--red)',
                  borderRadius: 10,
                  padding: '16px 20px',
                  display: 'flex', gap: 16, alignItems: 'center',
                  flexWrap: 'wrap',
                }}>
                  <div style={{ fontSize: 28 }}>📕</div>

                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{l.book?.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                      {l.book?.author} · ISBN: {l.book?.isbn}
                    </div>
                  </div>

                  <div style={{ minWidth: 160 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{l.member?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                      {l.member?.memberId}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{l.member?.phone}</div>
                  </div>

                  <div style={{ textAlign: 'center', minWidth: 100 }}>
                    <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 3 }}>Due Date</div>
                    <div style={{ fontWeight: 600, color: 'var(--red)' }}>{format(new Date(l.dueDate), 'dd MMM yyyy')}</div>
                  </div>

                  <div style={{ textAlign: 'center', minWidth: 80 }}>
                    <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 3 }}>Days Late</div>
                    <div style={{
                      fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700,
                      color: daysLate > 14 ? 'var(--red)' : 'var(--gold)',
                    }}>{daysLate}</div>
                  </div>

                  <div style={{ textAlign: 'center', minWidth: 80 }}>
                    <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 3 }}>Fine</div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--red)' }}>
                      ₹{fine}
                    </div>
                  </div>

                  <button className="btn btn-danger btn-sm" onClick={() => setReturning(l._id)}>
                    ↩ Return
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={!!returning} onClose={() => setReturning(null)} onConfirm={doReturn}
        title="Process Return" danger={false}
        message="Mark this book as returned? The fine will be calculated and added to the member's account."
      />
    </div>
  );
}
