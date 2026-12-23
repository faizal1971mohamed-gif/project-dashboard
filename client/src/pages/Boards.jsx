import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Boards() {
  const [boards, setBoards] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const load = () => api('/boards').then(setBoards).catch((err) => setError(err.message));
  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/boards', { method: 'POST', body: { name } });
      setName('');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2>My Boards</h2>
      {error && <p className="error">{error}</p>}
      <form className="row" onSubmit={create}>
        <input required placeholder="New board name" value={name} onChange={(e) => setName(e.target.value)} />
        <button>Create board</button>
      </form>
      {boards.length === 0 && <p className="muted">No boards yet. Create your first board.</p>}
      <ul>
        {boards.map((b) => (
          <li key={b._id}>
            <Link className="grow" to={'/boards/' + b._id}>{b.name}</Link>
            <span className="badge">{b.role}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
