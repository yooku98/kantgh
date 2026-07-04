import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

// Phase 1 demo: no accounts yet. Pure browse + order via WhatsApp, backed by
// Neon (see db/, api/). AuthProvider / WishlistProvider were Supabase-based
// and are parked in legacy/ until a Neon-compatible auth mechanism is chosen.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
