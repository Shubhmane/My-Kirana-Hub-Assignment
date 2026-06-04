import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const validate = (form) => {
  const errors = {};
  if (form.name.length < 20 || form.name.length > 60)
    errors.name = 'Name must be between 20 and 60 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errors.email = 'Enter a valid email address.';
  if (form.address.length > 400)
    errors.address = 'Address cannot exceed 400 characters.';
  if (form.password.length < 8 || form.password.length > 16)
    errors.password = 'Password must be 8–16 characters.';
  else if (!/[A-Z]/.test(form.password))
    errors.password = 'Password must contain at least one uppercase letter.';
  else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.password))
    errors.password = 'Password must contain at least one special character.';
  return errors;
};

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validate(form);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    setServerError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/user/stores');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h1>MyKiranaHub</h1>
          <p>Create your account</p>
        </div>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="name"
              className="form-input"
              placeholder="At least 20 characters"
              value={form.name}
              onChange={handleChange}
              required
            />
            {errors.name && <p className="form-error">{errors.name}</p>}
            <p className="form-hint">{form.name.length}/60 characters</p>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-input"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Address</label>
            <textarea
              name="address"
              className="form-input"
              placeholder="Your full address"
              value={form.address}
              onChange={handleChange}
              rows={3}
              required
              style={{ resize: 'vertical' }}
            />
            {errors.address && <p className="form-error">{errors.address}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-input"
              placeholder="8–16 chars, uppercase + special"
              value={form.password}
              onChange={handleChange}
              required
            />
            {errors.password && <p className="form-error">{errors.password}</p>}
            <p className="form-hint">8–16 characters, at least one uppercase and one special character.</p>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
