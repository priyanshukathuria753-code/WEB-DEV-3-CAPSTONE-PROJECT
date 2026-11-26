import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { API_BASE, apiFetch } from '../utils/api';

const toLocalInputValue = (date) => {
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

const SlotsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [lot, setLot] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const [startInput, setStartInput] = useState(() =>
    toLocalInputValue(new Date())
  );
  const [endInput, setEndInput] = useState(() =>
    toLocalInputValue(new Date(Date.now() + 2 * 60 * 60 * 1000))
  );
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [newSlotNumber, setNewSlotNumber] = useState('');

  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [slotLoading, setSlotLoading] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [liveNotice, setLiveNotice] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isDriver = user.role === 'driver';
  const canAddSlots =
    user.role === 'admin' ||
    (user.role === 'manager' && lot?.manager?._id === user.id);

  const fetchSlots = useCallback(async () => {
    try {
      setError('');
      const startISO = new Date(startInput).toISOString();
      const endISO = new Date(endInput).toISOString();
      const data = await apiFetch(
        `/api/lots/${id}/slots?start=${encodeURIComponent(
          startISO
        )}&end=${encodeURIComponent(endISO)}`
      );
      setLot(data.lot);
      setSlots(data.slots);

      // Keep selected slot in sync if it got booked by someone else
      setSelectedSlot((prev) => {
        if (!prev) return null;
        const updated = data.slots.find((s) => s._id === prev._id);
        return updated && !updated.isBooked ? updated : null;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, startInput, endInput]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  // Real-time Socket.IO connection
  useEffect(() => {
    const socket = io(API_BASE, { transports: ['websocket', 'polling'] });

    socket.on('connect', () => {
      setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('slotUpdated', (payload) => {
      if (payload?.lotId === id) {
        setLiveNotice(`Live update: slot ${payload.action.replace('_', ' ')}`);
        fetchSlots();
        setTimeout(() => setLiveNotice(''), 3500);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [id, fetchSlots]);

  const handleWindowCheck = (e) => {
    e.preventDefault();
    fetchSlots();
  };

  const handleBookSlot = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return;

    setError('');
    setSuccessMsg('');
    setBookingLoading(true);

    try {
      await apiFetch('/api/reservations', {
        method: 'POST',
        body: JSON.stringify({
          slotId: selectedSlot._id,
          startTime: new Date(startInput).toISOString(),
          endTime: new Date(endInput).toISOString(),
          vehicleNumber,
        }),
      });
      setSuccessMsg(
        `Slot ${selectedSlot.slotNumber} reserved successfully! View it in My Bookings.`
      );
      setSelectedSlot(null);
      setVehicleNumber('');
      fetchSlots();
    } catch (err) {
      setError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSlotLoading(true);

    try {
      await apiFetch(`/api/lots/${id}/slots`, {
        method: 'POST',
        body: JSON.stringify({ slotNumber: newSlotNumber }),
      });
      setSuccessMsg(`Slot ${newSlotNumber.toUpperCase()} added!`);
      setNewSlotNumber('');
      fetchSlots();
    } catch (err) {
      setError(err.message);
    } finally {
      setSlotLoading(false);
    }
  };

  const freeCount = slots.filter((s) => !s.isBooked).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <Link
            to="/lots"
            style={{
              fontSize: '0.88rem',
              color: 'var(--primary)',
              fontWeight: 600,
            }}
          >
            &larr; Back to All Lots
          </Link>
          <h1 className="page-title" style={{ marginTop: '6px' }}>
            {lot ? lot.name : 'Parking Slots'}
          </h1>
          {lot && (
            <p className="page-subtitle">
              {lot.address} &bull; <strong>₹{lot.hourlyRate}/hr</strong> &bull;{' '}
              {freeCount} of {slots.length} slots free for this window
            </p>
          )}
        </div>

        <div className="live-pill">
          <span className="live-dot" />
          {socketConnected ? 'Live Updates Connected' : 'Connecting Live...'}
        </div>
      </div>

      {liveNotice && <div className="alert alert-info">{liveNotice}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && (
        <div className="alert alert-success">
          {successMsg}{' '}
          {isDriver && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginLeft: '10px' }}
              onClick={() => navigate('/my-bookings')}
            >
              Go to My Bookings
            </button>
          )}
        </div>
      )}

      {/* Time Window Filter */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '12px' }}>Select Parking Time Window</h3>
        <form onSubmit={handleWindowCheck}>
          <div className="form-row" style={{ alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="startWindow">
                Start Time
              </label>
              <input
                id="startWindow"
                type="datetime-local"
                className="form-control"
                value={startInput}
                onChange={(e) => setStartInput(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="endWindow">
                End Time
              </label>
              <input
                id="endWindow"
                type="datetime-local"
                className="form-control"
                value={endInput}
                onChange={(e) => setEndInput(e.target.value)}
                required
              />
            </div>

            <div>
              <button type="submit" className="btn btn-outline">
                Check Availability
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Visual Slot Grid */}
        <div className="card">
          <h3 style={{ marginBottom: '12px' }}>Live Slot Grid</h3>

          <div className="slot-legend">
            <div className="legend-item">
              <span
                className="legend-box"
                style={{
                  background: '#dcfce7',
                  border: '1px solid #86efac',
                }}
              />
              <span>Available</span>
            </div>
            <div className="legend-item">
              <span
                className="legend-box"
                style={{
                  background: '#fee2e2',
                  border: '1px solid #fca5a5',
                }}
              />
              <span>Booked</span>
            </div>
            {isDriver && (
              <div className="legend-item">
                <span
                  className="legend-box"
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #2563eb',
                  }}
                />
                <span>Selected</span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="empty-state">Loading slots...</div>
          ) : slots.length === 0 ? (
            <div className="empty-state">
              No slots configured in this parking lot yet.
            </div>
          ) : (
            <div className="slots-grid">
              {slots.map((slot) => {
                const isSelected = selectedSlot?._id === slot._id;
                const stateClass = slot.isBooked
                  ? 'booked'
                  : isSelected
                  ? 'selected'
                  : 'free';

                return (
                  <button
                    key={slot._id}
                    type="button"
                    disabled={slot.isBooked || !isDriver}
                    onClick={() => isDriver && setSelectedSlot(slot)}
                    className={`slot-tile ${stateClass}`}
                    title={
                      slot.isBooked
                        ? 'Already booked for this window'
                        : isDriver
                        ? 'Click to select slot'
                        : 'Available'
                    }
                  >
                    <span className="slot-code">{slot.slotNumber}</span>
                    <span className="slot-state">
                      {slot.isBooked
                        ? 'Booked'
                        : isSelected
                        ? 'Selected'
                        : 'Free'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Driver Booking Form or Manager Add Slot Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {isDriver && (
            <div className="card">
              <h3 style={{ marginBottom: '10px' }}>Reserve a Slot</h3>
              {!selectedSlot ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
                  Click any green <strong>Free</strong> slot on the left to
                  reserve it for your selected time window.
                </p>
              ) : (
                <form onSubmit={handleBookSlot}>
                  <div className="alert alert-info">
                    Selected Slot: <strong>{selectedSlot.slotNumber}</strong> &bull;
                    Rate: <strong>₹{lot?.hourlyRate}/hr</strong>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="vehicleNumber">
                      Vehicle Number (optional)
                    </label>
                    <input
                      id="vehicleNumber"
                      type="text"
                      className="form-control"
                      placeholder="e.g. DL-01-AB-1234"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                    />
                  </div>

                  <p
                    style={{
                      fontSize: '0.86rem',
                      color: 'var(--text-muted)',
                      marginBottom: '14px',
                    }}
                  >
                    Window: {new Date(startInput).toLocaleString()} &rarr;{' '}
                    {new Date(endInput).toLocaleString()}
                  </p>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={bookingLoading}
                    >
                      {bookingLoading ? 'Booking...' : 'Confirm Reservation'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setSelectedSlot(null)}
                    >
                      Clear
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {canAddSlots && (
            <div className="card">
              <h3 style={{ marginBottom: '10px' }}>Add Parking Slot</h3>
              <p
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.88rem',
                  marginBottom: '14px',
                }}
              >
                Add a new slot to this lot. Connected drivers will see it live.
              </p>

              <form onSubmit={handleAddSlot}>
                <div className="form-group">
                  <label className="form-label" htmlFor="slotNumber">
                    Slot Number
                  </label>
                  <input
                    id="slotNumber"
                    type="text"
                    className="form-control"
                    placeholder="e.g. A9"
                    value={newSlotNumber}
                    onChange={(e) => setNewSlotNumber(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={slotLoading}
                >
                  {slotLoading ? 'Adding...' : '+ Add Slot'}
                </button>
              </form>
            </div>
          )}

          {!isDriver && !canAddSlots && (
            <div className="card">
              <h3>Slot Viewing Mode</h3>
              <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>
                Only <strong>Driver</strong> accounts can place slot
                reservations, and only the lot&apos;s manager or admin can add
                new slots.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SlotsPage;
