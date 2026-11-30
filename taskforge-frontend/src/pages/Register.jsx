import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
import { useAuth } from '../context/useAuth';
import { getApiErrorMessage } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8 || password.length > 72) {
      setError('Password must be between 8 and 72 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        displayName: displayName.trim(),
        email: email.trim(),
        password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="row g-0 tf-auth-split">
      <div className="col-lg-6 d-none d-lg-flex flex-column justify-content-between p-5 tf-auth-brand-panel">
        <div>
          <span className="badge bg-primary-subtle text-primary mb-3 px-3 py-2 rounded-pill">
            TaskForge SaaS
          </span>
          <h1 className="display-6 fw-bold text-white mb-3">
            Start shipping work without the clutter.
          </h1>
          <p className="tf-muted" style={{ maxWidth: '440px' }}>
            Create your account to launch organizations, invite members, track projects, and move tasks from TODO to DONE.
          </p>
        </div>

        <div className="small tf-muted">TaskForge Multi-Tenant Platform</div>
      </div>

      <div className="col-lg-6 d-flex align-items-center justify-content-center p-4">
        <div className="tf-card w-100 p-4 p-sm-5" style={{ maxWidth: '440px' }}>
          <h3 className="fw-bold text-white mb-1">Create Account</h3>
          <p className="tf-muted small mb-4">Set up your TaskForge profile</p>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="reg-name" className="form-label small text-light">
                Display Name
              </label>
              <input
                id="reg-name"
                type="text"
                className="form-control tf-input"
                maxLength={100}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="reg-email" className="form-label small text-light">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                className="form-control tf-input"
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="mb-4">
              <label htmlFor="reg-password" className="form-label small text-light">
                Password (8–72 characters)
              </label>
              <input
                id="reg-password"
                type="password"
                className="form-control tf-input"
                minLength={8}
                maxLength={72}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 fw-semibold"
              disabled={submitting}
            >
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center tf-muted small mt-4 mb-0">
            Already have an account?{' '}
            <Link to="/login" className="text-primary text-decoration-none fw-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}