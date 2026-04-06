import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="top-nav">
        <span className="brand">Finance Dashboard</span>
        {user ? (
          <nav className="nav-links">
            <NavLink
              to="/records"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Records
            </NavLink>
            {user.role === 'analyst' || user.role === 'admin' ? (
              <NavLink
                to="/dashboard"
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                Dashboard
              </NavLink>
            ) : null}
            {user.role === 'admin' ? (
              <NavLink
                to="/users"
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                Users
              </NavLink>
            ) : null}
            <span className="pill">{user.role}</span>
            <span className="muted">{user.name}</span>
            <button type="button" className="btn-ghost btn-sm" onClick={logout}>
              Log out
            </button>
          </nav>
        ) : null}
      </header>
      <Outlet />
    </div>
  );
}
