import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function RegisterPage() {
  const nim = import.meta.env.VITE_NIM || '2428240129';
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    alamat: {
      kota: '',
      provinsi: '',
      kodePos: '',
    },
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAlamatChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      alamat: {
        ...prev.alamat,
        [name]: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.post('/auth/register', formData);
      setSuccess('Registrasi berhasil! Mengalihkan ke halaman Login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Registrasi gagal. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-box" style={{ maxWidth: '460px' }}>
        <div className="nav-brand" style={{ marginBottom: '1.25rem', color: '#0f172a' }}>
          <div className="nav-logo">R</div>
          <span>DapurNusantara</span>
        </div>

        <h2>Daftar Akun Baru</h2>
        <p className="sub">Buat akun untuk mengelola resep masakan Nusantara (NPM: {nim})</p>

        {error && (
          <div style={{ background: '#fee2e2', color: '#dc2626', padding: '0.65rem 0.9rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {error}
          </div>
        )}
        {success && (
          <div style={{ background: '#dcfce7', color: '#15803d', padding: '0.65rem 0.9rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Nama Lengkap</label>
            <input
              type="text"
              name="nama"
              value={formData.nama}
              onChange={handleChange}
              required
              placeholder="Sheila Aqrianggita"
            />
          </div>

          <div className="field">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="sheila@email.com"
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="••••••••"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="field">
              <label>Kota</label>
              <input
                type="text"
                name="kota"
                value={formData.alamat.kota}
                onChange={handleAlamatChange}
                placeholder="Palembang"
              />
            </div>
            <div className="field">
              <label>Kode Pos</label>
              <input
                type="text"
                name="kodePos"
                value={formData.alamat.kodePos}
                onChange={handleAlamatChange}
                placeholder="30141"
              />
            </div>
          </div>

          <div className="field">
            <label>Provinsi</label>
            <input
              type="text"
              name="provinsi"
              value={formData.alamat.provinsi}
              onChange={handleAlamatChange}
              placeholder="Sumatera Selatan"
            />
          </div>

          <button
            type="submit"
            className="btn-amber"
            disabled={loading}
            style={{ width: '100%', padding: '0.8rem', marginTop: '0.4rem' }}
          >
            {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.86rem', color: '#64748b' }}>
          Sudah punya akun?{' '}
          <Link to="/login" style={{ color: '#d97706', fontWeight: 700 }}>Login di sini</Link>
        </div>
      </div>
    </div>
  );
}