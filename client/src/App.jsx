import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Lots from './pages/Lots.jsx';
import Slots from './pages/Slots.jsx';
import MyBookings from './pages/MyBookings.jsx';
import Dashboard from './pages/Dashboard.jsx';

export default function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      <nav>
        <b style={{ color: '#fff' }}>ParkEasy</b>
        {user && <Link to="/">Lots</Link>}
        {user?.role === 'driver' && <Link to="/my-bookings">My Bookings</Link>}
        {(user?.role === 'manager' || user?.role === 'admin') && <Link to="/dashboard">Dashboard</Link>}
        <span style={{ flex: 1 }} />
        {user ? (
          <>
            <span style={{ color: '#fff' }}>{user.name} ({user.role})</span>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
      <div className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<ProtectedRoute><Lots /></ProtectedRoute>} />
          <Route path="/lots/:lotId" element={<ProtectedRoute><Slots /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute roles={['driver']}><MyBookings /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute roles={['manager', 'admin']}><Dashboard /></ProtectedRoute>} />
        </Routes>
      </div>
    </>
  );
}
