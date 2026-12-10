import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext.jsx'
import { restorePagesLocation } from './routes/pagesLocation.js'
import App from './App.jsx'
import './app.css'

const base = import.meta.env.BASE_URL
restorePagesLocation(base)

createRoot(document.getElementById('root')).render(
  <BrowserRouter basename={base}>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>,
)
