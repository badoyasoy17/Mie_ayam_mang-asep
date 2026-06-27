import React from 'react';

const Location = () => {
  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Mampir Ke Sini!</h2>
      <p style={styles.subtitle}>Jl. Contoh Lokasi Warkop No. 123, Semarang</p>
      <div style={styles.mapContainer}>
        {/* Menggunakan iframe Google Maps standar, bisa diganti dengan link embed dari GMaps asli */}
        <iframe 
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126748.56347862248!2d110.33982525!3d-7.0245542!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e708b4d3f0d024d%3A0x1e0432b9da5cb9f2!2sSemarang%2C%20Semarang%20City%2C%20Central%20Java!5e0!3m2!1sen!2sid!4v1713465123456!5m2!1sen!2sid" 
          width="100%" 
          height="400" 
          style={{ border: 0, borderRadius: '15px' }} 
          allowFullScreen="" 
          loading="lazy" 
          referrerPolicy="no-referrer-when-downgrade">
        </iframe>
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '50px', backgroundColor: '#1A1A1D', textAlign: 'center', color: '#F5F7F8' },
  title: { color: '#F4CE14', fontSize: '32px', marginBottom: '10px' },
  subtitle: { fontSize: '16px', marginBottom: '30px', color: '#ccc' },
  mapContainer: { maxWidth: '1000px', margin: '0 auto', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }
};

export default Location;