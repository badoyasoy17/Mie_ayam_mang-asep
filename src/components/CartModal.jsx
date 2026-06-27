import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { X } from 'lucide-react'; // Icon untuk tombol close

const CartModal = ({ isOpen, onClose }) => {
  const { cart } = useContext(CartContext);

  // Jika modal tidak dibuka, jangan tampilkan apa-apa
  if (!isOpen) return null;

  // Menghitung total harga dari semua item di keranjang
  const totalPrice = cart.reduce((total, item) => total + item.price, 0);

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.title}>Pesanan Kamu</h2>
          <button onClick={onClose} style={styles.closeBtn}>
            <X color="#F5F7F8" size={24} />
          </button>
        </div>

        <div style={styles.content}>
          {cart.length === 0 ? (
            <p style={styles.emptyText}>Keranjang masih kosong, ayo pesan dulu!</p>
          ) : (
            <ul style={styles.itemList}>
              {cart.map((item, index) => (
                <li key={index} style={styles.item}>
                  <span>{item.name}</span>
                  <span style={styles.itemPrice}>Rp {item.price.toLocaleString('id-ID')}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={styles.footer}>
          <div style={styles.totalContainer}>
            <span>Total:</span>
            <span style={styles.totalPrice}>Rp {totalPrice.toLocaleString('id-ID')}</span>
          </div>
          <button 
            style={styles.checkoutBtn}
            onClick={() => alert('Fitur Checkout akan dikembangkan dengan Backend Node.js!')}
          >
            Lanjut Bayar
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modal: { backgroundColor: '#31363F', width: '90%', maxWidth: '500px', borderRadius: '15px', overflow: 'hidden', color: '#F5F7F8', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', borderBottom: '1px solid #1A1A1D' },
  title: { margin: 0, color: '#F4CE14', fontSize: '24px' },
  closeBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  content: { padding: '20px', minHeight: '150px', maxHeight: '300px', overflowY: 'auto' },
  emptyText: { textAlign: 'center', color: '#A0A0A0', fontStyle: 'italic' },
  itemList: { listStyle: 'none', padding: 0, margin: 0 },
  item: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #1A1A1D' },
  itemPrice: { color: '#F4CE14', fontWeight: 'bold' },
  footer: { padding: '20px', backgroundColor: '#1A1A1D', borderTop: '1px solid #31363F' },
  totalContainer: { display: 'flex', justifyContent: 'space-between', fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' },
  totalPrice: { color: '#F4CE14' },
  checkoutBtn: { width: '100%', padding: '15px', backgroundColor: '#F4CE14', color: '#1A1A1D', border: 'none', borderRadius: '8px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer' }
};

export default CartModal;