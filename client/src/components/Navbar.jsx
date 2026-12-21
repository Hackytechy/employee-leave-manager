import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './Illustrations';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) => `navbar-link${isActive ? ' active' : ''}`;

  return (
    <nav className="navbar glass">
      <span className="navbar-brand">🌤️ Leave Manager</span>

      <div className="navbar-links">
        <NavLink to="/dashboard" className={linkClass}>
          My Leave
        </NavLink>
        {(user.role === 'manager' || user.role === 'admin') && (
          <NavLink to="/manager" className={linkClass}>
            Team
          </NavLink>
        )}
        {user.role === 'admin' && (
          <NavLink to="/admin" className={linkClass}>
            Users
          </NavLink>
        )}
      </div>

      <div className="navbar-user">
        <Avatar name={user.name} size={30} />
        <div className="navbar-user-info">
          <span className="navbar-user-name">{user.name}</span>
          <span className="navbar-user-role">{user.role}</span>
        </div>
        <button className="btn btn-glass btn-sm" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
