import React, { useState, useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { Search, Receipt, CheckCircle } from 'lucide-react';

const defaultMenus = [
  { id: 1, name: 'Kopi Klotok', category: 'Kopi', price: 12000, image: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=400' },
  { id: 11, name: 'Mendoan Anget', category: 'Cemilan', price: 10000, image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=400' },
  // ... tambahkan menu lainnya di sini
];

const Menu = ({ setAllOrders }) => {
  const { cart, addToCart, clearCart } = useContext(CartContext);
  const [search, setSearch] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [receipt, setReceipt] = useState(null);

  const filtered = defaultMenus.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
  const total = cart.reduce((s, i) => s + i.price, 0);

  const handleCheckout = () => {
    if (!customerName || cart.length === 0) return alert("Isi nama & pilih menu!");
    
    const newOrder = {
      id: Date.now(),
      customer: customerName,
      items: [...cart],
      total: total,
      status: 'Pending',
      time: new Date().toLocaleTimeString()
    };

    setAllOrders(prev => [newOrder, ...prev]);
    setReceipt(newOrder); // Tampilkan struk
    clearCart();
  };

  if (receipt) {
    return (
      <div className="receipt-container">
        <div className="receipt-card">
          <CheckCircle color="#4ade80" size={48} />
          <h2>PEMBAYARAN BERHASIL</h2>
          <hr />
          <p>Pelanggan: <strong>{receipt.customer}</strong></p>
          <div className="receipt-items">
            {receipt.items.map((item, i) => (
              <div key={i} className="r-item">
                <span>{item.name}</span>
                <span>Rp {item.price.toLocaleString()}</span>
              </div>
            ))}
          </div>
          <hr />
          <div className="r-total">
            <span>TOTAL</span>
            <span>Rp {receipt.total.toLocaleString()}</span>
          </div>
          <p className="r-note">Silakan tunjukkan struk ini ke Barista.</p>
          <button onClick={() => {setReceipt(null); setCustomerName('');}} className="btn-buy">Pesan Lagi</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-padding">
      <div className="menu-header-flex">
        <h1>Daftar Menu</h1>
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Cari kopi..." onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="menu-grid">
        {filtered.map(item => (
          <div key={item.id} className="menu-card">
            <img src={item.image} alt="" />
            <div className="menu-content">
              <h3>{item.name}</h3>
              <p>Rp {item.price.toLocaleString()}</p>
              <button className="btn-cart" onClick={() => addToCart(item)}>+ Keranjang</button>
            </div>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <div className="floating-cart">
          <input placeholder="Nama Anda" value={customerName} onChange={e => setCustomerName(e.target.value)} />
          <button onClick={handleCheckout} className="btn-buy">Bayar Rp {total.toLocaleString()}</button>
        </div>
      )}
    </div>
  );
};

export default Menu;