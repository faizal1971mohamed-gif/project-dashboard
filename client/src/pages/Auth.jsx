import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Auth({ mode }) {
  const { user, authenticate } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const register = mode === 'register';

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await authenticate(mode, form);
    } catch (err) {
      setError(err.message);
    }
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <form className="card stack" onSubmit={submit}>
      <h2>{register ? 'Create account' : 'Login'}</h2>
      {error && <p className="error">{error}</p>}
      {register && <input required placeholder="Name" value={form.name} onChange={set('name')} />}
      <input required type="email" placeholder="Email" value={form.email} onChange={set('email')} />
      <input required type="password" minLength={6} placeholder="Password (min 6 characters)" value={form.password} onChange={set('password')} />
      <button>{register ? 'Register' : 'Login'}</button>
      <p className="muted">
        {register ? 'Already have an account? ' : 'New here? '}
        <Link to={register ? '/login' : '/register'}>{register ? 'Login' : 'Register'}</Link>
      </p>
    </form>
  );
}
