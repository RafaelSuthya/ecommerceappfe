import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../api/admin';
import Footer from '../components/Footer';

const fmtTime = (s) => {
  try { return new Date(s || Date.now()).toLocaleString('id-ID'); } catch { return ''; }
};

const labelStatus = (o) => {
  const s = (o?.status?.name || '').toLowerCase();
  if (s === 'shipped') return 'Dikirim';
  if (s === 'delivered') return 'Sampai';
  return null;
};

export default function UserNotificationsPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('userToken');
        const res = await fetch(`${API_URL}/user/orders`, { headers: { 'Accept': 'application/json', 'Authorization': `Bearer ${token}` } });
        const j = await res.json();
        const list = Array.isArray(j?.data) ? j.data : [];
        const uid = Number(localStorage.getItem('userId') || 'NaN');
        const filtered = Number.isFinite(uid) ? list.filter(o => Number(o.user_id) === uid) : list;
        setOrders(filtered);
      } catch {
        setError('Kesalahan jaringan saat memuat notifikasi');
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  const notifications = useMemo(() => {
    const out = [];
    orders.forEach(o => {
      const t = o.updated_at || o.order_date || o.created_at;
      const cost = Number(o?.shipping_cost ?? 0);
      if (cost > 0) out.push({ id: `ongkir-${o.id}`, order: o, time: t, title: 'Admin input ongkir', desc: `Pesanan ID #${o.id} • ${fmtTime(t)}` });
      const tr = String(o?.tracking_number || '').trim();
      if (tr) out.push({ id: `resi-${o.id}`, order: o, time: t, title: 'Admin input nomor resi', desc: `Pesanan ID #${o.id} • ${fmtTime(t)}` });
      const st = labelStatus(o);
      if (st === 'Dikirim') out.push({ id: `dikirim-${o.id}`, order: o, time: t, title: 'Admin ganti status Dikirim', desc: `Pesanan ID #${o.id} • ${fmtTime(t)}` });
      if (st === 'Sampai') out.push({ id: `sampai-${o.id}`, order: o, time: t, title: 'Admin ganti status Sampai', desc: `Pesanan ID #${o.id} • ${fmtTime(t)}` });

      // Cancellations: approval/rejection for buyer requests
      const cancels = Array.isArray(o?.cancellations) ? o.cancellations : [];
      cancels.forEach(c => {
        const when = c.cancellation_date || c.updated_at || t;
        const initiator = String(c?.initiator || '').toLowerCase();
        const decision = String(c?.decision || '').toLowerCase();
        if (initiator === 'buyer' && decision === 'approved') {
          out.push({ id: `cancel-approved-${o.id}-${when}`, order: o, time: when, title: 'Admin menyetujui pembatalan', desc: `Pesanan ID #${o.id} • ${fmtTime(when)}` });
        }
        if (initiator === 'buyer' && decision === 'rejected') {
          out.push({ id: `cancel-rejected-${o.id}-${when}`, order: o, time: when, title: 'Pembatalan ditolak admin', desc: `Pesanan ID #${o.id} • ${fmtTime(when)}` });
        }
      });

      // Refunds: approval/rejection
      const returns = Array.isArray(o?.return_orders) ? o.return_orders : (Array.isArray(o?.returnOrders) ? o.returnOrders : []);
      returns.forEach(r => {
        const when = r.return_date || r.updated_at || t;
        const decision = String(r?.decision || '').toLowerCase();
        if (decision === 'approved') {
          out.push({ id: `refund-approved-${o.id}-${when}`, order: o, time: when, title: 'Admin menyetujui refund', desc: `Pesanan ID #${o.id} • ${fmtTime(when)}` });
        }
        if (decision === 'rejected') {
          out.push({ id: `refund-rejected-${o.id}-${when}`, order: o, time: when, title: 'Admin menolak refund', desc: `Pesanan ID #${o.id} • ${fmtTime(when)}` });
        }
      });
    });
    return out.sort((a,b) => new Date(b.time).getTime() - new Date(a.time).getTime());
  }, [orders]);

  return (
    <div className="page-root" style={{ background:'#f8f8f8', minHeight:'100vh' }}>
      <style>{`
        .topbar { display:flex; align-items:center; justify-content:space-between; padding:12px 24px; background:#fff; border-bottom:1px solid #eee; }
        .nav { display:flex; gap:24px; }
        .nav a { color:#c33; text-decoration:none; font-weight:600; }
        .container { max-width:1000px; margin:20px auto; padding:0 20px; }
        .title { font-size:24px; color:#c33; margin:0 0 4px; }
        .note { color:#666; margin-bottom:12px; }
        .card { background:#fff; border:1px solid #eee; border-radius:8px; padding:16px; }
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
        <div className='title'>Notifikasi</div>
        <div className='note'>Info perubahan pengiriman dan status pesanan Anda.</div>

        {loading && (<div className='card'>Memuat notifikasi...</div>)}
        {error && (<div className='card' style={{ color:'#c33' }}>{error}</div>)}
        {!loading && !error && notifications.length === 0 && (
          <div className='card'>Tidak ada notifikasi</div>
        )}
        {!loading && !error && notifications.length > 0 && (
          <div className='card' style={{ display:'grid', gap:12 }}>
            {notifications.map(n => (
              <div key={n.id} style={{ border:'1px solid #f0f0f0', borderRadius:8, padding:12, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ color:'#c33', fontWeight:700 }}>{n.title}</div>
                  <div style={{ color:'#555' }}>{n.desc}</div>
                </div>
                <button onClick={() => navigate('/pesanan/detail', { state: { order: n.order } })} style={{ background:'#c33', color:'#fff', border:'none', borderRadius:6, padding:'8px 12px', fontWeight:700 }}>Lihat</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

