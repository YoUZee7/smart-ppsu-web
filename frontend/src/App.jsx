import { useState } from 'react';
import axios from 'axios';

function App() {
  const [formData, setFormData] = useState({
    nama_pegawai: '',
    deskripsi_pekerjaan: '',
    foto_url: '',
    latitude: '',
    longitude: ''
  });
  const [statusMsg, setStatusMsg] = useState('');

  // Fungsi untuk menangani ketikan pada kolom input
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Fungsi untuk mengambil titik koordinat GPS
  const getLocation = () => {
    if (!navigator.geolocation) {
      setStatusMsg('Browser Anda tidak mendukung fitur lokasi.');
      return;
    }
    
    setStatusMsg('Sedang mencari lokasi...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData({
          ...formData,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setStatusMsg('Lokasi berhasil didapatkan!');
      },
      (error) => {
        setStatusMsg('Gagal mengambil lokasi. Pastikan izin lokasi (GPS) diaktifkan.');
      }
    );
  };

  // Fungsi untuk mengirim data ke Backend Node.js
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg('Sedang mengirim data...');
    
    try {
      const response = await axios.post('http://localhost:5000/api/laporan', formData);
      if (response.data.status === 'sukses') {
        setStatusMsg('Laporan berhasil dikirim!');
        // Kosongkan form setelah berhasil
        setFormData({ nama_pegawai: '', deskripsi_pekerjaan: '', foto_url: '', latitude: '', longitude: '' });
      }
    } catch (error) {
      console.error(error);
      setStatusMsg('Terjadi kesalahan saat mengirim data ke server.');
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '50px auto', fontFamily: 'sans-serif' }}>
      <h2>Formulir Laporan Smart PPSU</h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div>
          <label>Nama Pegawai:</label><br />
          <input type="text" name="nama_pegawai" value={formData.nama_pegawai} onChange={handleChange} required style={{ width: '100%', padding: '8px' }} />
        </div>
        
        <div>
          <label>Deskripsi Pekerjaan:</label><br />
          <textarea name="deskripsi_pekerjaan" value={formData.deskripsi_pekerjaan} onChange={handleChange} required style={{ width: '100%', padding: '8px' }} rows="4" />
        </div>

        <div>
          <label>URL Foto (Opsional):</label><br />
          <input type="text" name="foto_url" value={formData.foto_url} onChange={handleChange} style={{ width: '100%', padding: '8px' }} />
        </div>

        <div style={{ padding: '10px', backgroundColor: '#f0f0f0', borderRadius: '5px' }}>
          <p style={{ margin: '0 0 10px 0' }}><strong>Geotagging:</strong></p>
          <button type="button" onClick={getLocation} style={{ padding: '8px 12px', cursor: 'pointer' }}>
            📍 Ambil Koordinat Saat Ini
          </button>
          <p style={{ fontSize: '14px', color: '#555' }}>
            Lat: {formData.latitude || '-'} | Long: {formData.longitude || '-'}
          </p>
        </div>

        <button type="submit" style={{ padding: '10px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px' }}>
          Kirim Laporan
        </button>
      </form>

      {statusMsg && (
        <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#e2f3f5', borderRadius: '5px' }}>
          <strong>Status:</strong> {statusMsg}
        </div>
      )}
    </div>
  );
}

export default App;