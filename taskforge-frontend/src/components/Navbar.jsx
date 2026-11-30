import { FiLogOut, FiMenu, FiMoon, FiSun } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';

export default function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="navbar tf-navbar px-3 px-lg-4 sticky-top">
      <div className="d-flex align-items-center gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm d-lg-none"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          <FiMenu size={18} />
        </button>
        <span className="navbar-brand mb-0 fw-semibold">
          TaskForge Workspace
        </span>
      </div>

      <div className="d-flex align-items-center gap-2 gap-sm-3">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? <FiSun size={14} /> : <FiMoon size={14} />}
          <span className="d-none d-sm-inline">
            {theme === 'dark' ? 'Light' : 'Dark'}
          </span>
        </button>

        <div className="text-end d-none d-md-block">
          <div className="small fw-semibold">
            {user?.displayName || 'User'}
          </div>
          <div className="tf-muted" style={{ fontSize: '0.75rem' }}>
            {user?.email || ''}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1"
          onClick={handleLogout}
        >
          <FiLogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}