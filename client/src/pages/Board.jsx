import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function Board() {
  const { id } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [member, setMember] = useState({ email: '', role: 'viewer' });
  const [error, setError] = useState('');

  const load = () => api('/boards/' + id).then(setData).catch((err) => setError(err.message));
  useEffect(() => { load(); }, [id]);

  async function act(fn) {
    setError('');
    try {
      await fn();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!data) return error ? <p className="error">{error} <Link to="/">Back</Link></p> : <p className="muted">Loading...</p>;
  const { board, lists } = data;
  const canEdit = board.role !== 'viewer';
  const isOwner = board.role === 'owner';

  const drop = (listId, index) => {
    if (!dragId) return;
    const cardId = dragId;
    setDragId(null);
    act(() => api('/cards/' + cardId + '/move', { method: 'PUT', body: { listId, index } }));
  };
  const editCard = (card) => {
    const title = window.prompt('Card title', card.title);
    if (!title || !title.trim()) return;
    const description = window.prompt('Description', card.description);
    act(() => api('/cards/' + card._id, { method: 'PUT', body: { title, description: description ?? card.description } }));
  };
  const renameList = (list) => {
    const title = window.prompt('List title', list.title);
    if (title && title.trim()) act(() => api('/lists/' + list._id, { method: 'PUT', body: { title } }));
  };
  const deleteList = (list) => window.confirm('Delete "' + list.title + '" and its cards?') && act(() => api('/lists/' + list._id, { method: 'DELETE' }));
  const deleteBoard = () => window.confirm('Delete this whole board?') && act(async () => {
    await api('/boards/' + id, { method: 'DELETE' });
    nav('/');
  });

  return (
    <div>
      <div className="row">
        <h2 className="grow"><Link to="/">Boards</Link> / {board.name}</h2>
        <span className="badge">Your role: {board.role}</span>
        {isOwner && <button className="danger sm" onClick={deleteBoard}>Delete board</button>}
      </div>
      {error && <p className="error">{error}</p>}
      {!canEdit && <p className="muted">You can view this board but not change it.</p>}

      <div className="board">
        {lists.map((list) => (
          <div className="column" key={list._id} onDragOver={(e) => e.preventDefault()} onDrop={() => drop(list._id, list.cards.length)}>
            <h3>
              <span>{list.title} ({list.cards.length})</span>
              {canEdit && (
                <span>
                  <button className="secondary sm" onClick={() => renameList(list)}>Rename</button>{' '}
                  <button className="danger sm" onClick={() => deleteList(list)}>X</button>
                </span>
              )}
            </h3>
            {list.cards.map((card, index) => (
              <div
                className="kcard"
                key={card._id}
                draggable={canEdit}
                onDragStart={() => setDragId(card._id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.stopPropagation(); drop(list._id, index); }}
              >
                <strong>{card.title}</strong>
                {card.description && <small>{card.description}</small>}
                {canEdit && (
                  <div className="row">
                    <button className="secondary sm" onClick={() => editCard(card)}>Edit</button>
                    <button className="danger sm" onClick={() => act(() => api('/cards/' + card._id, { method: 'DELETE' }))}>Delete</button>
                  </div>
                )}
              </div>
            ))}
            {canEdit && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const form = e.target;
                const title = form.elements.cardTitle.value.trim();
                if (title) act(() => api('/lists/' + list._id + '/cards', { method: 'POST', body: { title } }));
                form.reset();
              }}>
                <input name="cardTitle" placeholder="+ Add a card" />
              </form>
            )}
          </div>
        ))}
        {canEdit && (
          <div className="column">
            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target;
              const title = form.elements.listTitle.value.trim();
              if (title) act(() => api('/boards/' + id + '/lists', { method: 'POST', body: { title } }));
              form.reset();
            }}>
              <input name="listTitle" placeholder="+ Add a list" />
            </form>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Members</h3>
        <ul>
          <li><span className="grow">{board.owner.name}</span><span className="badge">owner</span></li>
          {board.members.map((m) => (
            <li key={m.user._id}>
              <span className="grow">{m.user.name} <small>{m.user.email}</small></span>
              <span className="badge">{m.role}</span>
              {isOwner && <button className="danger sm" onClick={() => act(() => api('/boards/' + id + '/members/' + m.user._id, { method: 'DELETE' }))}>Remove</button>}
            </li>
          ))}
        </ul>
        {isOwner && (
          <form className="row wrap" onSubmit={(e) => {
            e.preventDefault();
            act(() => api('/boards/' + id + '/members', { method: 'POST', body: member })).then(() => setMember({ ...member, email: '' }));
          }}>
            <input required type="email" placeholder="Member email (must have an account)" value={member.email} onChange={(e) => setMember({ ...member, email: e.target.value })} />
            <select value={member.role} onChange={(e) => setMember({ ...member, role: e.target.value })}>
              <option value="viewer">Viewer (read only)</option>
              <option value="editor">Editor (can change cards)</option>
            </select>
            <button>Add member</button>
          </form>
        )}
      </div>
    </div>
  );
}
