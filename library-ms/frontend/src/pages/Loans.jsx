import { useState, useEffect, useCallback } from 'react';
import { issuesAPI, booksAPI, membersAPI } from '../utils/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Pagination from '../components/common/Pagination';
import { format, isPast } from 'date-fns';

export default function Loans() {
  const [loans, setLoans]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [pages, setPages]     = useState(1);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatus] = useState('');

  // Issue modal state
  const [issueModal, setIssueModal] = useState(false);
  const [bookSearch,   setBookSearch]   = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [bookResults,  setBookResults]  = useState([]);
  const [memberResults,setMemberResults]= useState([]);
  const [selBook,   setSelBook]   = useState(null);
  const [selMember, setSelMember] = useState(null);
  const [issuing, setIssuing]     = useState(false);

  // Return / renew confirm
  const [returning, setReturning] = useState(null);
  const [renewing,  setRenewing]  = useState(null);

  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await issuesAPI.list({ status: statusFilter, page, limit: 15 });
      setLoans(data.issues); setTotal(data.total); setPages(data.pages);
    } catch { toast('Failed to load loans', 'error'); }
    finally  { setLoading(false); }
  }, [statusFilter, page]);

  useEffect(() => { load(); }, [load]);

  // Book search debounce
  useEffect(() => {
    if (!bookSearch.trim()) { setBookResults([]); return; }
    const t = setTimeout(async () => {
      try {
        const { data } = await booksAPI.list({ search: bookSearch, available: 'true', limit: 6 });
        setBookResults(data.books);
      } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [bookSearch]);

  // Member search debounce
  useEffect(() => {
    if (!memberSearch.trim()) { setMemberResults([]); return; }
    const t = setTimeout(async () => {
      try {
        const { data } = await membersAPI.list({ search: memberSearch, limit: 6 });
        setMemberResults(data.members);
      } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [memberSearch]);

  const openIssue = () => {
    setSelBook(null); setSelMember(null);
    setBookSearch(''); setMemberSearch('');
    setBookResults([]); setMemberResults([]);
    setIssueModal(true);
  };

  const doIssue = async () => {
    if (!selBook || !selMember) { toast('Select a book and member', 'warning'); return; }
    setIssuing(true);
    try {
      await issuesAPI.issue({ bookId: selBook._id, memberId: selMember._id });
      toast(`"${selBook.title}" issued to ${selMember.name} ✓`);
      setIssueModal(false); load();
    } catch (err) {
      toast(err.response?.data?.message || 'Issue failed', 'error');
    } finally { setIssuing(false); }
  };

  const doReturn = async () => {
    try {
      const { data } = await issuesAPI.return(returning);
      const fine = data.fine > 0 ? ` Fine: ₹${data.fine}` : '';
      toast(`Book returned successfully.${fine}`);
      load();
    } catch (err) { toast(err.response?.data?.message || 'Return failed', 'error'); }
  };

  const doRenew = async () => {
    try {
      await issuesAPI.renew(renewing);
      toast('Loan renewed ✓');
      load();
    } catch (err) { toast(err.response?.data?.message || 'Renewal failed', 'error'); }
  };

  const statusColor = { issued:'badge-issued', returned:'badge-returned', overdue:'badge-overdue', lost:'badge-lost' };

  return (
    <div className="page-inner">
      <div className="page-header">
        <div>
          <h1>Loans</h1>
          <p>{total} loan records</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={openIssue}>📖 Issue Book</button>
        </div>
      </div>

      <div className="filters-bar">
        {['','issued','returned','overdue'].map(s => (
          <button
            key={s}
            className={`btn ${statusFilter === s ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => { setStatus(s); setPage(1); }}
          >
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        {loading ? <div className="spinner" /> : (
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Member</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Return Date</th>
                <th>Status</th>
                <th>Fine</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loans.length === 0 && (
                <tr><td colSpan={8} className="table-empty">
                  <div className="icon">📭</div>No loans found.
                </td></tr>
              )}
              {loans.map(l => {
                const overdue = l.status === 'overdue' || (l.status === 'issued' && isPast(new Date(l.dueDate)));
                return (
                  <tr key={l._id}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{l.book?.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{l.book?.author}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: 13 }}>{l.member?.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{l.member?.memberId}</div>
                    </td>
                    <td style={{ fontSize: 13 }}>{format(new Date(l.issueDate), 'dd MMM yyyy')}</td>
                    <td style={{ fontSize: 13, color: overdue ? 'var(--red)' : 'inherit', fontWeight: overdue ? 600 : 400 }}>
                      {format(new Date(l.dueDate), 'dd MMM yyyy')}
                    </td>
                    <td style={{ fontSize: 13 }}>
                      {l.returnDate ? format(new Date(l.returnDate), 'dd MMM yyyy') : '—'}
                    </td>
                    <td>
                      <span className={`badge ${statusColor[l.status] || 'badge-lost'}`}>{l.status}</span>
                    </td>
                    <td>
                      {l.fine > 0
                        ? <span style={{ color: 'var(--red)', fontWeight: 600, fontSize: 13 }}>₹{l.fine}</span>
                        : <span style={{ color: 'var(--muted)' }}>—</span>
                      }
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 5 }}>
                        {(l.status === 'issued' || l.status === 'overdue') && (
                          <>
                            <button className="btn btn-sm btn-primary" onClick={() => setReturning(l._id)}>
                              ↩ Return
                            </button>
                            {l.status === 'issued' && l.renewCount < 2 && (
                              <button className="btn btn-sm btn-secondary" onClick={() => setRenewing(l._id)}>
                                🔄 Renew
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        <Pagination page={page} pages={pages} onPage={setPage} />
      </div>

      {/* Issue Book Modal */}
      <Modal isOpen={issueModal} onClose={() => setIssueModal(false)} title="Issue a Book" width={580}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Book search */}
          <div>
            <label className="form-label">Search Book (available only)</label>
            <input
              className="form-control"
              placeholder="Type title, author or ISBN…"
              value={bookSearch}
              onChange={e => { setBookSearch(e.target.value); setSelBook(null); }}
            />
            {bookResults.length > 0 && !selBook && (
              <div style={{
                border: '1px solid var(--border)', borderRadius: 8,
                marginTop: 6, overflow: 'hidden',
                boxShadow: 'var(--shadow)',
              }}>
                {bookResults.map(b => (
                  <div
                    key={b._id}
                    style={{
                      padding: '10px 14px', cursor: 'pointer',
                      borderBottom: '1px solid var(--border)',
                      background: 'var(--surface)',
                      transition: 'background .12s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--surface)'}
                    onClick={() => { setSelBook(b); setBookSearch(b.title); setBookResults([]); }}
                  >
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{b.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {b.author} · ISBN: {b.isbn} · {b.availableCopies} copies available
                    </div>
                  </div>
                ))}
              </div>
            )}
            {selBook && (
              <div style={{
                marginTop: 8, padding: '10px 14px',
                background: 'var(--primary-bg)', borderRadius: 8,
                border: '1px solid var(--primary)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--primary)' }}>{selBook.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--primary)' }}>{selBook.author}</div>
                </div>
                <button className="btn-icon" onClick={() => { setSelBook(null); setBookSearch(''); }}>✕</button>
              </div>
            )}
          </div>

          {/* Member search */}
          <div>
            <label className="form-label">Search Member</label>
            <input
              className="form-control"
              placeholder="Type name, email or member ID…"
              value={memberSearch}
              onChange={e => { setMemberSearch(e.target.value); setSelMember(null); }}
            />
            {memberResults.length > 0 && !selMember && (
              <div style={{
                border: '1px solid var(--border)', borderRadius: 8,
                marginTop: 6, overflow: 'hidden',
                boxShadow: 'var(--shadow)',
              }}>
                {memberResults.map(m => (
                  <div
                    key={m._id}
                    style={{
                      padding: '10px 14px', cursor: 'pointer',
                      borderBottom: '1px solid var(--border)',
                      background: 'var(--surface)',
                      transition: 'background .12s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--surface)'}
                    onClick={() => { setSelMember(m); setMemberSearch(m.name); setMemberResults([]); }}
                  >
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{m.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {m.memberId} · {m.email} · {m.memberType}
                      {m.fineBalance > 0 && <span style={{ color: 'var(--red)', marginLeft: 8 }}>Fine: ₹{m.fineBalance}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {selMember && (
              <div style={{
                marginTop: 8, padding: '10px 14px',
                background: 'var(--primary-bg)', borderRadius: 8,
                border: '1px solid var(--primary)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--primary)' }}>{selMember.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--primary)' }}>{selMember.memberId} · {selMember.memberType}</div>
                </div>
                <button className="btn-icon" onClick={() => { setSelMember(null); setMemberSearch(''); }}>✕</button>
              </div>
            )}
          </div>

          {/* Loan period notice */}
          <div style={{
            padding: '10px 14px', background: 'var(--gold-bg)',
            borderRadius: 8, fontSize: 13, color: 'var(--gold)',
            display: 'flex', gap: 8, alignItems: 'center',
          }}>
            <span>📅</span>
            Loan period: <strong>14 days</strong>. Overdue fine: <strong>₹2/day</strong>. Max renewals: <strong>2</strong>.
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setIssueModal(false)}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={doIssue}
            disabled={!selBook || !selMember || issuing}
          >
            {issuing ? 'Issuing…' : '📖 Issue Book'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!returning} onClose={() => setReturning(null)} onConfirm={doReturn}
        title="Return Book" danger={false}
        message="Confirm return of this book? Any applicable fine will be calculated automatically."
      />
      <ConfirmDialog
        isOpen={!!renewing} onClose={() => setRenewing(null)} onConfirm={doRenew}
        title="Renew Loan" danger={false}
        message="Renew this loan for another 14 days? Maximum 2 renewals allowed per loan."
      />
    </div>
  );
}
