import React, { useState } from 'react';
// ============================================================
// WEB SECURITY - XSS Prevention (Client-side)
// DOMPurify membersihkan HTML input dari user sebelum dirender
// Referensi: Modul 12 - Penerapan Web Security
// ============================================================
import DOMPurify from 'dompurify';
import { Shield, AlertTriangle, CheckCircle } from 'lucide-react';

// ============================================================
// WEB OPTIMIZATION - LAZY LOADING
// Komponen ini dimuat secara lazy (hanya saat dibutuhkan)
// melalui React.lazy() + Suspense di App.jsx
// Referensi: Modul 13 - Web Optimization Demo with React
// ============================================================
export default function SecurityDemo() {
  const [inputText, setInputText] = useState('');
  const [testResult, setTestResult] = useState(null);

  // Contoh serangan XSS untuk diuji
  const xssExamples = [
    '<script>alert("XSS Berhasil!")</script>',
    '<img src=x onerror=alert("hacked")>',
    '<b onmouseover=alert("mouse")>Hover me</b>',
  ];

  const handleTest = () => {
    const raw = inputText;
    // DOMPurify.sanitize() membersihkan semua tag/atribut berbahaya
    const sanitized = DOMPurify.sanitize(inputText, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p'],
      ALLOWED_ATTR: []
    });
    const isSafe = raw === sanitized;
    setTestResult({ raw, sanitized, isSafe });
  };

  return (
    <div style={{
      background: '#fff',
      border: '2px solid #C62828',
      borderRadius: '16px',
      padding: '24px',
      marginTop: '32px',
      maxWidth: '700px',
      margin: '32px auto'
    }}>
      <h2 style={{ color: '#C62828', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
        <Shield size={24} /> Demo Web Security
      </h2>
      <p style={{ color: '#8D6E63', fontSize: '0.9rem', marginBottom: '20px' }}>
        <em>Komponen ini dimuat secara <strong>lazy load</strong> (client-side only) dan mendemonstrasikan pencegahan XSS menggunakan DOMPurify.</em>
      </p>

      {/* XSS DEMO */}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ color: '#5D4037', fontSize: '1rem', marginBottom: '8px' }}>🛡️ Uji XSS Prevention (DOMPurify)</h3>
        <p style={{ color: '#8D6E63', fontSize: '0.85rem', marginBottom: '10px' }}>
          Coba tempelkan contoh script berbahaya di bawah ini, lalu klik "Uji Sekarang":
        </p>

        {/* Contoh serangan */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          {xssExamples.map((ex, i) => (
            <button
              key={i}
              onClick={() => setInputText(ex)}
              style={{
                fontSize: '0.75rem',
                padding: '5px 10px',
                background: '#FFF3E0',
                border: '1px solid #C62828',
                borderRadius: '6px',
                cursor: 'pointer',
                color: '#C62828',
                fontFamily: 'monospace'
              }}
            >
              Contoh {i + 1}
            </button>
          ))}
        </div>

        <textarea
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          placeholder='Ketik atau tempel script berbahaya di sini...'
          style={{
            width: '100%',
            height: '80px',
            padding: '10px',
            borderRadius: '8px',
            border: '1px solid #ddd',
            fontFamily: 'monospace',
            fontSize: '0.85rem',
            resize: 'vertical',
            boxSizing: 'border-box'
          }}
        />

        <button
          onClick={handleTest}
          style={{
            marginTop: '10px',
            padding: '10px 24px',
            background: '#C62828',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Uji Sekarang
        </button>
      </div>

      {/* HASIL UJI */}
      {testResult && (
        <div style={{ borderTop: '1px dashed #FFF3E0', paddingTop: '16px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px',
            padding: '10px 16px',
            background: testResult.isSafe ? '#E8F5E9' : '#FFEBEE',
            borderRadius: '8px'
          }}>
            {testResult.isSafe
              ? <><CheckCircle size={18} color="#388E3C" /> <span style={{ color: '#388E3C', fontWeight: 'bold' }}>Input aman — tidak mengandung XSS</span></>
              : <><AlertTriangle size={18} color="#C62828" /> <span style={{ color: '#C62828', fontWeight: 'bold' }}>⚠️ XSS terdeteksi & sudah diblokir oleh DOMPurify!</span></>
            }
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <p style={{ fontSize: '0.8rem', color: '#8D6E63', marginBottom: '4px' }}>Input Asli (Berbahaya):</p>
              <code style={{ fontSize: '0.8rem', background: '#FFEBEE', padding: '8px', display: 'block', borderRadius: '6px', wordBreak: 'break-all', color: '#C62828' }}>
                {testResult.raw || '(kosong)'}
              </code>
            </div>
            <div>
              <p style={{ fontSize: '0.8rem', color: '#8D6E63', marginBottom: '4px' }}>Setelah Disanitasi (Aman):</p>
              <code style={{ fontSize: '0.8rem', background: '#E8F5E9', padding: '8px', display: 'block', borderRadius: '6px', wordBreak: 'break-all', color: '#388E3C' }}>
                {testResult.sanitized || '(kosong setelah sanitasi)'}
              </code>
            </div>
          </div>

          <p style={{ fontSize: '0.8rem', color: '#8D6E63', marginTop: '12px' }}>
            <strong>Output Aman di DOM:</strong>
          </p>
          {/* dangerouslySetInnerHTML aman karena sudah melalui DOMPurify */}
          <div
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(testResult.sanitized) }}
            style={{ background: '#F5F5F5', padding: '10px', borderRadius: '6px', minHeight: '36px', fontSize: '0.9rem' }}
          />
        </div>
      )}

      {/* RINGKASAN KEAMANAN */}
      <div style={{ marginTop: '20px', borderTop: '1px dashed #FFF3E0', paddingTop: '16px' }}>
        <h3 style={{ color: '#5D4037', fontSize: '0.95rem', marginBottom: '10px' }}>📋 Ringkasan Implementasi Keamanan</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
          <thead>
            <tr style={{ background: '#FFF3E0' }}>
              <th style={{ padding: '8px', textAlign: 'left', color: '#C62828' }}>Isu</th>
              <th style={{ padding: '8px', textAlign: 'left', color: '#C62828' }}>Penanganan</th>
              <th style={{ padding: '8px', textAlign: 'left', color: '#C62828' }}>Lokasi</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['XSS', 'DOMPurify.sanitize() pada input user', 'Client (SecurityDemo.jsx)'],
              ['CSRF', 'X-CSRF-Token header dari /api/csrf-token', 'Client (App.jsx) + Server'],
              ['SQL Injection', 'Supabase parameterized query otomatis', 'lib/supabase.js'],
              ['CORS', 'Origin whitelist di server.js', 'Server (server.js)'],
            ].map(([isu, solusi, lokasi], i) => (
              <tr key={i} style={{ borderBottom: '1px solid #FFF3E0' }}>
                <td style={{ padding: '8px', fontWeight: 'bold', color: '#C62828' }}>{isu}</td>
                <td style={{ padding: '8px', color: '#5D4037' }}>{solusi}</td>
                <td style={{ padding: '8px', color: '#8D6E63', fontFamily: 'monospace', fontSize: '0.75rem' }}>{lokasi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
