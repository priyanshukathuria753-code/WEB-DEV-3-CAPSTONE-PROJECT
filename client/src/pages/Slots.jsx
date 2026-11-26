import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { api, API_URL } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

// helper: Date -> value for <input type="datetime-local">
const toLocalInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function Slots() {
  const { lotId } = useParams();
  const { user } = useAuth();
  const [slots, setSlots] = useState([]);
  const [start, setStart] = useState(toLocalInput(new Date()));
  const [end, setEnd] = useState(toLocalInput(new Date(Date.now() + 2 * 3600000)));
  const [slotNumber, setSlotNumber] = useState('');
  const [message, setMessage] = useState('');

  const loadSlots = async () => {
    try {
      const q = `?start=${new Date(start).toISOString()}&end=${new Date(end).toISOString()}`;
      setSlots(await api(`/lots/${lotId}/slots${q}`));
    } catch (err) { setMessage(err.message); }
  };

  useEffect(() => { loadSlots(); }, [start, end]);

  // live updates: when the server emits "slotUpdated", reload the slots
  useEffect(() => {
    const socket = io(API_URL);
    socket.on('slotUpdated', () => loadSlots());
    return () => socket.disconnect();
  }, [start, end]);

  const book = async (slotId) => {
    try {
      await api('/reservations', {
        method: 'POST',
        body: { slotId, startTime: new Date(start).toISOString(), endTime: new Date(end).toISOString() }
      });
      setMessage('Slot booked successfully!');
      loadSlots();
    } catch (err) { setMessage(err.message); }
  };

  const addSlot = async (e) => {
    e.preventDefault();
    try {
      await api(`/lots/${lotId}/slots`, { method: 'POST', body: { slotNumber } });
      setSlotNumber('');
      loadSlots();
    } catch (err) { setMessage(err.message); }
  };

  return (
    <div>
      <h2>Slots</h2>
      <div className="card">
        <label>From</label>
        <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
        <label>To</label>
        <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
        <small>Green = free for this time, Red = already booked. {user.role === 'driver' ? 'Click a green slot to book.' : ''}</small>
      </div>
      {message && <p>{message}</p>}
      <div className="grid">
        {slots.map((s) => (
          <div key={s._id} className={'slot ' + (s.booked ? 'taken' : 'free')}
            onClick={() => !s.booked && user.role === 'driver' && book(s._id)}>
            {s.slotNumber}
          </div>
        ))}
      </div>

      {(user.role === 'manager' || user.role === 'admin') && (
        <form className="card" onSubmit={addSlot} style={{ marginTop: 20 }}>
          <h3>Add slot</h3>
          <input placeholder="Slot number e.g. B1" value={slotNumber} onChange={(e) => setSlotNumber(e.target.value)} required />
          <button className="btn">Add slot</button>
        </form>
      )}
    </div>
  );
}
