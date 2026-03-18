import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './global.css'
import App from './App.jsx'

// 🧹 Importar utilidades de limpieza (solo desarrollo)
if (import.meta.env.DEV) {
  console.log('🧹 Cargando utilidades de limpieza...');
  import('./firebase/cleanup').then(module => {
    window.ecoTrackerCleanup = {
      cleanAll: module.cleanAllDatabase,
      cleanUserActivities: module.cleanUserActivities,
      cleanOldActivities: module.cleanOldActivitiesCollection
    };
    console.log('✅ Utilidades de limpieza cargadas. Escribe: ecoTrackerCleanup.cleanAll()');
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
