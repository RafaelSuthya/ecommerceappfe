import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { API_URL } from '../api/admin';
import './AdminOrderTracking.css';

export default function AdminOrderTracking() {
  const navigate = useNavigate();
  const location = useLocation();
  const order = location.state?.order || null;
  const [tracking, setTracking] = React.useState(order?.tracking_number || '');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');

  const statusName = String(order?.status?.name || order?.status || '').toLowerCase();
  const canEdit = statusName === 'processing' || statusName === 'shipped';

  const handleSave = async () => {
    const num = String(tracking || '').trim();
    if (!num) { setError('Masukkan nomor resi'); return; }
    if (!order?.id) { setError('Data pesanan tidak valid'); return; }
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/admin/orders/${order.id}/tracking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ tracking_number: num })
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.message || 'Gagal menyimpan nomor resi');
      alert('Nomor resi berhasil disimpan.');
      navigate('/admin/pesanan');
    } catch (e) {
      setError(e.message || 'Terjadi kesalahan');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="aot-layout">
      <Sidebar />
      <div className="aot-main">
        <div className="aot-topbar">
          <div>
            <h1 className="aot-title">Input Nomor Resi</h1>
            <p className="aot-subtitle">Masukkan nomor resi untuk pesanan ini</p>
          </div>
          <div>
            <button onClick={() => navigate(-1)} className="aot-btn aot-btn-danger">Kembali</button>
          </div>
        </div>

        <div className="aot-page">
          {!order && (
            <div className="aot-empty">Data pesanan tidak ditemukan. Silakan kembali ke daftar pesanan.</div>
          )}

          {order && (
            <div className="aot-content">
              <div className="aot-card">
                <div className="aot-section-title">Informasi Penerima</div>
                <div className="aot-info-grid">
                  <div>Nama Penerima</div>
                  <div className="aot-strong">{order.buyer_name || '-'}</div>
                  <div>No. Telepon</div>
                  <div className="aot-strong">{order.buyer_phone || '-'}</div>
                  <div>Alamat</div>
                  <div className="aot-pre">{order.buyer_address || '-'}</div>
                  <div>Opsi Pengiriman</div>
                  <div className="aot-strong">{order.shipping_option || '-'}</div>
                </div>
              </div>

              <div className="aot-card">
                <div className="aot-section-title">Nomor Resi</div>
                {error && <div className="aot-alert">{error}</div>}
                <input
                  type="text"
                  placeholder="Contoh: 0123-4567-89"
                  value={tracking}
                  onChange={(e) => setTracking(e.target.value)}
                  className="aot-input"
                  disabled={!canEdit || busy}
                />
                <div className="aot-help">
                  Hanya bisa input/ubah saat status <b>Diproses</b> atau <b>Dikirim</b>.
                </div>
                <div className="aot-actions">
                  <button onClick={() => navigate(-1)} className="aot-btn aot-btn-outline-danger" disabled={busy}>Batal</button>
                  <button onClick={handleSave} className="aot-btn aot-btn-danger" disabled={busy || !canEdit}>{busy ? 'Menyimpan...' : 'Simpan Resi'}</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
