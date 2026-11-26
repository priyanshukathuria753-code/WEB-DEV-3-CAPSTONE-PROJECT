import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div>
      <section className="hero">
        <h1>Smart Parking Slot Booking, Updated Live.</h1>
        <p>
          Find nearby parking lots, check real-time slot availability for your
          exact time window, reserve in seconds, and pay automatically on exit.
        </p>
        <div className="hero-actions">
          {user ? (
            <>
              <Link to="/lots" className="btn btn-hero-light">
                Browse Parking Lots
              </Link>
              <Link to="/my-bookings" className="btn btn-hero-ghost">
                My Bookings
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-hero-light">
                Login to Book
              </Link>
              <Link to="/register" className="btn btn-hero-ghost">
                Create Account
              </Link>
            </>
          )}
        </div>
      </section>

      <div className="grid-3">
        <div className="card">
          <h3 style={{ marginBottom: '8px' }}>1. Live Slot Availability</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.93rem' }}>
            Powered by Socket.IO so whenever a driver books, cancels, or exits
            a slot, every connected screen updates automatically without
            refreshing.
          </p>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '8px' }}>2. Overlap-Free Booking</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.93rem' }}>
            Pick a custom start and end time window. Our backend validates time
            intervals in MongoDB so two drivers can never double-book the same
            slot.
          </p>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '8px' }}>3. Role-Based Control</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.93rem' }}>
            Drivers book &amp; exit with instant hourly fee calculation, while
            Lot Managers and Admins manage lots, slots, and aggregation reports.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
