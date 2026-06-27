import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// ============================================================
// WEB OPTIMIZATION - React Query Global Setup
// QueryClient diinisialisasi di root agar semua komponen
// dapat menggunakan useQuery untuk caching data API
// Referensi: Modul 13 - Web Optimization Demo with React
// ============================================================
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.jsx'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // Data dianggap fresh selama 5 menit (tidak re-fetch)
      cacheTime: 10 * 60 * 1000, // Data disimpan di cache selama 10 menit
      retry: 1,                  // Coba ulang 1x jika gagal
    }
  }
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* QueryClientProvider membungkus seluruh App agar useQuery bisa dipakai di mana saja */}
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
