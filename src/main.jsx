import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

// Phase 1 demo: no backend, no accounts. Pure browse + order via WhatsApp.
// (AuthProvider / WishlistProvider live in src/context and can be re-enabled
//  by wrapping <App /> again once Supabase is connected.)
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
