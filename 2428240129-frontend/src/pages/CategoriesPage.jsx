import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);

  // State untuk form Tambah / Edit Kategori
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [namaKategori, setNamaKategori] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const nim = import.meta.env.VITE_NIM || '2428240129';
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const fetchData = () => {
    setLoading(true);
    Promise.all([api.get('/kategori'), api.get('/recipes')])
      .then(([catRes, recRes]) => {
        setCategories(catRes.data.data || catRes.data || []);
        setRecipes(recRes.data.data || recRes.data || []);
      })
      .catch((err) => setError('Gagal memuat data kategori: ' + err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const openAddModal = () => {
    setEditingId(null);
    setNamaKategori('');
    setDeskripsi('');
    setShowFormModal(true);
  };

  const openEditModal = (e, item) => {
    e.stopPropagation();
    setEditingId(item._id);
    setNamaKategori(item.namaKategori || '');
    setDeskripsi(item.deskripsi || '');
    setShowFormModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!namaKategori.trim()) return;

    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/kategori/${editingId}`, { namaKategori, deskripsi });
      } else {
        await api.post('/kategori', { namaKategori, deskripsi });
      }
      setShowFormModal(false);
      fetchData();
    } catch (err) {
      alert('Gagal menyimpan kategori: ' + (err.response?.data?.error || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (e, item) => {
    e.stopPropagation();
    const yakin = window.confirm(`Yakin ingin menghapus kategori "${item.namaKategori}"?`);
    if (!yakin) return;

    try {
      await api.delete(`/kategori/${item._id}`);
      fetchData();
    } catch (err) {
      alert('Gagal menghapus kategori: ' + (err.response?.data?.error || err.message));
    }
  };

  // Filter resep berdasarkan kategori yang diklik
  const filteredRecipes = selectedCategory
    ? recipes.filter(
        (r) =>
          r.kategoriId?._id === selectedCategory._id ||
          r.kategoriId === selectedCategory._id
      )
    : [];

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
              Kelompokkan dan temukan berbagai jenis hidangan Nusantara berdasarkan kategorinya. Klik kategori untuk melihat daftar menunya.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={openAddModal}
              className="btn-amber"
              style={{ border: 'none', cursor: 'pointer' }}
            >
              + Tambah Kategori
            </button>
            <Link to="/recipes" className="btn-outline-light">
              Lihat Semua Resep →
            </Link>
          </div>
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
              categories.map((item, idx) => {
                const jumlahMenu = recipes.filter(
                  (r) => r.kategoriId?._id === item._id || r.kategoriId === item._id
                ).length;

                return (
                  <div
                    className="recipe-card"
                    key={item._id || idx}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedCategory(item)}
                  >
                    <div>
                      <div className="recipe-top">
                        <span className="badge-amber">Kategori</span>
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>#{idx + 1}</span>
                      </div>
                      <h3>{item.namaKategori}</h3>
                      <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: '1.5', marginBottom: '1rem' }}>
                        {item.deskripsi || 'Tidak ada deskripsi.'}
                      </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCategory(item);
                        }}
                        style={{
                          width: '100%',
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
                        Lihat Menu ({jumlahMenu})
                      </button>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          onClick={(e) => openEditModal(e, item)}
                          style={{
                            flex: 1,
                            padding: '0.45rem',
                            borderRadius: '8px',
                            border: '1px solid #cbd5e1',
                            background: '#f8fafc',
                            color: '#334155',
                            fontWeight: 600,
                            fontSize: '0.8rem',
                            cursor: 'pointer'
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => handleDelete(e, item)}
                          style={{
                            flex: 1,
                            padding: '0.45rem',
                            borderRadius: '8px',
                            border: '1px solid #fecaca',
                            background: '#fef2f2',
                            color: '#dc2626',
                            fontWeight: 600,
                            fontSize: '0.8rem',
                            cursor: 'pointer'
                          }}
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* Pop-up Form Tambah / Edit Kategori */}
      {showFormModal && (
        <div
          onClick={() => setShowFormModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 1000
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff',
              borderRadius: '16px',
              maxWidth: '440px',
              width: '100%',
              padding: '1.75rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)',
              position: 'relative'
            }}
          >
            <button
              onClick={() => setShowFormModal(false)}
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

            <h2 style={{ margin: '0 0 1.25rem', color: '#0f172a' }}>
              {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.4rem', color: '#334155' }}>
                  Nama Kategori
                </label>
                <input
                  type="text"
                  required
                  value={namaKategori}
                  onChange={(e) => setNamaKategori(e.target.value)}
                  placeholder="Contoh: Makanan Berat, Dessert..."
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.92rem',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.4rem', color: '#334155' }}>
                  Deskripsi
                </label>
                <textarea
                  rows="3"
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Deskripsi singkat kategori..."
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.92rem',
                    boxSizing: 'border-box',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  style={{
                    flex: 1,
                    padding: '0.7rem',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    background: '#fff',
                    color: '#334155',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    flex: 1,
                    padding: '0.7rem',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#d97706',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: submitting ? 'not-allowed' : 'pointer'
                  }}
                >
                  {submitting ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pop-up Daftar Menu dalam Kategori */}
      {selectedCategory && (
        <div
          onClick={() => setSelectedCategory(null)}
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
              maxWidth: '500px',
              width: '100%',
              padding: '1.75rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)',
              position: 'relative',
              maxHeight: '85vh',
              overflowY: 'auto'
            }}
          >
            <button
              onClick={() => setSelectedCategory(null)}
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

            <span className="badge-amber">Kategori</span>
            <h2 style={{ margin: '0.75rem 0 0.25rem', color: '#0f172a' }}>
              {selectedCategory.namaKategori}
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              {selectedCategory.deskripsi || 'Tidak ada deskripsi.'}
            </p>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
              <h4 style={{ margin: '0 0 0.75rem', color: '#0f172a' }}>
                Daftar Menu ({filteredRecipes.length}):
              </h4>

              {filteredRecipes.length > 0 ? (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {filteredRecipes.map((resep) => (
                    <li
                      key={resep._id}
                      style={{
                        padding: '0.75rem 1rem',
                        borderRadius: '10px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <strong style={{ color: '#0f172a', display: 'block' }}>{resep.namaResep}</strong>
                        <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                          {resep.asalDaerah || '-'} • {resep.waktuMasakMenit} menit
                        </span>
                      </div>
                      <Link
                        to="/recipes"
                        style={{
                          fontSize: '0.8rem',
                          color: '#d97706',
                          fontWeight: 600,
                          textDecoration: 'none'
                        }}
                      >
                        Buka →
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: '#94a3b8', margin: 0 }}>
                  Belum ada menu/resep di kategori ini.
                </p>
              )}
            </div>

            <button
              onClick={() => setSelectedCategory(null)}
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