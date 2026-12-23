require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Recipe = require('../models/Recipe');
const Kategori = require('../models/Kategori');
const User = require('../models/User');

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'rahasia_paw2_2428240129';

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// KONEKSI KE MONGODB ATLAS (dari file .env)
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Terhubung ke MongoDB Atlas!'))
  .catch(err => console.error('Gagal koneksi MongoDB:', err));

// ==========================================
// MIDDLEWARE AUTENTIKASI JWT & ROLE ADMIN
// ==========================================
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token tidak ditemukan. Silakan login.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Token tidak valid atau sudah kedaluwarsa.' });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Akses ditolak! Hanya Admin yang bisa menghapus resep.' });
  }
  next();
};

// ==========================================
// 0. ENDPOINT AUTENTIKASI (REGISTER & LOGIN)
// ==========================================

// POST /auth/register
app.post('/auth/register', async (req, res) => {
  try {
    const { nama, email, password, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'Email sudah terdaftar.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      nama,
      email,
      password: hashedPassword,
      role: role === 'admin' ? 'admin' : 'user',
    });

    res.status(201).json({
      message: 'Registrasi berhasil!',
      user: { nama: user.nama, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /auth/login
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'Email tidak ditemukan.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Password salah.' });
    }

    const token = jwt.sign(
      { id: user._id, nama: user.nama, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Login berhasil!',
      token,
      user: { id: user._id, nama: user.nama, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 1. ENDPOINT KATEGORI (CRUD Lengkap)
// ==========================================

// POST Tambah Kategori
app.post('/kategori', async (req, res) => {
  try {
    const kategori = await Kategori.create(req.body);
    res.status(201).json(kategori);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET Semua Kategori
app.get('/kategori', async (req, res) => {
  try {
    const kategori = await Kategori.find();
    res.status(200).json(kategori);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET Detail Kategori berdasarkan ID
app.get('/kategori/:id', async (req, res) => {
  try {
    const kategori = await Kategori.findById(req.params.id);
    if (!kategori) {
      return res.status(404).json({ error: 'Kategori tidak ditemukan.' });
    }
    res.status(200).json(kategori);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT Update Kategori
app.put('/kategori/:id', async (req, res) => {
  try {
    const updated = await Kategori.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Kategori tidak ditemukan.' });
    }
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE Hapus Kategori
app.delete('/kategori/:id', async (req, res) => {
  try {
    const deleted = await Kategori.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Kategori tidak ditemukan.' });
    }
    res.status(200).json({ message: 'Kategori berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 2. ENDPOINT UTAMA RESEP (Fitur Lengkap)
// ==========================================

// POST Tambah Resep
app.post('/recipes', async (req, res) => {
  try {
    const resepBaru = await Recipe.create(req.body);
    res.status(201).json(resepBaru);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET Resep (Filtering, Sorting, Projection, Pagination, Referencing)
app.get('/recipes', async (req, res) => {
  try {
    const { asalDaerah, sort, fields, page = 1, limit = 10 } = req.query;

    // A. FILTERING
    let queryObj = {};
    if (asalDaerah) {
      queryObj.asalDaerah = { $regex: asalDaerah, $options: 'i' };
    }

    // B. REFERENCING / EMBEDDING (.populate)
    let query = Recipe.find(queryObj).populate('kategoriId', 'namaKategori deskripsi');

    // C. SORTING
    if (sort) {
      const sortBy = sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // D. PROJECTION
    if (fields) {
      const fieldList = fields.split(',').join(' ');
      query = query.select(fieldList);
    }

    // E. PAGINATION
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    query = query.skip(skip).limit(limitNum);

    // Eksekusi Query & Respon
    const data = await query;
    const total = await Recipe.countDocuments(queryObj);
    const totalPages = Math.ceil(total / limitNum);

    res.status(200).json({
      data,
      page: pageNum,
      limit: limitNum,
      total,
      totalPages
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE Resep (Khusus Admin)
app.delete('/recipes/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const deleted = await Recipe.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Resep tidak ditemukan.' });
    }
    res.status(200).json({ message: 'Resep berhasil dihapus oleh Admin.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Jalankan Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});