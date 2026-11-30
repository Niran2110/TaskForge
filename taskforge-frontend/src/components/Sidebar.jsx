import { NavLink } from 'react-router-dom';
import {
  FiBriefcase,
  FiCheckSquare,
  FiFolder,
  FiGrid,
  FiList,
} from 'react-icons/fi';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/organizations', label: 'Organizations', icon: FiBriefcase },
  { to: '/projects', label: 'Projects', icon: FiFolder },
  { to: '/tasks', label: 'Tasks', icon: FiList },
  { to: '/my-tasks', label: 'My Tasks', icon: FiCheckSquare },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-lg-none"
          style={{ zIndex: 1040 }}
          onClick={onClose}
        />
      )}

      <aside
        className={`tf-sidebar d-flex flex-column ${
          open ? 'position-fixed top-0 start-0 h-100' : 'd-none d-lg-flex'
        }`}
      >
        <div className="p-3 border-bottom" style={{ borderColor: 'var(--tf-border)' }}>
          <h5 className="mb-0 fw-bold text-white">TaskForge</h5>
          <small className="tf-muted">Multi-Tenant SaaS</small>
        </div>

        <nav className="nav flex-column p-2 gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `nav-link tf-nav-link d-flex align-items-center gap-2 ${
                  isActive ? 'active' : ''
                }`
              }
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}