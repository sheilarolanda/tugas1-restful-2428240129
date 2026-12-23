import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function RecipesPage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const navigate = useNavigate();

  const nim = import.meta.env.VITE_NIM || '2428240129';
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    api.get('/recipes')
      .then((res) => setRecipes(res.data.data || res.data || []))
      .catch((err) => setError('Gagal memuat data resep: ' + err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus resep ini?')) return;
    try {
      await api.delete(`/recipes/${id}`);
      setRecipes((prev) => prev.filter((item) => item._id !== id));
      if (selectedRecipe?._id === id) setSelectedRecipe(null);
    } catch (err) {
      alert(err.response?.data?.error || 'Gagal menghapus resep.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const totalKategori = new Set(
    recipes.map((r) => r.kategoriId?.namaKategori).filter(Boolean)
  ).size;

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
          <Link to="/recipes" className="nav-link active">Resep</Link>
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
            <h1>Koleksi Resep Masakan Nusantara</h1>
            <p>
              Jelajahi dan kelola berbagai resep autentik dari seluruh penjuru Indonesia dalam satu platform modern.
            </p>
          </div>
          {user && (
            <div style={{ background: 'rgba(255,255,255,0.08)', padding: '0.85rem 1.25rem', borderRadius: '12px', fontSize: '0.9rem' }}>
              Masuk sebagai: <strong>{user.nama}</strong> ({user.role})
            </div>
          )}
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="label">Total Resep</div>
            <div className="value">{recipes.length}</div>
          </div>
          <div className="stat-card">
            <div className="label">Kategori Aktif</div>
            <div className="value">{totalKategori}</div>
          </div>
          <div className="stat-card">
            <div className="label">Status Akses</div>
            <div className="value" style={{ fontSize: '1.35rem', paddingTop: '0.35rem', color: '#d97706' }}>
              {isAdmin ? 'Admin' : user ? 'User' : 'Guest'}
            </div>
          </div>
        </section>

        <div className="section-head">
          <h2>Daftar Resep</h2>
          <span style={{ color: '#64748b', fontSize: '0.88rem' }}>
            Menampilkan {recipes.length} resep dari database
          </span>
        </div>

        {loading && <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Memuat data dari MongoDB...</p>}
        {error && <p style={{ textAlign: 'center', padding: '2rem', color: '#ef4444' }}>{error}</p>}

        {!loading && !error && (
          <div className="recipe-grid">
            {recipes.length === 0 ? (
              <p style={{ color: '#64748b' }}>Belum ada data resep di database.</p>
            ) : (
              recipes.map((item, idx) => (
                <div
                  className="recipe-card"
                  key={item._id || idx}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedRecipe(item)}
                >
                  <div>
                    <div className="recipe-top">
                      <span className="badge-amber">{item.kategoriId?.namaKategori || 'Umum'}</span>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>#{idx + 1}</span>
                    </div>
                    <h3>{item.namaResep}</h3>
                    <div className="recipe-meta">
                      <span>Asal: <strong>{item.asalDaerah || '-'}</strong></span>
                      <span>Waktu masak: <strong>{item.waktuMasakMenit} menit</strong></span>
                      <span style={{ textTransform: 'capitalize' }}>
                        Kesulitan: <strong>{item.tingkatKesulitan}</strong>
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRecipe(item);
                      }}
                      style={{
                        flex: 1,
                        padding: '0.55rem 0.75rem',
                        borderRadius: '8px',
                        border: '1px solid #d97706',
                        background: '#fef3c7',
                        color: '#b45309',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        cursor: 'pointer'
                      }}
                    >
                      Lihat Bahan & Detail
                    </button>

                    {isAdmin && (
                      <button
                        className="btn-delete-soft"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item._id);
                        }}
                      >
                        Hapus Resep
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Pop-up / Modal Detail Resep */}
      {selectedRecipe && (
        <div
          onClick={() => setSelectedRecipe(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 999
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff',
              borderRadius: '16px',
              maxWidth: '520px',
              width: '100%',
              padding: '1.75rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)',
              position: 'relative',
              maxHeight: '85vh',
              overflowY: 'auto'
            }}
          >
            <button
              onClick={() => setSelectedRecipe(null)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                border: 'none',
                background: '#f1f5f9',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                cursor: 'pointer',
                fontWeight: 'bold',
                color: '#475569'
              }}
            >
              ✕
            </button>

            <span className="badge-amber">
              {selectedRecipe.kategoriId?.namaKategori || 'Umum'}
            </span>
            <h2 style={{ margin: '0.75rem 0 0.5rem', color: '#0f172a' }}>
              {selectedRecipe.namaResep}
            </h2>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.88rem', color: '#64748b', marginBottom: '1.25rem' }}>
              <span>Asal: <strong>{selectedRecipe.asalDaerah || '-'}</strong></span>
              <span>Waktu: <strong>{selectedRecipe.waktuMasakMenit} menit</strong></span>
              <span style={{ textTransform: 'capitalize' }}>
                Kesulitan: <strong>{selectedRecipe.tingkatKesulitan}</strong>
              </span>
            </div>

            {/* Bagian Bahan / Bumbu */}
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
              <h4 style={{ margin: '0 0 0.75rem', color: '#0f172a' }}>Bahan / Bumbu:</h4>
              {Array.isArray(selectedRecipe.bahan) && selectedRecipe.bahan.length > 0 ? (
                <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#334155', lineHeight: 1.7 }}>
                  {selectedRecipe.bahan.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: '#94a3b8', margin: 0 }}>Belum ada daftar bahan yang dicantumkan.</p>
              )}
            </div>

            {/* Bagian Langkah-langkah Memasak */}
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', marginTop: '1rem' }}>
              <h4 style={{ margin: '0 0 0.75rem', color: '#0f172a' }}>Langkah-langkah Memasak:</h4>
              {Array.isArray(selectedRecipe.langkah) && selectedRecipe.langkah.length > 0 ? (
                <ol style={{ margin: 0, paddingLeft: '1.25rem', color: '#334155', lineHeight: 1.7 }}>
                  {selectedRecipe.langkah.map((step, i) => (
                    <li key={i} style={{ marginBottom: '0.4rem' }}>{step}</li>
                  ))}
                </ol>
              ) : (
                <p style={{ color: '#94a3b8', margin: 0 }}>Belum ada langkah memasak yang dicantumkan.</p>
              )}
            </div>

            <button
              onClick={() => setSelectedRecipe(null)}
              style={{
                marginTop: '1.5rem',
                width: '100%',
                padding: '0.7rem',
                borderRadius: '10px',
                border: 'none',
                background: '#0f172a',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}