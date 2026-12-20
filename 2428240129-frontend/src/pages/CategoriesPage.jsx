import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const nim = import.meta.env.VITE_NIM || '2428240129';
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    api.get('/kategori')
      .then((res) => setCategories(res.data.data || res.data || []))
      .catch((err) => setError('Gagal memuat data kategori: ' + err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div>
      {/* Navbar Atas */}
      <nav className="topnav">
        <Link to="/" className="nav-brand">
          <div className="nav-logo">R</div>
          <span>DapurNusantara</span>
        </Link>

        <div className="nav-links">
          <Link to="/" className="nav-link">Beranda</Link>
          <Link to="/recipes" className="nav-link">Resep</Link>
          <Link to="/categories" className="nav-link active">Kategori</Link>
        </div>

        <div className="nav-actions">
          <Link to="/recipes/add" className="btn-amber">+ Tambah Resep</Link>
          {user ? (
            <button onClick={handleLogout} className="btn-outline-light">
              Logout ({user.role})
            </button>
          ) : (
            <Link to="/login" className="btn-outline-light">Login</Link>
          )}
        </div>
      </nav>

      <main className="container">
        <section className="hero-banner">
          <div>
            <span className="hero-tag">NPM: {nim}</span>
            <h1>Daftar Kategori Masakan</h1>
            <p>
              Kelompokkan dan temukan berbagai jenis hidangan Nusantara berdasarkan kategorinya.
            </p>
          </div>
          <Link to="/recipes" className="btn-amber">Lihat Semua Resep →</Link>
        </section>

        <div className="section-head">
          <h2>Kategori Tersedia</h2>
          <span style={{ color: '#64748b', fontSize: '0.88rem' }}>
            Menampilkan {categories.length} kategori dari database
          </span>
        </div>

        {loading && <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Memuat data kategori...</p>}
        {error && <p style={{ textAlign: 'center', padding: '2rem', color: '#ef4444' }}>{error}</p>}

        {!loading && !error && (
          <div className="recipe-grid">
            {categories.length === 0 ? (
              <p style={{ color: '#64748b' }}>Belum ada data kategori di database.</p>
            ) : (
              categories.map((item, idx) => (
                <div className="recipe-card" key={item._id || idx}>
                  <div>
                    <div className="recipe-top">
                      <span className="badge-amber">Kategori</span>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>#{idx + 1}</span>
                    </div>
                    <h3>{item.namaKategori}</h3>
                    <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: '1.5' }}>
                      {item.deskripsi || 'Tidak ada deskripsi.'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}