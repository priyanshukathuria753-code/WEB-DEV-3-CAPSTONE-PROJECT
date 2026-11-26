import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function MyBookings() {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try { setList(await api('/reservations/my')); } catch (err) { setError(err.message); }
  };
  useEffect(() => { load(); }, []);

  const action = async (id, type) => {
    try { await api(`/reservations/${id}/${type}`, { method: 'PATCH' }); load(); }
    catch (err) { setError(err.message); }
  };

  return (
    <div>
      <h2>My Bookings</h2>
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>Lot</th><th>Slot</th><th>From</th><th>To</th><th>Status</th><th>Fee</th><th></th></tr></thead>
        <tbody>
          {list.map((r) => (
            <tr key={r._id}>
              <td>{r.lot?.name}</td>
              <td>{r.slot?.slotNumber}</td>
              <td>{new Date(r.startTime).toLocaleString()}</td>
              <td>{new Date(r.endTime).toLocaleString()}</td>
              <td>{r.status}</td>
              <td>{r.status === 'completed' ? 'Rs. ' + r.fee : '-'}</td>
              <td>
                {r.status === 'booked' && (
                  <>
                    <button className="btn" onClick={() => action(r._id, 'exit')}>Exit & Pay</button>{' '}
                    <button className="btn" onClick={() => action(r._id, 'cancel')}>Cancel</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
