import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';

const emptyDetail = { userId: '', phone: '', department: '', designation: '', salary: '', address: '' };

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [details, setDetails] = useState([]);
  const [emp, setEmp] = useState({ name: '', email: '', password: '' });
  const [det, setDet] = useState(emptyDetail);
  const [msg, setMsg] = useState('');
  const [editing, setEditing] = useState(null);
const [editForm, setEditForm] = useState({});

  const load = async () => {
    const [u, d] = await Promise.all([api.get('/users'), api.get('/details')]);
    setEmployees(u.data); setDetails(d.data);
  };
  useEffect(() => { load(); }, []);

  const addEmployee = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', emp);
      setEmp({ name: '', email: '', password: '' }); setMsg('Employee created'); load();
    } catch (err) { setMsg(errMsg(err)); }
  };

  const addDetails = async (e) => {
    e.preventDefault();
    try {
      await api.post('/details', det);
      setDet(emptyDetail); setMsg('Details added'); load();
    } catch (err) { setMsg(errMsg(err)); }
  };
  const startEdit = (d) => { setEditing(d._id); setEditForm(d); };

const saveEdit = async () => {
  try {
    await api.put(`/details/${editing}`, editForm);
    setEditing(null); setMsg('Details updated'); load();
  } catch (err) { setMsg(errMsg(err)); }
};

const removeDetail = async (id) => {
  if (!confirm('Delete these details?')) return;
  try {
    await api.delete(`/details/${id}`);
    setMsg('Details deleted'); load();
  } catch (err) { setMsg(errMsg(err)); }
};
  const withoutDetails = employees.filter((e) => !details.some((d) => d.user?._id === e._id));

  return (
    <div className="container">
      <header><h2>Super Admin — {user.name}</h2><button onClick={logout}>Logout</button></header>
      {msg && <p className="info">{msg}</p>}

      <div className="grid">
        <form className="card" onSubmit={addEmployee}>
          <h3>Add Employee (login)</h3>
          <input placeholder="Name" required value={emp.name} onChange={(e) => setEmp({ ...emp, name: e.target.value })} />
          <input type="email" placeholder="Gmail" required value={emp.email} onChange={(e) => setEmp({ ...emp, email: e.target.value })} />
          <input type="password" placeholder="Password (min 6)" minLength={6} required value={emp.password} onChange={(e) => setEmp({ ...emp, password: e.target.value })} />
          <button>Create Employee</button>
        </form>

        <form className="card" onSubmit={addDetails}>
          <h3>Add Employee Details</h3>
          <select required value={det.userId} onChange={(e) => setDet({ ...det, userId: e.target.value })}>
            <option value="">Select employee</option>
            {withoutDetails.map((e) => <option key={e._id} value={e._id}>{e.name} ({e.email})</option>)}
          </select>
          {['phone', 'department', 'designation', 'salary', 'address'].map((f) => (
            <input key={f} placeholder={f} type={f === 'salary' ? 'number' : 'text'} value={det[f]}
              onChange={(e) => setDet({ ...det, [f]: e.target.value })} />
          ))}
          <button>Add Details</button>
        </form>
      </div>

      <div className="card">
        <h3>All Employee Details</h3>
  <table>
  <thead>
    <tr>
      <th>Name</th><th>Email</th><th>Phone</th><th>Dept</th>
      <th>Designation</th><th>Salary</th><th>Address</th><th>Actions</th>
    </tr>
  </thead>
  <tbody>
    {details.map((d) => (
      <tr key={d._id}>
        <td>{d.user?.name}</td>
        <td>{d.user?.email}</td>
        {editing === d._id ? (
          <>
            {['phone', 'department', 'designation', 'salary', 'address'].map((f) => (
              <td key={f}>
                <input
                  type={f === 'salary' ? 'number' : 'text'}
                  value={editForm[f] ?? ''}
                  onChange={(e) => setEditForm({ ...editForm, [f]: e.target.value })}
                />
              </td>
            ))}
            <td>
              <button onClick={saveEdit}>Save</button>{' '}
              <button onClick={() => setEditing(null)}>Cancel</button>
            </td>
          </>
        ) : (
          <>
            <td>{d.phone}</td><td>{d.department}</td><td>{d.designation}</td>
            <td>{d.salary}</td><td>{d.address}</td>
            <td>
              <button onClick={() => startEdit(d)}>Edit</button>{' '}
              <button className="danger" onClick={() => removeDetail(d._id)}>Delete</button>
            </td>
          </>
        )}
      </tr>
    ))}
    {!details.length && <tr><td colSpan="8">No details yet</td></tr>}
  </tbody>
</table>
      </div>
    </div>
  );
}
