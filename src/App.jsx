import React, { useState, useEffect, useContext, createContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Coffee, X, Search, Clock, Star, User, LogOut, ClipboardList, Settings, CheckCircle, MapPin, Lock, Armchair, QrCode, Quote, Award, ThumbsUp, ArrowRight, Shield } from 'lucide-react';
import './App.css';
import { fetchMenus, createOrder, fetchAllOrders, fetchOccupiedSeats, markOrderDone,fetchMenusFromDB, addMenuToDB, deleteMenuFromDB } from './lib/supabase';

// ============================================================
// WEB SECURITY - XSS Prevention (Client-side)
// DOMPurify digunakan untuk membersihkan input sebelum dirender
// Referensi: Modul 12 - Penerapan Web Security
// ============================================================
import DOMPurify from 'dompurify';

// ============================================================
// WEB OPTIMIZATION - React Query untuk Caching Data API
// useQuery menyimpan hasil fetch di cache → tidak re-fetch
// berulang kali jika data masih fresh (staleTime di main.jsx)
// Referensi: Modul 13 - Web Optimization Demo with React
// ============================================================
import { useQuery } from '@tanstack/react-query';

// ============================================================
// WEB SECURITY - CSRF Token Setup
// Token diambil dari backend satu kali saat app mount,
// lalu dikirim via header X-CSRF-Token pada setiap POST
// Referensi: Modul 12 - Penerapan Web Security
// ============================================================
let csrfToken = null;
async function fetchCsrfToken() {
  try {
    const res = await fetch('http://localhost:5000/api/csrf-token');
    const data = await res.json();
    csrfToken = data.csrfToken;
    console.log('[Security] CSRF Token berhasil diambil dari server');
  } catch {
    console.warn('[Security] Backend Express tidak aktif — CSRF Token tidak tersedia (fitur Supabase tetap berjalan)');
  }
}

// --- 1. CONTEXT SETUP ---
export const CartContext = createContext();
export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const addToCart = (item) => setCart((prev) => [...prev, item]);
  const clearCart = () => setCart([]);
  return (
    <CartContext.Provider value={{ cart, addToCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

// --- 2. DATA SOURCE: MENU ---
const defaultMenus = [
  // KOPI
   { id: 1, name: "Kopi Susu ", category: "Kopi", price: 4000, desc: "Signature warung.", image: "https://i.pinimg.com/736x/23/f4/19/23f41955a2872de79640780b2cc7a4bd.jpg" },
   { id: 2, name: "Kopi Tubruk ", category: "Kopi", price: 4000, desc: "Hitam tradisional.", image: "https://i.pinimg.com/1200x/1d/18/da/1d18da67b3530b4d303ee5bc81c02c5e.jpg" },
   { id: 3, name: "kopi hitam gula aren", category: "Kopi", price: 22000, desc: "Gula aren .", image: "https://www.sadakoffie.com/wp-content/uploads/2017/11/indokampus.jpg" },
   { id: 4, name: "Es kopi", category: "Kopi", price: 24000, desc: "kopi es.", image: "https://i.pinimg.com/736x/a1/65/6f/a1656fdcfff291ac16491e0973e7c5f0.jpg" },
   { id: 5, name: "Kopi kapal api", category: "Kopi", price: 24000, desc: "kapan rabi.", image: "https://img.freepik.com/foto-gratis/kopi-panas-di-dalam-gelas-di-atas-meja-kayu_1150-13458.jpg?semt=ais_hybrid&w=740&q=80" },

  // MINUMAN (Sebelumnya Non-Coffee)
    { id: 6, name: "Es jeruk ", category: "Minuman", price: 4000, desc: "jeruk manis.", image: "https://i.pinimg.com/736x/f8/56/5b/f8565b7442a9df396adc387c8555d8b4.jpg" },
    { id: 7, name: "pop ice durian", category: "Minuman", price: 5000, desc: "pop ice.", image: "https://i.pinimg.com/1200x/d9/cf/93/d9cf933128eba7a57e968a9afd36fd59.jpg" },
    { id: 8, name: "Teh hangat manis", category: "Minuman", price: 3000, desc: "Teh manis.", image: "https://i.pinimg.com/736x/83/94/d1/8394d18b85011d163bc9c39c3502a6c0.jpg" },
    { id: 9, name: "Teh hangat tawar", category: "Minuman", price: 3000, desc: "Teh tawar.", image: "https://i.pinimg.com/736x/26/ac/1a/26ac1a0e11346a2bab9bb17cf1295c82.jpg" },
    { id: 10, name: "jeruk anget", category: "Minuman", price: 4000, desc: " jeruk asem.", image: "https://i.pinimg.com/1200x/db/48/05/db48059ecad6f62d7e8bb8c632c0e3e3.jpg" },
    { id: 11, name: "jeruk anget manis", category: "Minuman", price: 4000, desc: " jeruk manis.", image: "https://jambiekspres.disway.id/foto_berita/2021/05/26/310a.jpg" },
    { id: 12, name: "Es Teh Manis", category: "Minuman", price: 3000, desc: "Andalan warkop.", image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500" },
    { id: 13, name: "Mineral Water", category: "Minuman", price: 3000, desc: "Air botol dingin.", image: "https://i.pinimg.com/736x/ef/88/0a/ef880a1e7acdcec049e00a394468a3ee.jpg" },
    
    // TAMBAHAN 5 MINUMAN BARU PENDAMPING MIE AYAM
    { id: 14, name: "Es Kelapa Muda", category: "Minuman", price: 8000, desc: "Segar dan menetralisir rasa gurih mie ayam.", image: "https://i.pinimg.com/736x/6e/31/5b/6e315bb2bd65321dad0e2d938824d88e.jpg" },
    { id: 15, name: "Es Lemon Tea", category: "Minuman", price: 6000, desc: "Perpaduan teh dan lemon yang menyegarkan.", image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500" },
    { id: 16, name: "Jus Alpukat", category: "Minuman", price: 12000, desc: "Jus alpukat kental dengan susu cokelat.", image: "https://i.pinimg.com/736x/a5/df/58/a5df58cb2972c04ca6f4a74e08a27eb1.jpg" },
    { id: 17, name: "Es Campur", category: "Minuman", price: 10000, desc: "Cocok untuk hidangan penutup yang manis dan segar.", image: "https://i.pinimg.com/736x/d3/15/61/d31561b16a72201655d812a442995592.jpg" },
    { id: 18, name: "Teh Pucuk Dingin", category: "Minuman", price: 5000, desc: "Pelepas dahaga instan.", image: "https://i.pinimg.com/1200x/cc/04/7e/cc047ee9ee24ebe0c475cd31d233b380.jpg" },

  // CEMILAN
    { id: 32, name: "Cireng Rujak", category: "Cemilan", price: 5000, image: "https://awsimages.detik.net.id/community/media/visual/2022/12/08/resep-cireng-empuk-renyah.jpeg?w=1200" },
    { id: 39, name: "Mendoan Panas", category: "Cemilan", price: 10000, image: "https://img-global.cpcdn.com/steps/029f5aebc05a5482/400x400cq80/photo.jpg" },
    { id: 40, name: "kerupuk", category: "Cemilan", price: 1000, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRz8xy-MUgIDWvev7cavHeqVe4Dt0whSkMqkQ&s" },
  
  // MAKANAN
    { id: 49, name: "Mie Ayam ", category: "Makanan", price: 13000, image: "https://cdn1-production-images-kly.akamaized.net/vM8lSOhUdwyTysWXZgFHPx6QR9A=/0x0:6000x3382/1200x675/filters:quality(75):strip_icc():format(jpeg)/kly-media-production/medias/3524401/original/066199400_1627521905-2021-07-28.jpg" },
    { id: 50, name: "Mie Ayam ceker", category: "Makanan", price: 15000, image: "https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/c1b8a47ec3ee428885b1396044988622~tplv-aphluv4xwc-resize-jpeg:700:0.jpeg" },
    { id: 53, name: "Mie ayam Spesial", category: "Makanan", price: 20000, image: "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/d1f3da0f-c470-49c3-b3c6-0c490d9b6e3e_Go-Biz_20230309_174152.jpeg" },
    { id: 58, name: "Soto Ayam", category: "Makanan", price: 13000, image: "https://cdn.grid.id/crop/0x0:0x0/filters:format(webp):quality(100)/photo/2026/02/24/soto-ayam-beningjpg-20260224022842.jpg" },
   ];

// --- 3. KOMPONEN RECEIPT ---
const Receipt = ({ order, onReset }) => {
  const navigate = useNavigate();

  return (
    <div className="receipt-overlay animate-fade">
      <div className="receipt-paper">
        <div className="receipt-header">
          <h3>MIE AYAM MANG ASEP</h3>
          <p>Jl. Pahlawan No. 123, Purwokerto</p>
          <p>********************************</p>
        </div>
        
        <div className="receipt-info">
          <p><span>No. Pesanan:</span> <span>#{order.id.toString().slice(-5)}</span></p>
          <p><span>Meja:</span> <span>{order.seat}</span></p>
          <p><span>Tanggal:</span> <span>{new Date().toLocaleDateString()}</span></p>
          <p><span>Metode:</span> <span>{order.paymentMethod}</span></p>
        </div>

        <div className="receipt-divider">--------------------------------</div>
        
        <div className="receipt-items">
          {order.items.map((item, idx) => (
            <div key={idx} className="receipt-item">
              <span className="item-name">{item.name}</span>
              <span className="item-price">Rp {item.price.toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div className="receipt-divider">--------------------------------</div>
        
        <div className="receipt-total">
          <span>TOTAL</span>
          <span>Rp {order.total.toLocaleString()}</span>
        </div>

        <div className="receipt-payment-detail">
          {/* LOGIC METODE PEMBAYARAN DI SINI */}
          {order.paymentMethod === 'QRIS' ? (
            <div className="qris-container-modern">
              <div className="qris-logo-header">
                 <QrCode size={16} /> <span>QRIS STANDAR PEMBAYARAN</span>
              </div>
              <div className="qris-box-visual">
                 <img src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" alt="QRIS Code" />
              </div>
              <p className="qris-footer-text">NMK: MIE AYAM MANG ASEP</p>
            </div>
          ) : order.paymentMethod === 'Transfer' ? (
            <div className="transfer-container">
              <p>Transfer Bank (Virtual Account)</p>
              <div className="va-box">
                <p className="bank-name">BANK MANDIRI</p>
                <p className="va-number">8873 0812 3456 7890</p>
              </div>
            </div>
          ) : (
            <div className="transfer-container" style={{ textAlign: 'center', padding: '15px 0', border: '1px dashed #C62828', borderRadius: '10px', marginTop: '15px' }}>
              <p style={{ fontWeight: '800', color: '#C62828', fontSize: '1.2rem', marginBottom: '5px' }}>Bayar di Kasir</p>
              <p style={{ color: '#8D6E63', fontSize: '0.9rem' }}>Silakan menuju kasir untuk melakukan pembayaran (Tunai/Mesin EDC).</p>
            </div>
          )}
        </div>

        <div className="receipt-footer">
          <p>********************************</p>
          <p>Terima Kasih Atas Kunjungan Anda</p>
          <p>Nikmati Pesanan Anda!</p>
        </div>

        <div className="receipt-actions">
          <button className="btn-receipt-action pesan" onClick={onReset}>Pesan Lagi</button>
          <button className="btn-receipt-action kembali" onClick={() => navigate('/')}>Kembali ke Home</button>
          <button className="btn-receipt-action lihat" onClick={() => { onReset(); navigate('/my-orders'); }}>Lihat Pesanan Saya</button>
        </div>
      </div>
    </div>
  );
};

// --- 4. KOMPONEN NAVBAR ---
const Navbar = ({ isAdmin, setIsAdmin }) => {
  const { cart } = useContext(CartContext);
  const navigate = useNavigate();
  return (
    <nav className="navbar">
      <div className="logo" onClick={() => navigate('/')}>
        <Coffee size={28} /> <span>MIE AYAM MANG ASEP</span>
      </div>
      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/menu">Menu</Link></li>
        <li><Link to="/location">Lokasi</Link></li>
        <li><Link to="/my-orders">Pesanan Saya</Link></li>
        {isAdmin && <li className="admin-nav"><Link to="/manage-orders"><Settings size={18}/> Kelola</Link></li>}
      </ul>
      <div className="nav-right">
        <div className="cart-icon-nav" onClick={() => navigate('/menu')}>
          <ShoppingCart size={22} />
          {cart.length > 0 && <span className="badge">{cart.length}</span>}
        </div>
        {isAdmin ? (
          <div className="btn-icon-nav" onClick={() => { setIsAdmin(false); navigate('/'); }}>
            <LogOut size={22} />
          </div>
        ) : (
          <div className="btn-icon-nav" onClick={() => navigate('/login')}>
            <User size={22} />
          </div>
        )}
      </div>
    </nav>
  );
};

// --- 5. PAGES ---

// === HOME PAGE (VERSI MODERN) ===
const HomePage = () => {
  const heroImageURL = "https://cdn1-production-images-kly.akamaized.net/vM8lSOhUdwyTysWXZgFHPx6QR9A=/0x0:6000x3382/1200x675/filters:quality(75):strip_icc():format(jpeg)/kly-media-production/medias/3524401/original/066199400_1627521905-2021-07-28.jpg";

  return (
    <div className="home-wrapper animate-fade">
      {/* HERO SECTION MODERN */}
      <section className="modern-hero">
        <div className="modern-hero-content">
          <div className="hero-badge">
            <Award size={16} color="#C62828" />
            <span>Pilihan #1 di Purwokerto</span>
          </div>
          <h1 className="modern-hero-title">
            Bukan Sekadar <span>Mie Ayam.</span><br />Ini Soal Rasa & Suasana.
          </h1>
          <p className="modern-hero-desc">
            Tempat pelarian favorit mahasiswa Universitas Muhammadiyah Purwokerto saat tugas lagi numpuk. Mie ayam porsi melimpah, rasa nagih, kopi hangat, dan WiFi kencang—semua yang kamu butuhin buat nugas, mabar, atau sekadar rebahan santai.
          </p>
          <div className="modern-hero-actions">
            <Link to="/menu" className="btn-modern-primary">
              Pesan Sekarang <ArrowRight size={20} />
            </Link>
            <Link to="/location" className="btn-modern-secondary">
              Lihat Lokasi
            </Link>
          </div>
        </div>
        <div className="modern-hero-visual">
          <div className="visual-backdrop"></div>
          <img src={heroImageURL} alt="Mie Ayam Spesial" className="hero-main-img" />
          <div className="floating-card-rating">
            <div className="floating-stars">
              <Star size={16} fill="#F4CE14" color="#F4CE14" />
              <Star size={16} fill="#F4CE14" color="#F4CE14" />
              <Star size={16} fill="#F4CE14" color="#F4CE14" />
              <Star size={16} fill="#F4CE14" color="#F4CE14" />
              <Star size={16} fill="#F4CE14" color="#F4CE14" />
            </div>
            <span><strong>4.9/5.0</strong> dari pelanggan</span>
          </div>
        </div>
      </section>

      {/* STATISTIK BANNER (Diminta dipertahankan) */}
      <section className="modern-stats-banner">
        <div className="stat-item">
          <h2 className="stat-number">4.9<small>/5.0</small></h2>
          <p className="stat-label">Rating Rata-rata</p>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <h2 className="stat-number">150+</h2>
          <p className="stat-label">Ulasan Pelanggan</p>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <h2 className="stat-number">98%</h2>
          <p className="stat-label">Kepuasan Pelanggan</p>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <h2 className="stat-number">95%</h2>
          <p className="stat-label">Pesanan Tiba Cepat</p>
        </div>
      </section>

      {/* BEST SELLER MODERN */}
      <section className="modern-bestseller">
        <div className="section-header-center">
          <span className="section-subtitle">Menu Andalan Kami</span>
          <h2 className="section-title">Yang Paling Sering Dipesan</h2>
          <div className="title-underline"></div>
        </div>
        
        <div className="bestseller-cards-container">
          <div className="bestseller-card-modern">
            <div className="card-img-wrapper">
              <img src="https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/d1f3da0f-c470-49c3-b3c6-0c490d9b6e3e_Go-Biz_20230309_174152.jpeg" alt="Mie Ayam Spesial" />
              <span className="hot-badge">🔥 Paling Laris</span>
            </div>
            <div className="card-info">
              <h4>Mie Ayam Spesial</h4>
              <p>Porsi jumbo dengan topping ayam melimpah dan pangsit renyah.</p>
              <span className="card-price">Rp 20.000</span>
            </div>
          </div>

          <div className="bestseller-card-modern">
            <div className="card-img-wrapper">
              <img src="https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/c1b8a47ec3ee428885b1396044988622~tplv-aphluv4xwc-resize-jpeg:700:0.jpeg" alt="Mie Ayam Ceker" />
            </div>
            <div className="card-info">
              <h4>Mie Ayam Ceker</h4>
              <p>Paduan mie kenyal dengan ceker ayam yang dimasak empuk sempurna.</p>
              <span className="card-price">Rp 15.000</span>
            </div>
          </div>

          <div className="bestseller-card-modern">
            <div className="card-img-wrapper">
              <img src="https://img-global.cpcdn.com/steps/029f5aebc05a5482/400x400cq80/photo.jpg" alt="Mendoan" />
            </div>
            <div className="card-info">
              <h4>Mendoan Anget</h4>
              <p>Tempe mendoan digoreng dadakan, pas buat temen ngopi atau nugas.</p>
              <span className="card-price">Rp 10.000</span>
            </div>
          </div>
        </div>
        <div className="bestseller-footer">
          <Link to="/menu" className="btn-modern-outline">Lihat Semua Menu</Link>
        </div>
      </section>

      {/* TESTIMONI MODERN */}
      <section className="modern-testimonials">
        <div className="section-header-center">
          <span className="section-subtitle">Testimoni</span>
          <h2 className="section-title">Apa Kata Mereka?</h2>
          <div className="title-underline"></div>
        </div>

        <div className="testimonial-grid-modern">
          <div className="testimonial-card-modern">
            <Quote className="quote-icon-bg" size={80} />
            <div className="stars-wrapper">
              <Star size={18} fill="#F4CE14" color="#F4CE14" />
              <Star size={18} fill="#F4CE14" color="#F4CE14" />
              <Star size={18} fill="#F4CE14" color="#F4CE14" />
              <Star size={18} fill="#F4CE14" color="#F4CE14" />
              <Star size={18} fill="#F4CE14" color="#F4CE14" />
            </div>
            <p className="testi-text">"Tempat nugas paling chill di Purwokerto malam-malam. WiFi-nya kenceng, mie ayamnya juara banget porsinya!"</p>
            <div className="testi-author">
              <div className="author-avatar">BS</div>
              <div>
                <h4>Budi Santoso</h4>
                <span>Mahasiswa</span>
              </div>
            </div>
          </div>

          <div className="testimonial-card-modern">
            <Quote className="quote-icon-bg" size={80} />
            <div className="stars-wrapper">
              <Star size={18} fill="#F4CE14" color="#F4CE14" />
              <Star size={18} fill="#F4CE14" color="#F4CE14" />
              <Star size={18} fill="#F4CE14" color="#F4CE14" />
              <Star size={18} fill="#F4CE14" color="#F4CE14" />
              <Star size={18} fill="#F4CE14" color="#F4CE14" />
            </div>
            <p className="testi-text">"Menu makanannya lengkap, dari kopi sampe cemilan ada semua! Mendoannya enak dimakan pas anget-anget."</p>
            <div className="testi-author">
              <div className="author-avatar">SA</div>
              <div>
                <h4>Siti Aminah</h4>
                <span>Pekerja Freelance</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// === HALAMAN MENU ===
// === HALAMAN MENU ===
const MenuPage = ({ menus, setAllOrders, occupiedSeats, setMyOrderIds }) => {
  const { cart, addToCart, clearCart } = useContext(CartContext);
  const [filter, setFilter] = useState("Semua");
  const [search, setSearch] = useState("");
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("QRIS");
  const [customerName, setCustomerName] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [isSeatModalOpen, setIsSeatModalOpen] = useState(false);

  const filtered = menus
    .filter(m => (filter === "Semua" || m.category === filter) && m.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const isAMieAyam = a.name.toLowerCase().includes("mie ayam");
      const isBMieAyam = b.name.toLowerCase().includes("mie ayam");
      if (isAMieAyam && !isBMieAyam) return -1;
      if (!isAMieAyam && isBMieAyam) return 1;
      return a.category.localeCompare(b.category);
    });

  const handleCheckout = async () => {
    if (!customerName || !selectedSeat || cart.length === 0) {
      alert("Lengkapi Nama, Meja, dan Menu!");
      return;
    }

    const total = cart.reduce((sum, item) => sum + item.price, 0);

    const orderData = {
      customer_name: customerName,
      seat_number: selectedSeat,
      total_price: total,
      payment_method: paymentMethod,
      status: "Pending"
    };

    const savedOrder = await createOrder(orderData, cart);

    if (!savedOrder) {
      alert("Gagal menyimpan pesanan");
      return;
    }

    const newOrder = {
      id: savedOrder.id,
      customer: customerName,
      seat: selectedSeat,
      items: [...cart],
      total,
      paymentMethod,
      status: "Pending"
    };

    setAllOrders(prev => [newOrder, ...prev]);
    setMyOrderIds(prev => [...prev, savedOrder.id]);

    setConfirmedOrder(newOrder);
    clearCart();
    await loadOccupiedSeats();
    await loadOrders();
  };

  if (confirmedOrder) {
    return <Receipt order={confirmedOrder} onReset={() => setConfirmedOrder(null)} />;
  }

  return (
    <div className="page-container animate-fade">
      <div className="menu-controls">
        <div className="search-bar">
          <Search size={20} />
          <input placeholder="Cari kopi atau makanan..." onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="filters">
          {["Semua", "Kopi", "Minuman", "Cemilan", "Makanan"].map(cat => (
            <button key={cat} className={filter === cat ? "active" : ""} onClick={() => setFilter(cat)}>{cat}</button>
          ))}
        </div>
      </div>

      <div className="menu-grid">
        {filtered.map(item => (
          <div key={item.id} className="menu-card">
            {/* DIUBAH: Menggunakan properti image_url dari Supabase Anda */}
            <img src={item.image_url || item.image} alt={item.name} className="menu-image" />
            <div className="menu-content">
              <h4>{item.name}</h4>
              <p className="menu-description">{item.desc}</p>
              <span className="price-tag">Rp {item.price.toLocaleString()}</span>
              <div className="action-buttons">
                <button className="btn-cart" onClick={() => addToCart(item)}>Tambah ke Keranjang</button>
                <button className="btn-buy" onClick={() => addToCart(item)}>Beli Sekarang</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* POP-UP MODAL PILIH KURSI */}
      {isSeatModalOpen && (
        <div className="modal-overlay-custom animate-fade">
          <div className="modal-card-custom animate-fadeUp">
            <div className="modal-header-custom">
               <div className="header-text">
                  <Armchair size={24} />
                  <h3>Pilih Meja Anda</h3>
               </div>
               <button className="btn-close-modal" onClick={() => setIsSeatModalOpen(false)}><X /></button>
            </div>
            <div className="seat-grid-container">
               <div className="seat-legend">
                  <span className="legend-item"><div className="dot av"></div> Tersedia</span>
                  <span className="legend-item"><div className="dot sel"></div> Dipilih</span>
                  <span className="legend-item"><div className="dot occ"></div> Terisi</span>
               </div>
               <div className="seat-grid-popup">
                {[...Array(25)].map((_, i) => {
                  const sNum = i + 1;
                  const isOccupied = occupiedSeats.includes(sNum);
                  return (
                    <button 
                      key={sNum} 
                      disabled={isOccupied}
                      className={`seat-btn-popup ${isOccupied ? 'occ' : selectedSeat === sNum ? 'sel' : 'av'}`}
                      onClick={() => setSelectedSeat(sNum)}
                    >
                      {sNum}
                    </button>
                  );
                })}
               </div>
            </div>
            <button className="btn-confirm-seat" onClick={() => setIsSeatModalOpen(false)}>Konfirmasi Meja {selectedSeat}</button>
          </div>
        </div>
      )}

      {cart.length > 0 && (
        <div className="checkout-panel animate-fadeUp">
          <div className="panel-section">
            <input className="input-field" placeholder="Nama Anda" value={customerName} onChange={e => {
                // WEB SECURITY: Sanitasi input nama dengan DOMPurify mencegah XSS
                // Referensi: Modul 12 - Penerapan Web Security
                setCustomerName(DOMPurify.sanitize(e.target.value, { ALLOWED_TAGS: [] }));
              }} />
            <select className="input-field" value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value)}>
              <option value="QRIS">Bayar via QRIS</option>
              <option value="Transfer">Transfer Bank</option>
              <option value="Kasir">Bayar di Kasir</option> 
            </select>
          </div>
          <div className="panel-section">
            <button className="btn-open-seat" onClick={() => setIsSeatModalOpen(true)}>
              <Armchair size={18} /> {selectedSeat ? `Meja Terpilih: ${selectedSeat}` : "Pilih Meja (1-25)"}
            </button>
          </div>

          {/* --- PREVIEW ITEM KERANJANG --- */}
          <div className="panel-section" style={{ flex: 1, maxHeight: '90px', overflowY: 'auto', borderLeft: '1px dashed rgba(141, 110, 99, 0.3)', borderRight: '1px dashed rgba(141, 110, 99, 0.3)', padding: '0 20px' }}>
            <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', fontWeight: '800', color: '#C62828' }}>Daftar Pesanan:</p>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', fontSize: '0.85rem', color: '#5D4037' }}>
              {cart.map((item, idx) => (
                <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', borderBottom: '1px solid #FFF3E0', paddingBottom: '2px', fontWeight: '600' }}>
                  <span>{item.name}</span>
                  <span style={{ color: '#8D6E63' }}>Rp {item.price.toLocaleString()}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel-section" style={{textAlign:'right'}}>
            <p style={{ marginBottom: '10px' }}>Total: <strong style={{ fontSize: '1.2rem', color: '#C62828' }}>Rp {cart.reduce((sum, i) => sum + i.price, 0).toLocaleString()}</strong></p>
            <button className="btn-final-buy" onClick={handleCheckout}>PROSES BAYAR</button>
          </div>
        </div>
      )}
    </div>
  );
};
// === HALAMAN PESANAN SAYA ===
const MyOrdersPage = ({ allOrders, myOrderIds }) => {
  // Hanya ambil data pesanan yang ID-nya ada di daftar pesanan perangkat ini
  const myOrdersList = allOrders.filter(o => myOrderIds.includes(o.id));

  return (
    <div className="page-container animate-fade">
      <div className="section-header-center">
        <span className="section-subtitle">Pantau Status</span>
        <h2 className="section-title">
          <ClipboardList size={35} style={{ verticalAlign: 'middle', marginRight: '10px', color: '#C62828' }} /> 
          Pesanan Saya
        </h2>
        <div className="title-underline"></div>
      </div>

      {myOrdersList.length === 0 ? (
        <div style={{ textAlign: 'center', background: '#FFFFFF', padding: '50px', borderRadius: '24px', border: '1px solid rgba(141, 110, 99, 0.2)' }}>
          <Coffee size={50} color="#8D6E63" style={{ marginBottom: '15px' }} />
          <h3 style={{ color: '#5D4037', marginBottom: '10px' }}>Belum ada pesanan</h3>
          <p style={{ color: '#8D6E63', marginBottom: '20px' }}>Ayo lihat menu dan pesan makanan favoritmu sekarang!</p>
          <Link to="/menu" className="btn-modern-primary" style={{ display: 'inline-flex' }}>Pesan Sekarang</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px', maxWidth: '800px', margin: '0 auto' }}>
          {myOrdersList.slice().reverse().map(order => (
            <div key={order.id} style={{ background: '#FFFFFF', padding: '25px', borderRadius: '20px', border: order.status === 'Pending' ? '2px solid #C62828' : '1px solid rgba(141,110,99,0.2)', boxShadow: '0 10px 25px rgba(93, 64, 55, 0.05)' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px dashed #FFF3E0', paddingBottom: '15px' }}>
                <div>
                  <h4 style={{ color: '#5D4037', margin: '0 0 5px 0', fontSize: '1.2rem', fontWeight: '800' }}>Order #{order.id.toString().slice(-4)}</h4>
                  <p style={{ color: '#8D6E63', margin: 0, fontSize: '0.9rem' }}>{new Date(order.id).toLocaleString()}</p>
                </div>
                {/* STATUS TAG BISA BERUBAH DARI "Di Proses" ke "Selesai" */}
                <span className={`status-tag ${order.status}`} style={{ fontSize: '1rem', padding: '8px 16px' }}>
                  {order.status === 'Pending' ? 'Di Proses' : 'Selesai'}
                </span>
              </div>

              <div style={{ background: '#FFF3E0', padding: '15px', borderRadius: '12px', marginBottom: '15px', display: 'flex', justifyContent: 'space-between' }}>
                <p style={{ color: '#5D4037', margin: 0, fontWeight: '700' }}>Pemesan: <span style={{ color: '#C62828' }}>{order.customer}</span></p>
                <p style={{ color: '#5D4037', margin: 0, fontWeight: '700' }}>Meja: <span style={{ color: '#C62828' }}>{order.seat}</span></p>
              </div>
              
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px 0', color: '#5D4037' }}>
                {order.items.map((item, idx) => (
                  <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', marginBottom: '8px', fontWeight: '600' }}>
                    <span>- {item.name}</span>
                    <span>Rp {item.price.toLocaleString()}</span>
                  </li>
                ))}
              </ul>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid #FFF3E0', paddingTop: '15px' }}>
                <div>
                  <span style={{ color: '#8D6E63', fontSize: '0.9rem', display: 'block' }}>Metode Pembayaran</span>
                  <strong style={{ color: '#5D4037' }}>{order.paymentMethod}</strong>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ color: '#8D6E63', fontSize: '0.9rem', display: 'block' }}>Total Bayar</span>
                  <strong style={{ color: '#C62828', fontSize: '1.4rem' }}>Rp {order.total.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


// === HALAMAN LOGIN ===
const LoginPage = ({ setIsAdmin }) => {
  const [pass, setPass] = useState("");
  const navigate = useNavigate();
  const handleLogin = () => {
    if (pass === "admin123") {
      setIsAdmin(true);
      navigate('/manage-orders'); 
    } else {
      alert("Password Salah! Gunakan: admin123");
    }
  };
  return (
    <div className="login-container animate-fade">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon-wrapper"><Lock size={30} color="#C62828" /></div>
          <h2>Admin Access</h2>
          <p>Silakan masukkan password untuk masuk ke sistem kasir</p>
        </div>
        <div className="login-body">
          <div className="input-group"><input type="password" placeholder="Password" value={pass} onChange={e => setPass(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleLogin()} /></div>
          <button className="btn-login-submit" onClick={handleLogin}>LOGIN SEKARANG</button>
        </div>
      </div>
    </div>
  );
};

// === HALAMAN ADMIN (SUDAH DIPERBAIKI TOTAL) ===
const ManageOrders = ({ allOrders, setAllOrders, menus, setMenus }) => {
  // State Form Menu Baru
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Makanan");
  const [newPrice, setNewPrice] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newImage, setNewImage] = useState("");

  const handleDone = async (id) => {
    await markOrderDone(id);

    setAllOrders(prev =>
      prev.map(o =>
        o.id === id
          ? { ...o, status: "Selesai" }
          : o
      )
    );
  };

  // Fungsi: Tambah Menu ke Supabase (Bersih & Sesuai Kolom Database)
  const handleAddMenu = async (e) => {
    e.preventDefault();
    if (!newName || !newPrice) {
      alert("Nama dan Harga wajib diisi!");
      return;
    }

    const menuData = {
      name: newName,
      category: newCategory,
      price: parseInt(newPrice),
      // KOLOM 'desc' DIHAPUS agar sesuai dengan tabel Supabase Anda yang tidak punya kolom desc
      image_url: newImage || "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500"
    };

    const savedMenu = await addMenuToDB(menuData);
    if (savedMenu) {
      setMenus(prev => [...prev, savedMenu]);
      alert("Menu berhasil ditambahkan ke database!");
      setNewName("");
      setNewPrice("");
      setNewDesc("");
      setNewImage("");
    } else {
      alert("Gagal menambahkan menu. Periksa kembali koneksi atau kolom database.");
    }
  };

  // Fungsi: Hapus Menu dari Supabase (Kurung kurawal sudah diperbaiki)
  const handleDeleteMenu = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus menu ini?")) {
      const isDeleted = await deleteMenuFromDB(id);
      if (isDeleted) {
        setMenus(prev => prev.filter(m => m.id !== id)); // Sinkronisasi otomatis ke pengunjung
        alert("Menu berhasil dihapus!");
      } else {
        alert("Gagal menghapus menu.");
      }
    }
  };

  return (
    <div className="page-container animate-fade" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* 1. BAGIAN ANTRIAN KASIR */}
      <h2 style={{marginBottom:'20px', color:'#5D4037'}}>Daftar Antrian Kasir</h2>
      <table className="admin-table" style={{ marginBottom: '40px' }}>
        <thead><tr><th>ID</th><th>Customer</th><th>Meja</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>
          {allOrders.map(o => (
            <tr key={o.id}>
              <td>#{o.id.toString().slice(-4)}</td>
              <td>{o.customer}</td>
              <td>{o.seat}</td>
              <td>Rp {o.total.toLocaleString()}</td>
              <td><span className={`status-tag ${o.status}`}>{o.status}</span></td>
              <td>{o.status === 'Pending' && <button onClick={() => handleDone(o.id)} className="btn-process">Selesai</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* 2. BAGIAN TAMBAH MENU BARU */}
      <h2 style={{ marginBottom: '25px', color: '#5D4037', borderBottom: '2px solid #FFF3E0', paddingBottom: '10px' }}>
        ➕ Tambah Menu Baru
      </h2>
      <form onSubmit={handleAddMenu} style={{ background: '#FFFFFF', padding: '25px', borderRadius: '20px', boxShadow: '0 10px 25px rgba(93, 64, 55, 0.05)', marginBottom: '40px', display: 'grid', gap: '15px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <input className="input-field" type="text" placeholder="Nama Menu" value={newName} onChange={e => setNewName(e.target.value)} required />
          <select className="input-field" value={newCategory} onChange={e => setNewCategory(e.target.value)}>
            <option value="Makanan">Makanan</option>
            <option value="Kopi">Kopi</option>
            <option value="Minuman">Minuman</option>
            <option value="Cemilan">Cemilan</option>
          </select>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <input className="input-field" type="number" placeholder="Harga (Rp)" value={newPrice} onChange={e => setNewPrice(e.target.value)} required />
          <input className="input-field" type="text" placeholder="URL Link Gambar" value={newImage} onChange={e => setNewImage(e.target.value)} />
        </div>
        <textarea className="input-field" placeholder="Deskripsi Singkat Menu" value={newDesc} onChange={e => setNewDesc(e.target.value)} style={{ height: '80px', resize: 'none', padding: '10px', fontFamily: 'inherit' }}></textarea>
        <button type="submit" className="btn-final-buy" style={{ width: '100%', padding: '12px', background: '#4CAF50' }}>SIMPAN KE DATABASE</button>
      </form>

      {/* 3. BAGIAN DAFTAR & KELOLA HAPUS MENU */}
      <h2 style={{ marginBottom: '25px', color: '#5D4037', borderBottom: '2px solid #FFF3E0', paddingBottom: '10px' }}>
        📜 Kelola Daftar Menu ({menus?.length || 0})
      </h2>
      <table className="admin-table">
        <thead>
          <tr><th>Gambar</th><th>Nama Menu</th><th>Kategori</th><th>Harga</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          {menus && menus.map(m => (
            <tr key={m.id}>
              <td><img src={m.image_url || m.image} alt={m.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }} /></td>
              <td><strong>{m.name}</strong><br/><small style={{color:'#8D6E63'}}>{m.desc}</small></td>
              <td>{m.category}</td>
              <td>Rp {m.price.toLocaleString()}</td>
              <td>
                <button onClick={() => handleDeleteMenu(m.id)} style={{ padding: '6px 12px', background: '#D32F2F', color: '#FFF', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
};
// === HALAMAN LOKASI ===
const LocationPage = () => {
  return (
    <div className="page-container animate-fade" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="section-header-center">
        <span className="section-subtitle">Kunjungi Kami</span>
        <h2 className="section-title">Lokasi Mie Ayam Mang Asep</h2>
        <div className="title-underline"></div>
      </div>

      <div style={{ background: '#FFFFFF', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 15px 35px rgba(93, 64, 55, 0.05)', border: '1px solid rgba(141, 110, 99, 0.1)', marginBottom: '40px' }}>
        {/* Foto Tempat */}
        <img 
          src="https://i.pinimg.com/1200x/95/bd/75/95bd752c047a972dcce8e0a0a48f3a77.jpg" 
          alt="Suasana Warung" 
          style={{ width: '100%', height: '300px', objectFit: 'cover' }} 
        />
        
        <div style={{ padding: '30px' }}>
          <h3 style={{ color: '#5D4037', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
            <MapPin color="#C62828" /> Jl. Pahlawan No. 123, Purwokerto
          </h3>
          <p style={{ color: '#8D6E63', lineHeight: '1.6', marginBottom: '25px' }}>
            Tempat pelarian ternyaman di Purwokerto. Parkir luas, WiFi kencang, dan buka sampai malam. Cocok buat nugas atau sekadar bercengkrama bareng teman.
          </p>

          {/* Titik Lokasi (Google Maps Embed) */}
          <div style={{ borderRadius: '15px', overflow: 'hidden', border: '2px solid #FFF3E0' }}>
            <iframe 
              title="Lokasi Mie Ayam Mang Asep"
              src="https://www.google.com/maps?q=Mie+Ayam+Mang+Asep+Dukuhwaluh&hl=id&z=18&output=embed"
              width="100%" 
              height="300" 
              style={{ border: 0, display: 'block' }} 
              allowFullScreen
              loading="lazy"
            ></iframe>
          </div>
        </div>
      </div>

    </div>
  );
};


// === APP COMPONENT ===
export default function App()
 {
  const [isAdmin, setIsAdmin] = useState(false);
  const [allOrders, setAllOrders] = useState([]);
  const [occupiedSeats, setOccupiedSeats] = useState([]);

  // ============================================================
  // WEB OPTIMIZATION - React Query: Caching Menu dari Supabase
  // useQuery otomatis cache hasil fetch selama 5 menit (staleTime)
  // Jika user pindah halaman & kembali, data tidak di-fetch ulang
  // Fallback ke defaultMenus jika Supabase tidak tersedia
  // Referensi: Modul 13 - Web Optimization Demo with React
  // ============================================================
  const { data: menusFromDB } = useQuery({
    queryKey: ['menus'],
    queryFn: fetchMenus,
    staleTime: 5 * 60 * 1000, // Cache 5 menit
    placeholderData: defaultMenus, // Tampilkan data lokal sementara
  });

  // Gabungkan: gunakan data dari DB jika ada, fallback ke defaultMenus
  const [menus, setMenus] = useState(defaultMenus);
  useEffect(() => {
    if (menusFromDB && menusFromDB.length > 0) {
      setMenus(menusFromDB);
    }
  }, [menusFromDB]);

  const loadOrders = async () => {
  const orders = await fetchAllOrders();

  const formattedOrders = orders.map(order => ({
    id: order.id,
    customer: order.customer_name,
    seat: order.seat_number,
    total: order.total_price,
    paymentMethod: order.payment_method,
    status: order.status,
    items: order.order_items || []
  }));

  setAllOrders(formattedOrders);
};

const loadOccupiedSeats = async () => {
  const seats = await fetchOccupiedSeats();
  setOccupiedSeats(seats);
};

useEffect(() => {
  // ============================================================
  // WEB SECURITY - Ambil CSRF Token saat App pertama kali mount
  // Token ini disimpan di variabel 'csrfToken' (modul scope)
  // dan dikirim sebagai header X-CSRF-Token pada request POST
  // Referensi: Modul 12 - Penerapan Web Security
  // ============================================================
  fetchCsrfToken();
  loadOrders();
  loadOccupiedSeats();
}, []);
  
  // STATE BARU: Untuk melacak ID pesanan dari pengguna ini saja (Device session)
  const [myOrderIds, setMyOrderIds] = useState([]);
  
  return (
    <CartProvider>
      <Router>
        <div className="app-container">
          <Navbar isAdmin={isAdmin} setIsAdmin={setIsAdmin} />
          <main className="main-content">
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/menu" element={<MenuPage menus={menus} setAllOrders={setAllOrders} occupiedSeats={occupiedSeats} setMyOrderIds={setMyOrderIds} />} />
    <Route path="/location" element={<LocationPage />} />
    <Route path="/my-orders" element={<MyOrdersPage allOrders={allOrders} myOrderIds={myOrderIds} />} /> 
    <Route path="/login" element={<LoginPage setIsAdmin={setIsAdmin} />} />
    
    {/* DIUBAH: Jika bukan admin yang akses, otomatis diarahkan untuk login terlebih dahulu */}
    <Route 
      path="/manage-orders" 
      element={isAdmin ? <ManageOrders allOrders={allOrders} setAllOrders={setAllOrders} menus={menus} setMenus={setMenus} /> : <LoginPage setIsAdmin={setIsAdmin} />} 
    />
  </Routes>
</main>
          <footer className="footer"><p>© 2026 Mie Ayam Mang Asep</p></footer>
        </div>
      </Router>
    </CartProvider>
  );
}