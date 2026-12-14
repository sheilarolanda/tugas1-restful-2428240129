import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function AddRecipePage() {
  const nim = import.meta.env.VITE_NIM || '2428240129';
  const navigate = useNavigate();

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

  useEffect(() => {
    api.get('/kategori')
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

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
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.55rem',
    marginTop: '0.25rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    boxSizing: 'border-box',
  };
  const errStyle = { color: '#dc2626', fontSize: '0.82rem', marginTop: '0.25rem' };

  return (
    <div style={{ maxWidth: '550px', margin: '2rem auto', padding: '0 1rem', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <Link to="/recipes" style={{ color: '#4f46e5' }}>&larr; Kembali ke Daftar Resep</Link>
        <strong>NPM: {nim}</strong>
      </div>

      <div style={{ background: '#fff', padding: '1.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
        <h2 style={{ marginTop: 0, textAlign: 'center' }}>Tambah Resep Masakan Baru</h2>

        {apiError && <p style={{ color: 'red', textAlign: 'center' }}>{apiError}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: '1rem' }}>
            <label><strong>Nama Resep</strong></label>
            <input type="text" name="namaResep" value={form.namaResep} onChange={handleChange} style={inputStyle} placeholder="Contoh: Pempek Kapal Selam" />
            {errors.namaResep && <div style={errStyle}>{errors.namaResep}</div>}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label><strong>Kategori Masakan</strong></label>
            <select name="kategoriId" value={form.kategoriId} onChange={handleChange} style={inputStyle}>
              <option value="">-- Pilih Kategori --</option>
              {categories.map((kat) => (
                <option key={kat._id} value={kat._id}>{kat.namaKategori}</option>
              ))}
            </select>
            {errors.kategoriId && <div style={errStyle}>{errors.kategoriId}</div>}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label><strong>Bahan Utama (pisahkan dengan koma)</strong></label>
            <input type="text" name="bahanText" value={form.bahanText} onChange={handleChange} style={inputStyle} placeholder="Ikan tenggiri, tepung tapioka, telur, bawang putih" />
            {errors.bahanText && <div style={errStyle}>{errors.bahanText}</div>}
          </div>

          <fieldset style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '1rem', marginBottom: '1.25rem' }}>
            <legend style={{ fontWeight: 'bold', padding: '0 0.5rem' }}>Detail Masakan (State Bersarang)</legend>

            <div style={{ marginBottom: '0.85rem' }}>
              <label>Asal Daerah</label>
              <input type="text" name="asalDaerah" value={form.detail.asalDaerah} onChange={handleDetailChange} style={inputStyle} placeholder="Contoh: Palembang" />
              {errors.asalDaerah && <div style={errStyle}>{errors.asalDaerah}</div>}
            </div>

            <div style={{ marginBottom: '0.85rem' }}>
              <label>Waktu Masak (Menit)</label>
              <input type="number" name="waktuMasakMenit" value={form.detail.waktuMasakMenit} onChange={handleDetailChange} style={inputStyle} placeholder="Contoh: 45" />
              {errors.waktuMasakMenit && <div style={errStyle}>{errors.waktuMasakMenit}</div>}
            </div>

            <div>
              <label>Tingkat Kesulitan</label>
              <select name="tingkatKesulitan" value={form.detail.tingkatKesulitan} onChange={handleDetailChange} style={inputStyle}>
                <option value="mudah">Mudah</option>
                <option value="sedang">Sedang</option>
                <option value="sulit">Sulit</option>
              </select>
            </div>
          </fieldset>

          <button type="submit" style={{ width: '100%', padding: '0.7rem', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
            Simpan Resep ke Database
          </button>
        </form>
      </div>
    </div>
  );
}