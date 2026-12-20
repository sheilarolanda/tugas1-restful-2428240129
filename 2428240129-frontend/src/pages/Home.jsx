import { Link, useNavigate } from 'react-router-dom';

export default function Home() {
  const nim = import.meta.env.VITE_NIM || '2428240129';
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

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
          <Link to="/" className="nav-link active">Beranda</Link>
          <Link to="/recipes" className="nav-link">Resep</Link>
          <Link to="/categories" className="nav-link">Kategori</Link>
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
            <h1>Selamat Datang di Portal Resep Masakan Nusantara</h1>
            <p>
              Kelola koleksi resep autentik dan kategori masakan Indonesia dalam satu ruang yang rapi dan modern.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/recipes" className="btn-amber">Lihat Daftar Resep →</Link>
            {!user && (
              <Link to="/login" className="btn-outline-light">Masuk / Login</Link>
            )}
          </div>
        </section>

        <section className="stats-grid">
          <Link to="/recipes" className="stat-card" style={{ cursor: 'pointer' }}>
            <div className="label">Menu Utama</div>
            <div className="value" style={{ fontSize: '1.25rem' }}>Daftar Resep →</div>
          </Link>
          <Link to="/categories" className="stat-card" style={{ cursor: 'pointer' }}>
            <div className="label">Kelompok</div>
            <div className="value" style={{ fontSize: '1.25rem' }}>Kategori Masakan →</div>
          </Link>
          <Link to="/recipes/add" className="stat-card" style={{ cursor: 'pointer' }}>
            <div className="label">Kontribusi</div>
            <div className="value" style={{ fontSize: '1.25rem', color: '#d97706' }}>+ Tambah Resep</div>
          </Link>
        </section>
      </main>
    </div>
  );
}