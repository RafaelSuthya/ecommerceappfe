import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
const API_URL = 'https://deploy-ecommerceapp-be.rfqm.xyz/api';

export default function UserOrderRefund() {
  const { state } = useLocation();
  const navigate = useNavigate();
  // Ambil order dari state; fallback ke localStorage bila state hilang
  const order = React.useMemo(() => {
    if (state?.order) return state.order;
    try {
      const raw = localStorage.getItem('lastOrderForRefund');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }, [state?.order]);
  const [reason, setReason] = React.useState('');
  const [photoLink, setPhotoLink] = React.useState('');
  const [videoLink, setVideoLink] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const [showConfirm, setShowConfirm] = React.useState(false);
  // Helper: validasi URL http/https
  const isValidUrl = React.useCallback((u) => {
    try {
      const x = new URL(String(u || '').trim());
      return ['http:', 'https:'].includes(x.protocol);
    } catch { return false; }
  }, []);

  const handlePhotoChange = (e) => {
    setPhotoLink(e.target.value);
  };

  const handleVideoChange = (e) => {
    setVideoLink(e.target.value);
  };

  React.useEffect(() => { /* no cleanup needed for links */ }, []);

  const openConfirm = () => {
    setError('');
    if (!order?.id) { setError('Data pesanan tidak lengkap.'); return; }
    if (!reason.trim()) { setError('Isi alasan refund terlebih dahulu.'); return; }
    if (!photoLink.trim()) { setError('Masukkan link GDrive untuk foto bukti.'); return; }
    if (photoLink && !isValidUrl(photoLink)) { setError('Link foto tidak valid. Gunakan URL http/https.'); return; }
    if (videoLink && !isValidUrl(videoLink)) { setError('Link video tidak valid. Gunakan URL http/https.'); return; }
    setShowConfirm(true);
  };

  const doSubmitRefund = async () => {
    setError('');
    setShowConfirm(false);
    setBusy(true);
    try {
      const token = localStorage.getItem('userToken');
     const payload = {
        reason,
        buyer_phone: (order?.buyer_phone || '').toString(),
        photo_link: photoLink.trim(),
        video_link: videoLink.trim() || undefined,
      };
      const res = await fetch(`${API_URL}/user/orders/${order.id}/refund`, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(j.message || 'Gagal mengajukan refund');
      }
      alert('Pengajuan refund dikirim ke admin. Pantau status pada daftar pesanan.');
      navigate('/pesanan');
    } catch (e) {
      setError(e.message || 'Terjadi kesalahan');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-root" style={{ background: '#f8f8f8', minHeight: '100vh' }}>
      <style>{`
        .topbar { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; background: #fff; border-bottom: 1px solid #eee; }
        .nav { display: flex; gap: 24px; }
        .nav a { color: #c33; text-decoration: none; font-weight: 600; }
        .container { max-width: 720px; margin: 20px auto; padding: 0 20px; }
        .title { font-size: 24px; color: #c33; margin: 0 0 4px; }
        .note { color: #666; margin-bottom: 12px; }
        .card { background: #fff; border: 1px solid #eee; border-radius: 8px; padding: 16px; }
        /* Hindari textarea melebar keluar card: gunakan border-box dan batasi resize horizontal */
        .card textarea { width: 100%; box-sizing: border-box; resize: vertical; }
        .actions { display: flex; gap: 12px; justify-content: flex-end; }
        .btn { border: none; padding: 10px 14px; border-radius: 6px; cursor: pointer; }
        .btn.primary { background:#c33; color:#fff; }
        .btn.secondary { background:#eee; color:#333; }
        .preview { display:block; margin-top:8px; }
        .preview img { max-width: 220px; max-height: 160px; border-radius:6px; border:1px solid #eee; object-fit: contain; cursor: zoom-in; }
        .preview video { max-width: 260px; max-height: 200px; border-radius:6px; border:1px solid #eee; cursor: zoom-in; }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.35); display:flex; align-items:center; justify-content:center; z-index: 1000; }
        .modal { background: #fff; width: 92%; max-width: 420px; border-radius: 10px; padding: 16px; box-shadow: 0 12px 30px rgba(0,0,0,.25); }
        .modal-title { font-size: 18px; font-weight: 700; color: #c33; margin-bottom: 8px; }
        .modal-sub { color: #555; margin-bottom: 12px; }
        .modal-actions { display:flex; gap:10px; justify-content:flex-end; margin-top: 12px; }
      `}</style>

      <div className='topbar'>
        <img src='/kurin.png' alt='Kurin' style={{ height: 54 }} />
        <div className='nav'>
          <a href='/home'>Home</a>
          <a href='/company-profile'>About Us</a>
          <a href='/terms'>Syarat & Ketentuan</a>
          <a href='/contact'>Contact</a>
          <a href='/profile'>Profile</a>
        </div>
      </div>

      <div className='container'>
        <div className='title'>Pengajuan Refund</div>
        <div className='note'>Unggah bukti dan alasan refund untuk diproses admin.</div>

        {!order && (
          <div className='card'>Data pesanan tidak ditemukan.</div>
        )}

        {order && (
          <div className='card'>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontWeight:700, color:'#c33' }}>{order.buyer_name} • {order.buyer_phone}</div>
              <div style={{ color:'#555' }}>{order.buyer_address}</div>
            </div>

            <label style={{ display:'block', marginBottom: 6 }}>Link GDrive Foto Bukti (wajib)</label>
            <input type='url' placeholder='https://drive.google.com/...' value={photoLink} onChange={handlePhotoChange} style={{ width:'100%', boxSizing:'border-box', padding:'8px 10px', border:'1px solid #ddd', borderRadius:6 }} />
            <div style={{ fontSize:12, color:'#666', marginTop:4 }}>Pastikan link bisa diakses publik (Anyone with the link).</div>

            <label style={{ display:'block', margin:'12px 0 6px' }}>Link GDrive Video (opsional)</label>
            <input type='url' placeholder='https://drive.google.com/...' value={videoLink} onChange={handleVideoChange} style={{ width:'100%', boxSizing:'border-box', padding:'8px 10px', border:'1px solid #ddd', borderRadius:6 }} />

            <label style={{ display:'block', margin:'12px 0 6px' }}>Alasan Refund (wajib)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder='Tuliskan alasan refund Anda...'
              rows={4}
              style={{ width:'100%', maxWidth:'100%', boxSizing:'border-box', padding:'10px 12px', border:'1px solid #ddd', borderRadius:6, resize:'vertical' }}
            />
            {error && <div style={{ color:'#c33', marginTop:8 }}>{error}</div>}

            <div className='actions' style={{ marginTop: 12 }}>
              <button className='btn secondary' disabled={busy} onClick={() => navigate(-1)}>Batal</button>
              <button className='btn primary' disabled={busy} onClick={openConfirm}>{busy ? 'Mengirim...' : 'Kirim Refund'}</button>
            </div>
          </div>
        )}

        {showConfirm && (
          <div className='modal-overlay' onClick={() => setShowConfirm(false)}>
            <div className='modal' onClick={(e) => e.stopPropagation()}>
              <div className='modal-title'>Kirim pengajuan refund?</div>
              <div className='modal-sub'>Pastikan data sudah benar sebelum mengirim.</div>
              <ul style={{ margin:'0 0 8px 18px', color:'#333' }}>
                <li>Pesanan: #{order?.id}</li>
                {photoLink && <li>Foto: {photoLink.slice(0,80)}</li>}
                {videoLink && <li>Video: {videoLink.slice(0,80)}</li>}
                <li>Alasan: {reason.trim().slice(0,80) || '-'}</li>
              </ul>
              <div className='modal-actions'>
                <button className='btn secondary' onClick={() => setShowConfirm(false)}>Batal</button>
                <button className='btn primary' onClick={doSubmitRefund} disabled={busy}>Kirim</button>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
