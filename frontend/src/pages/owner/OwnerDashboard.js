import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import Stars from '../../components/common/Stars';
import API from '../../utils/api';

const OwnerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState({ sortBy: 'name', order: 'ASC' });

  useEffect(() => {
    API.get('/owner/dashboard')
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  const sortedRatings = data
    ? [...data.ratings].sort((a, b) => {
        const val = (r) => {
          if (sort.sortBy === 'name') return r.user?.name || '';
          if (sort.sortBy === 'email') return r.user?.email || '';
          if (sort.sortBy === 'rating') return r.rating;
          return '';
        };
        const cmp = typeof val(a) === 'string'
          ? val(a).localeCompare(val(b))
          : val(a) - val(b);
        return sort.order === 'ASC' ? cmp : -cmp;
      })
    : [];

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

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Store Dashboard</h1>
          <p className="page-subtitle">Overview of your store's performance</p>
        </div>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', maxWidth: 500 }}>
            <div className="stat-card">
              <p className="stat-label">Average Rating</p>
              <p className="stat-value">
                {data.store.averageRating !== null ? data.store.averageRating : '—'}
              </p>
              {data.store.averageRating && (
                <Stars rating={data.store.averageRating} size={16} />
              )}
            </div>
            <div className="stat-card">
              <p className="stat-label">Total Ratings</p>
              <p className="stat-value">{data.store.totalRatings}</p>
            </div>
          </div>

          <div className="card" style={{ marginTop: 4 }}>
            <div className="card-header">
              <h2 className="card-title">Store Info</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
              {[['Name', data.store.name], ['Email', data.store.email], ['Address', data.store.address]].map(([label, val]) => (
                <div key={label}>
                  <p className="form-label" style={{ marginBottom: 2 }}>{label}</p>
                  <p style={{ fontSize: 14 }}>{val}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-header">
              <h2 className="card-title">Ratings Received</h2>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{data.ratings.length} total</span>
            </div>

            {data.ratings.length === 0 ? (
              <div className="empty-state"><p>No ratings submitted yet.</p></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th onClick={() => handleSort('name')}>User Name{sortIcon('name')}</th>
                      <th onClick={() => handleSort('email')}>Email{sortIcon('email')}</th>
                      <th onClick={() => handleSort('rating')}>Rating{sortIcon('rating')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedRatings.map((r) => (
                      <tr key={r.id}>
                        <td className="td-name">{r.user?.name}</td>
                        <td>{r.user?.email}</td>
                        <td>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Stars rating={r.rating} />
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.rating}/5</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
};

export default OwnerDashboard;
