const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();

// --- MIDDLEWARE CORS MANUAL KHUSUS VERCEL SERVERLESS ---
app.use((req, res, next) => {
    // Izinkan origin spesifik (atau gunakan '*' untuk sementara jika masih gagal)
    const allowedOrigins = [
        'http://localhost:5173',
        'https://smart-ppsu-q614hlyzd-youzee7s-projects.vercel.app',
        'https://smart-ppsu-frontend.vercel.app'
    ];
    
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    } else {
        // Fallback: Jika origin tidak terdaftar, tetap coba berikan akses sementara
        res.setHeader('Access-Control-Allow-Origin', '*'); 
    }

    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
    );

    // Tangani preflight request secara eksplisit
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    
    next();
});

app.use(express.json({ limit: '10mb' })); 
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const uploadToSupabase = async (base64String, folderName) => {
    if (!base64String || !base64String.includes('base64,')) return ''; 
    try {
        const base64Data = base64String.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, 'base64');
        const fileName = `${folderName}/${Date.now()}.jpg`;
        const { error } = await supabase.storage.from('smart-ppsu-fotos').upload(fileName, buffer, { contentType: 'image/jpeg' });
        if (error) throw error;
        return supabase.storage.from('smart-ppsu-fotos').getPublicUrl(fileName).data.publicUrl;
    } catch (err) {
        console.error("Gagal upload foto:", err);
        return '';
    }
};

// --- AUTHENTICATION ---
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await pool.query("SELECT * FROM pengguna WHERE email = $1", [email]);
        if (user.rows.length > 0 && await bcrypt.compare(password, user.rows[0].password)) {
            res.json({ status: "sukses", data: { id: user.rows[0].id, email: user.rows[0].email, role: user.rows[0].role } });
        } else {
            res.status(401).json({ status: "error", pesan: "Email atau Password salah!" });
        }
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

app.post('/api/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        if ((await pool.query("SELECT * FROM pengguna WHERE email = $1", [email])).rows.length > 0) 
            return res.status(400).json({ status: "error", pesan: "Email sudah digunakan!" });
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await pool.query("INSERT INTO pengguna (email, password, role) VALUES ($1, $2, 'pegawai') RETURNING id, email, role", [email, hashedPassword]);
        res.status(201).json({ status: "sukses", data: newUser.rows[0] });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

app.post('/api/reset-password', async (req, res) => {
    try {
        const { email, newPassword } = req.body;
        if ((await pool.query("SELECT * FROM pengguna WHERE email = $1", [email])).rows.length === 0) 
            return res.status(404).json({ status: "error", pesan: "Email tidak ditemukan!" });
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await pool.query("UPDATE pengguna SET password = $1 WHERE email = $2", [hashedPassword, email]);
        res.json({ status: "sukses", pesan: "Kata sandi berhasil diubah!" });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

// --- ROLE MANAGEMENT ---
app.get('/api/pengguna', async (req, res) => {  
    try { res.json({ status: "sukses", data: (await pool.query("SELECT id, email, role FROM pengguna ORDER BY id ASC")).rows }); } 
    catch (err) { res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

app.put('/api/pengguna/:id/role', async (req, res) => {  
    try {    
        await pool.query("UPDATE pengguna SET role = $1 WHERE id = $2", [req.body.role, req.params.id]);
        res.json({ status: "sukses", pesan: "Role berhasil diperbarui!" });
    } catch (err) { res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

// --- LAPORAN PPSU ---
app.post('/api/laporan', async (req, res) => {
    try {
        const { nama_pegawai, deskripsi_pekerjaan, foto_url, latitude, longitude, progress } = req.body;
        const publicFotoUrl = await uploadToSupabase(foto_url, 'laporan');
        const newReport = await pool.query(
            "INSERT INTO laporan_ppsu (nama_pegawai, deskripsi_pekerjaan, foto_url, latitude, longitude, progress) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *", 
            [nama_pegawai, deskripsi_pekerjaan, publicFotoUrl, latitude, longitude, progress || 0]
        );
        res.status(201).json({ status: "sukses", data: newReport.rows[0] });
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

app.get('/api/laporan', async (req, res) => {
    try { res.json({ status: "sukses", data: (await pool.query("SELECT * FROM laporan_ppsu ORDER BY waktu_laporan DESC")).rows }); } 
    catch (err) { res.status(500).json({ status: "error", pesan: "Terjadi kesalahan server" }); }
});

app.put('/api/laporan/:id/validasi', async (req, res) => {
    try {
        await pool.query("UPDATE laporan_ppsu SET status_validasi = $1, catatan_admin = $2 WHERE id = $3", [req.body.status_validasi, req.body.catatan_admin, req.params.id]);
        res.json({ status: "sukses", pesan: "Laporan berhasil divalidasi!" });
    } catch (err) { res.status(500).json({ status: "error", pesan: "Gagal memperbarui status laporan" }); }
});

// --- ABSENSI (LOGIKA MASUK & KELUAR DIPERBARUI) ---
app.post('/api/absensi', async (req, res) => {
    try {
        const { pengguna_id, latitude, longitude, tipe, foto_url } = req.body;
        const publicFotoUrl = await uploadToSupabase(foto_url, 'absensi');
        
        if (tipe === 'masuk') {
            await pool.query(
                "INSERT INTO absensi (pengguna_id, latitude_masuk, longitude_masuk, foto_url_masuk, status) VALUES ($1, $2, $3, $4, 'hadir')", 
                [pengguna_id, latitude, longitude, publicFotoUrl]
            );
            res.json({ status: "sukses", pesan: "Berhasil Absen Masuk!" });
        } else if (tipe === 'keluar') {
            await pool.query(`
                UPDATE absensi SET waktu_keluar = CURRENT_TIMESTAMP, latitude_keluar = $2, longitude_keluar = $3, foto_url_keluar = $4
                WHERE id = (SELECT id FROM absensi WHERE pengguna_id = $1 AND waktu_keluar IS NULL ORDER BY waktu_masuk DESC LIMIT 1)
            `, [pengguna_id, latitude, longitude, publicFotoUrl]);
            res.json({ status: "sukses", pesan: "Berhasil Absen Keluar!" });
        }
    } catch (err) { console.error(err); res.status(500).json({ status: "error", pesan: "Gagal memproses absensi" }); }
});

app.get('/api/absensi', async (req, res) => {
    try {
        const allAbsen = await pool.query(`SELECT a.*, p.email FROM absensi a JOIN pengguna p ON a.pengguna_id = p.id ORDER BY a.waktu_masuk DESC`);
        res.json({ status: "sukses", data: allAbsen.rows });
    } catch (err) { res.status(500).json({ status: "error", pesan: "Gagal mengambil data absensi" }); }
});

// --- PERIZINAN / CUTI ---
app.post('/api/perizinan', async (req, res) => {
    try {
        const { pengguna_id, jenis_izin, keterangan, tanggal_mulai, tanggal_selesai } = req.body;
        await pool.query("INSERT INTO perizinan (pengguna_id, jenis_izin, keterangan, tanggal_mulai, tanggal_selesai) VALUES ($1, $2, $3, $4, $5)", [pengguna_id, jenis_izin, keterangan, tanggal_mulai, tanggal_selesai]);
        res.status(201).json({ status: "sukses", pesan: "Pengajuan izin berhasil dikirim!" });
    } catch (err) { res.status(500).json({ status: "error", pesan: "Gagal mengajukan izin" }); }
});

app.get('/api/perizinan', async (req, res) => {
    try {
        const allIzin = await pool.query(`SELECT i.*, p.email FROM perizinan i JOIN pengguna p ON i.pengguna_id = p.id ORDER BY i.waktu_pengajuan DESC`);
        res.json({ status: "sukses", data: allIzin.rows });
    } catch (err) { res.status(500).json({ status: "error", pesan: "Gagal mengambil data izin" }); }
});

app.put('/api/perizinan/:id/status', async (req, res) => {
    try {
        await pool.query("UPDATE perizinan SET status_validasi = $1 WHERE id = $2", [req.body.status_validasi, req.params.id]);
        res.json({ status: "sukses", pesan: `Izin berhasil ${req.body.status_validasi}!` });
    } catch (err) { res.status(500).json({ status: "error", pesan: "Gagal memperbarui status izin" }); }
});

// Penanganan Route Dasar untuk testing jika backend hidup
app.get('/', (req, res) => {
    res.json({ message: "API Smart PPSU Active" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server API berjalan di http://localhost:${PORT}`));
module.exports = app;