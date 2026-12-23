import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Auth from './pages/Auth.jsx';
import Boards from './pages/Boards.jsx';
import Board from './pages/Board.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted">Loading...</p>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <nav>
        <strong><Link to="/" style={{ color: '#fff', margin: 0 }}>Project Dashboard</Link></strong>
        {user ? (
          <span>Hi, {user.name} <button className="secondary sm" onClick={logout}>Logout</button></span>
        ) : (
          <span><Link to="/login">Login</Link><Link to="/register">Register</Link></span>
        )}
      </nav>
      <main className="wide">
        <Routes>
          <Route path="/" element={<Protected><Boards /></Protected>} />
          <Route path="/boards/:id" element={<Protected><Board /></Protected>} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
