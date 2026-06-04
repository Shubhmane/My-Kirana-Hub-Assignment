import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';

const ROLES = ['', 'user', 'admin', 'store_owner'];

const validateUser = (form) => {
  const errors = {};
  if (form.name.length < 20 || form.name.length > 60)
    errors.name = 'Name must be 20–60 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errors.email = 'Enter a valid email.';
  if (form.address.length > 400)
    errors.address = 'Address max 400 characters.';
  if (form.password.length < 8 || form.password.length > 16)
    errors.password = 'Password must be 8–16 characters.';
  else if (!/[A-Z]/.test(form.password))
    errors.password = 'Needs at least one uppercase letter.';
  else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.password))
    errors.password = 'Needs at least one special character.';
  return errors;
};

const emptyForm = { name: '', email: '', password: '', address: '', role: 'user' };

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState({ sortBy: 'name', order: 'ASC' });
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [formMsg, setFormMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = useCallback(() => {
    setLoading(true);
    const params = { ...filters, ...sort };
    API.get('/admin/users', { params })
      .then(({ data }) => setUsers(data.users))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filters, sort]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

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

  const openDetail = async (id) => {
    setShowDetail(id);
    setDetailData(null);
    try {
      const { data } = await API.get(`/admin/users/${id}`);
      setDetailData(data);
    } catch (e) { console.error(e); }
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (formErrors[e.target.name]) setFormErrors({ ...formErrors, [e.target.name]: '' });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validateUser(form);
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    setSubmitting(true);
    setFormMsg('');
    try {
      await API.post('/admin/users', form);
      setFormMsg('success:User created successfully.');
      setForm(emptyForm);
      fetchUsers();
    } catch (err) {
      setFormMsg('error:' + (err.response?.data?.message || 'Failed to create user.'));
    } finally {
      setSubmitting(false);
    }
  };

  const [msgType, msgText] = formMsg ? formMsg.split(':') : ['', ''];

  const roleBadge = (role) => <span className={`badge badge-${role}`}>{role.replace('_', ' ')}</span>;

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Manage platform users</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowModal(true); setFormMsg(''); setForm(emptyForm); setFormErrors({}); }}>
          + Add User
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        {['name', 'email', 'address'].map((f) => (
          <input
            key={f}
            className="form-input"
            placeholder={`Filter by ${f}`}
            value={filters[f]}
            onChange={(e) => setFilters({ ...filters, [f]: e.target.value })}
          />
        ))}
        <select
          className="form-input"
          style={{ maxWidth: 150 }}
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
        >
          <option value="">All Roles</option>
          {ROLES.filter(Boolean).map((r) => (
            <option key={r} value={r}>{r.replace('_', ' ')}</option>
          ))}
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="spinner" />
        ) : users.length === 0 ? (
          <div className="empty-state"><p>No users found.</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {[['name', 'Name'], ['email', 'Email'], ['address', 'Address'], ['role', 'Role']].map(([key, label]) => (
                    <th key={key} onClick={() => handleSort(key)}>{label}{sortIcon(key)}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="td-name">{u.name}</td>
                    <td>{u.email}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.address}</td>
                    <td>{roleBadge(u.role)}</td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => openDetail(u.id)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create User Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Add New User</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {msgText && <div className={`alert alert-${msgType}`}>{msgText}</div>}
            <form onSubmit={handleCreate}>
              {[
                { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Min 20, max 60 characters' },
                { name: 'email', label: 'Email', type: 'email', placeholder: 'user@example.com' },
                { name: 'password', label: 'Password', type: 'password', placeholder: '8–16 chars, uppercase + special' },
              ].map(({ name, label, type, placeholder }) => (
                <div className="form-group" key={name}>
                  <label className="form-label">{label}</label>
                  <input type={type} name={name} className="form-input" placeholder={placeholder}
                    value={form[name]} onChange={handleFormChange} required />
                  {formErrors[name] && <p className="form-error">{formErrors[name]}</p>}
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Address</label>
                <textarea name="address" className="form-input" rows={2} placeholder="Full address"
                  value={form.address} onChange={handleFormChange} required style={{ resize: 'vertical' }} />
                {formErrors.address && <p className="form-error">{formErrors.address}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select name="role" className="form-input" value={form.role} onChange={handleFormChange}>
                  <option value="user">Normal User</option>
                  <option value="admin">Administrator</option>
                  <option value="store_owner">Store Owner</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Detail Modal */}
      {showDetail && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowDetail(null); }}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">User Details</h3>
              <button className="modal-close" onClick={() => setShowDetail(null)}>×</button>
            </div>
            {!detailData ? (
              <div className="spinner" />
            ) : (
              <div>
                {[
                  ['Name', detailData.user.name],
                  ['Email', detailData.user.email],
                  ['Address', detailData.user.address],
                  ['Role', detailData.user.role],
                ].map(([label, value]) => (
                  <div key={label} style={{ marginBottom: 14 }}>
                    <p className="form-label" style={{ marginBottom: 2 }}>{label}</p>
                    <p style={{ fontSize: 14 }}>{value}</p>
                  </div>
                ))}
                {detailData.user.role === 'store_owner' && (
                  <div style={{ marginTop: 16, padding: '14px 16px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius)' }}>
                    <p className="form-label">Store Average Rating</p>
                    <p style={{ fontSize: 22, fontWeight: 700, color: 'var(--star-filled)', fontFamily: 'Syne, sans-serif', marginTop: 4 }}>
                      {detailData.averageRating !== null ? `${detailData.averageRating} / 5` : 'No ratings yet'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default AdminUsers;
