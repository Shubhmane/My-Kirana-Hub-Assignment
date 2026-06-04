import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../../components/common/Layout';
import Stars from '../../components/common/Stars';
import RatingInput from '../../components/common/RatingInput';
import API from '../../utils/api';

const UserStores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ sortBy: 'name', order: 'ASC' });
  const [ratingModal, setRatingModal] = useState(null); // { store, mode: 'submit'|'update' }
  const [selectedRating, setSelectedRating] = useState(0);
  const [ratingMsg, setRatingMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchStores = useCallback(() => {
    setLoading(true);
    API.get('/stores', { params: { ...filters, ...sort } })
      .then(({ data }) => setStores(data.stores))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filters, sort]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const openRatingModal = (store, mode) => {
    setRatingModal({ store, mode });
    setSelectedRating(mode === 'update' ? store.userRating.rating : 0);
    setRatingMsg('');
  };

  const handleRatingSubmit = async () => {
    if (!selectedRating) { setRatingMsg('error:Please select a rating.'); return; }
    setSubmitting(true);
    setRatingMsg('');
    try {
      const { store, mode } = ratingModal;
      if (mode === 'submit') {
        await API.post(`/stores/${store.id}/ratings`, { rating: selectedRating });
      } else {
        await API.patch(`/stores/${store.id}/ratings`, { rating: selectedRating });
      }
      setRatingMsg('success:Rating saved successfully!');
      fetchStores();
      setTimeout(() => setRatingModal(null), 1000);
    } catch (err) {
      setRatingMsg('error:' + (err.response?.data?.message || 'Failed to save rating.'));
    } finally {
      setSubmitting(false);
    }
  };

  const [msgType, msgText] = ratingMsg ? ratingMsg.split(':') : ['', ''];

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Stores</h1>
          <p className="page-subtitle">Find stores and submit your ratings</p>
        </div>
      </div>

      <div className="filter-bar">
        <input className="form-input" placeholder="Search by name"
          value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <input className="form-input" placeholder="Search by address"
          value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
        <select className="form-input" style={{ maxWidth: 160 }}
          value={sort.sortBy} onChange={(e) => setSort({ ...sort, sortBy: e.target.value })}>
          <option value="name">Sort by Name</option>
          <option value="address">Sort by Address</option>
        </select>
        <button className="btn btn-secondary btn-sm"
          onClick={() => setSort({ ...sort, order: sort.order === 'ASC' ? 'DESC' : 'ASC' })}>
          {sort.order === 'ASC' ? '↑ ASC' : '↓ DESC'}
        </button>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : stores.length === 0 ? (
        <div className="empty-state"><p>No stores found matching your search.</p></div>
      ) : (
        <div className="stores-grid">
          {stores.map((store) => (
            <div key={store.id} className="store-card">
              <p className="store-name">{store.name}</p>
              <p className="store-address">{store.address}</p>

              <div className="store-meta">
                <div className="store-rating-info">
                  <span className="store-rating-label">Overall Rating</span>
                  {store.averageRating ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Stars rating={store.averageRating} />
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{store.averageRating}</span>
                    </span>
                  ) : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>No ratings yet</span>}
                </div>

                <div className="store-rating-info">
                  <span className="store-rating-label">Your Rating</span>
                  {store.userRating ? (
                    <Stars rating={store.userRating.rating} />
                  ) : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Not rated</span>}
                </div>
              </div>

              <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
                {!store.userRating ? (
                  <button className="btn btn-primary btn-sm" onClick={() => openRatingModal(store, 'submit')}>
                    Submit Rating
                  </button>
                ) : (
                  <button className="btn btn-secondary btn-sm" onClick={() => openRatingModal(store, 'update')}>
                    Modify Rating
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {ratingModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setRatingModal(null); }}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">
                {ratingModal.mode === 'submit' ? 'Rate' : 'Update Rating for'} {ratingModal.store.name}
              </h3>
              <button className="modal-close" onClick={() => setRatingModal(null)}>×</button>
            </div>

            {msgText && <div className={`alert alert-${msgType}`}>{msgText}</div>}

            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
              Select a rating from 1 to 5 stars for this store.
            </p>

            <div style={{ marginBottom: 20 }}>
              <label className="form-label">Your Rating</label>
              <RatingInput value={selectedRating} onChange={setSelectedRating} />
              {selectedRating > 0 && (
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                  You selected: {selectedRating} star{selectedRating > 1 ? 's' : ''}
                </p>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setRatingModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleRatingSubmit} disabled={submitting || !selectedRating}>
                {submitting ? 'Saving...' : ratingModal.mode === 'submit' ? 'Submit' : 'Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default UserStores;
