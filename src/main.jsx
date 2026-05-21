import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { registerSW } from 'virtual:pwa-register'

// Auto-update: when a new version is available, reload silently on next idle
registerSW({
  onNeedRefresh() {
    // The plugin handles update automatically with registerType: 'autoUpdate'
  },
  onOfflineReady() {
    console.log('Hive is ready to work offline')
  }
})

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
