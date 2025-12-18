import React, { useEffect, useState } from "react";
import "../admin.css";
import { useNavigate } from "react-router-dom";
import { getDashboardData } from "../api/admin";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDetail, setShowDetail] = useState(false);
  const [detailTab, setDetailTab] = useState('daily');

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await getDashboardData();
        if (res?.error) {
          throw new Error(res.error);
        }
        const s = res?.dashboard?.stats;
        if (mounted) setStats(s || null);
      } catch (e) {
        if (mounted) setError(e?.message || "Gagal memuat dashboard");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);
  
  const handleAddProduct = () => {
    navigate("/addkatalogproduk");
  };
  const BarChart = ({ data, xKey, yKey, title, valueFormatter }) => {
    const W = 800; const H = 220; const m = 36; const plotW = W - m*2; const plotH = H - m*2;
    const arr = Array.isArray(data) ? data : [];
    const maxY = Math.max(1, ...arr.map(d => Number(d?.[yKey] || 0)));
    const bw = arr.length > 0 ? Math.max(6, Math.floor(plotW / arr.length) - 6) : 0;
    const bars = arr.map((d, i) => {
      const x = m + i * (bw + 6);
      const val = Number(d?.[yKey] || 0);
      const h = Math.round((val / maxY) * plotH);
      const y = H - m - h;
      const label = String(d?.[xKey] || '').slice(0, 10);
      return { x, y, h, label, val };
    });
    return (
      <div style={{ background:'#fff', border:'1px solid #eee', borderRadius:10, padding:12 }}>
        <div style={{ fontWeight:700, color:'#c33', marginBottom:8 }}>{title}</div>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="220">
          <rect x={m} y={m} width={plotW} height={plotH} fill="#fff" stroke="#eee" />
          {bars.map((b, i) => (
            <rect key={i} x={b.x} y={b.y} width={bw} height={b.h} fill="#e52b2b" />
          ))}
          {bars.map((b, i) => (
            <text key={'lbl'+i} x={b.x + bw/2} y={H - m + 14} fontSize="10" textAnchor="middle" fill="#666">{b.label}</text>
          ))}
          <text x={m} y={18} fontSize="12" fill="#666">Max: {valueFormatter ? valueFormatter(maxY) : maxY}</text>
        </svg>
      </div>
    );
  };
  
  return (
    <div className="admin-dashboard-wrapper" style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <div className="sidebar" style={{ width: '200px', backgroundColor: 'white', borderRight: '1px solid #eee', padding: '20px 0' }}>
        <div className="logo" style={{ padding: '0 20px', marginBottom: '30px' }}>
          {/* Gunakan asset dari public folder */}
          <img src="/kurin.png" alt="Kurin" style={{ width: '100px' }} />
        </div>
        
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          <li style={{ padding: '10px 20px', backgroundColor: '#f8f8f8', marginBottom: '5px', color: '#e52b2b', fontWeight: 'bold' }}>
            <span style={{ marginRight: '10px' }}>📊</span> Dashboard
          </li>
          <li 
            style={{ padding: '10px 20px', marginBottom: '5px', cursor: 'pointer' }}
            onClick={() => navigate('/admin/pesanan')}
          >
            <span style={{ marginRight: '10px' }}>🛒</span> Pesanan
          </li>
          <li 
            style={{ padding: '10px 20px', marginBottom: '5px', cursor: 'pointer' }}
            onClick={() => navigate('/admin/refund')}
          >
            <span style={{ marginRight: '10px' }}>↩️</span> Pengembalian
          </li>
          <li 
            style={{ padding: '10px 20px', marginBottom: '5px', cursor: 'pointer' }}
            onClick={() => navigate('/admin/pembatalan')}
          >
            <span style={{ marginRight: '10px' }}>❌</span> Pembatalan
          </li>
          <li 
            style={{ padding: '10px 20px', marginBottom: '5px', cursor: 'pointer' }}
            onClick={() => navigate('/katalogproduk')}
          >
            <span style={{ marginRight: '10px' }}>📦</span> Katalog Produk
          </li>
          <li 
            style={{ padding: '10px 20px', marginBottom: '5px', cursor: 'pointer' }}
            onClick={() => navigate('/admin/kategori')}
          >
            <span style={{ marginRight: '10px' }}>🏷️</span> Kategori
          </li>
          <li 
            style={{ padding: '10px 20px', marginBottom: '5px', cursor: 'pointer' }}
            onClick={() => navigate('/admin/diskon')}
          >
            <span style={{ marginRight: '10px' }}>💰</span> Diskon
          </li>
          <li 
            style={{ padding: '10px 20px', marginBottom: '5px', cursor: 'pointer' }}
            onClick={() => navigate('/admin/laporan')}
          >
            <span style={{ marginRight: '10px' }}>📑</span> Laporan
          </li>
          {/* Hapus menu Refund karena sama dengan Pengembalian */}
          
        </ul>
        
        <div style={{ position: 'absolute', bottom: '20px', width: '180px', padding: '0 20px' }}>
          <div style={{ padding: '10px 0', borderTop: '1px solid #eee', marginTop: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', cursor: 'pointer' }} onClick={() => navigate('/admin/profile')}>
              <span style={{ marginRight: '10px' }}>👤</span> My Profile
            </div>
            <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => { try { localStorage.removeItem('adminToken'); } catch (e) {} navigate('/admin/login'); }}>
              <span style={{ marginRight: '10px' }}>🚪</span> Sign Out
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="main-content" style={{ flex: 1, backgroundColor: 'white' }}>
        {/* Header */}
        <div className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 30px', borderBottom: '1px solid #f0f0f0' }}>
          <div>
            <h1 style={{ fontSize: '28px', margin: 0, fontWeight: 'normal' }}>Dashboard</h1>
            <p style={{ margin: '5px 0 0', color: '#666' }}>Welcome, Admin!</p>
          </div>
          <button
            className="website-btn"
            onClick={() => navigate('/home')}
            style={{ 
              backgroundColor: '#e52b2b', 
              color: 'white', 
              padding: '10px 25px', 
              borderRadius: '5px', 
              border: 'none',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Website
          </button>
        </div>
        
        {/* Statistik ringkas */}
        <div style={{ padding: '30px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
          <div style={{ background:'#e52b2b', color:'#fff', borderRadius:10, padding:20, position:'relative' }} onClick={() => { setShowDetail(true); setDetailTab('daily'); }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div>
                <div style={{ fontSize:16, opacity:0.9 }}>Pesanan (Diproses) Hari Ini</div>
                {loading ? (
                  <div style={{ marginTop:8 }}>Memuat...</div>
                ) : error ? (
                  <div style={{ marginTop:8, color:'#ffe6e6' }}>{error}</div>
                ) : (
                  <div style={{ fontSize:32, fontWeight:800, marginTop:4 }}>{stats?.today?.orders_count ?? 0}</div>
                )}
              </div>
              <div style={{ background:'#fff', color:'#e52b2b', borderRadius:12, width:64, height:64, display:'flex', alignItems:'center', justifyContent:'center', fontSize:32 }}>🛒</div>
            </div>
            <div style={{ marginTop:8, fontSize:12, opacity:0.85 }}>Klik untuk lihat detail per hari/bulan</div>
          </div>

          <div style={{ background:'#e52b2b', color:'#fff', borderRadius:10, padding:20, position:'relative' }} onClick={() => { setShowDetail(true); setDetailTab('monthly'); }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div>
                <div style={{ fontSize:16, opacity:0.9 }}>Penghasilan Hari Ini</div>
                {loading ? (
                  <div style={{ marginTop:8 }}>Memuat...</div>
                ) : error ? (
                  <div style={{ marginTop:8, color:'#ffe6e6' }}>{error}</div>
                ) : (
                  <div style={{ fontSize:32, fontWeight:800, marginTop:4 }}>Rp {Intl.NumberFormat('id-ID').format(Math.round(stats?.today?.revenue ?? 0))}</div>
                )}
              </div>
              <div style={{ background:'#fff', color:'#e52b2b', borderRadius:12, width:64, height:64, display:'flex', alignItems:'center', justifyContent:'center', fontSize:32 }}>💰</div>
            </div>
            <div style={{ marginTop:8, fontSize:12, opacity:0.85 }}>Tidak termasuk ongkir • Klik untuk detail</div>
          </div>
        </div>

        {/* Modal detail statistik */}
        {showDetail && (
          <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.35)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }} onClick={() => setShowDetail(false)}>
            <div style={{ background:'#fff', borderRadius:12, width:'90vw', maxWidth:960, maxHeight:'80vh', overflow:'auto', boxShadow:'0 16px 48px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:16, borderBottom:'1px solid #eee' }}>
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={() => setDetailTab('daily')} style={{ background: detailTab==='daily' ? '#e52b2b' : '#fff', color: detailTab==='daily' ? '#fff' : '#e52b2b', border:'1px solid #e52b2b', borderRadius:8, padding:'8px 12px', fontWeight:700, cursor:'pointer' }}>Per Hari</button>
                  <button onClick={() => setDetailTab('monthly')} style={{ background: detailTab==='monthly' ? '#e52b2b' : '#fff', color: detailTab==='monthly' ? '#fff' : '#e52b2b', border:'1px solid #e52b2b', borderRadius:8, padding:'8px 12px', fontWeight:700, cursor:'pointer' }}>Per Bulan</button>
                </div>
                <button onClick={() => setShowDetail(false)} style={{ background:'#fff', color:'#333', border:'1px solid #ccc', borderRadius:8, padding:'8px 12px', cursor:'pointer' }}>Tutup</button>
              </div>
              <div style={{ padding:16 }}>
                {loading ? (
                  <div>Memuat statistik...</div>
                ) : error ? (
                  <div style={{ color:'#c33' }}>{error}</div>
                ) : detailTab === 'daily' ? (
                  <div style={{ display:'grid', gap:12 }}>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                      <BarChart data={stats?.daily || []} xKey={'date'} yKey={'orders_count'} title={'Grafik Pesanan per Hari'} valueFormatter={(v)=>String(v)} />
                      <BarChart data={stats?.daily || []} xKey={'date'} yKey={'revenue'} title={'Grafik Penghasilan per Hari'} valueFormatter={(v)=>'Rp '+Intl.NumberFormat('id-ID').format(Math.round(v||0))} />
                    </div>
                    <div style={{ overflowX:'auto' }}>
                      <table style={{ width:'100%', borderCollapse:'collapse' }}>
                        <thead>
                          <tr>
                            <th style={{ textAlign:'left', padding:10, borderBottom:'1px solid #eee' }}>Tanggal</th>
                            <th style={{ textAlign:'left', padding:10, borderBottom:'1px solid #eee' }}>Jumlah Pesanan</th>
                            <th style={{ textAlign:'left', padding:10, borderBottom:'1px solid #eee' }}>Penghasilan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(stats?.daily || []).map((row) => (
                            <tr key={`d-${row.date}`}>
                              <td style={{ padding:10, borderBottom:'1px solid #f5f5f5' }}>{row.date}</td>
                              <td style={{ padding:10, borderBottom:'1px solid #f5f5f5' }}>{row.orders_count}</td>
                              <td style={{ padding:10, borderBottom:'1px solid #f5f5f5' }}>Rp {Intl.NumberFormat('id-ID').format(Math.round(row.revenue || 0))}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div style={{ display:'grid', gap:12 }}>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                      <BarChart data={stats?.monthly || []} xKey={'month'} yKey={'orders_count'} title={'Grafik Pesanan per Bulan'} valueFormatter={(v)=>String(v)} />
                      <BarChart data={stats?.monthly || []} xKey={'month'} yKey={'revenue'} title={'Grafik Penghasilan per Bulan'} valueFormatter={(v)=>'Rp '+Intl.NumberFormat('id-ID').format(Math.round(v||0))} />
                    </div>
                    <div style={{ overflowX:'auto' }}>
                      <table style={{ width:'100%', borderCollapse:'collapse' }}>
                        <thead>
                          <tr>
                            <th style={{ textAlign:'left', padding:10, borderBottom:'1px solid #eee' }}>Bulan</th>
                            <th style={{ textAlign:'left', padding:10, borderBottom:'1px solid #eee' }}>Jumlah Pesanan</th>
                            <th style={{ textAlign:'left', padding:10, borderBottom:'1px solid #eee' }}>Penghasilan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(stats?.monthly || []).map((row) => (
                            <tr key={`m-${row.month}`}>
                              <td style={{ padding:10, borderBottom:'1px solid #f5f5f5' }}>{row.month}</td>
                              <td style={{ padding:10, borderBottom:'1px solid #f5f5f5' }}>{row.orders_count}</td>
                              <td style={{ padding:10, borderBottom:'1px solid #f5f5f5' }}>Rp {Intl.NumberFormat('id-ID').format(Math.round(row.revenue || 0))}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Cards */}
        <div className="dashboard-cards" style={{ padding: '0 30px 30px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
          {/* Syarat & Ketentuan Card */}
          <div className="dashboard-card" style={{ 
            backgroundColor: '#e52b2b', 
            borderRadius: '10px', 
            padding: '30px', 
            color: 'white',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ position: 'relative', zIndex: 2 }}>
              <h2 style={{ fontSize: '24px', margin: '0 0 15px', fontWeight: 'normal' }}>Syarat & Ketentuan</h2>
              <button style={{ 
                backgroundColor: 'white', 
                color: '#e52b2b', 
                border: 'none', 
                borderRadius: '50px', 
                padding: '10px 30px', 
                fontWeight: 'bold',
                cursor: 'pointer',
                marginTop: '20px'
              }} onClick={() => navigate('/admin/terms/edit')}>
                Edit
              </button>
            </div>
            <div style={{ 
              position: 'absolute', 
              top: '20px', 
              right: '20px', 
              backgroundColor: 'white', 
              borderRadius: '10px',
              padding: '15px',
              width: '70px',
              height: '70px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ fontSize: '40px' }}>📄</span>
            </div>
          </div>
          
          {/* Kategori Produk Card */}
          <div className="dashboard-card" style={{ 
            backgroundColor: '#e52b2b', 
            borderRadius: '10px', 
            padding: '30px', 
            color: 'white',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ position: 'relative', zIndex: 2 }}>
              <h2 style={{ fontSize: '24px', margin: '0 0 15px', fontWeight: 'normal' }}>Katalog Produk</h2>
              <button 
                onClick={handleAddProduct}
                style={{ 
                backgroundColor: 'white', 
                color: '#e52b2b', 
                border: 'none', 
                borderRadius: '50px', 
                padding: '10px 30px', 
                fontWeight: 'bold',
                cursor: 'pointer',
                marginTop: '20px'
              }}>
                Add
              </button>
            </div>
            <div style={{ 
              position: 'absolute', 
              top: '20px', 
              right: '20px', 
              backgroundColor: 'white', 
              borderRadius: '10px',
              padding: '15px',
              width: '70px',
              height: '70px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ fontSize: '40px' }}>🏷️</span>
            </div>
          </div>
          
          {/* Kontak Bantuan Card */}
          <div className="dashboard-card" style={{ 
            backgroundColor: '#e52b2b', 
            borderRadius: '10px', 
            padding: '30px', 
            color: 'white',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ position: 'relative', zIndex: 2 }}>
              <h2 style={{ fontSize: '24px', margin: '0 0 15px', fontWeight: 'normal' }}>Kontak Bantuan</h2>
              <button style={{ 
                backgroundColor: 'white', 
                color: '#e52b2b', 
                border: 'none', 
                borderRadius: '50px', 
                padding: '10px 30px', 
                fontWeight: 'bold',
                cursor: 'pointer',
                marginTop: '20px'
              }} onClick={() => navigate('/admin/contact/edit')}>
                Edit
              </button>
            </div>
            <div style={{ 
              position: 'absolute', 
              top: '20px', 
              right: '20px', 
              backgroundColor: 'white', 
              borderRadius: '10px',
              padding: '15px',
              width: '70px',
              height: '70px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ fontSize: '40px' }}>🎧</span>
            </div>
          </div>
          
          {/* Profil Perusahaan Card */}
          <div className="dashboard-card" style={{ 
            backgroundColor: '#e52b2b', 
            borderRadius: '10px', 
            padding: '30px', 
            color: 'white',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ position: 'relative', zIndex: 2 }}>
              <h2 style={{ fontSize: '24px', margin: '0 0 15px', fontWeight: 'normal' }}>Profil Perusahaan</h2>
              <button style={{ 
                backgroundColor: 'white', 
                color: '#e52b2b', 
                border: 'none', 
                borderRadius: '50px', 
                padding: '10px 30px', 
                fontWeight: 'bold',
                cursor: 'pointer',
                marginTop: '20px'
              }} onClick={() => navigate('/admin/company-profile/edit')}>
                Edit
              </button>
            </div>
            <div style={{ 
              position: 'absolute', 
              top: '20px', 
              right: '20px', 
              backgroundColor: 'white', 
              borderRadius: '10px',
              padding: '15px',
              width: '70px',
              height: '70px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ fontSize: '40px' }}>🔍</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
