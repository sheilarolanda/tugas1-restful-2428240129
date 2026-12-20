import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function LoginPage() {
  const nim = import.meta.env.VITE_NIM || '2428240129';
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/recipes');
    } catch (err) {
      setError(err.response?.data?.error || 'Login gagal. Periksa email & password.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="nav-brand" style={{ marginBottom: '1.25rem', color: '#0f172a' }}>
          <div className="nav-logo">R</div>
          <span>DapurNusantara</span>
        </div>

        <h2>Masuk ke Akun</h2>
        <p className="sub">Kelola koleksi resep masakan Nusantara (NPM: {nim})</p>

        {error && (
          <div style={{ background: '#fee2e2', color: '#dc2626', padding: '0.65rem 0.9rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="admin@resep.com"
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn-amber" style={{ width: '100%', padding: '0.8rem', marginTop: '0.4rem' }}>
            Login Sekarang
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.86rem', color: '#64748b' }}>
          Belum punya akun?{' '}
          <Link to="/register" style={{ color: '#d97706', fontWeight: 700 }}>Daftar</Link>
          <br />
          <Link to="/recipes" style={{ display: 'inline-block', marginTop: '0.65rem', color: '#0f172a', fontWeight: 600 }}>
            ← Kembali ke Daftar Resep
          </Link>
        </div>
      </div>
    </div>
  );
}