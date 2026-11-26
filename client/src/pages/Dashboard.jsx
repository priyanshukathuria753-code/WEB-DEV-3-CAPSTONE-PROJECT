import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Dashboard() {
  const [revenue, setRevenue] = useState([]);
  const [occupancy, setOccupancy] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/reports/revenue').then(setRevenue).catch((e) => setError(e.message));
    api('/reports/occupancy').then(setOccupancy).catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <h2>Reports</h2>
      {error && <p className="error">{error}</p>}
      <h3>Revenue per lot</h3>
      <table>
        <thead><tr><th>Lot</th><th>Bookings</th><th>Total revenue</th></tr></thead>
        <tbody>{revenue.map((r) => <tr key={r.lotName}><td>{r.lotName}</td><td>{r.bookings}</td><td>Rs. {r.totalRevenue}</td></tr>)}</tbody>
      </table>
      <h3>Occupied slots right now</h3>
      <table>
        <thead><tr><th>Lot</th><th>Occupied slots</th></tr></thead>
        <tbody>{occupancy.map((o) => <tr key={o.lotName}><td>{o.lotName}</td><td>{o.occupiedSlots}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
