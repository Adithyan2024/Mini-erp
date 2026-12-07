import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';

const fields = ['phone', 'department', 'designation', 'salary', 'address'];

export default function EmployeeDashboard() {
  const { user, logout } = useAuth();
  const [details, setDetails] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');

  const load = async () => setDetails((await api.get('/details')).data);
  useEffect(() => { load(); }, []);

  const startEdit = (d) => { setEditing(d._id); setForm(d); };

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/details/${editing}`, form);
      setEditing(null); setMsg('Updated'); load();
    } catch (err) { setMsg(errMsg(err)); }
  };

  const remove = async (id) => {
    if (!confirm('Delete these details?')) return;
    try { await api.delete(`/details/${id}`); setMsg('Deleted'); load(); }
    catch (err) { setMsg(errMsg(err)); }
  };

  return (
    <div className="container">
      <header><h2>Welcome, {user.name}</h2><button onClick={logout}>Logout</button></header>
      {msg && <p className="info">{msg}</p>}

      {!details.length && <div className="card">No details available. Contact your admin.</div>}

      {details.map((d) => (
        <div className="card" key={d._id}>
          {editing === d._id ? (
            <form onSubmit={save}>
              {fields.map((f) => (
                <label key={f}>{f}
                  <input type={f === 'salary' ? 'number' : 'text'} value={form[f] ?? ''}
                    onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
                </label>
              ))}
              <button>Save</button> <button type="button" onClick={() => setEditing(null)}>Cancel</button>
            </form>
          ) : (
            <>
              {fields.map((f) => <p key={f}><b>{f}:</b> {d[f]}</p>)}
              <button onClick={() => startEdit(d)}>Edit</button>{' '}
              <button className="danger" onClick={() => remove(d._id)}>Delete</button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
