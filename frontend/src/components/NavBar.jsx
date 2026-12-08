import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');
  const initial = user?.name ? user.name.charAt(0) : 'U';

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? '/my-appointments' : '/'} className="brand-link">
          <span className="brand-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <span>MediSlot</span>
        </Link>
      </div>

      <div className="navbar-links">
        {!token ? (
          <Link to="/" className={isActive('/')}>
            Sign In
          </Link>
        ) : (
          <>
            {role !== 'doctor' && (
              <>
                <Link to="/book" className={isActive('/book')}>
                  Book Appointment
                </Link>
                <Link to="/my-appointments" className={isActive('/my-appointments')}>
                  My Appointments
                </Link>
              </>
            )}
            {role === 'doctor' && (
              <Link to="/doctor" className={isActive('/doctor')}>
                Doctor Panel
              </Link>
            )}
            <div className="nav-user-pill">
              <span className="nav-avatar">{initial}</span>
              <span>{user?.name}</span>
              <span className="nav-role-badge">{role}</span>
            </div>
            <button type="button" onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
