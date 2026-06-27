import React, { useContext, useState } from 'react';
import { ShoppingCart, Coffee } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import CartModal from './CartModal'; // <-- Import CartModal

const Navbar = () => {
  const { cart } = useContext(CartContext);
  const [isModalOpen, setIsModalOpen] = useState(false); // <-- State untuk modal

  return (
    <>
      <nav style={styles.nav}>
        <div style={styles.logoContainer}>
          <Coffee color="#F4CE14" size={32} />
          <h1 style={styles.logoText}>Warung Ora Umum</h1>
        </div>
        
        <ul style={styles.navLinks}>
          <li style={styles.link}>Beranda</li>
          <li style={styles.link}>Menu</li>
          <li style={styles.link}>Lokasi</li>
        </ul>

        <div style={styles.cartContainer}>
          <span style={styles.statusBadge}>🟢 Lagi Santai</span>
          {/* Tambahkan onClick untuk membuka modal */}
          <div style={styles.cartIcon} onClick={() => setIsModalOpen(true)}>
            <ShoppingCart color="#F5F7F8" />
            {cart.length > 0 && <span style={styles.cartCount}>{cart.length}</span>}
          </div>
        </div>
      </nav>

      {/* Render Modal di luar komponen nav */}
      <CartModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};

const styles = {
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 50px', backgroundColor: '#1A1A1D', color: '#F5F7F8', borderBottom: '2px solid #31363F' },
  logoContainer: { display: 'flex', alignItems: 'center', gap: '10px' },
  logoText: { color: '#F4CE14', margin: 0, fontSize: '24px', fontWeight: 'bold' },
  navLinks: { display: 'flex', listStyle: 'none', gap: '30px', margin: 0, cursor: 'pointer' },
  link: { fontSize: '16px', transition: 'color 0.3s' },
  cartContainer: { display: 'flex', alignItems: 'center', gap: '20px' },
  statusBadge: { backgroundColor: '#31363F', padding: '5px 12px', borderRadius: '20px', fontSize: '14px' },
  cartIcon: { position: 'relative', cursor: 'pointer' },
  cartCount: { position: 'absolute', top: '-10px', right: '-15px', backgroundColor: '#F4CE14', color: '#1A1A1D', borderRadius: '50%', padding: '2px 8px', fontSize: '12px', fontWeight: 'bold' }
};

export default Navbar;