import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function RegisterPage() {
  const nim = import.meta.env.VITE_NIM || '2428240129';

  // State bersarang (nested state) untuk alamat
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

  const [errors, setErrors] = useState({});
  const [submittedData, setSubmittedData] = useState(null);

  // Handler input level utama
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handler khusus state bersarang (alamat)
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

  // Validasi sisi klien
  const validate = () => {
    const newErrors = {};
    if (!formData.nama.trim()) newErrors.nama = 'Nama lengkap wajib diisi.';
    if (!formData.email.trim()) {
      newErrors.email = 'Email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Format email tidak valid.';
    }
    if (!formData.password) {
      newErrors.password = 'Password wajib diisi.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter.';
    }
    if (!formData.alamat.kota.trim()) {
      newErrors.kota = 'Kota wajib diisi.';
    }
    if (!formData.alamat.provinsi.trim()) {
      newErrors.provinsi = 'Provinsi wajib diisi.';
    }
    if (!/^\d{5}$/.test(formData.alamat.kodePos)) {
      newErrors.kodePos = 'Kode pos harus 5 digit angka.';
    }
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setSubmittedData(formData);
    } else {
      setSubmittedData(null);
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
        <Link to="/" style={{ color: '#4f46e5' }}>&larr; Kembali ke Home</Link>
        <strong>NPM: {nim}</strong>
      </div>

      <div style={{ background: '#fff', padding: '1.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
        <h2 style={{ marginTop: 0, textAlign: 'center' }}>Form Registrasi Pengguna</h2>

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: '1rem' }}>
            <label><strong>Nama Lengkap</strong></label>
            <input type="text" name="nama" value={formData.nama} onChange={handleChange} style={inputStyle} placeholder="Contoh: Sheila Aqrianggita" />
            {errors.nama && <div style={errStyle}>{errors.nama}</div>}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label><strong>Email</strong></label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} style={inputStyle} placeholder="sheila@example.com" />
            {errors.email && <div style={errStyle}>{errors.email}</div>}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label><strong>Password</strong></label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} style={inputStyle} placeholder="Minimal 6 karakter" />
            {errors.password && <div style={errStyle}>{errors.password}</div>}
          </div>

          <fieldset style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '1rem', marginBottom: '1.25rem' }}>
            <legend style={{ fontWeight: 'bold', padding: '0 0.5rem' }}>Alamat Domisili (State Bersarang)</legend>

            <div style={{ marginBottom: '0.85rem' }}>
              <label>Kota</label>
              <input type="text" name="kota" value={formData.alamat.kota} onChange={handleAlamatChange} style={inputStyle} placeholder="Contoh: Palembang" />
              {errors.kota && <div style={errStyle}>{errors.kota}</div>}
            </div>

            <div style={{ marginBottom: '0.85rem' }}>
              <label>Provinsi</label>
              <input type="text" name="provinsi" value={formData.alamat.provinsi} onChange={handleAlamatChange} style={inputStyle} placeholder="Contoh: Sumatera Selatan" />
              {errors.provinsi && <div style={errStyle}>{errors.provinsi}</div>}
            </div>

            <div>
              <label>Kode Pos</label>
              <input type="text" name="kodePos" value={formData.alamat.kodePos} onChange={handleAlamatChange} style={inputStyle} placeholder="Contoh: 30114" />
              {errors.kodePos && <div style={errStyle}>{errors.kodePos}</div>}
            </div>
          </fieldset>

          <button type="submit" style={{ width: '100%', padding: '0.7rem', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
            Daftar Sekarang
          </button>
        </form>

        {submittedData && (
          <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#ecfdf5', border: '1px solid #6ee7b7', borderRadius: '8px' }}>
            <strong style={{ color: '#065f46' }}>Registrasi Valid! Data State Bersarang:</strong>
            <pre style={{ fontSize: '0.85rem', marginTop: '0.5rem', overflowX: 'auto' }}>
              {JSON.stringify(submittedData, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}