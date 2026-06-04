import React, { useState } from 'react';
import Layout from '../components/common/Layout';
import API from '../utils/api';

const validatePassword = (pwd) => {
  if (pwd.length < 8 || pwd.length > 16) return 'Password must be 8–16 characters.';
  if (!/[A-Z]/.test(pwd)) return 'Must contain at least one uppercase letter.';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) return 'Must contain at least one special character.';
  return '';
};

const ChangePassword = () => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!form.currentPassword) newErrors.currentPassword = 'Current password is required.';
    const pwdError = validatePassword(form.newPassword);
    if (pwdError) newErrors.newPassword = pwdError;
    if (form.newPassword !== form.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await API.patch('/auth/update-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setMessage('success:Password updated successfully.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMessage('error:' + (err.response?.data?.message || 'Failed to update password.'));
    } finally {
      setLoading(false);
    }
  };

  const [msgType, msgText] = message ? message.split(':') : ['', ''];

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Change Password</h1>
          <p className="page-subtitle">Update your account password</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 460 }}>
        {msgText && (
          <div className={`alert alert-${msgType}`}>{msgText}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              type="password"
              name="currentPassword"
              className="form-input"
              value={form.currentPassword}
              onChange={handleChange}
              placeholder="Enter current password"
              required
            />
            {errors.currentPassword && <p className="form-error">{errors.currentPassword}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              name="newPassword"
              className="form-input"
              value={form.newPassword}
              onChange={handleChange}
              placeholder="8–16 chars, uppercase + special"
              required
            />
            {errors.newPassword && <p className="form-error">{errors.newPassword}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              className="form-input"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat new password"
              required
            />
            {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default ChangePassword;
