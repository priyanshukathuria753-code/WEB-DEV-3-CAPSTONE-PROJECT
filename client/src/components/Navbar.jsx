import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const canViewReports = user && (user.role === 'manager' || user.role === 'admin');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">P</span>
          <span>ParkEasy</span>
        </Link>

        <nav className="nav-links">
          {user ? (
            <>
              <NavLink
                to="/lots"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                Parking Lots
              </NavLink>

              <NavLink
                to="/my-bookings"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                My Bookings
              </NavLink>

              {canViewReports && (
                <NavLink
                  to="/reports"
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Reports
                </NavLink>
              )}

              <div className="nav-user">
                <span className="user-name">{user.name.split(' ')[0]}</span>
                <span className={`badge badge-${user.role}`}>{user.role}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-outline btn-sm"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                Login
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
