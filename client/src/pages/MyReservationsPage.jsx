import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';

const MyReservationsPage = () => {
  const [reservations, setReservations] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/api/reservations/my');
      setReservations(data.reservations);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleExit = async (id) => {
    setError('');
    setMessage('');
    setActionId(id);

    try {
      const data = await apiFetch(`/api/reservations/${id}/exit`, {
        method: 'PATCH',
      });
      setMessage(
        `Exited slot successfully! Billed ${data.hoursBilled} hr(s) — Total Fee: ₹${data.fee}`
      );
      fetchReservations();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  };

  const handleCancel = async (id) => {
    setError('');
    setMessage('');
    setActionId(id);

    try {
      await apiFetch(`/api/reservations/${id}/cancel`, {
        method: 'PATCH',
      });
      setMessage('Reservation cancelled successfully.');
      fetchReservations();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  };

  const filtered =
    filter === 'all'
      ? reservations
      : reservations.filter((r) => r.status === filter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Bookings</h1>
          <p className="page-subtitle">
            Manage your active parking reservations, exit to calculate fees, or view past receipts.
          </p>
        </div>
        <Link to="/lots" className="btn btn-primary">
          + Book New Slot
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="filter-tabs">
        {['all', 'active', 'completed', 'cancelled'].map((status) => (
          <button
            key={status}
            type="button"
            className={`tab-btn ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card empty-state">Loading your bookings...</div>
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <p style={{ marginBottom: '12px' }}>
            No {filter === 'all' ? '' : filter} bookings found.
          </p>
          <Link to="/lots" className="btn btn-outline">
            Browse Parking Lots
          </Link>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((item) => (
            <div key={item._id} className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '10px',
                  marginBottom: '10px',
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.1rem' }}>
                    {item.lot?.name || 'Parking Lot'} &mdash; Slot{' '}
                    {item.slot?.slotNumber || 'N/A'}
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    {item.lot?.address}
                  </p>
                </div>
                <span className={`badge badge-${item.status}`}>
                  {item.status}
                </span>
              </div>

              <div
                style={{
                  fontSize: '0.9rem',
                  color: 'var(--text)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  marginBottom: '14px',
                }}
              >
                {item.vehicleNumber && (
                  <div>
                    <strong>Vehicle:</strong> {item.vehicleNumber}
                  </div>
                )}
                <div>
                  <strong>Start:</strong>{' '}
                  {new Date(item.startTime).toLocaleString()}
                </div>
                <div>
                  <strong>End:</strong> {new Date(item.endTime).toLocaleString()}
                </div>
                <div>
                  <strong>Rate:</strong> ₹{item.lot?.hourlyRate || 0}/hr
                </div>
                {item.status === 'completed' && (
                  <div>
                    <strong>Total Fee Paid:</strong>{' '}
                    <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                      ₹{item.fee}
                    </span>
                  </div>
                )}
              </div>

              {item.status === 'active' && (
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    disabled={actionId === item._id}
                    onClick={() => handleExit(item._id)}
                  >
                    {actionId === item._id ? 'Processing...' : 'Exit & Pay Fee'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={actionId === item._id}
                    onClick={() => handleCancel(item._id)}
                  >
                    Cancel Booking
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReservationsPage;
