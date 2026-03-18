/**
 * 🧹 UTILIDAD DE LIMPIEZA - Solo para desarrollo
 * 
 * Copia y pega esto en la consola del navegador (F12):
 * 
 * import { cleanAllDatabase } from './src/firebase/cleanup.js';
 * await cleanAllDatabase();
 */

import { cleanAllDatabase, cleanUserActivities, cleanOldActivitiesCollection } from './src/firebase/cleanup';

// Exponer globalmente en desarrollo
if (typeof window !== 'undefined') {
  window.ecoTrackerCleanup = {
    cleanAll: cleanAllDatabase,
    cleanUserActivities: cleanUserActivities,
    cleanOldActivities: cleanOldActivitiesCollection
  };
  
  console.log(`
  🧹 EcoTracker Database Cleanup Utilities
  
  Comandos disponibles:
  - ecoTrackerCleanup.cleanAll()              ← Limpia TODA la BD
  - ecoTrackerCleanup.cleanUserActivities(uid) ← Limpia actividades de un usuario
  - ecoTrackerCleanup.cleanOldActivities()    ← Limpia colección vieja 'activities'
  `);
}
