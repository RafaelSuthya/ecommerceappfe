import React, { useEffect, useMemo, useState } from 'react';
import Sidebar from './Sidebar';

const API_URL = "https://deploy-ecommerceapp-be.rfqm.xyz/api";

const currency = (n) => 'Rp.' + Number(n || 0).toLocaleString('id-ID');
const orderCode = (o) => '#' + (o.order_code || ('KURIN' + String(o.id||'').padStart(4,'0')));
const emailOf = (o) => {
  const e = String(o?.user?.email || '').trim();
  if (e) return e;
  const digits = String(o?.buyer_phone || '').replace(/[^0-9]/g, '');
  return digits ? `guest-${digits}@example.com` : '-';
};
const withinRange = (dateStr, from, to) => {
  if (!dateStr) return false;
  const d = new Date(dateStr).getTime();
  const start = from ? new Date(from).getTime() : null;
  const end = to ? new Date(to).getTime() : null;
  if (start && d < start) return false;
  if (end && d > end) return false;
  return true;
};

const downloadCsv = (rows, headers, filename) => {
  const bom = '\uFEFF';
  const escape = (v) => {
    const s = String(v ?? '').replace(/"/g, '""');
    return '"' + s + '"';
  };
  const headerLine = headers.map(h => escape(h.label)).join(',');
  const lines = rows.map(r => headers.map(h => escape(h.get(r))).join(','));
  const csv = [headerLine, ...lines].join('\n');
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 0);
};

export default function AdminReports() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('produk');
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return d.toISOString().slice(0,7); // yyyy-mm
  });
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setError('');
      try {
        const res = await fetch(`${API_URL}/admin/orders`);
        const json = await res.json();
        const arr = Array.isArray(json?.data) ? json.data : [];
        if (!cancelled) setOrders(arr);
      } catch (e) {
        if (!cancelled) setError('Gagal memuat data laporan');
      } finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, []);

  const monthFiltered = useMemo(() => {
    const [y, m] = month.split('-');
    return orders.filter(o => String(o.order_date||'').startsWith(`${y}-${m}`));
  }, [orders, month]);

  const itemsRows = useMemo(() => {
    const rows = [];
    monthFiltered.forEach(o => {
      const email = emailOf(o);
      const date = o.order_date || '';
      const items = Array.isArray(o?.items) ? o.items : [];
      items.forEach(it => {
        rows.push({
          order: o,
          email,
          date,
          product_name: it.product_name,
          variant: it.variant || '',
          quantity: Number(it.quantity||0),
          price: Number(it.price||0),
        });
      });
    });
    return rows;
  }, [monthFiltered]);

  const revenueRows = useMemo(() => {
    return monthFiltered.map(o => {
      const items = Array.isArray(o?.items) ? o.items : [];
      const productTotal = items.reduce((sum, it) => sum + Number(it.price||0)*Number(it.quantity||0), 0);
      const shipping = Math.max(0, Number(o.total||productTotal) - productTotal);
      return {
        order: o,
        email: emailOf(o),
        date: o.order_date || '',
        product_total: productTotal,
        shipping,
        total: Number(o.total||productTotal),
      };
    });
  }, [monthFiltered]);

  const transactionRows = useMemo(() => {
    return monthFiltered.map(o => ({
      order: o,
      email: emailOf(o),
      date: o.order_date || '',
      status: String(o?.status?.name || o?.status || '').toLowerCase(),
      amount: Number(o.total||0),
    }));
  }, [monthFiltered]);

  const exportRows = (type) => {
    const rangeFilter = (r) => withinRange(r.date, fromDate, toDate);
    if (type === 'produk') {
      const headers = [
        { label: 'ID Pesanan', get: (r) => orderCode(r.order) },
        { label: 'Email User', get: (r) => r.email },
        { label: 'Tanggal', get: (r) => r.date },
        { label: 'Produk', get: (r) => r.product_name },
        { label: 'Varian', get: (r) => r.variant },
        { label: 'Jumlah', get: (r) => r.quantity },
        { label: 'Harga Satuan', get: (r) => r.price },
      ];
      downloadCsv(itemsRows.filter(rangeFilter), headers, `laporan-produk-${fromDate||'all'}-${toDate||'all'}.csv`);
    } else if (type === 'pendapatan') {
      const headers = [
        { label: 'ID Pesanan', get: (r) => orderCode(r.order) },
        { label: 'Email User', get: (r) => r.email },
        { label: 'Tanggal', get: (r) => r.date },
        { label: 'Total Produk', get: (r) => r.product_total },
        { label: 'Ongkir', get: (r) => r.shipping },
        { label: 'Total Bayar', get: (r) => r.total },
      ];
      downloadCsv(revenueRows.filter(rangeFilter), headers, `laporan-pendapatan-${fromDate||'all'}-${toDate||'all'}.csv`);
    } else {
      const headers = [
        { label: 'ID Pesanan', get: (r) => orderCode(r.order) },
        { label: 'Email User', get: (r) => r.email },
        { label: 'Tanggal', get: (r) => r.date },
        { label: 'Status', get: (r) => r.status },
        { label: 'Nominal', get: (r) => r.amount },
      ];
      downloadCsv(transactionRows.filter(rangeFilter), headers, `laporan-transaksi-${fromDate||'all'}-${toDate||'all'}.csv`);
    }
  };

  const TabButton = ({ id, label }) => (
    <button
      onClick={() => setActiveTab(id)}
      style={{ background: activeTab===id ? '#e52b2b' : '#fff', color: activeTab===id ? '#fff' : '#c33', border:'1px solid #e52b2b', borderRadius:6, padding:'8px 12px', cursor:'pointer', fontWeight:700 }}
    >{label}</button>
  );

  const MonthSelect = () => (
    <input type="month" value={month} onChange={(e)=>setMonth(e.target.value)} style={{ padding:'8px 10px', border:'1px solid #ddd', borderRadius:6 }} />
  );

  const DateRange = () => (
    <div style={{ display:'flex', gap:8 }}>
      <input type="date" value={fromDate} onChange={(e)=>setFromDate(e.target.value)} style={{ padding:'8px 10px', border:'1px solid #ddd', borderRadius:6 }} />
      <span style={{ alignSelf:'center', color:'#999' }}>s/d</span>
      <input type="date" value={toDate} onChange={(e)=>setToDate(e.target.value)} style={{ padding:'8px 10px', border:'1px solid #ddd', borderRadius:6 }} />
    </div>
  );

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar />
      <div style={{ flex:1 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'20px 30px', borderBottom:'1px solid #f0f0f0' }}>
          <div>
            <h1 style={{ fontSize:'28px', margin:0, fontWeight:'normal' }}>Laporan</h1>
            <p style={{ margin:'5px 0 0', color:'#666' }}>Ringkasan bulanan dengan ekspor per periode tanggal</p>
          </div>
          <a href="/home" style={{ background:'#e52b2b', color:'#fff', padding:'10px 25px', borderRadius:'5px', textDecoration:'none', fontWeight:'bold' }}>Website</a>
        </div>

        <div style={{ padding:'24px 30px' }}>
          <div style={{ display:'flex', gap:8, marginBottom:16 }}>
            <TabButton id="produk" label="Produk Terjual" />
            <TabButton id="pendapatan" label="Pendapatan" />
            <TabButton id="transaksi" label="Transaksi" />
            <div style={{ marginLeft:'auto', display:'flex', gap:12, alignItems:'center' }}>
              <MonthSelect />
              <DateRange />
              <button onClick={() => exportRows(activeTab)} style={{ background:'#e52b2b', color:'#fff', border:'none', borderRadius:6, padding:'8px 12px', cursor:'pointer', fontWeight:700 }}>Export Excel (CSV)</button>
            </div>
          </div>

          {loading ? (
            <div>Memuat data...</div>
          ) : error ? (
            <div style={{ color:'#c33' }}>{error}</div>
          ) : (
            <div style={{ background:'#fff', border:'1px solid #eee', borderRadius:10, overflow:'hidden' }}>
              {/* Produk Terjual */}
              {activeTab === 'produk' && (
                <table style={{ width:'100%', borderCollapse:'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ padding:12, textAlign:'left' }}>ID Pesanan</th>
                      <th style={{ padding:12, textAlign:'left' }}>Email User</th>
                      <th style={{ padding:12, textAlign:'left' }}>Tanggal</th>
                      <th style={{ padding:12, textAlign:'left' }}>Produk</th>
                      <th style={{ padding:12, textAlign:'left' }}>Varian</th>
                      <th style={{ padding:12, textAlign:'right' }}>Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itemsRows.map((r, idx) => (
                      <tr key={idx}>
                        <td style={{ padding:12 }}>{orderCode(r.order)}</td>
                        <td style={{ padding:12 }}>{r.email}</td>
                        <td style={{ padding:12 }}>{r.date}</td>
                        <td style={{ padding:12 }}>{r.product_name}</td>
                        <td style={{ padding:12 }}>{r.variant}</td>
                        <td style={{ padding:12, textAlign:'right' }}>{r.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Pendapatan */}
              {activeTab === 'pendapatan' && (
                <table style={{ width:'100%', borderCollapse:'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ padding:12, textAlign:'left' }}>ID Pesanan</th>
                      <th style={{ padding:12, textAlign:'left' }}>Email User</th>
                      <th style={{ padding:12, textAlign:'left' }}>Tanggal</th>
                      <th style={{ padding:12, textAlign:'right' }}>Total Produk</th>
                      <th style={{ padding:12, textAlign:'right' }}>Ongkir</th>
                      <th style={{ padding:12, textAlign:'right' }}>Total Bayar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revenueRows.map((r, idx) => (
                      <tr key={idx}>
                        <td style={{ padding:12 }}>{orderCode(r.order)}</td>
                        <td style={{ padding:12 }}>{r.email}</td>
                        <td style={{ padding:12 }}>{r.date}</td>
                        <td style={{ padding:12, textAlign:'right' }}>{currency(r.product_total)}</td>
                        <td style={{ padding:12, textAlign:'right' }}>{currency(r.shipping)}</td>
                        <td style={{ padding:12, textAlign:'right' }}>{currency(r.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Transaksi */}
              {activeTab === 'transaksi' && (
                <table style={{ width:'100%', borderCollapse:'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ padding:12, textAlign:'left' }}>ID Pesanan</th>
                      <th style={{ padding:12, textAlign:'left' }}>Email User</th>
                      <th style={{ padding:12, textAlign:'left' }}>Tanggal</th>
                      <th style={{ padding:12, textAlign:'left' }}>Status</th>
                      <th style={{ padding:12, textAlign:'right' }}>Nominal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactionRows.map((r, idx) => (
                      <tr key={idx}>
                        <td style={{ padding:12 }}>{orderCode(r.order)}</td>
                        <td style={{ padding:12 }}>{r.email}</td>
                        <td style={{ padding:12 }}>{r.date}</td>
                        <td style={{ padding:12 }}>{r.status}</td>
                        <td style={{ padding:12, textAlign:'right' }}>{currency(r.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
