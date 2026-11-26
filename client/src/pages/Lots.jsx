import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Lots() {
  const { user } = useAuth();
  const [lots, setLots] = useState([]);
  const [form, setForm] = useState({ name: '', address: '', hourlyRate: '' });
  const [error, setError] = useState('');

  const loadLots = async () => {
    try { setLots(await api('/lots')); } catch (err) { setError(err.message); }
  };
  useEffect(() => { loadLots(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addLot = async (e) => {
    e.preventDefault();
    try {
      await api('/lots', { method: 'POST', body: { ...form, hourlyRate: Number(form.hourlyRate) } });
      setForm({ name: '', address: '', hourlyRate: '' });
      loadLots();
    } catch (err) { setError(err.message); }
  };

  return (
    <div>
      <h2>Parking Lots</h2>
      {error && <p className="error">{error}</p>}
      {lots.map((lot) => (
        <div className="card" key={lot._id}>
          <b>{lot.name}</b> - {lot.address} - Rs. {lot.hourlyRate}/hour <br />
          <Link to={`/lots/${lot._id}`}>View slots</Link>
        </div>
      ))}

      {(user.role === 'manager' || user.role === 'admin') && (
        <form className="card" onSubmit={addLot}>
          <h3>Add new lot</h3>
          <input name="name" placeholder="Lot name" value={form.name} onChange={handleChange} required />
          <input name="address" placeholder="Address" value={form.address} onChange={handleChange} required />
          <input name="hourlyRate" type="number" placeholder="Hourly rate" value={form.hourlyRate} onChange={handleChange} required />
          <button className="btn">Add lot</button>
        </form>
      )}
    </div>
  );
}
