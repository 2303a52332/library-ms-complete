import { useState, useEffect, useCallback } from 'react';
import { booksAPI } from '../utils/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Pagination from '../components/common/Pagination';

const CATEGORIES = ['Fiction','Non-Fiction','Science','Technology','History',
  'Biography','Philosophy','Arts','Religion','Law','Medicine','Education','Children','Other'];

const EMPTY = {
  title:'', author:'', isbn:'', category:'Fiction', publisher:'',
  publishYear:'', edition:'1st', language:'English', pages:'',
  description:'', location:'', totalCopies:1, availableCopies:1,
};

export default function Books() {
  const [books, setBooks]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [pages, setPages]     = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [category, setCategory] = useState('');
  const [available, setAvailable] = useState('');
  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [saving, setSaving]   = useState(false);
  const [deleting, setDeleting] = useState(null);
  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await booksAPI.list({ search, category, available, page, limit: 15 });
      setBooks(data.books); setTotal(data.total);
      setPages(data.pages); setPage(data.page);
    } catch { toast('Failed to load books', 'error'); }
    finally  { setLoading(false); }
  }, [search, category, available, page]);

  useEffect(() => { load(); }, [load]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); load(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (b) => {
    setEditing(b._id);
    setForm({ ...b, publishYear: b.publishYear || '', pages: b.pages || '' });
    setModal(true);
  };

  const handle = (e) => {
    const { name, value, type } = e.target;
    setForm(f => ({ ...f, [name]: type === 'number' ? Number(value) : value }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await booksAPI.update(editing, form);
        toast('Book updated ✓');
      } else {
        await booksAPI.create(form);
        toast('Book added ✓');
      }
      setModal(false); load();
    } catch (err) {
      toast(err.response?.data?.message || 'Save failed', 'error');
    } finally { setSaving(false); }
  };

  const doDelete = async () => {
    try {
      await booksAPI.delete(deleting);
      toast('Book deleted');
      load();
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  return (
    <div className="page-inner">
      <div className="page-header">
        <div>
          <h1>Book Catalogue</h1>
          <p>{total} books in the library</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={openAdd}>+ Add Book</button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-bar" style={{ flex: 1, maxWidth: 360 }}>
          <span style={{ color: 'var(--muted)' }}>🔍</span>
          <input
            placeholder="Search title, author, ISBN…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="filter-select" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select className="filter-select" value={available} onChange={e => { setAvailable(e.target.value); setPage(1); }}>
          <option value="">All Availability</option>
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select>
      </div>

      <div className="table-wrap">
        {loading ? <div className="spinner" /> : (
          <table>
            <thead>
              <tr>
                <th>Title / Author</th>
                <th>ISBN</th>
                <th>Category</th>
                <th>Location</th>
                <th>Copies</th>
                <th>Available</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.length === 0 && (
                <tr><td colSpan={7} className="table-empty">
                  <div className="icon">📭</div>No books found.
                </td></tr>
              )}
              {books.map(b => (
                <tr key={b._id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{b.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{b.author} · {b.publishYear || '—'}</div>
                  </td>
                  <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{b.isbn}</span></td>
                  <td><span className="tag">{b.category}</span></td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{b.location || '—'}</td>
                  <td>{b.totalCopies}</td>
                  <td>
                    <span className={`badge ${b.availableCopies > 0 ? 'badge-returned' : 'badge-overdue'}`}>
                      {b.availableCopies > 0 ? b.availableCopies + ' avail.' : 'None'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn-icon" title="Edit" onClick={() => openEdit(b)}>✏️</button>
                      <button className="btn-icon" title="Delete" onClick={() => setDeleting(b._id)}>🗑️</button>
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
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit Book' : 'Add New Book'} width={600}>
        <form onSubmit={save}>
          <div className="form-row">
            <div className="form-group col-2">
              <label className="form-label">Title *</label>
              <input className="form-control" name="title" value={form.title} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Author *</label>
              <input className="form-control" name="author" value={form.author} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">ISBN *</label>
              <input className="form-control" name="isbn" value={form.isbn} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-control" name="category" value={form.category} onChange={handle}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Publisher</label>
              <input className="form-control" name="publisher" value={form.publisher} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Publish Year</label>
              <input className="form-control" name="publishYear" type="number" value={form.publishYear} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Edition</label>
              <input className="form-control" name="edition" value={form.edition} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Language</label>
              <input className="form-control" name="language" value={form.language} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Pages</label>
              <input className="form-control" name="pages" type="number" value={form.pages} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Shelf / Location</label>
              <input className="form-control" name="location" value={form.location} onChange={handle} placeholder="e.g. A-01" />
            </div>
            <div className="form-group">
              <label className="form-label">Total Copies</label>
              <input className="form-control" name="totalCopies" type="number" min="1" value={form.totalCopies} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Available Copies</label>
              <input className="form-control" name="availableCopies" type="number" min="0" value={form.availableCopies} onChange={handle} />
            </div>
            <div className="form-group col-2">
              <label className="form-label">Description</label>
              <textarea className="form-control" name="description" rows={3} value={form.description} onChange={handle} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleting} onClose={() => setDeleting(null)}
        onConfirm={doDelete}
        title="Delete Book"
        message="Are you sure you want to delete this book? This cannot be undone."
      />
    </div>
  );
}
