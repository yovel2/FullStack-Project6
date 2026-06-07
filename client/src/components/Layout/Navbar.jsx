/* ============================================================
   src/components/Layout/Navbar.jsx
   Top navigation bar shown on all protected pages.
   ============================================================ */

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { currentUser, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">⚡</span>
        <span className="navbar-title">ReactApp</span>
      </div>

      <div className="navbar-links">
        <NavLink to="/home" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          🏠 Home
        </NavLink>
        <NavLink to="/info" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          👤 Info
        </NavLink>
        <NavLink to="/todos" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          ✅ Todos
        </NavLink>
        <NavLink to="/posts" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          📝 Posts
        </NavLink>
        <NavLink
          to={`/users/${currentUser?.id}/albums`}
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          🖼️ Albums
        </NavLink>
      </div>

      <div className="navbar-user">
        <span className="navbar-username">{currentUser?.name?.split(' ')[0]}</span>
        <button className="btn btn-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
