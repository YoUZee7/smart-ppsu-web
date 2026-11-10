const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware (Satpam & Penerjemah Server)
app.use(cors());
app.use(express.json()); // Wajib agar server bisa membaca JSON dari React nantinya

// Rute REST API Pertama (Endpoint Uji Coba)
app.get('/api/test', (req, res) => {
    res.json({ 
        status: "sukses", 
        pesan: "Halo dari Node.js! REST API Smart PPSU sudah aktif." 
    });
    });

    // Menyalakan Server
    const PORT = 5000;
    app.listen(PORT, () => {
    console.log(`Server API berjalan di http://localhost:${PORT}`);
});