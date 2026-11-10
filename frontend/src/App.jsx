import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';

const theme = { hijau: '#57B580', biru: '#4D8FC0', bg: '#f4f7f6', putih: '#ffffff', teksGelap: '#2c3e50', teksPudar: '#64748B' };

// --- KOMPONEN AURA BACKGROUND ---
function AuraBackground({ children }) {
  return (
    <div style={{ position: "relative", overflow: "hidden", minHeight: "100vh" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(0,0,0,0) 0%, rgba(77,210,255,0.12) 28%, rgb(255,255,255) 18%, rgb(53,230,192) 68%, rgb(91,110,245) 100%)", mixBlendMode: "multiply", filter: "blur(130px)", pointerEvents: "none", transform: "translateZ(0)" }} aria-hidden="true" />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(0,0,0,0) 0%, rgba(77,210,255,0.22) 34%, rgb(255,255,255) 66%, rgb(53,230,192) 82%, rgb(91,110,245) 100%)", mixBlendMode: "multiply", filter: "blur(130px)", pointerEvents: "none", transform: "translateZ(0)" }} aria-hidden="true" />
      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    </div>
  );
}

// --- KOLEKSI IKON SVG ---
const Icons = {
  Logo: ({ color = theme.hijau }) => ( <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg> ),
  Laporan: ({ color = theme.biru }) => ( <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg> ),
  Absensi: ({ color = theme.biru }) => ( <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> ),
  Izin: ({ color = theme.biru }) => ( <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ),
  Chart: ({ color = theme.biru }) => ( <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> ),
  Validasi: ({ color = theme.biru }) => ( <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg> ),
  Akun: ({ color = theme.biru }) => ( <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> ),
  Pin: ({ color = theme.biru }) => ( <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg> )
};

// --- KOMPONEN HEADER (REUSABLE GLASSMORPHISM) ---
function AppHeader({ title, email, onLogout }) {
  return (
    <nav style={{ 
      padding: '15px 30px', 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      backgroundColor: 'rgba(255, 255, 255, 0.2)', 
      backdropFilter: 'blur(15px)', 
      borderBottom: '1px solid rgba(255, 255, 255, 0.4)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
      position: 'sticky', top: 0, zIndex: 100 
    }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <h3 style={{margin: 0, fontSize: '20px', fontWeight: '800', color: theme.teksGelap}}>{title}</h3>
        <span style={{fontSize: '12px', color: theme.teksPudar, fontWeight: '500'}}>{email}</span>
      </div>
      <button onClick={onLogout} style={{cursor: 'pointer', padding: '8px 16px', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.5)', backgroundColor: 'rgba(255,255,255,0.6)', color: theme.teksGelap, fontWeight: '700', transition: '0.2s'}}>Keluar</button>
    </nav>
  );
}

// --- KOMPONEN LOGIN ---
function Login({ setUser }) {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); setIsLoading(true); setError('');
    try {
      const res = await axios.post('http://localhost:5000/api/login', credentials);
      if (res.data.status === 'sukses') {
        const userData = res.data.data;
        setUser(userData); localStorage.setItem('user', JSON.stringify(userData));
        navigate(userData.role === 'admin' ? '/admin' : '/pegawai');
      }
    } catch (err) { setError(err.response?.data?.pesan || 'Gagal terhubung ke server'); } finally { setIsLoading(false); }
  };

  return (
    <AuraBackground>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)', padding: '40px 30px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '70px', height: '70px', backgroundColor: '#F0FDF4', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', border: '2px solid #D1FAE5', boxShadow: '0 4px 10px rgba(87, 181, 128, 0.2)' }}><Icons.Logo color={theme.hijau} /></div>
          <h2 style={{ color: '#4D8FC0', margin: '0 0 5px 0', fontSize: '26px', fontWeight: '800' }}>Smart PPSU</h2><p style={{ color: '#64748B', fontSize: '15px', margin: '0 0 25px 0' }}>Sistem Informasi Pegawai</p>
          {error && <div style={{ width: '100%', padding: '12px', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '10px', fontSize: '14px', textAlign: 'center', marginBottom: '20px', fontWeight: '600', boxSizing: 'border-box' }}>{error}</div>}
          <div style={{ width: '100%', backgroundColor: theme.biru, padding: '25px', borderRadius: '16px', boxSizing: 'border-box' }}>
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div><label style={{ display: 'block', color: '#ffffff', fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Email</label><input type="email" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: 'none', outline: 'none', boxSizing: 'border-box', fontSize: '14px' }} onChange={e => setCredentials({...credentials, email: e.target.value})} /></div>
              <div><label style={{ display: 'block', color: '#ffffff', fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Kata Sandi</label><input type="password" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: 'none', outline: 'none', boxSizing: 'border-box', fontSize: '14px' }} onChange={e => setCredentials({...credentials, password: e.target.value})} /></div>
              <button type="submit" style={{display: 'none'}}>Submit</button>
            </form>
          </div>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', marginTop: '20px', fontSize: '13px', color: theme.biru, fontWeight: '500' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}><span>Belum punya akun?</span><span onClick={() => navigate('/register')} style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: '700' }}>Daftar Disini</span></div>
            <span onClick={() => navigate('/lupa-password')} style={{ cursor: 'pointer', fontWeight: '600' }}>Lupa Sandi?</span>
          </div>
          <button onClick={handleLogin} disabled={isLoading} style={{ width: '100%', padding: '16px', backgroundColor: theme.hijau, color: 'white', border: 'none', borderRadius: '30px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '30px', boxShadow: '0 4px 15px rgba(87, 181, 128, 0.4)' }}>{isLoading ? 'Memproses...' : 'Masuk Sekarang'}</button>
        </div>
      </div>
    </AuraBackground>
  );
}

// --- KOMPONEN REGISTER ---
function Register() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault(); setIsLoading(true); setStatus({ type: '', msg: '' });
    try {
      await axios.post('http://localhost:5000/api/register', formData);
      setStatus({ type: 'success', msg: 'Pendaftaran berhasil! Silakan masuk.' });
      setTimeout(() => navigate('/'), 2000);
    } catch (err) { setStatus({ type: 'error', msg: err.response?.data?.pesan || 'Gagal mendaftar' }); } finally { setIsLoading(false); }
  };

  return (
    <AuraBackground>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)', padding: '40px 30px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h2 style={{ color: '#4D8FC0', margin: '0 0 5px 0', fontSize: '26px', fontWeight: '800' }}>Smart PPSU</h2><p style={{ color: '#64748B', fontSize: '15px', margin: '0 0 25px 0' }}>Daftar Akun Baru</p>
          {status.msg && <div style={{ width: '100%', padding: '12px', backgroundColor: status.type === 'error' ? '#FEE2E2' : '#D1FAE5', color: status.type === 'error' ? '#DC2626' : '#065F46', borderRadius: '10px', fontSize: '14px', textAlign: 'center', marginBottom: '20px', fontWeight: '600', boxSizing: 'border-box' }}>{status.msg}</div>}
          <div style={{ width: '100%', backgroundColor: theme.biru, padding: '25px', borderRadius: '16px', boxSizing: 'border-box' }}>
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div><label style={{ display: 'block', color: '#ffffff', fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Email</label><input type="email" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: 'none', outline: 'none', boxSizing: 'border-box', fontSize: '14px' }} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
              <div><label style={{ display: 'block', color: '#ffffff', fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Kata Sandi</label><input type="password" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: 'none', outline: 'none', boxSizing: 'border-box', fontSize: '14px' }} onChange={e => setFormData({...formData, password: e.target.value})} /></div>
              <button type="submit" style={{display: 'none'}}>Submit</button>
            </form>
          </div>
          <button onClick={handleRegister} disabled={isLoading} style={{ width: '100%', padding: '16px', backgroundColor: theme.hijau, color: 'white', border: 'none', borderRadius: '30px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '30px', boxShadow: '0 4px 15px rgba(87, 181, 128, 0.4)' }}>{isLoading ? 'Memproses...' : 'Daftar Sekarang'}</button>
          <span onClick={() => navigate('/')} style={{ color: '#64748B', fontSize: '14px', marginTop: '20px', cursor: 'pointer', textDecoration: 'underline', fontWeight: '600' }}>Kembali ke Login</span>
        </div>
      </div>
    </AuraBackground>
  );
}

// --- KOMPONEN LUPA PASSWORD ---
function LupaPassword() {
  const [formData, setFormData] = useState({ email: '', newPassword: '' });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault(); setIsLoading(true); setStatus({ type: '', msg: '' });
    try {
      await axios.post('http://localhost:5000/api/reset-password', formData);
      setStatus({ type: 'success', msg: 'Kata sandi berhasil diubah!' });
      setTimeout(() => navigate('/'), 2000);
    } catch (err) { setStatus({ type: 'error', msg: err.response?.data?.pesan || 'Gagal mengubah kata sandi' }); } finally { setIsLoading(false); }
  };

  return (
    <AuraBackground>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)', padding: '40px 30px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h2 style={{ color: '#4D8FC0', margin: '0 0 5px 0', fontSize: '26px', fontWeight: '800' }}>Smart PPSU</h2><p style={{ color: '#64748B', fontSize: '15px', margin: '0 0 25px 0' }}>Reset Kata Sandi</p>
          {status.msg && <div style={{ width: '100%', padding: '12px', backgroundColor: status.type === 'error' ? '#FEE2E2' : '#D1FAE5', color: status.type === 'error' ? '#DC2626' : '#065F46', borderRadius: '10px', fontSize: '14px', textAlign: 'center', marginBottom: '20px', fontWeight: '600', boxSizing: 'border-box' }}>{status.msg}</div>}
          <div style={{ width: '100%', backgroundColor: theme.biru, padding: '25px', borderRadius: '16px', boxSizing: 'border-box' }}>
            <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div><label style={{ display: 'block', color: '#ffffff', fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Email Anda</label><input type="email" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: 'none', outline: 'none', boxSizing: 'border-box', fontSize: '14px' }} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
              <div><label style={{ display: 'block', color: '#ffffff', fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>Kata Sandi Baru</label><input type="password" required style={{ width: '100%', padding: '14px', borderRadius: '10px', border: 'none', outline: 'none', boxSizing: 'border-box', fontSize: '14px' }} onChange={e => setFormData({...formData, newPassword: e.target.value})} /></div>
              <button type="submit" style={{display: 'none'}}>Submit</button>
            </form>
          </div>
          <button onClick={handleReset} disabled={isLoading} style={{ width: '100%', padding: '16px', backgroundColor: theme.hijau, color: 'white', border: 'none', borderRadius: '30px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '30px', boxShadow: '0 4px 15px rgba(87, 181, 128, 0.4)' }}>{isLoading ? 'Memproses...' : 'Ubah Kata Sandi'}</button>
          <span onClick={() => navigate('/')} style={{ color: '#64748B', fontSize: '14px', marginTop: '20px', cursor: 'pointer', textDecoration: 'underline', fontWeight: '600' }}>Batal & Kembali</span>
        </div>
      </div>
    </AuraBackground>
  );
}

// --- KOMPONEN PEGAWAI DASHBOARD ---
function PegawaiDashboard({ user, onLogout }) {
  const [activeView, setActiveView] = useState('menu'); 
  const [formLaporan, setFormLaporan] = useState({ nama_pegawai: user.email, deskripsi_pekerjaan: '', foto_url: '', latitude: '', longitude: '' });
  const [lokasiAbsen, setLokasiAbsen] = useState({ latitude: '', longitude: '' });
  const [formIzin, setFormIzin] = useState({ pengguna_id: user.id, jenis_izin: 'Sakit', keterangan: '', tanggal_mulai: '', tanggal_selesai: '' });
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [isLoading, setIsLoading] = useState(false);

  const getGPS = (setTargetLocation) => {
    setStatus({ type: 'info', msg: 'Mencari lokasi GPS...' });
    navigator.geolocation.getCurrentPosition(
      (pos) => { setTargetLocation((prev) => ({ ...prev, latitude: pos.coords.latitude, longitude: pos.coords.longitude })); setStatus({ type: 'success', msg: 'Lokasi GPS didapatkan!' }); },
      () => setStatus({ type: 'error', msg: 'Gagal mengambil lokasi GPS.' })
    );
  };

  const submitLaporan = async (e) => {
    e.preventDefault(); setIsLoading(true); setStatus({ type: 'info', msg: 'Mengirim laporan...' });
    try {
      await axios.post('http://localhost:5000/api/laporan', formLaporan);
      setStatus({ type: 'success', msg: 'Laporan berhasil dikirim!' });
      setFormLaporan({ ...formLaporan, deskripsi_pekerjaan: '', foto_url: '', latitude: '', longitude: '' });
      setTimeout(() => { setActiveView('menu'); setStatus({ type: '', msg: '' }); }, 2000);
    } catch (err) { setStatus({ type: 'error', msg: 'Gagal mengirim laporan.' }); } finally { setIsLoading(false); }
  };

  const submitAbsen = async (tipe) => {
    setIsLoading(true); setStatus({ type: 'info', msg: `Memproses absen ${tipe}...` });
    try {
      await axios.post('http://localhost:5000/api/absensi', { pengguna_id: user.id, latitude: lokasiAbsen.latitude, longitude: lokasiAbsen.longitude, tipe });
      setStatus({ type: 'success', msg: `Berhasil absen ${tipe}!` }); setLokasiAbsen({ latitude: '', longitude: '' });
      setTimeout(() => { setActiveView('menu'); setStatus({ type: '', msg: '' }); }, 2000);
    } catch (err) { setStatus({ type: 'error', msg: 'Gagal melakukan absen.' }); } finally { setIsLoading(false); }
  };

  const submitIzin = async (e) => {
    e.preventDefault(); setIsLoading(true); setStatus({ type: 'info', msg: 'Mengirim pengajuan izin...' });
    try {
      await axios.post('http://localhost:5000/api/perizinan', formIzin);
      setStatus({ type: 'success', msg: 'Pengajuan izin berhasil dikirim!' });
      setFormIzin({ ...formIzin, keterangan: '', tanggal_mulai: '', tanggal_selesai: '' });
      setTimeout(() => { setActiveView('menu'); setStatus({ type: '', msg: '' }); }, 2000);
    } catch (err) { setStatus({ type: 'error', msg: 'Gagal mengajukan izin.' }); } finally { setIsLoading(false); }
  };

  return (
    <AuraBackground>
      <AppHeader title="Portal Pegawai" email={user.email} onLogout={onLogout} />

      <div style={{ maxWidth: '800px', margin: '30px auto', padding: '0 20px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
        
        {activeView === 'menu' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h2 style={{ color: theme.teksGelap, marginBottom: '30px', fontWeight: '800' }}>Menu Pegawai</h2>
            
            {/* PERBAIKAN: Menggunakan Flexbox agar jajar horizontal murni */}
            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: '20px', width: '100%' }}>
              
              <div onClick={() => {setActiveView('laporan'); setStatus({type:'', msg:''});}} style={{ flex: '1 1 120px', maxWidth: '200px', backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)', padding: '30px 20px', borderRadius: '20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ marginBottom: '15px' }}><Icons.Laporan color={theme.hijau}/></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '16px' }}>Laporan</h4>
              </div>
              
              <div onClick={() => {setActiveView('absensi'); setStatus({type:'', msg:''});}} style={{ flex: '1 1 120px', maxWidth: '200px', backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)', padding: '30px 20px', borderRadius: '20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ marginBottom: '15px' }}><Icons.Absensi color={theme.hijau}/></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '16px' }}>Absensi</h4>
              </div>
              
              <div onClick={() => {setActiveView('perizinan'); setStatus({type:'', msg:''});}} style={{ flex: '1 1 120px', maxWidth: '200px', backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)', padding: '30px 20px', borderRadius: '20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ marginBottom: '15px' }}><Icons.Izin color={theme.hijau}/></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '16px' }}>Izin / Cuti</h4>
              </div>

            </div>
          </div>
        )}

        {/* Tampilan Konten Laporan, Absensi, Perizinan (Sama dengan sebelumnya) */}
        {activeView === 'laporan' && (
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)', padding: '35px 25px', borderRadius: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.05)', border: '1px solid rgba(255,255,255,0.5)' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px', gap: '15px' }}>
              <button onClick={() => setActiveView('menu')} style={{ cursor: 'pointer', border: 'none', background: 'rgba(255,255,255,0.9)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold' }}>← Kembali</button>
              <h2 style={{ margin: 0, color: theme.hijau, fontSize: '20px', fontWeight: '800' }}>Kirim Laporan</h2>
            </div>
            <form onSubmit={submitLaporan} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <textarea placeholder="Deskripsi Kegiatan..." required rows="4" style={{width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none', boxSizing: 'border-box'}} value={formLaporan.deskripsi_pekerjaan} onChange={e => setFormLaporan({...formLaporan, deskripsi_pekerjaan: e.target.value})} />
              <div style={{ padding: '20px', backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: '16px', border: '1px dashed rgba(0,0,0,0.2)' }}>
                <button type="button" onClick={() => getGPS(setFormLaporan)} style={{cursor: 'pointer', padding: '12px 20px', backgroundColor: '#eff6ff', color: theme.biru, border: 'none', borderRadius: '10px', fontWeight: 'bold', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icons.Pin color={theme.biru} /> Deteksi Lokasi</button>
                {formLaporan.latitude && <div style={{marginTop: '15px', fontSize: '13px', color: '#10b981', textAlign: 'center'}}>Titik Ditemukan: {formLaporan.latitude}, {formLaporan.longitude}</div>}
              </div>
              <button type="submit" disabled={isLoading || !formLaporan.latitude} style={{padding: '16px', backgroundColor: (isLoading || !formLaporan.latitude) ? '#cbd5e1' : theme.hijau, color: '#fff', border: 'none', borderRadius: '30px', fontWeight: 'bold', cursor: 'pointer' }}>Kirim Laporan</button>
            </form>
            {status.msg && <p style={{color: status.type === 'error' ? '#ef4444' : '#10b981', textAlign: 'center', marginTop: '15px'}}>{status.msg}</p>}
          </div>
        )}

        {activeView === 'absensi' && (
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)', padding: '35px 25px', borderRadius: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.05)', border: '1px solid rgba(255,255,255,0.5)' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px', gap: '15px' }}>
              <button onClick={() => setActiveView('menu')} style={{ cursor: 'pointer', border: 'none', background: 'rgba(255,255,255,0.9)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold' }}>← Kembali</button>
              <h2 style={{ margin: 0, color: theme.hijau, fontSize: '20px', fontWeight: '800' }}>Kehadiran Harian</h2>
            </div>
            <div style={{ padding: '20px', backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: '16px', border: '1px dashed rgba(0,0,0,0.2)', marginBottom: '20px' }}>
              <button type="button" onClick={() => getGPS(setLokasiAbsen)} style={{cursor: 'pointer', padding: '12px 20px', backgroundColor: '#eff6ff', color: theme.biru, border: 'none', borderRadius: '10px', fontWeight: 'bold', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><Icons.Pin color={theme.biru} /> Deteksi Lokasi Sekarang</button>
              {lokasiAbsen.latitude && <div style={{marginTop: '15px', fontSize: '13px', color: '#10b981', textAlign: 'center'}}>Lokasi Akurat: {lokasiAbsen.latitude}, {lokasiAbsen.longitude}</div>}
            </div>
            <div style={{display: 'flex', gap: '15px', flexWrap: 'wrap'}}>
              <button onClick={() => submitAbsen('masuk')} disabled={isLoading || !lokasiAbsen.latitude} style={{flex: '1 1 100px', padding: '16px', backgroundColor: (isLoading || !lokasiAbsen.latitude) ? '#cbd5e1' : theme.biru, color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer'}}>Absen Masuk</button>
              <button onClick={() => submitAbsen('keluar')} disabled={isLoading || !lokasiAbsen.latitude} style={{flex: '1 1 100px', padding: '16px', backgroundColor: (isLoading || !lokasiAbsen.latitude) ? '#cbd5e1' : '#f59e0b', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer'}}>Absen Keluar</button>
            </div>
            {status.msg && <p style={{color: status.type === 'error' ? '#ef4444' : '#10b981', textAlign: 'center', marginTop: '15px'}}>{status.msg}</p>}
          </div>
        )}

        {activeView === 'perizinan' && (
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)', padding: '35px 25px', borderRadius: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.05)', border: '1px solid rgba(255,255,255,0.5)' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '25px', gap: '15px' }}>
              <button onClick={() => setActiveView('menu')} style={{ cursor: 'pointer', border: 'none', background: 'rgba(255,255,255,0.9)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold' }}>← Kembali</button>
              <h2 style={{ margin: 0, color: theme.hijau, fontSize: '20px', fontWeight: '800' }}>Pengajuan Izin</h2>
            </div>
            <form onSubmit={submitIzin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Jenis Izin</label>
                <select value={formIzin.jenis_izin} onChange={e => setFormIzin({...formIzin, jenis_izin: e.target.value})} style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)'}}>
                  <option value="Sakit">Sakit</option><option value="Cuti">Cuti</option><option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1 }}><label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Mulai Tanggal</label><input type="date" required style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', boxSizing: 'border-box'}} value={formIzin.tanggal_mulai} onChange={e => setFormIzin({...formIzin, tanggal_mulai: e.target.value})} /></div>
                <div style={{ flex: 1 }}><label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Selesai Tanggal</label><input type="date" required style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', boxSizing: 'border-box'}} value={formIzin.tanggal_selesai} onChange={e => setFormIzin({...formIzin, tanggal_selesai: e.target.value})} /></div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Keterangan Tambahan</label>
                <textarea placeholder="Jelaskan alasan izin..." required rows="3" style={{width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.1)', boxSizing: 'border-box'}} value={formIzin.keterangan} onChange={e => setFormIzin({...formIzin, keterangan: e.target.value})} />
              </div>
              <button type="submit" disabled={isLoading} style={{padding: '16px', backgroundColor: theme.hijau, color: '#fff', border: 'none', borderRadius: '30px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>Kirim Pengajuan</button>
            </form>
            {status.msg && <p style={{color: status.type === 'error' ? '#ef4444' : '#10b981', textAlign: 'center', marginTop: '15px'}}>{status.msg}</p>}
          </div>
        )}
      </div>
    </AuraBackground>
  );
}

// --- KOMPONEN ADMIN DASHBOARD ---
function AdminDashboard({ user, onLogout }) {
  const [activeView, setActiveView] = useState('menu'); 
  const [laporan, setLaporan] = useState([]);
  const [pengguna, setPengguna] = useState([]);
  const [absensi, setAbsensi] = useState([]);
  const [perizinan, setPerizinan] = useState([]);

  useEffect(() => { 
    if (activeView === 'laporan') axios.get('http://localhost:5000/api/laporan').then(res => setLaporan(res.data.data)).catch(err => console.error(err));
    if (activeView === 'akun') axios.get('http://localhost:5000/api/pengguna').then(res => setPengguna(res.data.data)).catch(err => console.error(err));
    if (activeView === 'absensi') axios.get('http://localhost:5000/api/absensi').then(res => setAbsensi(res.data.data)).catch(err => console.error(err));
    if (activeView === 'perizinan') axios.get('http://localhost:5000/api/perizinan').then(res => setPerizinan(res.data.data)).catch(err => console.error(err));
  }, [activeView]);

  const handleRoleChange = async (id, newRole) => {
    try { await axios.put(`http://localhost:5000/api/pengguna/${id}/role`, { role: newRole }); const res = await axios.get('http://localhost:5000/api/pengguna'); setPengguna(res.data.data); } catch (err) { alert('Gagal memperbarui role!'); }
  };
  const handleValidasiIzin = async (id, status_validasi) => {
    try { await axios.put(`http://localhost:5000/api/perizinan/${id}/status`, { status_validasi }); const res = await axios.get('http://localhost:5000/api/perizinan'); setPerizinan(res.data.data); } catch (err) { alert('Gagal validasi izin!'); }
  };

  return (
    <AuraBackground>
      <AppHeader title="Admin Center" email={user.email} onLogout={onLogout} />
      
      <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 20px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
        
        {activeView === 'menu' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h2 style={{ color: theme.teksGelap, marginBottom: '30px', fontWeight: '800' }}>Panel Kontrol Utama</h2>
            
            {/* PERBAIKAN: Flexbox untuk Jajar Horizontal murni */}
            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: '20px', width: '100%' }}>
              
              <div onClick={() => setActiveView('laporan')} style={{ flex: '1 1 120px', maxWidth: '220px', backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)', padding: '30px 20px', borderRadius: '20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ marginBottom: '15px' }}><Icons.Chart color={theme.biru} /></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '16px' }}>Data Laporan</h4>
              </div>
              
              <div onClick={() => setActiveView('absensi')} style={{ flex: '1 1 120px', maxWidth: '220px', backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)', padding: '30px 20px', borderRadius: '20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ marginBottom: '15px' }}><Icons.Absensi color={theme.biru} /></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '16px' }}>Data Absensi</h4>
              </div>
              
              <div onClick={() => setActiveView('perizinan')} style={{ flex: '1 1 120px', maxWidth: '220px', backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)', padding: '30px 20px', borderRadius: '20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ marginBottom: '15px' }}><Icons.Validasi color={theme.biru} /></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '16px' }}>Validasi Izin</h4>
              </div>
              
              <div onClick={() => setActiveView('akun')} style={{ flex: '1 1 120px', maxWidth: '220px', backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)', padding: '30px 20px', borderRadius: '20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid rgba(255,255,255,0.5)' }}>
                <div style={{ marginBottom: '15px' }}><Icons.Akun color={theme.biru} /></div><h4 style={{ margin: 0, color: theme.teksGelap, fontSize: '16px' }}>Atur Akun</h4>
              </div>

            </div>
          </div>
        )}

        {/* TABEL-TABEL Admin (Sama dengan sebelumnya) */}
        {['laporan', 'absensi', 'perizinan', 'akun'].includes(activeView) && (
          <div>
            <button onClick={() => setActiveView('menu')} style={{ marginBottom: '15px', cursor: 'pointer', border: 'none', background: 'rgba(255,255,255,0.9)', padding: '10px 15px', borderRadius: '12px', fontWeight: 'bold', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>← Kembali Menu</button>
            <div style={{ overflowX: 'auto', backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(10px)', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: '1px solid rgba(255,255,255,0.5)' }}>
              
              {activeView === 'laporan' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{backgroundColor: 'rgba(255, 255, 255, 0.5)', borderBottom: '1px solid rgba(0,0,0,0.1)', textAlign: 'left'}}><tr>
                    <th style={{padding: '15px'}}>Waktu</th><th style={{padding: '15px'}}>Pegawai</th><th style={{padding: '15px'}}>Pekerjaan</th><th style={{padding: '15px'}}>GPS</th>
                  </tr></thead>
                  <tbody>{laporan.map(item => (<tr key={item.id} style={{borderBottom: '1px solid rgba(0,0,0,0.05)'}}><td style={{padding: '15px'}}>{new Date(item.waktu_laporan).toLocaleString('id-ID')}</td><td style={{padding: '15px'}}>{item.nama_pegawai}</td><td style={{padding: '15px'}}>{item.deskripsi_pekerjaan}</td><td style={{padding: '15px', fontSize: '12px'}}>{item.latitude}, {item.longitude}</td></tr>))}</tbody>
                </table>
              )}

              {activeView === 'absensi' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{backgroundColor: 'rgba(255, 255, 255, 0.5)', borderBottom: '1px solid rgba(0,0,0,0.1)', textAlign: 'left'}}><tr>
                    <th style={{padding: '15px'}}>Email Pegawai</th><th style={{padding: '15px'}}>Jam Masuk</th><th style={{padding: '15px'}}>Jam Keluar</th><th style={{padding: '15px'}}>Lokasi (GPS)</th>
                  </tr></thead>
                  <tbody>
                    {absensi.map(item => (
                      <tr key={item.id} style={{borderBottom: '1px solid rgba(0,0,0,0.05)'}}>
                        <td style={{padding: '15px', fontWeight: 'bold'}}>{item.email}</td>
                        <td style={{padding: '15px', color: '#10b981'}}>{new Date(item.waktu_masuk).toLocaleString('id-ID')}</td>
                        <td style={{padding: '15px', color: item.waktu_keluar ? '#ef4444' : '#94a3b8'}}>{item.waktu_keluar ? new Date(item.waktu_keluar).toLocaleString('id-ID') : 'Belum Keluar'}</td>
                        <td style={{padding: '15px', fontSize: '12px'}}>{item.latitude}, {item.longitude}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeView === 'perizinan' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{backgroundColor: 'rgba(255, 255, 255, 0.5)', borderBottom: '1px solid rgba(0,0,0,0.1)', textAlign: 'left'}}><tr>
                    <th style={{padding: '15px'}}>Email</th><th style={{padding: '15px'}}>Jenis</th><th style={{padding: '15px'}}>Tanggal</th><th style={{padding: '15px'}}>Status</th><th style={{padding: '15px'}}>Aksi</th>
                  </tr></thead>
                  <tbody>
                    {perizinan.map(item => (
                      <tr key={item.id} style={{borderBottom: '1px solid rgba(0,0,0,0.05)'}}>
                        <td style={{padding: '15px', fontWeight: 'bold'}}>{item.email}</td>
                        <td style={{padding: '15px'}}>{item.jenis_izin}<br/><span style={{fontSize: '12px', color: '#64748b'}}>{item.keterangan}</span></td>
                        <td style={{padding: '15px', fontSize: '13px'}}>{new Date(item.tanggal_mulai).toLocaleDateString('id-ID')} s/d {new Date(item.tanggal_selesai).toLocaleDateString('id-ID')}</td>
                        <td style={{padding: '15px', fontWeight: 'bold', color: item.status_validasi === 'menunggu' ? '#f59e0b' : item.status_validasi === 'disetujui' ? '#10b981' : '#ef4444'}}>{item.status_validasi.toUpperCase()}</td>
                        <td style={{padding: '15px', display: 'flex', gap: '8px'}}>
                          {item.status_validasi === 'menunggu' && (
                            <>
                              <button onClick={() => handleValidasiIzin(item.id, 'disetujui')} style={{padding: '6px 12px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer'}}>Setujui</button>
                              <button onClick={() => handleValidasiIzin(item.id, 'ditolak')} style={{padding: '6px 12px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer'}}>Tolak</button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {activeView === 'akun' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{backgroundColor: 'rgba(255, 255, 255, 0.5)', borderBottom: '1px solid rgba(0,0,0,0.1)', textAlign: 'left'}}><tr>
                    <th style={{padding: '15px'}}>ID</th><th style={{padding: '15px'}}>Email Akun</th><th style={{padding: '15px'}}>Role</th><th style={{padding: '15px'}}>Ubah Role</th>
                  </tr></thead>
                  <tbody>
                    {pengguna.map(item => (
                      <tr key={item.id} style={{borderBottom: '1px solid rgba(0,0,0,0.05)'}}>
                        <td style={{padding: '15px'}}>#{item.id}</td><td style={{padding: '15px', fontWeight: 'bold'}}>{item.email}</td>
                        <td style={{padding: '15px'}}><span style={{ padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', backgroundColor: item.role === 'admin' ? '#eff6ff' : '#ecfdf5', color: item.role === 'admin' ? '#1d4ed8' : '#047857' }}>{item.role.toUpperCase()}</span></td>
                        <td style={{padding: '15px'}}>
                          <select value={item.role} onChange={(e) => handleRoleChange(item.id, e.target.value)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.1)', outline: 'none', cursor: 'pointer', backgroundColor: 'rgba(255,255,255,0.5)' }}>
                            <option value="pegawai">Set Pegawai</option><option value="admin">Set Admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </AuraBackground>
  );
}

// --- APP ROUTING UTAMA ---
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