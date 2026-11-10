import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.DEV ? 'http://localhost:5000/api' : 'https://smart-ppsu-api.vercel.app/api'; 
const theme = { hijau: '#57B580', biru: '#4D8FC0', bg: '#f4f7f6', putih: '#ffffff', teksGelap: '#2c3e50', teksPudar: '#7f8c8d', hijauBinar: '#10B981', merah: '#ef4444', kuning: '#f59e0b' };

// --- AURA BACKGROUND ---
function AuraBackground({ children }) {
  return (
    <div style={{ position: "relative", overflow: "hidden", minHeight: "100vh" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(0,0,0,0) 0%, rgba(77,210,255,0.12) 28%, rgb(255,255,255) 18%, rgb(53,230,192) 68%, rgb(91,110,245) 100%)", mixBlendMode: "multiply", filter: "blur(130px)", pointerEvents: "none", transform: "translateZ(0)" }} aria-hidden="true" />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(0,0,0,0) 0%, rgba(77,210,255,0.22) 34%, rgb(255,255,255) 66%, rgb(53,230,192) 82%, rgb(91,110,245) 100%)", mixBlendMode: "multiply", filter: "blur(130px)", pointerEvents: "none", transform: "translateZ(0)" }} aria-hidden="true" />
      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: 'flex', flexDirection: 'column' }}>{children}</div>
    </div>
  );
}

// --- IKON SVG ---
const Icons = {
  Logo: ({ color = theme.hijau }) => ( <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg> ),
  Laporan: ({ color = theme.biru }) => ( <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg> ),
  Absensi: ({ color = theme.biru }) => ( <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> ),
  Izin: ({ color = theme.biru }) => ( <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ),
  Chart: ({ color = theme.biru }) => ( <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> ),
  User: ({ color = theme.biru }) => ( <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> ),
  Validasi: ({ color = theme.biru }) => ( <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg> ),
  Home: ({ color = theme.biru }) => ( <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> ),
  Pin: ({ color = theme.biru }) => ( <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg> ),
  Camera: ({ color = theme.biru }) => ( <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg> )
};

function AppHeader({ title, email, onLogout }) {
  return (
    <nav style={{ padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.4)', backdropFilter: 'blur(15px)', borderBottom: '1px solid rgba(255, 255, 255, 0.5)', position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}><h3 style={{margin: 0, fontSize: '20px', fontWeight: '800', color: theme.teksGelap}}>{title}</h3><span style={{fontSize: '12px', color: theme.teksPudar, fontWeight: '500'}}>{email}</span></div>
      <button onClick={onLogout} style={{cursor: 'pointer', padding: '8px 16px', borderRadius: '30px', border: '1px solid rgba(0,0,0,0.1)', backgroundColor: 'rgba(255,255,255,0.7)', color: theme.teksGelap, fontWeight: '700'}}>Keluar</button>
    </nav>
  );
}

// --- 1. KOMPONEN LOGIN & REGISTER ---
function Login({ setUser }) {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); setIsLoading(true); setError('');
    try {
      const res = await axios.post(`${API_URL}/login`, credentials);
      setUser(res.data.data); localStorage.setItem('user', JSON.stringify(res.data.data));
      navigate(res.data.data.role === 'admin' ? '/admin' : '/pegawai');
    } catch (err) { setError(err.response?.data?.pesan || 'Gagal terhubung ke server'); } finally { setIsLoading(false); }
  };

  return (
    <AuraBackground>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(15px)', padding: '40px 30px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '70px', height: '70px', backgroundColor: '#F0FDF4', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', border: '2px solid #D1FAE5' }}><Icons.Logo color={theme.hijau} /></div>
          <h2 style={{ color: '#4D8FC0', margin: '0 0 5px 0', fontSize: '26px', fontWeight: '800' }}>Smart PPSU</h2>
          <p style={{ color: theme.teksPudar, fontSize: '15px', margin: '0 0 25px 0' }}>Sistem Informasi Pegawai</p>
          {error && <div style={{ width: '100%', padding: '12px', backgroundColor: '#FEE2E2', color: theme.merah, borderRadius: '10px', fontSize: '14px', textAlign: 'center', marginBottom: '20px', fontWeight: '600' }}>{error}</div>}
          <div style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.6)', padding: '25px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.8)' }}>
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div><label style={{ display: 'block', color: theme.teksGelap, fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Email</label><input type="email" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none' }} onChange={e => setCredentials({...credentials, email: e.target.value})} /></div>
              <div><label style={{ display: 'block', color: theme.teksGelap, fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Kata Sandi</label><input type="password" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none' }} onChange={e => setCredentials({...credentials, password: e.target.value})} /></div>
              <button type="submit" style={{display: 'none'}}>Submit</button>
            </form>
          </div>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', marginTop: '20px', fontSize: '13px', color: theme.biru, fontWeight: '500' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}><span>Belum punya akun?</span><span onClick={() => navigate('/register')} style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: '700' }}>Daftar Disini</span></div>
            <span onClick={() => navigate('/lupa-password')} style={{ cursor: 'pointer', fontWeight: '600' }}>Lupa Sandi?</span>
          </div>
          <button onClick={handleLogin} disabled={isLoading} style={{ width: '100%', padding: '16px', backgroundColor: theme.hijau, color: 'white', border: 'none', borderRadius: '30px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '30px' }}>{isLoading ? 'Memproses...' : 'Masuk Sekarang'}</button>
        </div>
      </div>
    </AuraBackground>
  );
}

function Register() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault(); setIsLoading(true); setStatus({ type: '', msg: '' });
    try {
      await axios.post(`${API_URL}/register`, formData);
      setStatus({ type: 'success', msg: 'Pendaftaran berhasil! Silakan masuk.' });
      setTimeout(() => navigate('/'), 2000);
    } catch (err) { setStatus({ type: 'error', msg: err.response?.data?.pesan || 'Gagal mendaftar' }); } finally { setIsLoading(false); }
  };

  return (
    <AuraBackground>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(15px)', padding: '40px 30px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h2 style={{ color: '#4D8FC0', margin: '0 0 5px 0', fontSize: '26px', fontWeight: '800' }}>Smart PPSU</h2><p style={{ color: theme.teksPudar, fontSize: '15px', margin: '0 0 25px 0' }}>Daftar Akun Baru</p>
          {status.msg && <div style={{ width: '100%', padding: '12px', backgroundColor: status.type === 'error' ? '#FEE2E2' : '#D1FAE5', color: status.type === 'error' ? theme.merah : theme.hijauBinar, borderRadius: '10px', fontSize: '14px', textAlign: 'center', marginBottom: '20px', fontWeight: '600' }}>{status.msg}</div>}
          <div style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.6)', padding: '25px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.8)' }}>
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div><label style={{ display: 'block', color: theme.teksGelap, fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Email</label><input type="email" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none' }} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
              <div><label style={{ display: 'block', color: theme.teksGelap, fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Kata Sandi</label><input type="password" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none' }} onChange={e => setFormData({...formData, password: e.target.value})} /></div>
              <button type="submit" style={{display: 'none'}}>Submit</button>
            </form>
          </div>
          <button onClick={handleRegister} disabled={isLoading} style={{ width: '100%', padding: '16px', backgroundColor: theme.hijau, color: 'white', border: 'none', borderRadius: '30px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '30px' }}>{isLoading ? 'Memproses...' : 'Daftar Sekarang'}</button>
          <span onClick={() => navigate('/')} style={{ color: theme.teksPudar, fontSize: '14px', marginTop: '20px', cursor: 'pointer', textDecoration: 'underline', fontWeight: '600' }}>Kembali ke Login</span>
        </div>
      </div>
    </AuraBackground>
  );
}

function LupaPassword() {
  const [formData, setFormData] = useState({ email: '', newPassword: '' });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault(); setIsLoading(true); setStatus({ type: '', msg: '' });
    try {
      await axios.post(`${API_URL}/reset-password`, formData);
      setStatus({ type: 'success', msg: 'Kata sandi berhasil diubah!' });
      setTimeout(() => navigate('/'), 2000);
    } catch (err) { setStatus({ type: 'error', msg: err.response?.data?.pesan || 'Gagal mengubah kata sandi' }); } finally { setIsLoading(false); }
  };

  return (
    <AuraBackground>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(15px)', padding: '40px 30px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h2 style={{ color: '#4D8FC0', margin: '0 0 5px 0', fontSize: '26px', fontWeight: '800' }}>Smart PPSU</h2><p style={{ color: theme.teksPudar, fontSize: '15px', margin: '0 0 25px 0' }}>Reset Kata Sandi</p>
          {status.msg && <div style={{ width: '100%', padding: '12px', backgroundColor: status.type === 'error' ? '#FEE2E2' : '#D1FAE5', color: status.type === 'error' ? theme.merah : theme.hijauBinar, borderRadius: '10px', fontSize: '14px', textAlign: 'center', marginBottom: '20px', fontWeight: '600' }}>{status.msg}</div>}
          <div style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.6)', padding: '25px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.8)' }}>
            <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div><label style={{ display: 'block', color: theme.teksGelap, fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Email Anda</label><input type="email" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none' }} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
              <div><label style={{ display: 'block', color: theme.teksGelap, fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Kata Sandi Baru</label><input type="password" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none' }} onChange={e => setFormData({...formData, newPassword: e.target.value})} /></div>
              <button type="submit" style={{display: 'none'}}>Submit</button>
            </form>
          </div>
          <button onClick={handleReset} disabled={isLoading} style={{ width: '100%', padding: '16px', backgroundColor: theme.hijau, color: 'white', border: 'none', borderRadius: '30px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '30px' }}>{isLoading ? 'Memproses...' : 'Ubah Kata Sandi'}</button>
          <span onClick={() => navigate('/')} style={{ color: theme.teksPudar, fontSize: '14px', marginTop: '20px', cursor: 'pointer', textDecoration: 'underline', fontWeight: '600' }}>Batal & Kembali</span>
        </div>
      </div>
    </AuraBackground>
  );
}

// --- 2. PEGAWAI DASHBOARD (MOBILE-FIRST DENGAN FITUR KAMERA NATIVE) ---
function PegawaiDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('beranda');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [isLoading, setIsLoading] = useState(false);

  // States untuk Form
  const [laporanStep, setLaporanStep] = useState(1);
  const [formLaporan, setFormLaporan] = useState({ nama_pegawai: user.email, deskripsi_pekerjaan: '', foto_url: '', latitude: '', longitude: '', progress: 0 });
  const [lokasiAbsen, setLokasiAbsen] = useState({ latitude: '', longitude: '' });
  const [fotoAbsen, setFotoAbsen] = useState(''); // Akan diisi Base64 string dari foto Kamera
  const [formIzin, setFormIzin] = useState({ pengguna_id: user.id, jenis_izin: 'Sakit', keterangan: '', tanggal_mulai: '', tanggal_selesai: '' });
  const [riwayat, setRiwayat] = useState({ absensi: [], laporan: [], izin: [] });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    fetchRiwayat(); 
    return () => window.removeEventListener('resize', handleResize);
  }, [activeTab]);

  const fetchRiwayat = async () => {
    try {
      const resAbs = await axios.get(`${API_URL}/absensi`).catch(() => ({data:{data:[]}}));
      const resLap = await axios.get(`${API_URL}/laporan`).catch(() => ({data:{data:[]}}));
      const resIzin = await axios.get(`${API_URL}/perizinan`).catch(() => ({data:{data:[]}}));
      
      setRiwayat({
        absensi: (resAbs.data.data || []).filter(a => a.email === user.email),
        laporan: (resLap.data.data || []).filter(l => l.nama_pegawai === user.email),
        izin: (resIzin.data.data || []).filter(i => i.email === user.email)
      });
    } catch (error) { console.error("Gagal load riwayat"); }
  };

  const getGPS = (setTargetLocation) => {
    setStatus({ type: 'info', msg: 'Mencari lokasi GPS...' });
    navigator.geolocation.getCurrentPosition(
      (pos) => { 
        setTargetLocation((prev) => ({ ...prev, latitude: pos.coords.latitude, longitude: pos.coords.longitude })); 
        setStatus({ type: 'success', msg: 'Lokasi berhasil dilacak!' }); 
      },
      () => setStatus({ type: 'error', msg: 'Gagal melacak. Pastikan GPS aktif!' })
    );
  };

  // Fungsi Pemicu Native Camera (Merubah Gambar ke Base64 Teks)
  const handleCaptureCamera = (e, setTargetState) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTargetState(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const submitLaporan = async (e) => {
    e.preventDefault(); setIsLoading(true); setStatus({ type: 'info', msg: 'Menyimpan laporan...' });
    try {
      await axios.post(`${API_URL}/laporan`, formLaporan);
      setStatus({ type: 'success', msg: 'Laporan berhasil dikirim!' });
      setFormLaporan({ nama_pegawai: user.email, deskripsi_pekerjaan: '', foto_url: '', latitude: '', longitude: '', progress: 0 });
      setLaporanStep(1);
      setTimeout(() => { setActiveTab('beranda'); setStatus({ type: '', msg: '' }); }, 2000);
    } catch (err) { setStatus({ type: 'error', msg: 'Gagal mengirim laporan.' }); } finally { setIsLoading(false); }
  };

  const submitAbsen = async (tipe) => {
    // Validasi Foto Selfie
    if (!fotoAbsen) {
      setStatus({ type: 'error', msg: 'Wajib melampirkan foto selfie absen!' });
      return;
    }
    setIsLoading(true); setStatus({ type: 'info', msg: `Memproses absen ${tipe}...` });
    try {
      await axios.post(`${API_URL}/absensi`, { pengguna_id: user.id, latitude: lokasiAbsen.latitude, longitude: lokasiAbsen.longitude, tipe });
      setStatus({ type: 'success', msg: `Berhasil absen ${tipe}!` }); 
      setLokasiAbsen({ latitude: '', longitude: '' }); setFotoAbsen('');
      setTimeout(() => { setActiveTab('beranda'); setStatus({ type: '', msg: '' }); }, 2000);
    } catch (err) { setStatus({ type: 'error', msg: 'Gagal memproses absensi.' }); } finally { setIsLoading(false); }
  };

  const submitIzin = async (e) => {
    e.preventDefault(); setIsLoading(true); setStatus({ type: 'info', msg: 'Mengirim pengajuan izin...' });
    try {
      await axios.post(`${API_URL}/perizinan`, formIzin);
      setStatus({ type: 'success', msg: 'Pengajuan izin berhasil dikirim!' });
      setFormIzin({ pengguna_id: user.id, jenis_izin: 'Sakit', keterangan: '', tanggal_mulai: '', tanggal_selesai: '' });
      setTimeout(() => { setActiveTab('riwayat'); setStatus({ type: '', msg: '' }); }, 2000);
    } catch (err) { setStatus({ type: 'error', msg: 'Gagal mengajukan izin.' }); } finally { setIsLoading(false); }
  };

  const sudahAbsenMasuk = riwayat.absensi.some(a => new Date(a.waktu_masuk).toDateString() === new Date().toDateString());

  return (
    <AuraBackground>
      {!isMobile && <AppHeader title="Portal Pegawai" email={user.email} onLogout={onLogout} />}
      <div style={{ maxWidth: '600px', margin: isMobile ? '0 auto' : '30px auto', padding: isMobile ? '20px' : '0 20px', flex: 1, width: '100%', paddingBottom: isMobile ? '100px' : '20px' }}>
        
        {/* -- BERANDA -- */}
        {activeTab === 'beranda' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', marginTop: isMobile ? '10px' : '0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ width: '50px', height: '50px', backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.8)' }}><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=PPSU" alt="Avatar" style={{ width: '100%' }} /></div>
                <div><h3 style={{ margin: 0, color: theme.teksGelap, fontSize: '18px', fontWeight: '800' }}>Halo, {user.email.split('@')[0]}</h3><span style={{ color: theme.teksPudar, fontSize: '12px', fontWeight: '500' }}>{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
              </div>
              {isMobile && <button onClick={onLogout} style={{ padding: '6px 12px', borderRadius: '20px', border: 'none', backgroundColor: '#fee2e2', color: '#ef4444', fontWeight: 'bold' }}>Keluar</button>}
            </div>

            <div style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.6) 100%)', backdropFilter: 'blur(10px)', borderRadius: '24px', padding: '30px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.8)', boxShadow: '0 15px 30px rgba(0,0,0,0.05)', marginBottom: '25px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '10px', color: sudahAbsenMasuk ? theme.hijauBinar : theme.kuning }}><Icons.Absensi color={sudahAbsenMasuk ? theme.hijauBinar : theme.kuning} /> <span style={{ fontWeight: '700' }}>Absen Hari Ini</span></div>
              <h2 style={{ margin: '0 0 5px 0', fontSize: '28px', fontWeight: '800', color: theme.teksGelap }}>{sudahAbsenMasuk ? 'Sudah Absen' : 'Belum Absen'}</h2>
              <p style={{ margin: '0 0 25px 0', fontSize: '13px', color: theme.teksPudar }}>{sudahAbsenMasuk ? 'Terima kasih telah hadir bertugas hari ini.' : 'Anda belum melakukan absensi masuk hari ini.'}</p>
              {!sudahAbsenMasuk && <button onClick={() => {setActiveTab('absensi'); setStatus({type:'', msg:''});}} style={{ width: '100%', padding: '16px', borderRadius: '16px', border: 'none', backgroundColor: theme.hijauBinar, color: '#fff', fontWeight: '800', fontSize: '16px', cursor: 'pointer', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)' }}>Lakukan Absensi Sekarang</button>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px', marginBottom: '30px' }}>
              {[
                { id: 'laporan', icon: <Icons.Laporan color="#3b82f6"/>, title: 'Laporan', desc: 'Buat laporan kerja' },
                { id: 'absensi', icon: <Icons.Absensi color={theme.hijauBinar}/>, title: 'Absensi', desc: 'Lapor masuk/keluar' },
                { id: 'izin', icon: <Icons.Izin color="#f59e0b"/>, title: 'Cuti/Izin', desc: 'Ajukan ketidakhadiran' },
                { id: 'riwayat', icon: <Icons.Chart color="#8b5cf6"/>, title: 'Riwayat', desc: 'Histori aktivitas' }
              ].map(item => (
                <div key={item.id} onClick={() => {setActiveTab(item.id); setStatus({type:'', msg:''});}} style={{ backgroundColor: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)', padding: '20px', borderRadius: '20px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.6)' }}>
                  <div style={{ marginBottom: '10px' }}>{item.icon}</div><h4 style={{ margin: '0 0 5px 0', color: theme.teksGelap, fontSize: '15px', fontWeight: '700' }}>{item.title}</h4><p style={{ margin: 0, fontSize: '11px', color: theme.teksPudar }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* -- ABSENSI (DENGAN KAMERA NATIVE) -- */}
        {activeTab === 'absensi' && (
          <div style={{ backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(10px)', padding: '30px 25px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px', gap: '15px' }}><button onClick={() => setActiveTab('beranda')} style={{ cursor: 'pointer', border: 'none', background: 'rgba(0,0,0,0.05)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold' }}>←</button><h2 style={{ margin: 0, color: theme.teksGelap, fontSize: '20px', fontWeight: '800' }}>Proses Absensi</h2></div>
            
            <div style={{ padding: '20px', backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: '16px', border: '1px dashed rgba(0,0,0,0.2)', marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '10px' }}>1. Lokasi Penugasan (GPS)</label>
              <button type="button" onClick={() => getGPS(setLokasiAbsen)} style={{cursor: 'pointer', padding: '12px 20px', backgroundColor: '#eff6ff', color: theme.biru, border: 'none', borderRadius: '10px', fontWeight: 'bold', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icons.Pin color={theme.biru} /> Dapatkan Koordinat</button>
              {lokasiAbsen.latitude && <div style={{marginTop: '10px', fontSize: '12px', color: theme.hijauBinar, textAlign: 'center', fontWeight: '700'}}>Terdeteksi: {lokasiAbsen.latitude}, {lokasiAbsen.longitude}</div>}
            </div>

            <div style={{ padding: '20px', backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: '16px', border: '1px dashed rgba(0,0,0,0.2)', marginBottom: '25px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '10px' }}>2. Foto Selfie Di Lokasi</label>
              
              {!fotoAbsen ? (
                // Pemicu Native Camera HP (Kamera Depan)
                <input type="file" accept="image/*" capture="user" onChange={(e) => handleCaptureCamera(e, setFotoAbsen)} style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', boxSizing: 'border-box', backgroundColor: '#fff', cursor: 'pointer'}} />
              ) : (
                // Preview Gambar Base64
                <div style={{ textAlign: 'center' }}>
                  <img src={fotoAbsen} alt="Selfie Bukti" style={{ width: '100%', maxHeight: '250px', objectFit: 'cover', borderRadius: '12px', marginBottom: '15px', border: '2px solid #e2e8f0' }} />
                  <button type="button" onClick={() => setFotoAbsen('')} style={{ padding: '10px 20px', background: theme.merah, color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}>Ganti Foto</button>
                </div>
              )}
            </div>

            <div style={{display: 'flex', gap: '15px'}}>
              <button onClick={() => submitAbsen('masuk')} disabled={isLoading || !lokasiAbsen.latitude || !fotoAbsen} style={{flex: 1, padding: '15px', backgroundColor: (!lokasiAbsen.latitude || !fotoAbsen) ? '#cbd5e1' : theme.biru, color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer'}}>Absen Masuk</button>
              <button onClick={() => submitAbsen('keluar')} disabled={isLoading || !lokasiAbsen.latitude || !fotoAbsen} style={{flex: 1, padding: '15px', backgroundColor: (!lokasiAbsen.latitude || !fotoAbsen) ? '#cbd5e1' : theme.kuning, color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer'}}>Absen Pulang</button>
            </div>
            {status.msg && <p style={{color: status.type === 'error' ? theme.merah : theme.hijauBinar, textAlign: 'center', marginTop: '15px', fontWeight: '600'}}>{status.msg}</p>}
          </div>
        )}

        {/* -- LAPORAN (MULTI-STEP DENGAN KAMERA) -- */}
        {activeTab === 'laporan' && (
          <div style={{ backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(10px)', padding: '30px 25px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px', gap: '15px' }}><button onClick={() => setActiveTab('beranda')} style={{ cursor: 'pointer', border: 'none', background: 'rgba(0,0,0,0.05)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold' }}>←</button><h2 style={{ margin: 0, color: theme.teksGelap, fontSize: '20px', fontWeight: '800' }}>Buat Laporan</h2></div>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '25px' }}>
              <div style={{ width: '40px', height: '6px', borderRadius: '3px', backgroundColor: laporanStep >= 1 ? theme.hijauBinar : '#e2e8f0' }}></div>
              <div style={{ width: '40px', height: '6px', borderRadius: '3px', backgroundColor: laporanStep >= 2 ? theme.hijauBinar : '#e2e8f0' }}></div>
            </div>

            {laporanStep === 1 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>Lokasi Pekerjaan (GPS)</label>
                  <button type="button" onClick={() => getGPS(setFormLaporan)} style={{cursor: 'pointer', padding: '12px 20px', backgroundColor: '#eff6ff', color: theme.biru, border: 'none', borderRadius: '10px', fontWeight: 'bold', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icons.Pin color={theme.biru} /> Dapatkan Koordinat</button>
                  {formLaporan.latitude && <div style={{marginTop: '10px', fontSize: '12px', color: theme.hijauBinar, fontWeight: '700'}}>Terdeteksi: {formLaporan.latitude}, {formLaporan.longitude}</div>}
                </div>
                <div><label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>Deskripsi Pekerjaan</label><textarea placeholder="Membersihkan saluran air..." required rows="4" style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none', boxSizing: 'border-box'}} value={formLaporan.deskripsi_pekerjaan} onChange={e => setFormLaporan({...formLaporan, deskripsi_pekerjaan: e.target.value})} /></div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>Progres Pekerjaan</label>
                  <select value={formLaporan.progress} onChange={e => setFormLaporan({...formLaporan, progress: parseInt(e.target.value)})} style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)'}}>
                    <option value={0}>Baru Mulai (0%)</option><option value={50}>Sedang Dikerjakan (50%)</option><option value={100}>Selesai (100%)</option>
                  </select>
                </div>
                <button onClick={() => setLaporanStep(2)} disabled={!formLaporan.latitude || !formLaporan.deskripsi_pekerjaan} style={{padding: '15px', backgroundColor: (!formLaporan.latitude || !formLaporan.deskripsi_pekerjaan) ? '#cbd5e1' : theme.hijau, color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>Selanjutnya</button>
              </div>
            ) : (
              <form onSubmit={submitLaporan} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ padding: '20px', backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: '16px', border: '1px dashed rgba(0,0,0,0.2)' }}>
                  <div style={{textAlign: 'center', marginBottom: '15px'}}><Icons.Camera color={theme.teksPudar} /></div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '10px', textAlign: 'center' }}>Lampirkan Foto Bukti</label>
                  
                  {!formLaporan.foto_url ? (
                    // Pemicu Native Camera (Kamera Belakang)
                    <input type="file" accept="image/*" capture="environment" onChange={(e) => handleCaptureCamera(e, (val) => setFormLaporan({...formLaporan, foto_url: val}))} style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', boxSizing: 'border-box', backgroundColor: '#fff', cursor: 'pointer'}} />
                  ) : (
                    // Preview Gambar Base64
                    <div style={{ textAlign: 'center' }}>
                      <img src={formLaporan.foto_url} alt="Bukti Laporan" style={{ width: '100%', maxHeight: '250px', objectFit: 'cover', borderRadius: '12px', marginBottom: '15px', border: '2px solid #e2e8f0' }} />
                      <button type="button" onClick={() => setFormLaporan({...formLaporan, foto_url: ''})} style={{ padding: '10px 20px', background: theme.merah, color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}>Ganti Foto</button>
                    </div>
                  )}
                </div>
                <div style={{display: 'flex', gap: '15px'}}>
                  <button type="button" onClick={() => setLaporanStep(1)} style={{flex: 1, padding: '15px', backgroundColor: '#e2e8f0', color: theme.teksGelap, border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer'}}>Kembali</button>
                  <button type="submit" disabled={isLoading || !formLaporan.foto_url} style={{flex: 2, padding: '15px', backgroundColor: (!formLaporan.foto_url) ? '#cbd5e1' : theme.hijau, color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer'}}>Simpan Laporan</button>
                </div>
              </form>
            )}
            {status.msg && <p style={{color: status.type === 'error' ? theme.merah : theme.hijauBinar, textAlign: 'center', marginTop: '15px', fontWeight: '600'}}>{status.msg}</p>}
          </div>
        )}

        {/* -- CUTI / IZIN -- */}
        {activeTab === 'izin' && (
          <div style={{ backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(10px)', padding: '30px 25px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px', gap: '15px' }}><button onClick={() => setActiveTab('beranda')} style={{ cursor: 'pointer', border: 'none', background: 'rgba(0,0,0,0.05)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold' }}>←</button><h2 style={{ margin: 0, color: theme.teksGelap, fontSize: '20px', fontWeight: '800' }}>Pengajuan Izin</h2></div>
            <form onSubmit={submitIzin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>Pilih Jenis</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {['Izin', 'Cuti', 'Sakit'].map(jenis => (
                    <div key={jenis} onClick={() => setFormIzin({...formIzin, jenis_izin: jenis})} style={{ flex: 1, padding: '12px', textAlign: 'center', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', border: '1px solid', backgroundColor: formIzin.jenis_izin === jenis ? '#eff6ff' : '#fff', borderColor: formIzin.jenis_izin === jenis ? theme.biru : '#e2e8f0', color: formIzin.jenis_izin === jenis ? theme.biru : theme.teksPudar }}>{jenis}</div>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1 }}><label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>Mulai Tanggal</label><input type="date" required style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', boxSizing: 'border-box'}} value={formIzin.tanggal_mulai} onChange={e => setFormIzin({...formIzin, tanggal_mulai: e.target.value})} /></div>
                <div style={{ flex: 1 }}><label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>Selesai Tanggal</label><input type="date" required style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', boxSizing: 'border-box'}} value={formIzin.tanggal_selesai} onChange={e => setFormIzin({...formIzin, tanggal_selesai: e.target.value})} /></div>
              </div>
              <div><label style={{ display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>Keterangan / Alasan</label><textarea placeholder="Tuliskan alasan lengkap..." required rows="3" style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', boxSizing: 'border-box'}} value={formIzin.keterangan} onChange={e => setFormIzin({...formIzin, keterangan: e.target.value})} /></div>
              <button type="submit" disabled={isLoading} style={{padding: '16px', backgroundColor: theme.hijau, color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>Kirim Pengajuan</button>
            </form>
            {status.msg && <p style={{color: status.type === 'error' ? theme.merah : theme.hijauBinar, textAlign: 'center', marginTop: '15px', fontWeight: '600'}}>{status.msg}</p>}
          </div>
        )}

        {/* -- RIWAYAT (DENGAN TOMBOL KEMBALI) -- */}
        {activeTab === 'riwayat' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* TAMBAHAN: Tombol Kembali untuk Riwayat */}
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', marginTop: isMobile ? '10px' : '0', gap: '15px' }}>
              <button onClick={() => setActiveTab('beranda')} style={{ cursor: 'pointer', border: 'none', background: 'rgba(255,255,255,0.7)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold' }}>←</button>
              <h2 style={{ color: theme.teksGelap, fontWeight: '800', margin: 0 }}>Riwayat Aktivitas</h2>
            </div>
            
            <div style={{ backgroundColor: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(10px)', padding: '20px', borderRadius: '20px' }}>
              <h4 style={{ margin: '0 0 15px 0', color: theme.teksGelap }}>Laporan Saya</h4>
              {riwayat.laporan.length === 0 ? <p style={{fontSize: '12px', color: theme.teksPudar}}>Belum ada laporan.</p> : 
                riwayat.laporan.map(item => (
                  <div key={item.id} style={{ padding: '15px', borderBottom: '1px solid rgba(0,0,0,0.05)', fontSize: '13px' }}>
                    <div style={{fontWeight: '700', color: theme.teksGelap}}>{item.deskripsi_pekerjaan}</div>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '5px', color: theme.teksPudar}}>
                      <span>{new Date(item.waktu_laporan).toLocaleDateString('id-ID')}</span>
                      <span style={{fontWeight: 'bold', color: item.progress === 100 ? theme.hijauBinar : theme.kuning}}>{item.progress}% Selesai</span>
                    </div>
                  </div>
                ))
              }
            </div>

            <div style={{ backgroundColor: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(10px)', padding: '20px', borderRadius: '20px' }}>
              <h4 style={{ margin: '0 0 15px 0', color: theme.teksGelap }}>Riwayat Absensi</h4>
              {riwayat.absensi.length === 0 ? <p style={{fontSize: '12px', color: theme.teksPudar}}>Belum ada absensi.</p> : 
                riwayat.absensi.map(item => (
                  <div key={item.id} style={{ padding: '15px', borderBottom: '1px solid rgba(0,0,0,0.05)', fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{fontWeight: '600'}}>{new Date(item.waktu_masuk).toLocaleDateString('id-ID')}</span>
                    <span style={{color: theme.hijauBinar, fontWeight: 'bold'}}>Hadir</span>
                  </div>
                ))
              }
            </div>

            <div style={{ backgroundColor: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(10px)', padding: '20px', borderRadius: '20px' }}>
              <h4 style={{ margin: '0 0 15px 0', color: theme.teksGelap }}>Status Pengajuan Izin</h4>
              {riwayat.izin.length === 0 ? <p style={{fontSize: '12px', color: theme.teksPudar}}>Belum ada pengajuan izin.</p> : 
                riwayat.izin.map(item => (
                  <div key={item.id} style={{ padding: '15px', borderBottom: '1px solid rgba(0,0,0,0.05)', fontSize: '13px' }}>
                    <div style={{display: 'flex', justifyContent: 'space-between'}}>
                      <span style={{fontWeight: '700', color: theme.teksGelap}}>{item.jenis_izin}</span>
                      <span style={{fontWeight: 'bold', color: item.status_validasi === 'menunggu' ? theme.kuning : item.status_validasi === 'disetujui' ? theme.hijauBinar : theme.merah}}>{item.status_validasi.toUpperCase()}</span>
                    </div>
                    <div style={{marginTop: '5px', color: theme.teksPudar}}>{item.keterangan}</div>
                  </div>
                ))
              }
            </div>

          </div>
        )}
      </div>

      {isMobile && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(15px)', borderTop: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-around', padding: '15px 10px', zIndex: 1000, paddingBottom: 'calc(15px + env(safe-area-inset-bottom))' }}>
          {[
            { id: 'beranda', icon: <Icons.Home color={activeTab === 'beranda' ? theme.hijauBinar : theme.teksPudar} />, label: 'Beranda' },
            { id: 'laporan', icon: <Icons.Laporan color={activeTab === 'laporan' ? theme.hijauBinar : theme.teksPudar} />, label: 'Laporan' },
            { id: 'absensi', icon: <Icons.Absensi color={activeTab === 'absensi' ? theme.hijauBinar : theme.teksPudar} />, label: 'Absensi' },
            { id: 'riwayat', icon: <Icons.Chart color={activeTab === 'riwayat' ? theme.hijauBinar : theme.teksPudar} />, label: 'Riwayat' }
          ].map(item => (
            <div key={item.id} onClick={() => {setActiveTab(item.id); setStatus({type:'', msg:''});}} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
              {item.icon}
              <span style={{ fontSize: '10px', marginTop: '4px', fontWeight: '700', color: activeTab === item.id ? theme.hijauBinar : theme.teksPudar }}>{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </AuraBackground>
  );
}

// --- 3. ADMIN DASHBOARD (DESKTOP ENTERPRISE) ---
function AdminDashboard({ user, onLogout }) {
  const [activeView, setActiveView] = useState('menu'); 
  const [laporan, setLaporan] = useState([]);
  const [pengguna, setPengguna] = useState([]);
  const [absensi, setAbsensi] = useState([]);
  const [perizinan, setPerizinan] = useState([]);
  
  const [selectedLaporan, setSelectedLaporan] = useState(null);
  const [catatanValidasi, setCatatanValidasi] = useState('');

  useEffect(() => { 
    const fetchSemua = async () => {
      try {
        const resLap = await axios.get(`${API_URL}/laporan`).catch(()=>({data:{data:[]}})); setLaporan(resLap.data.data || []);
        const resPeng = await axios.get(`${API_URL}/pengguna`).catch(()=>({data:{data:[]}})); setPengguna(resPeng.data.data || []);
        const resAbs = await axios.get(`${API_URL}/absensi`).catch(()=>({data:{data:[]}})); setAbsensi(resAbs.data.data || []);
        const resIzin = await axios.get(`${API_URL}/perizinan`).catch(()=>({data:{data:[]}})); setPerizinan(resIzin.data.data || []);
      } catch (err) { console.error(err); }
    };
    fetchSemua();
  }, [activeView]);

  const handleRoleChange = async (id, newRole) => {
    try { await axios.put(`${API_URL}/pengguna/${id}/role`, { role: newRole }); const res = await axios.get(`${API_URL}/pengguna`); setPengguna(res.data.data); } catch (err) { alert('Gagal!'); }
  };
  const handleValidasiIzin = async (id, status_validasi) => {
    try { await axios.put(`${API_URL}/perizinan/${id}/status`, { status_validasi }); const res = await axios.get(`${API_URL}/perizinan`); setPerizinan(res.data.data); } catch (err) { alert('Gagal!'); }
  };
  const submitValidasiLaporan = async (status) => {
    try {
      await axios.put(`${API_URL}/laporan/${selectedLaporan.id}/validasi`, { status_validasi: status, catatan_admin: catatanValidasi });
      alert(`Laporan berhasil ${status}!`);
      setSelectedLaporan(null); setCatatanValidasi(''); setActiveView('laporan');
    } catch (err) { alert('Gagal validasi laporan!'); }
  };

  const statistik = {
    pegawai: pengguna.filter(p => p.role === 'pegawai').length,
    hadir: absensi.length,
    izin: perizinan.filter(p => p.status_validasi === 'disetujui').length,
    lapTotal: laporan.length,
    lapSelesai: laporan.filter(l => l.progress === 100).length,
    lapProses: laporan.filter(l => l.progress === 50).length,
    lapBaru: laporan.filter(l => l.progress === 0 || !l.progress).length,
  };

  return (
    <AuraBackground>
      <AppHeader title="Dashboard Kasi Ekbang" email={user.email} onLogout={onLogout} />
      <div style={{ maxWidth: '1200px', margin: '30px auto', padding: '0 20px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
        
        {activeView === 'menu' && (
          <div>
            <h2 style={{ color: theme.teksGelap, marginBottom: '20px', fontWeight: '800' }}>Ringkasan Aktivitas Hari Ini</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '35px' }}>
              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(10px)', padding: '25px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.6)', boxShadow: '0 10px 30px rgba(0,0,0,0.03)' }}><div style={{ color: theme.teksPudar, fontSize: '14px', fontWeight: '600', marginBottom: '10px' }}>Total Personel PPSU</div><div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}><div style={{ padding: '12px', backgroundColor: '#e0e7ff', borderRadius: '12px', color: '#4f46e5' }}><Icons.User /></div><div style={{ fontSize: '32px', fontWeight: '800', color: theme.teksGelap }}>{statistik.pegawai}</div></div></div>
              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(10px)', padding: '25px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.6)', boxShadow: '0 10px 30px rgba(0,0,0,0.03)' }}><div style={{ color: theme.teksPudar, fontSize: '14px', fontWeight: '600', marginBottom: '10px' }}>Hadir Hari Ini</div><div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}><div style={{ padding: '12px', backgroundColor: '#dcfce7', borderRadius: '12px', color: '#16a34a' }}><Icons.Absensi /></div><div style={{ fontSize: '32px', fontWeight: '800', color: theme.teksGelap }}>{statistik.hadir}</div></div></div>
              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(10px)', padding: '25px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.6)', boxShadow: '0 10px 30px rgba(0,0,0,0.03)' }}><div style={{ color: theme.teksPudar, fontSize: '14px', fontWeight: '600', marginBottom: '10px' }}>Izin / Cuti</div><div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}><div style={{ padding: '12px', backgroundColor: '#fef3c7', borderRadius: '12px', color: '#d97706' }}><Icons.Izin /></div><div style={{ fontSize: '32px', fontWeight: '800', color: theme.teksGelap }}>{statistik.izin}</div></div></div>
              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(10px)', padding: '25px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.6)', boxShadow: '0 10px 30px rgba(0,0,0,0.03)' }}><div style={{ color: theme.teksPudar, fontSize: '14px', fontWeight: '600', marginBottom: '10px' }}>Total Laporan</div><div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}><div style={{ padding: '12px', backgroundColor: '#e1effe', borderRadius: '12px', color: '#2563eb' }}><Icons.Laporan /></div><div style={{ fontSize: '32px', fontWeight: '800', color: theme.teksGelap }}>{statistik.lapTotal}</div></div></div>
            </div>
            <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 400px' }}>
                <h3 style={{ color: theme.teksGelap, marginBottom: '20px', fontWeight: '800' }}>Progres Laporan Berjalan</h3>
                <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(10px)', padding: '25px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.6)', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: '12px', border: '1px solid #f1f5f9' }}><div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}><div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: theme.merah }}></div><span style={{ fontWeight: '600', color: theme.teksGelap }}>Baru Mulai (0%)</span></div><span style={{ fontSize: '20px', fontWeight: '800', color: theme.teksGelap }}>{statistik.lapBaru}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: '12px', border: '1px solid #f1f5f9' }}><div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}><div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: theme.kuning }}></div><span style={{ fontWeight: '600', color: theme.teksGelap }}>Sedang Proses (50%)</span></div><span style={{ fontSize: '20px', fontWeight: '800', color: theme.teksGelap }}>{statistik.lapProses}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: '12px', border: '1px solid #f1f5f9' }}><div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}><div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: theme.hijauBinar }}></div><span style={{ fontWeight: '600', color: theme.teksGelap }}>Pekerjaan Selesai (100%)</span></div><span style={{ fontSize: '20px', fontWeight: '800', color: theme.teksGelap }}>{statistik.lapSelesai}</span></div>
                </div>
              </div>
              <div style={{ flex: '1 1 400px' }}>
                <h3 style={{ color: theme.teksGelap, marginBottom: '20px', fontWeight: '800' }}>Akses Cepat Modul</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px' }}>
                  <div onClick={() => setActiveView('laporan')} style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(10px)', padding: '25px 20px', borderRadius: '16px', textAlign: 'center', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.6)', transition: '0.2s', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}><div style={{ marginBottom: '10px' }}><Icons.Chart color={theme.biru} /></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '15px' }}>Semua Laporan</h4></div>
                  <div onClick={() => setActiveView('absensi')} style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(10px)', padding: '25px 20px', borderRadius: '16px', textAlign: 'center', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.6)', transition: '0.2s', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}><div style={{ marginBottom: '10px' }}><Icons.Absensi color={theme.biru} /></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '15px' }}>Data Absensi</h4></div>
                  <div onClick={() => setActiveView('perizinan')} style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(10px)', padding: '25px 20px', borderRadius: '16px', textAlign: 'center', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.6)', transition: '0.2s', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}><div style={{ marginBottom: '10px' }}><Icons.Validasi color={theme.biru} /></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '15px' }}>Validasi Izin</h4></div>
                  <div onClick={() => setActiveView('akun')} style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(10px)', padding: '25px 20px', borderRadius: '16px', textAlign: 'center', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.6)', transition: '0.2s', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}><div style={{ marginBottom: '10px' }}><Icons.User color={theme.biru} /></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '15px' }}>Atur Akun PPSU</h4></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeView === 'laporan' && (
          <div>
            <button onClick={() => setActiveView('menu')} style={{ marginBottom: '15px', cursor: 'pointer', border: 'none', background: 'rgba(255,255,255,0.9)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold' }}>← Kembali</button>
            <div style={{ overflowX: 'auto', backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: '1px solid rgba(255,255,255,0.5)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
                <thead style={{backgroundColor: 'rgba(255, 255, 255, 0.5)', borderBottom: '1px solid rgba(0,0,0,0.1)', textAlign: 'left'}}><tr>
                  <th style={{padding: '15px'}}>Waktu</th><th style={{padding: '15px'}}>Pegawai</th><th style={{padding: '15px'}}>Pekerjaan</th><th style={{padding: '15px'}}>Progress</th><th style={{padding: '15px'}}>Status</th><th style={{padding: '15px'}}>Aksi</th>
                </tr></thead>
                <tbody>{laporan.map(item => (
                  <tr key={item.id} style={{borderBottom: '1px solid rgba(0,0,0,0.05)'}}>
                    <td style={{padding: '15px'}}>{new Date(item.waktu_laporan).toLocaleDateString('id-ID')}</td><td style={{padding: '15px', fontWeight: 'bold'}}>{item.nama_pegawai}</td><td style={{padding: '15px'}}>{item.deskripsi_pekerjaan}</td>
                    <td style={{padding: '15px', fontWeight: 'bold', color: item.progress === 100 ? theme.hijauBinar : theme.kuning}}>{item.progress}%</td>
                    <td style={{padding: '15px', fontWeight: 'bold'}}>{item.status_validasi?.toUpperCase() || 'MENUNGGU'}</td>
                    <td style={{padding: '15px'}}>
                      <button onClick={() => { setSelectedLaporan(item); setActiveView('validasi_laporan'); }} style={{padding: '8px 12px', backgroundColor: theme.biru, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'}}>Lihat & Validasi</button>
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )}

        {activeView === 'validasi_laporan' && selectedLaporan && (
          <div style={{ backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', padding: '30px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.6)', maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px', gap: '15px' }}><button onClick={() => {setActiveView('laporan'); setSelectedLaporan(null);}} style={{ cursor: 'pointer', border: 'none', background: 'rgba(0,0,0,0.05)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold' }}>← Batal</button><h2 style={{ margin: 0, color: theme.teksGelap }}>Validasi Laporan</h2></div>
            
            <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '16px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
              <p><strong>Pegawai:</strong> {selectedLaporan.nama_pegawai}</p>
              <p><strong>Pekerjaan:</strong> {selectedLaporan.deskripsi_pekerjaan}</p>
              <p><strong>Progres Dilaporkan:</strong> {selectedLaporan.progress}%</p>
              <p><strong>Koordinat:</strong> {selectedLaporan.latitude}, {selectedLaporan.longitude}</p>
              <div style={{marginTop: '15px'}}><strong>Foto Bukti:</strong><br/><img src={selectedLaporan.foto_url || 'https://via.placeholder.com/150'} alt="Bukti Pekerjaan" style={{width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '10px', marginTop: '10px', backgroundColor: '#cbd5e1'}} /></div>
            </div>

            <textarea placeholder="Tambahkan catatan (opsional)..." rows="3" value={catatanValidasi} onChange={e => setCatatanValidasi(e.target.value)} style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '20px', boxSizing: 'border-box'}} />
            
            <div style={{ display: 'flex', gap: '15px' }}>
              <button onClick={() => submitValidasiLaporan('disetujui')} style={{flex: 1, padding: '15px', backgroundColor: theme.hijauBinar, color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer'}}>Setujui Laporan</button>
              <button onClick={() => submitValidasiLaporan('ditolak')} style={{flex: 1, padding: '15px', backgroundColor: theme.merah, color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer'}}>Tolak Laporan</button>
            </div>
          </div>
        )}

        {['absensi', 'perizinan', 'akun'].includes(activeView) && (
          <div>
            <button onClick={() => setActiveView('menu')} style={{ marginBottom: '15px', cursor: 'pointer', border: 'none', background: 'rgba(255,255,255,0.9)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold' }}>← Kembali Menu</button>
            <div style={{ overflowX: 'auto', backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: '1px solid rgba(255,255,255,0.5)' }}>
              
              {activeView === 'absensi' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{backgroundColor: 'rgba(255, 255, 255, 0.5)', borderBottom: '1px solid rgba(0,0,0,0.1)', textAlign: 'left'}}><tr><th style={{padding: '15px'}}>Email Pegawai</th><th style={{padding: '15px'}}>Jam Masuk</th><th style={{padding: '15px'}}>Jam Keluar</th><th style={{padding: '15px'}}>Lokasi (GPS)</th></tr></thead>
                  <tbody>{absensi.map(item => (<tr key={item.id} style={{borderBottom: '1px solid rgba(0,0,0,0.05)'}}><td style={{padding: '15px', fontWeight: 'bold'}}>{item.email}</td><td style={{padding: '15px', color: theme.hijauBinar}}>{new Date(item.waktu_masuk).toLocaleString('id-ID')}</td><td style={{padding: '15px', color: item.waktu_keluar ? theme.merah : theme.teksPudar}}>{item.waktu_keluar ? new Date(item.waktu_keluar).toLocaleString('id-ID') : 'Belum Keluar'}</td><td style={{padding: '15px', fontSize: '12px'}}>{item.latitude}, {item.longitude}</td></tr>))}</tbody>
                </table>
              )}

              {activeView === 'perizinan' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{backgroundColor: 'rgba(255, 255, 255, 0.5)', borderBottom: '1px solid rgba(0,0,0,0.1)', textAlign: 'left'}}><tr><th style={{padding: '15px'}}>Email</th><th style={{padding: '15px'}}>Jenis</th><th style={{padding: '15px'}}>Tanggal</th><th style={{padding: '15px'}}>Status</th><th style={{padding: '15px'}}>Aksi</th></tr></thead>
                  <tbody>{perizinan.map(item => (<tr key={item.id} style={{borderBottom: '1px solid rgba(0,0,0,0.05)'}}><td style={{padding: '15px', fontWeight: 'bold'}}>{item.email}</td><td style={{padding: '15px'}}>{item.jenis_izin}<br/><span style={{fontSize: '12px', color: theme.teksPudar}}>{item.keterangan}</span></td><td style={{padding: '15px', fontSize: '13px'}}>{new Date(item.tanggal_mulai).toLocaleDateString('id-ID')} s/d {new Date(item.tanggal_selesai).toLocaleDateString('id-ID')}</td><td style={{padding: '15px', fontWeight: 'bold', color: item.status_validasi === 'menunggu' ? theme.kuning : item.status_validasi === 'disetujui' ? theme.hijauBinar : theme.merah}}>{item.status_validasi.toUpperCase()}</td><td style={{padding: '15px', display: 'flex', gap: '8px'}}>{item.status_validasi === 'menunggu' && (<><button onClick={() => handleValidasiIzin(item.id, 'disetujui')} style={{padding: '6px 12px', backgroundColor: theme.hijauBinar, color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer'}}>Setujui</button><button onClick={() => handleValidasiIzin(item.id, 'ditolak')} style={{padding: '6px 12px', backgroundColor: theme.merah, color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer'}}>Tolak</button></>)}</td></tr>))}</tbody>
                </table>
              )}

              {activeView === 'akun' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{backgroundColor: 'rgba(255, 255, 255, 0.5)', borderBottom: '1px solid rgba(0,0,0,0.1)', textAlign: 'left'}}><tr><th style={{padding: '15px'}}>ID</th><th style={{padding: '15px'}}>Email Akun</th><th style={{padding: '15px'}}>Role</th><th style={{padding: '15px'}}>Ubah Role</th></tr></thead>
                  <tbody>{pengguna.map(item => (<tr key={item.id} style={{borderBottom: '1px solid rgba(0,0,0,0.05)'}}><td style={{padding: '15px'}}>#{item.id}</td><td style={{padding: '15px', fontWeight: 'bold'}}>{item.email}</td><td style={{padding: '15px'}}><span style={{ padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', backgroundColor: item.role === 'admin' ? '#eff6ff' : '#ecfdf5', color: item.role === 'admin' ? '#1d4ed8' : '#047857' }}>{item.role.toUpperCase()}</span></td><td style={{padding: '15px'}}><select value={item.role} onChange={(e) => handleRoleChange(item.id, e.target.value)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none', cursor: 'pointer', backgroundColor: 'rgba(255,255,255,0.5)' }}><option value="pegawai">Set Pegawai</option><option value="admin">Set Admin</option></select></td></tr>))}</tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </AuraBackground>
  );
}

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')) || null);
  const handleLogout = () => { setUser(null); localStorage.removeItem('user'); };
  return (
    <Router>
      <Routes>
        <Route path="/" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/pegawai'} /> : <Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/lupa-password" element={<LupaPassword />} />
        <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" />} />
        <Route path="/pegawai" element={user?.role === 'pegawai' ? <PegawaiDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" />} />
      </Routes>
    </Router>
  );
}