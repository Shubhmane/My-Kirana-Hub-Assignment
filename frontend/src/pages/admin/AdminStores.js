import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../../components/common/Layout';
import Stars from '../../components/common/Stars';
import API from '../../utils/api';

const emptyForm = { name: '', email: '', address: '', owner_id: '' };

const validateStore = (form) => {
  const errors = {};
  if (form.name.length < 20 || form.name.length > 60)
    errors.name = 'Name must be 20–60 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errors.email = 'Enter a valid email.';
  if (form.address.length > 400)
    errors.address = 'Address max 400 characters.';
  return errors;
};

const AdminStores = () => {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sort, setSort] = useState({ sortBy: 'name', order: 'ASC' });
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [formMsg, setFormMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchStores = useCallback(() => {
    setLoading(true);
    API.get('/admin/stores', { params: { ...filters, ...sort } })
      .then(({ data }) => setStores(data.stores))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filters, sort]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  useEffect(() => {
    API.get('/admin/users', { params: { role: 'store_owner' } })
      .then(({ data }) => setOwners(data.users))
      .catch(console.error);
  }, []);

  const handleSort = (field) => {
    setSort((prev) => ({
      sortBy: field,
      order: prev.sortBy === field && prev.order === 'ASC' ? 'DESC' : 'ASC',
    }));
  };

  const sortIcon = (field) => {
    if (sort.sortBy !== field) return <span className="sort-icon">↕</span>;
    return <span className="sort-icon">{sort.order === 'ASC' ? '↑' : '↓'}</span>;
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (formErrors[e.target.name]) setFormErrors({ ...formErrors, [e.target.name]: '' });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validateStore(form);
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    setSubmitting(true);
    setFormMsg('');
    try {
      await API.post('/admin/stores', form);
      setFormMsg('success:Store created successfully.');
      setForm(emptyForm);
      fetchStores();
    } catch (err) {
      setFormMsg('error:' + (err.response?.data?.message || 'Failed to create store.'));
    } finally {
      setSubmitting(false);
    }
  };

  const [msgType, msgText] = formMsg ? formMsg.split(':') : ['', ''];

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Stores</h1>
          <p className="page-subtitle">View and manage registered stores</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowModal(true); setFormMsg(''); setForm(emptyForm); setFormErrors({}); }}>
          + Add Store
        </button>
      </div>

      <div className="filter-bar">
        {['name', 'email', 'address'].map((f) => (
          <input key={f} className="form-input" placeholder={`Filter by ${f}`}
            value={filters[f]} onChange={(e) => setFilters({ ...filters, [f]: e.target.value })} />
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="spinner" />
        ) : stores.length === 0 ? (
          <div className="empty-state"><p>No stores found.</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {[['name', 'Name'], ['email', 'Email'], ['address', 'Address']].map(([key, label]) => (
                    <th key={key} onClick={() => handleSort(key)}>{label}{sortIcon(key)}</th>
                  ))}
                  <th>Owner</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((s) => (
                  <tr key={s.id}>
                    <td className="td-name">{s.name}</td>
                    <td>{s.email}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.address}</td>
                    <td>{s.owner ? s.owner.name : <span className="text-muted">—</span>}</td>
                    <td>
                      {s.averageRating ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Stars rating={s.averageRating} />
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.averageRating}</span>
                        </span>
                      ) : <span className="text-muted" style={{ fontSize: 12 }}>No ratings</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Add New Store</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {msgText && <div className={`alert alert-${msgType}`}>{msgText}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Store Name</label>
                <input type="text" name="name" className="form-input" placeholder="Min 20, max 60 characters"
                  value={form.name} onChange={handleFormChange} required />
                {formErrors.name && <p className="form-error">{formErrors.name}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" name="email" className="form-input" placeholder="store@example.com"
                  value={form.email} onChange={handleFormChange} required />
                {formErrors.email && <p className="form-error">{formErrors.email}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <textarea name="address" className="form-input" rows={2} placeholder="Full store address"
                  value={form.address} onChange={handleFormChange} required style={{ resize: 'vertical' }} />
                {formErrors.address && <p className="form-error">{formErrors.address}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Assign Owner (optional)</label>
                <select name="owner_id" className="form-input" value={form.owner_id} onChange={handleFormChange}>
                  <option value="">No owner</option>
                  {owners.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default AdminStores;
