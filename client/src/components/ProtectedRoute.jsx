import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="card empty-state">
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="card empty-state">
        <h2>Access Denied</h2>
        <p style={{ margin: '8px 0 16px' }}>
          Your role (<strong>{user.role}</strong>) does not have permission to view this page.
        </p>
        <Link to="/lots" className="btn btn-primary">
          Back to Parking Lots
        </Link>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
