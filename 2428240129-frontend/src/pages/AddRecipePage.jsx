import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function AddRecipePage() {
  const nim = import.meta.env.VITE_NIM || '2428240129';
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    namaResep: '',
    kategoriId: '',
    bahanText: '',
    detail: {
      asalDaerah: '',
      waktuMasakMenit: '',
      tingkatKesulitan: 'mudah',
    },
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/kategori')
      .then((res) => setCategories(res.data.data || res.data || []))
      .catch(() => setCategories([]));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDetailChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      detail: {
        ...prev.detail,
        [name]: value,
      },
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.namaResep.trim()) newErrors.namaResep = 'Nama resep wajib diisi.';
    if (!form.kategoriId) newErrors.kategoriId = 'Pilih kategori masakan.';
    if (!form.bahanText.trim()) newErrors.bahanText = 'Minimal masukkan 1 bahan utama.';
    if (!form.detail.asalDaerah.trim()) newErrors.asalDaerah = 'Asal daerah wajib diisi.';
    if (!form.detail.waktuMasakMenit || Number(form.detail.waktuMasakMenit) <= 0) {
      newErrors.waktuMasakMenit = 'Waktu masak harus lebih dari 0 menit.';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    try {
      await api.post('/recipes', {
        namaResep: form.namaResep,
        kategoriId: form.kategoriId,
        asalDaerah: form.detail.asalDaerah,
        waktuMasakMenit: Number(form.detail.waktuMasakMenit),
        tingkatKesulitan: form.detail.tingkatKesulitan,
        bahan: form.bahanText.split(',').map((item) => item.trim()).filter(Boolean),
      });
      navigate('/recipes');
    } catch (err) {
      setApiError('Gagal menyimpan resep ke API: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.72rem 0.95rem',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '0.95rem',
    outline: 'none',
    backgroundColor: '#ffffff',
  };
  const errStyle = { color: '#ef4444', fontSize: '0.82rem', marginTop: '0.3rem', fontWeight: 500 };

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

      <main className="container" style={{ maxWidth: '680px' }}>
        <section className="hero-banner" style={{ padding: '1.75rem 2rem', marginBottom: '1.5rem' }}>
          <div>
            <span className="hero-tag">NPM: {nim}</span>
            <h1 style={{ fontSize: '1.65rem' }}>Tambah Resep Masakan Baru</h1>
            <p>Lengkapi detail resep masakan Nusantara untuk disimpan ke database.</p>
          </div>
          <Link to="/recipes" className="btn-outline-light">← Kembali</Link>
        </section>

        <div className="recipe-card" style={{ padding: '2rem' }}>
          {apiError && (
            <div style={{ background: '#fee2e2', color: '#dc2626', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label>Nama Resep</label>
              <input
                type="text"
                name="namaResep"
                value={form.namaResep}
                onChange={handleChange}
                placeholder="Contoh: Pempek Kapal Selam"
                style={inputStyle}
              />
              {errors.namaResep && <div style={errStyle}>{errors.namaResep}</div>}
            </div>

            <div className="field">
              <label>Kategori Masakan</label>
              <select
                name="kategoriId"
                value={form.kategoriId}
                onChange={handleChange}
                style={inputStyle}
              >
                <option value="">-- Pilih Kategori --</option>
                {categories.map((kat) => (
                  <option key={kat._id} value={kat._id}>{kat.namaKategori}</option>
                ))}
              </select>
              {errors.kategoriId && <div style={errStyle}>{errors.kategoriId}</div>}
            </div>

            <div className="field">
              <label>Bahan Utama (pisahkan dengan koma)</label>
              <input
                type="text"
                name="bahanText"
                value={form.bahanText}
                onChange={handleChange}
                placeholder="Ikan tenggiri, tepung tapioka, telur, bawang putih"
                style={inputStyle}
              />
              {errors.bahanText && <div style={errStyle}>{errors.bahanText}</div>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginTop: '0.5rem' }}>
              <div className="field">
                <label>Asal Daerah</label>
                <input
                  type="text"
                  name="asalDaerah"
                  value={form.detail.asalDaerah}
                  onChange={handleDetailChange}
                  placeholder="Contoh: Palembang"
                  style={inputStyle}
                />
                {errors.asalDaerah && <div style={errStyle}>{errors.asalDaerah}</div>}
              </div>

              <div className="field">
                <label>Waktu Masak (Menit)</label>
                <input
                  type="number"
                  name="waktuMasakMenit"
                  value={form.detail.waktuMasakMenit}
                  onChange={handleDetailChange}
                  placeholder="Contoh: 45"
                  style={inputStyle}
                />
                {errors.waktuMasakMenit && <div style={errStyle}>{errors.waktuMasakMenit}</div>}
              </div>

              <div className="field">
                <label>Tingkat Kesulitan</label>
                <select
                  name="tingkatKesulitan"
                  value={form.detail.tingkatKesulitan}
                  onChange={handleDetailChange}
                  style={inputStyle}
                >
                  <option value="mudah">Mudah</option>
                  <option value="sedang">Sedang</option>
                  <option value="sulit">Sulit</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="btn-amber"
              disabled={loading}
              style={{ width: '100%', padding: '0.85rem', marginTop: '0.75rem', fontSize: '0.95rem' }}
            >
              {loading ? 'Menyimpan...' : 'Simpan Resep ke Database'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}