import React from 'react';
import { API_URL } from '../api/admin';

const groups = [
  {
    name: 'Admin Auth',
    items: [
      { method: 'POST', path: '/admin/login', desc: 'Login admin', usedBy: 'components/AdminLogin' },
      { method: 'POST', path: '/admin/register', desc: 'Register admin', usedBy: 'components/AdminRegister, admin.js' }
    ]
  },
  {
    name: 'Dashboard & Settings',
    items: [
      { method: 'GET', path: '/admin/dashboard', desc: 'Data ringkas dashboard', usedBy: 'components/AdminDashboard, admin.js' },
      { method: 'GET', path: '/admin/settings', desc: 'Ambil konfigurasi perusahaan', usedBy: 'components/AdminDashboard, pages/CompanyProfile, admin.js' },
      { method: 'PUT', path: '/admin/settings/terms', desc: 'Update Syarat & Ketentuan', usedBy: 'components/EditCompanyProfile, admin.js' },
      { method: 'PUT', path: '/admin/settings/contact', desc: 'Update Kontak & Bantuan', usedBy: 'components/EditCompanyProfile, admin.js' },
      { method: 'PUT', path: '/admin/settings/profile', desc: 'Update Profil Perusahaan', usedBy: 'components/EditCompanyProfile, admin.js' }
    ]
  },
  {
    name: 'Categories',
    items: [
      { method: 'GET', path: '/admin/categories', desc: 'Daftar kategori', usedBy: 'components/AdminCategoryList, api/admin.js' },
      { method: 'POST', path: '/admin/categories', desc: 'Tambah kategori', usedBy: 'components/AdminCategoryList, api/admin.js' },
      { method: 'PUT', path: '/admin/categories/:id', desc: 'Ubah kategori', usedBy: 'components/AdminCategoryList, api/admin.js' },
      { method: 'DELETE', path: '/admin/categories/:id', desc: 'Hapus kategori', usedBy: 'components/AdminCategoryList, api/admin.js' }
    ]
  },
  {
    name: 'Products',
    items: [
      { method: 'GET', path: '/admin/products', desc: 'Daftar produk', usedBy: 'components/KatalogProdukList, components/UserHome, pages/CategoryPage, components/AdminDiscounts' },
      { method: 'GET', path: '/admin/products/:id', desc: 'Detail produk', usedBy: 'pages/ProductDetail, pages/CartPage, pages/CheckoutPage, components/AdminOrders, components/AdminOrderDetail, components/AdminCancellations, pages/UserOrdersPage' },
      { method: 'POST', path: '/admin/products', desc: 'Tambah produk', usedBy: 'components/AddKatalogProduk' },
      { method: 'PUT', path: '/admin/products/:id', desc: 'Ubah produk', usedBy: 'components/UpdateKatalogProduk, components/AdminDiscounts' },
      { method: 'DELETE', path: '/admin/products/:id', desc: 'Hapus produk', usedBy: 'components/KatalogProdukList, components/AdminDiscounts' }
    ]
  },
  {
    name: 'Orders',
    items: [
      { method: 'GET', path: '/admin/orders', desc: 'Daftar pesanan', usedBy: 'components/AdminOrders' },
      { method: 'POST', path: '/admin/orders/:id/cancel', desc: 'Batalkan pesanan (admin)', usedBy: 'components/AdminOrders' },
      { method: 'POST', path: '/admin/orders/:id/status', desc: 'Ubah status pesanan', usedBy: 'components/AdminOrders' }
    ]
  },
  {
    name: 'Cancellations',
    items: [
      { method: 'GET', path: '/admin/cancellations', desc: 'Daftar pengajuan pembatalan', usedBy: 'components/AdminCancellations' },
      { method: 'POST', path: '/admin/cancellations/:id/approve', desc: 'Setujui pembatalan', usedBy: 'components/AdminCancellations' },
      { method: 'POST', path: '/admin/cancellations/:id/reject', desc: 'Tolak pembatalan', usedBy: 'components/AdminCancellations' }
    ]
  },
  {
    name: 'User Auth',
    items: [
      { method: 'POST', path: '/user/register', desc: 'Register user', usedBy: 'pages/UserRegister, api/user.js' },
      { method: 'POST', path: '/user/login', desc: 'Login user', usedBy: 'pages/UserLogin, api/user.js' },
      { method: 'POST', path: '/user/email/resend', desc: 'Resend verifikasi email', usedBy: 'pages/UserRegister, api/user.js' },
      { method: 'POST', path: '/user/password/request', desc: 'Request reset password', usedBy: 'pages/UserForgotPassword, api/user.js' },
      { method: 'POST', path: '/user/password/reset', desc: 'Reset password', usedBy: 'pages/UserResetPassword, api/user.js' }
    ]
  },
  {
    name: 'Shipping',
    items: [
      { method: 'GET', path: '/shipping/provinces', desc: 'Daftar provinsi', usedBy: 'pages/CheckoutPage, api/shipping.js' },
      { method: 'GET', path: '/shipping/cities?province_id', desc: 'Daftar kota per provinsi', usedBy: 'pages/CheckoutPage, api/shipping.js' },
      { method: 'GET', path: '/shipping/subdistricts?city_id', desc: 'Daftar kecamatan per kota', usedBy: 'pages/CheckoutPage, api/shipping.js' },
      { method: 'POST', path: '/shipping/cost', desc: 'Hitung ongkir', usedBy: 'pages/CheckoutPage, api/shipping.js' }
    ]
  }
];

const Row = ({ item }) => (
  <tr>
    <td style={{whiteSpace:'nowrap'}}><code>{item.method}</code></td>
    <td><code>{item.path}</code></td>
    <td>{item.desc}</td>
    <td style={{color:'#555'}}>{item.usedBy}</td>
  </tr>
);

export default function ApiDocs() {
  const full = (path) => `${API_URL}${path}`;
  return (
    <div style={{maxWidth:1000, margin:'40px auto', padding:'0 16px'}}>
      <h1 style={{marginBottom:8}}>API Documentation</h1>
      <p style={{marginTop:0}}>Base API URL: <code>{API_URL}</code></p>
      <p style={{color:'#666', marginTop:0}}>Halaman ini merangkum endpoint yang dipakai di seluruh halaman aplikasi.</p>

      {groups.map((g) => (
        <section key={g.name} style={{marginTop:24}}>
          <h2 style={{fontSize:18, borderBottom:'1px solid #eee', paddingBottom:8}}>{g.name}</h2>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead>
              <tr style={{textAlign:'left'}}>
                <th style={{padding:'8px 4px'}}>Method</th>
                <th style={{padding:'8px 4px'}}>Path</th>
                <th style={{padding:'8px 4px'}}>Deskripsi</th>
                <th style={{padding:'8px 4px'}}>Digunakan oleh</th>
              </tr>
            </thead>
            <tbody>
              {g.items.map((it) => (
                <Row key={`${g.name}-${it.method}-${it.path}`} item={it} />
              ))}
            </tbody>
          </table>

          <div style={{marginTop:8, color:'#777'}}>
            <small>Contoh full URL: <code>{full(g.items[0].path)}</code></small>
          </div>
        </section>
      ))}

      <section style={{marginTop:24}}>
        <h2 style={{fontSize:18, borderBottom:'1px solid #eee', paddingBottom:8}}>Catatan</h2>
        <ul>
          <li>Semua endpoint diawali dengan <code>{API_URL}</code>.</li>
          <li>Sesuaikan <code>REACT_APP_API_URL</code> di <code>frontend/.env</code> untuk lingkungan lokal/staging/production.</li>
          <li>Beberapa halaman menggunakan <code>fetch</code> atau <code>axios</code> langsung, namun pola path tetap konsisten seperti di atas.</li>
        </ul>
      </section>
    </div>
  );
}