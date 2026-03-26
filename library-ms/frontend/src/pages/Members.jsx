import { useState, useEffect, useCallback } from 'react';
import { membersAPI } from '../utils/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Pagination from '../components/common/Pagination';
import { format } from 'date-fns';

const TYPES = ['Student','Faculty','Staff','External'];

const EMPTY = {
  name:'', email:'', phone:'', address:'',
  memberType:'Student', department:'',
};

export default function Members() {
  const [members, setMembers] = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [pages, setPages]     = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [typeFilter, setType] = useState('');
  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [saving, setSaving]   = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [viewMember, setView] = useState(null);
  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await membersAPI.list({ search, memberType: typeFilter, page, limit: 15 });
      setMembers(data.members); setTotal(data.total);
      setPages(data.pages);
    } catch { toast('Failed to load members', 'error'); }
    finally  { setLoading(false); }
  }, [search, typeFilter, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (m) => { setEditing(m._id); setForm({ ...m }); setModal(true); };

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const save = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await membersAPI.update(editing, form); toast('Member updated ✓'); }
      else          { await membersAPI.create(form);          toast('Member added ✓');   }
      setModal(false); load();
    } catch (err) {
      toast(err.response?.data?.message || 'Save failed', 'error');
    } finally { setSaving(false); }
  };

  const doDelete = async () => {
    try { await membersAPI.delete(deleting); toast('Member deleted'); load(); }
    catch (err) { toast(err.response?.data?.message || 'Delete failed', 'error'); }
  };

  const openView = async (id) => {
    try {
      const { data } = await membersAPI.get(id);
      setView(data);
    } catch { toast('Failed to load member details', 'error'); }
  };

  const typeColor = { Student:'badge-issued', Faculty:'badge-returned', Staff:'badge-overdue', External:'badge-lost' };

  return (
    <div className="page-inner">
      <div className="page-header">
        <div>
          <h1>Members</h1>
          <p>{total} registered members</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={openAdd}>+ Add Member</button>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-bar" style={{ flex: 1, maxWidth: 360 }}>
          <span style={{ color: 'var(--muted)' }}>🔍</span>
          <input
            placeholder="Search name, email, member ID…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="filter-select" value={typeFilter} onChange={e => { setType(e.target.value); setPage(1); }}>
          <option value="">All Types</option>
          {TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        {loading ? <div className="spinner" /> : (
          <table>
            <thead>
              <tr>
                <th>Member ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Type</th>
                <th>Department</th>
                <th>Fine Balance</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 && (
                <tr><td colSpan={8} className="table-empty">
                  <div className="icon">👤</div>No members found.
                </td></tr>
              )}
              {members.map(m => (
                <tr key={m._id}>
                  <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{m.memberId}</span></td>
                  <td style={{ fontWeight: 600 }}>{m.name}</td>
                  <td style={{ fontSize: 13, color: 'var(--muted)' }}>{m.email}</td>
                  <td><span className={`badge ${typeColor[m.memberType] || 'badge-lost'}`}>{m.memberType}</span></td>
                  <td style={{ fontSize: 13 }}>{m.department || '—'}</td>
                  <td>
                    {m.fineBalance > 0
                      ? <span style={{ color: 'var(--red)', fontWeight: 600 }}>₹{m.fineBalance}</span>
                      : <span style={{ color: 'var(--muted)' }}>₹0</span>
                    }
                  </td>
                  <td>
                    <span className={`badge ${m.isActive ? 'badge-active' : 'badge-inactive'}`}>
                      {m.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn-icon" title="View" onClick={() => openView(m._id)}>👁️</button>
                      <button className="btn-icon" title="Edit" onClick={() => openEdit(m)}>✏️</button>
                      <button className="btn-icon" title="Delete" onClick={() => setDeleting(m._id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination page={page} pages={pages} onPage={setPage} />
      </div>

      {/* Add / Edit Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit Member' : 'Add New Member'} width={560}>
        <form onSubmit={save}>
          <div className="form-row">
            <div className="form-group col-2">
              <label className="form-label">Full Name *</label>
              <input className="form-control" name="name" value={form.name} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-control" name="email" type="email" value={form.email} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-control" name="phone" value={form.phone} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Member Type</label>
              <select className="form-control" name="memberType" value={form.memberType} onChange={handle}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input className="form-control" name="department" value={form.department} onChange={handle} />
            </div>
            <div className="form-group col-2">
              <label className="form-label">Address</label>
              <input className="form-control" name="address" value={form.address} onChange={handle} />
            </div>
            {editing && (
              <div className="form-group">
                <label className="form-label">Account Status</label>
                <select className="form-control" name="isActive" value={form.isActive ? 'true' : 'false'}
                  onChange={e => setForm(f => ({ ...f, isActive: e.target.value === 'true' }))}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Member'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Member Modal */}
      <Modal isOpen={!!viewMember} onClose={() => setView(null)} title="Member Details" width={520}>
        {viewMember && (
          <div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 22 }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'var(--primary)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', color: '#fff',
                fontWeight: 700, fontSize: 20, flexShrink: 0,
              }}>
                {viewMember.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)}
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>{viewMember.name}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>{viewMember.email}</div>
                <div style={{ marginTop: 6 }}>
                  <span className="badge badge-active" style={{ marginRight: 6 }}>{viewMember.memberType}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{viewMember.memberId}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[
                ['Phone',      viewMember.phone || '—'],
                ['Department', viewMember.department || '—'],
                ['Total Borrowed', viewMember.totalBorrowed],
                ['Fine Balance',   '₹' + (viewMember.fineBalance || 0)],
                ['Join Date', viewMember.joinDate ? format(new Date(viewMember.joinDate), 'dd MMM yyyy') : '—'],
                ['Expiry',    viewMember.expiryDate ? format(new Date(viewMember.expiryDate), 'dd MMM yyyy') : '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ background: 'var(--surface2)', padding: '10px 13px', borderRadius: 8 }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.09em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 4 }}>{k}</div>
                  <div style={{ fontSize: 14 }}>{v}</div>
                </div>
              ))}
            </div>

            {viewMember.activeLoans?.length > 0 && (
              <>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--ink2)' }}>
                  Active Loans ({viewMember.activeLoans.length})
                </div>
                {viewMember.activeLoans.map(l => (
                  <div key={l._id} style={{
                    padding: '10px 13px', background: 'var(--surface2)',
                    borderRadius: 8, marginBottom: 8,
                    borderLeft: `3px solid ${l.status === 'overdue' ? 'var(--red)' : 'var(--primary)'}`,
                  }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{l.book?.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {l.book?.author} · Due: {format(new Date(l.dueDate), 'dd MMM yyyy')}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleting} onClose={() => setDeleting(null)} onConfirm={doDelete}
        title="Delete Member"
        message="Are you sure you want to remove this member? Members with active loans cannot be deleted."
      />
    </div>
  );
}
