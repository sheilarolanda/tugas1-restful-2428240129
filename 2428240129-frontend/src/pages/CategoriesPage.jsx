import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const nim = import.meta.env.VITE_NIM || '2428240129';

  useEffect(() => {
    api.get('/kategori')
      .then((res) => setCategories(res.data || []))
      .catch((err) => setError('Gagal memuat kategori: ' + err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '0 1rem', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <Link to="/" style={{ color: '#4f46e5' }}>&larr; Kembali ke Home</Link>
        <strong>NPM: {nim}</strong>
      </div>

      <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Daftar Kategori Masakan</h2>

      {loading && <p style={{ textAlign: 'center' }}>Memuat data kategori...</p>}
      {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}

      {!loading && !error && (
        <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff' }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th>No</th>
              <th>Nama Kategori</th>
              <th>Deskripsi</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((kat, idx) => (
              <tr key={kat._id || idx}>
                <td>{idx + 1}</td>
                <td><strong>{kat.namaKategori}</strong></td>
                <td>{kat.deskripsi || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}