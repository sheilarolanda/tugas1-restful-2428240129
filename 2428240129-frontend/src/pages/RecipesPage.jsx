import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function RecipesPage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const nim = import.meta.env.VITE_NIM || '2428240129';

  useEffect(() => {
    api.get('/recipes')
      .then((res) => setRecipes(res.data.data || res.data || []))
      .catch((err) => setError('Gagal memuat data resep: ' + err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: '900px', margin: '2rem auto', padding: '0 1rem', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <Link to="/" style={{ color: '#4f46e5' }}>&larr; Kembali ke Home</Link>
        <strong>NPM: {nim}</strong>
      </div>

      <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Daftar Resep Masakan</h2>

      {loading && <p style={{ textAlign: 'center' }}>Memuat data dari MongoDB...</p>}
      {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}

      {!loading && !error && (
        <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff' }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th>No</th>
              <th>Nama Resep</th>
              <th>Kategori</th>
              <th>Asal Daerah</th>
              <th>Waktu Masak</th>
              <th>Kesulitan</th>
            </tr>
          </thead>
          <tbody>
            {recipes.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center' }}>Belum ada data resep di database.</td>
              </tr>
            ) : (
              recipes.map((item, idx) => (
                <tr key={item._id || idx}>
                  <td>{idx + 1}</td>
                  <td><strong>{item.namaResep}</strong></td>
                  <td>{item.kategoriId?.namaKategori || '-'}</td>
                  <td>{item.asalDaerah || '-'}</td>
                  <td>{item.waktuMasakMenit} menit</td>
                  <td style={{ textTransform: 'capitalize' }}>{item.tingkatKesulitan}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}