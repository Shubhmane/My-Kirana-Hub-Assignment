import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import API from '../../utils/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/dashboard')
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Platform overview and statistics</p>
        </div>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <p className="stat-label">Total Users</p>
            <p className="stat-value">{stats?.totalUsers ?? '—'}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Total Stores</p>
            <p className="stat-value">{stats?.totalStores ?? '—'}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Ratings Submitted</p>
            <p className="stat-value">{stats?.totalRatings ?? '—'}</p>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Quick Links</h2>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a href="/admin/users" className="btn btn-secondary">Manage Users</a>
          <a href="/admin/stores" className="btn btn-secondary">Manage Stores</a>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
