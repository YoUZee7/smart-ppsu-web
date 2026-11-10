const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// --- AUTHENTICATION ---
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await pool.query("SELECT * FROM pengguna WHERE email = $1", [email]);
        if (user.rows.length > 0) {
        const validPassword = await bcrypt.compare(password, user.rows[0].password);
        if (validPassword) {
            res.json({ status: "sukses", data: { id: user.rows[0].id, email: user.rows[0].email, role: user.rows[0].role } });
        } else {
            res.status(401).json({ status: "error", pesan: "Email atau Password salah!" });
        }
        } else {
        res.status(401).json({ status: "error", pesan: "Email atau Password salah!" });
        }
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

app.post('/api/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        const userExist = await pool.query("SELECT * FROM pengguna WHERE email = $1", [email]);
        if (userExist.rows.length > 0) return res.status(400).json({ status: "error", pesan: "Email sudah digunakan!" });
        const hashedPassword = await bcrypt.hash(password, 10);
        const roleUser = 'pegawai';
        const newUser = await pool.query("INSERT INTO pengguna (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role", [email, hashedPassword, roleUser]);
        res.status(201).json({ status: "sukses", data: newUser.rows[0] });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

app.post('/api/reset-password', async (req, res) => {
    try {
        const { email, newPassword } = req.body;
        const userExist = await pool.query("SELECT * FROM pengguna WHERE email = $1", [email]);
        if (userExist.rows.length === 0) return res.status(404).json({ status: "error", pesan: "Email tidak ditemukan!" });
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await pool.query("UPDATE pengguna SET password = $1 WHERE email = $2", [hashedPassword, email]);
        res.json({ status: "sukses", pesan: "Kata sandi berhasil diubah!" });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

// --- ROLE MANAGEMENT ---
app.get('/api/pengguna', async (req, res) => {  
    try     {
        const users = await pool.query("SELECT id, email, role FROM pengguna ORDER BY id ASC"    );
        res.json({ status: "sukses", data: users.rows   });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

app.put('/api/pengguna/:id/role', async (req, res) => {  
    try {    
        const { id } = req.params; const { role } = req.body    ;
        await pool.query("UPDATE pengguna SET role = $1 WHERE id = $2", [role, id]    );
        res.json({ status: "sukses", pesan: "Role berhasil diperbarui!"   });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }    ); }
});

// --- LAPORAN PPSU ---
app.post('/api/laporan', async (req, res) => {
    try {
        const { nama_pegawai, deskripsi_pekerjaan, foto_url, latitude, longitude } = req.body;
        const newReport = await pool.query("INSERT INTO laporan_ppsu (nama_pegawai, deskripsi_pekerjaan, foto_url, latitude, longitude) VALUES ($1, $2, $3, $4, $5) RETURNING *", [nama_pegawai, deskripsi_pekerjaan, foto_url, latitude, longitude]);
        res.status(201).json({ status: "sukses", data: newReport.rows[0] });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
    });

app.get('/api/laporan', async (req, res) => {
    try {
        const allReports = await pool.query("SELECT * FROM laporan_ppsu ORDER BY waktu_laporan DESC");
        res.json({ status: "sukses", data: allReports.rows });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

// --- ABSENSI ---
app.post('/api/absensi', async (req, res) => {
    try {
        const { pengguna_id, latitude, longitude, tipe } = req.body; // tipe: 'masuk' atau 'keluar'
        
        if (tipe === 'masuk') {
        await pool.query("INSERT INTO absensi (pengguna_id, latitude, longitude, status) VALUES ($1, $2, $3, 'hadir')", [pengguna_id, latitude, longitude]);
        res.json({ status: "sukses", pesan: "Berhasil Absen Masuk!" });
        } else if (tipe === 'keluar') {
        // Cari absen hari ini yang belum ada waktu keluarnya, lalu update
        await pool.query(`
            UPDATE absensi SET waktu_keluar = CURRENT_TIMESTAMP 
            WHERE id = (SELECT id FROM absensi WHERE pengguna_id = $1 AND waktu_keluar IS NULL ORDER BY waktu_masuk DESC LIMIT 1)
        `, [pengguna_id]);
        res.json({ status: "sukses", pesan: "Berhasil Absen Keluar!" });
        }
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Gagal memproses absensi" }); }
    });

    app.get('/api/absensi', async (req, res) => {
    try {
        // Join dengan tabel pengguna untuk mendapatkan email
        const allAbsen = await pool.query(`
        SELECT a.*, p.email 
        FROM absensi a 
        JOIN pengguna p ON a.pengguna_id = p.id 
        ORDER BY a.waktu_masuk DESC
        `);
        res.json({ status: "sukses", data: allAbsen.rows });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Gagal mengambil data absensi" }); }
});

// --- PERIZINAN / CUTI ---
app.post('/api/perizinan', async (req, res) => {
    try {
        const { pengguna_id, jenis_izin, keterangan, tanggal_mulai, tanggal_selesai } = req.body;
        await pool.query("INSERT INTO perizinan (pengguna_id, jenis_izin, keterangan, tanggal_mulai, tanggal_selesai) VALUES ($1, $2, $3, $4, $5)", [pengguna_id, jenis_izin, keterangan, tanggal_mulai, tanggal_selesai]);
        res.status(201).json({ status: "sukses", pesan: "Pengajuan izin berhasil dikirim!" });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Gagal mengajukan izin" }); }
});

app.get('/api/perizinan', async (req, res) => {
    try {
        const allIzin = await pool.query(`
        SELECT i.*, p.email 
        FROM perizinan i 
        JOIN pengguna p ON i.pengguna_id = p.id 
        ORDER BY i.waktu_pengajuan DESC
        `);
        res.json({ status: "sukses", data: allIzin.rows });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Gagal mengambil data izin" }); }
});

app.put('/api/perizinan/:id/status', async (req, res) => {
    try {
        const { id } = req.params; const { status_validasi } = req.body; // 'disetujui' atau 'ditolak'
        await pool.query("UPDATE perizinan SET status_validasi = $1 WHERE id = $2", [status_validasi, id]);
        res.json({ status: "sukses", pesan: `Izin berhasil ${status_validasi}!` });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Gagal memperbarui status izin" }); }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server API berjalan di http://localhost:${PORT}`));
module.exports = app;