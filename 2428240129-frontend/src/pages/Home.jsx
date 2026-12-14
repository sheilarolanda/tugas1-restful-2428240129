import { Link } from 'react-router-dom';

export default function Home() {
  const nim = import.meta.env.VITE_NIM || '2428240129';

  return (
    <div style={{ textAlign: 'center', marginTop: '4rem', fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.75rem', color: '#1e293b' }}>
        Resep Masakan Nusantara
      </h1>
      <p style={{ color: '#475569', margin: '0.4rem 0', fontSize: '1.1rem' }}>
        Selamat datang di Portal Resep Masakan Nusantara.
      </p>
      <p style={{ color: '#475569', margin: '0.4rem 0 1.2rem 0', fontSize: '1.1rem', fontWeight: 'bold' }}>
        NPM: {nim}
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <Link to="/recipes" style={{ color: '#4f46e5', fontSize: '1.1rem' }}>
          Lihat Daftar Resep Masakan
        </Link>
        <Link to="/categories" style={{ color: '#4f46e5', fontSize: '1.1rem' }}>
          Lihat Kategori
        </Link>
        <Link to="/register" style={{ color: '#059669', fontSize: '1.1rem' }}>
          Form Register
        </Link>
        <Link to="/recipes/add" style={{ color: '#059669', fontSize: '1.1rem' }}>
          + Tambah Resep
        </Link>
      </div>
    </div>
  );
}