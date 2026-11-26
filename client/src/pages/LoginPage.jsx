import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/lots');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail) => {
    setError('');
    setSubmitting(true);
    setEmail(demoEmail);
    setPassword('123456');

    try {
      await login(demoEmail, '123456');
      navigate('/lots');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card">
        <h1 className="page-title" style={{ marginBottom: '6px' }}>
          Welcome Back
        </h1>
        <p className="page-subtitle" style={{ marginBottom: '20px' }}>
          Sign in to reserve parking slots or manage lots.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="driver@park.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="demo-box">
          <p>Quick Demo Login (password: 123456):</p>
          <div className="demo-buttons">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={submitting}
              onClick={() => handleDemoLogin('driver@park.com')}
            >
              Driver
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={submitting}
              onClick={() => handleDemoLogin('manager@park.com')}
            >
              Lot Manager
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={submitting}
              onClick={() => handleDemoLogin('admin@park.com')}
            >
              Admin
            </button>
          </div>
        </div>

        <p
          style={{
            marginTop: '18px',
            fontSize: '0.9rem',
            color: 'var(--text-muted)',
            textAlign: 'center',
          }}
        >
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            style={{ color: 'var(--primary)', fontWeight: 600 }}
          >
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
