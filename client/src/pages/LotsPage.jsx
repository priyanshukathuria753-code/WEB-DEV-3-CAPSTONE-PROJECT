import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

const LotsPage = () => {
  const { user } = useAuth();
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Controlled form state for managers/admins to add a lot
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newLot, setNewLot] = useState({
    name: '',
    address: '',
    hourlyRate: '40',
    initialSlots: '6',
  });
  const [creating, setCreating] = useState(false);

  const canManageLots = user.role === 'manager' || user.role === 'admin';

  const fetchLots = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/api/lots');
      setLots(data.lots);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLots();
  }, []);

  const handleCreateLot = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setCreating(true);

    try {
      await apiFetch('/api/lots', {
        method: 'POST',
        body: JSON.stringify({
          name: newLot.name,
          address: newLot.address,
          hourlyRate: Number(newLot.hourlyRate),
          initialSlots: Number(newLot.initialSlots),
        }),
      });
      setNewLot({ name: '', address: '', hourlyRate: '40', initialSlots: '6' });
      setShowCreateForm(false);
      setSuccessMsg('Parking lot created successfully!');
      fetchLots();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Parking Lots</h1>
          <p className="page-subtitle">
            Select a parking lot to view live slot availability and make a reservation.
          </p>
        </div>

        {canManageLots && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowCreateForm((prev) => !prev)}
          >
            {showCreateForm ? 'Close Form' : '+ Add Parking Lot'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {canManageLots && showCreateForm && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '14px' }}>Create New Parking Lot</h3>
          <form onSubmit={handleCreateLot}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="lotName">
                  Lot Name
                </label>
                <input
                  id="lotName"
                  type="text"
                  className="form-control"
                  placeholder="e.g. City Mall Basement"
                  value={newLot.name}
                  onChange={(e) =>
                    setNewLot((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="lotAddress">
                  Address
                </label>
                <input
                  id="lotAddress"
                  type="text"
                  className="form-control"
                  placeholder="e.g. MG Road, Sector 21"
                  value={newLot.address}
                  onChange={(e) =>
                    setNewLot((prev) => ({ ...prev, address: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="hourlyRate">
                  Hourly Rate (₹)
                </label>
                <input
                  id="hourlyRate"
                  type="number"
                  min="1"
                  className="form-control"
                  value={newLot.hourlyRate}
                  onChange={(e) =>
                    setNewLot((prev) => ({
                      ...prev,
                      hourlyRate: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="initialSlots">
                  Initial Slots (Auto-create A1..An)
                </label>
                <input
                  id="initialSlots"
                  type="number"
                  min="0"
                  max="50"
                  className="form-control"
                  value={newLot.initialSlots}
                  onChange={(e) =>
                    setNewLot((prev) => ({
                      ...prev,
                      initialSlots: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-success"
              disabled={creating}
            >
              {creating ? 'Creating...' : 'Save Parking Lot'}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="card empty-state">Loading parking lots...</div>
      ) : lots.length === 0 ? (
        <div className="card empty-state">
          No parking lots available yet.
        </div>
      ) : (
        <div className="grid-3">
          {lots.map((lot) => (
            <div key={lot._id} className="card lot-card">
              <div>
                <h2 className="lot-title">{lot.name}</h2>
                <p className="lot-address">{lot.address}</p>

                <div className="lot-stats">
                  <span className="stat-pill">₹{lot.hourlyRate}/hr</span>
                  <span className="stat-pill">{lot.totalSlots} Total Slots</span>
                  <span className="stat-pill">
                    {lot.activeBookings} Active
                  </span>
                </div>

                {lot.manager && (
                  <p
                    style={{
                      marginTop: '12px',
                      fontSize: '0.82rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Manager: {lot.manager.name}
                  </p>
                )}
              </div>

              <Link
                to={`/lots/${lot._id}/slots`}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                View Live Slots
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LotsPage;
