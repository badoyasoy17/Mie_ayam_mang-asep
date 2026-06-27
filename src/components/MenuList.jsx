import React, { useState, useContext } from 'react';
import { CartContext } from '../context/CartContext';

// Data dummy untuk menu warkop
const menusData = [
  { id: 1, name: 'Kopi Klotok Kental', category: 'Kopi', price: 12000, desc: 'Kopi hitam pekat bikin melek semalaman.' },
  { id: 2, name: 'Es Kopi Susu Aren', category: 'Kopi', price: 18000, desc: 'Kopi susu dengan manisnya aren asli.' },
  { id: 3, name: 'Matcha Dingin', category: 'Bukan Kopi', price: 20000, desc: 'Teh hijau Jepang yang seger banget.' },
  { id: 4, name: 'Es Soda Gembira', category: 'Bukan Kopi', price: 15000, desc: 'Soda, susu, sirup. Bikin harimu gembira.' },
  { id: 5, name: 'Mendoan Anget', category: 'Cemilan', price: 10000, desc: 'Isi 5 pcs, lengkap sama sambal kecap.' },
  { id: 6, name: 'Indomie Telur Kornet', category: 'Cemilan', price: 15000, desc: 'Menu andalan kalau perut mulai keroncongan.' },
];

const categories = ['Semua', 'Kopi', 'Bukan Kopi', 'Cemilan'];

const MenuList = () => {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const { addToCart } = useContext(CartContext); // Mengambil fungsi dari Context

  // Logika untuk menyaring menu
  const filteredMenus = activeCategory === 'Semua' 
    ? menusData 
    : menusData.filter(menu => menu.category === activeCategory);

  return (
    <div style={styles.section}>
      <h2 style={styles.title}>Menu Andalan Ora Umum</h2>
      
      {/* Tombol Filter Kategori */}
      <div style={styles.filterContainer}>
        {categories.map((cat, index) => (
          <button 
            key={index}
            onClick={() => setActiveCategory(cat)}
            style={{
              ...styles.filterBtn,
              backgroundColor: activeCategory === cat ? '#F4CE14' : '#31363F',
              color: activeCategory === cat ? '#1A1A1D' : '#F5F7F8',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid Kartu Menu */}
      <div style={styles.grid}>
        {filteredMenus.map((menu) => (
          <div key={menu.id} style={styles.card}>
            <h3 style={styles.menuName}>{menu.name}</h3>
            <p style={styles.menuDesc}>{menu.desc}</p>
            <div style={styles.cardFooter}>
              <span style={styles.price}>Rp {menu.price.toLocaleString('id-ID')}</span>
              <button 
                onClick={() => addToCart(menu)} 
                style={styles.addBtn}
              >
                Pesan
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  section: { padding: '50px', backgroundColor: '#1A1A1D', color: '#F5F7F8' },
  title: { textAlign: 'center', color: '#F4CE14', fontSize: '32px', marginBottom: '30px' },
  filterContainer: { display: 'flex', justifyContent: 'center', gap: '15px', marginBottom: '40px', flexWrap: 'wrap' },
  filterBtn: { border: 'none', padding: '10px 20px', borderRadius: '30px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.3s' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', maxWidth: '1200px', margin: '0 auto' },
  card: { backgroundColor: '#31363F', padding: '20px', borderRadius: '15px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
  menuName: { margin: '0 0 10px 0', color: '#F4CE14', fontSize: '20px' },
  menuDesc: { margin: '0 0 20px 0', color: '#A0A0A0', fontSize: '14px', lineHeight: '1.5' },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' },
  price: { fontWeight: 'bold', fontSize: '18px' },
  addBtn: { backgroundColor: '#F4CE14', color: '#1A1A1D', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }
};

export default MenuList;