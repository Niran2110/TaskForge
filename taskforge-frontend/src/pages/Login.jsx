import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiCheckCircle } from 'react-icons/fi';
// import { useAuth } from '../context/AuthContext';
import { useAuth } from '../context/useAuth';
import { getApiErrorMessage } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password'));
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
            Bye Operation Chaos.
            <br />
            Hello TaskForge.
          </h1>
          <p className="tf-muted mb-4" style={{ maxWidth: '440px' }}>
            Manage organizations, projects, roles, and task workflows with isolated multi-tenant security.
          </p>

          <ul className="list-unstyled d-flex flex-column gap-2 small text-light">
            <li className="d-flex align-items-center gap-2">
              <FiCheckCircle className="text-primary" />
              <span>Multi-tenant organization &amp; role isolation (OWNER, ADMIN, MEMBER)</span>
            </li>
            <li className="d-flex align-items-center gap-2">
              <FiCheckCircle className="text-primary" />
              <span>Structured task workflows across TODO, IN_PROGRESS, IN_REVIEW &amp; DONE</span>
            </li>
            <li className="d-flex align-items-center gap-2">
              <FiCheckCircle className="text-primary" />
              <span>Dedicated My Tasks queue with filtering, sorting &amp; pagination</span>
            </li>
          </ul>
        </div>

        <div className="small tf-muted">JWT-secured workspace access</div>
      </div>

      <div className="col-lg-6 d-flex align-items-center justify-content-center p-4">
        <div className="tf-card w-100 p-4 p-sm-5" style={{ maxWidth: '440px' }}>
          <h3 className="fw-bold text-white mb-1">Sign in</h3>
          <p className="tf-muted small mb-4">Enter your credentials to continue</p>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="login-email" className="form-label small text-light">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                className="form-control tf-input"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="mb-4">
              <label htmlFor="login-password" className="form-label small text-light">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="form-control tf-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 fw-semibold"
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center tf-muted small mt-4 mb-0">
            Need an account?{' '}
            <Link to="/register" className="text-primary text-decoration-none fw-medium">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}