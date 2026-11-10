const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json()); 

// Konfigurasi Koneksi Database PostgreSQL
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    });

    // Tes Koneksi Database saat server menyala
    pool.connect((err, client, release) => {
    if (err) {
        return console.error('Gagal terkoneksi ke Database:', err.stack);
    }
    console.log('Database PostgreSQL (Supabase) berhasil terkoneksi!');
    release();
    });

    // Endpoint Uji Coba Server
    app.get('/api/test', (req, res) => {
    res.json({ status: "sukses", pesan: "Server menyala dan siap!" });
    });

    // 1. Endpoint untuk MENYIMPAN laporan baru dari Frontend
    app.post('/api/laporan', async (req, res) => {
    try {
        const { nama_pegawai, deskripsi_pekerjaan, foto_url, latitude, longitude } = req.body;
        
        const query = `
        INSERT INTO laporan_ppsu (nama_pegawai, deskripsi_pekerjaan, foto_url, latitude, longitude) 
        VALUES ($1, $2, $3, $4, $5) 
        RETURNING *
        `;
        const values = [nama_pegawai, deskripsi_pekerjaan, foto_url, latitude, longitude];
        
        const newReport = await pool.query(query, values);
        res.status(201).json({ status: "sukses", data: newReport.rows[0] });
    } catch (err) {
        console.error('Error saat menyimpan data:', err.message);
        res.status(500).json({ status: "error", pesan: "Terjadi kesalahan pada server" });
    }
    });

    // 2. Endpoint untuk MENGAMBIL semua data laporan
    app.get('/api/laporan', async (req, res) => {
    try {
        const allReports = await pool.query("SELECT * FROM laporan_ppsu ORDER BY waktu_laporan DESC");
        res.json({ status: "sukses", data: allReports.rows });
    } catch (err) {
        console.error('Error saat mengambil data:', err.message);
        res.status(500).json({ status: "error", pesan: "Terjadi kesalahan pada server" });
    }
    });

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
    console.log(`Server API berjalan di http://localhost:${PORT}`);
});